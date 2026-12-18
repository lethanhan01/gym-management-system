import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common'
import { AuthenticatedUser } from '../auth/types/jwt-payload.interface'
import { MembersService } from './members.service'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeMember(overrides: object = {}) {
  return {
    memberId: 1n,
    userId: 100n,
    memberCode: 'MEM-2024-000001',
    dateOfBirth: new Date('1990-01-01'),
    address: '123 Street',
    primaryTrainerId: null as bigint | null,
    deletedAt: null,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    ...overrides,
  }
}

function makeUser(overrides: object = {}) {
  return {
    userId: 100n,
    email: 'test@gym.local',
    fullName: 'Test User',
    phone: '0900000000',
    status: 'active',
    emailVerifiedAt: new Date('2024-01-01'),
    avatarFileId: null as bigint | null,
    passwordHash: 'hashed',
    deletedAt: null,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    ...overrides,
  }
}

function makePackage(overrides: object = {}) {
  return {
    packageId: 1n,
    packageCode: 'PKG-001',
    name: 'Basic',
    durationDays: 30,
    price: new (class {
      toString() {
        return '500000'
      }
      toFixed(_n: number) {
        return '500000.00'
      }
    })(),
    includesPt: false,
    status: 'active',
    deletedAt: null,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    ...overrides,
  }
}

function makeSubscription(overrides: object = {}) {
  return {
    subscriptionId: 10n,
    memberId: 1n,
    packageId: 1n,
    startDate: new Date('2024-01-01'),
    endDate: new Date('2024-01-30'),
    status: 'active',
    deletedAt: null,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    package: makePackage(),
    ...overrides,
  }
}

function makePayment(overrides: object = {}) {
  return {
    paymentId: 20n,
    memberId: 1n,
    subscriptionId: 10n,
    amount: { toFixed: (_n: number) => '500000.00' },
    method: 'cash',
    status: 'success',
    paidAt: new Date('2024-01-01'),
    ...overrides,
  }
}

function makeMemberDetail(overrides: object = {}) {
  const user = makeUser()
  const member = makeMember({ user })
  return {
    ...member,
    user,
    primaryTrainer: null as any,
    subscriptions: [] as any[],
    ...overrides,
  }
}

function makeCaller(overrides: Partial<AuthenticatedUser> = {}): AuthenticatedUser {
  return {
    userId: 200n,
    email: 'owner@gym.local',
    roles: ['owner'],
    ...overrides,
  }
}

// ---------------------------------------------------------------------------
// Mock tx object used inside $transaction callbacks
// ---------------------------------------------------------------------------

function makeTx() {
  return {
    user: {
      create: jest.fn(),
      update: jest.fn(),
    },
    member: {
      create: jest.fn(),
      update: jest.fn(),
    },
    group: {
      findUnique: jest.fn().mockResolvedValue({ groupId: 1n, name: 'member' }),
    },
    userGroup: {
      create: jest.fn(),
    },
    subscription: {
      create: jest.fn(),
    },
    payment: {
      create: jest.fn(),
    },
    referral: {
      deleteMany: jest.fn(),
    },
    otpCode: {
      deleteMany: jest.fn(),
    },
    otpRequestThrottle: {
      deleteMany: jest.fn(),
    },
  }
}

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

const mockPrisma = {
  package: {
    findFirst: jest.fn(),
  },
  user: {
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  member: {
    findFirst: jest.fn(),
    findUnique: jest.fn(),
    findMany: jest.fn(),
    count: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  subscription: {
    create: jest.fn(),
  },
  payment: {
    create: jest.fn(),
  },
  staff: {
    findFirst: jest.fn(),
    findMany: jest.fn(),
  },
  memberProgress: {
    create: jest.fn(),
  },
  $transaction: jest.fn(),
}

const mockAudit = {
  log: jest.fn(),
}

const mockOtp = {
  issue: jest.fn(),
}

const mockMailer = {
  sendOtp: jest.fn(),
}

const mockTrainerAssignmentService = {
  assignTrainer: jest.fn(),
  getAvailableTrainers: jest.fn(),
  getTrainerReviews: jest.fn(),
  selfAssignTrainer: jest.fn(),
}

const mockMemberProgressService = {
  recordSelfProgress: jest.fn(),
}

const mockPromotionsPricingService = {
  previewDiscount: jest.fn(),
  resolveAndLockDiscount: jest.fn(),
}

const mockReferralRewardService = {
  validateReferrerByCode: jest.fn(),
  createPendingReferral: jest.fn(),
  completeReferralAndIssueReward: jest.fn(),
  notifyReferralReward: jest.fn(),
}

// ---------------------------------------------------------------------------
// Suite
// ---------------------------------------------------------------------------

describe('MembersService', () => {
  let service: MembersService
  let tx: ReturnType<typeof makeTx>

  beforeEach(() => {
    service = new MembersService(
      mockPrisma as any,
      mockAudit as any,
      mockOtp as any,
      mockMailer as any,
      mockTrainerAssignmentService as any,
      mockMemberProgressService as any,
      mockPromotionsPricingService as any,
      mockReferralRewardService as any
    )
    jest.clearAllMocks()
    mockPromotionsPricingService.resolveAndLockDiscount.mockResolvedValue({
      originalAmount: 500000,
      discountAmount: 0,
      finalAmount: 500000,
      appliedDiscountType: 'none',
      promotionId: null,
      promotionName: null,
      appliedPromoCode: null,
      referralId: null,
    })
    mockReferralRewardService.completeReferralAndIssueReward.mockResolvedValue(null)
    mockReferralRewardService.notifyReferralReward.mockResolvedValue(undefined)
    tx = makeTx()
    // Default: $transaction with callback → pass tx
    mockPrisma.$transaction.mockImplementation(async (arg: any) => {
      if (typeof arg === 'function') return arg(tx)
      if (Array.isArray(arg)) return Promise.all(arg.map((p: any) => p))
      return arg
    })
    // Default member count for code generation
    mockPrisma.member.count.mockResolvedValue(0)
    mockPrisma.member.findUnique.mockResolvedValue(null)
  })

  // -------------------------------------------------------------------------
  // createMember
  // -------------------------------------------------------------------------

  describe('createMember', () => {
    const dto = {
      packageId: '1',
      email: 'new@gym.local',
      phone: '0911111111',
      fullName: 'New Member',
      password: 'Password123!',
      dateOfBirth: '1990-05-15',
      address: '456 Street',
      paymentMethod: 'cash',
      transactionReference: null,
    }

    it('throws NotFoundException when package does not exist', async () => {
      mockPrisma.package.findFirst.mockResolvedValue(null)

      await expect(service.createMember(dto as any, 1n)).rejects.toThrow(NotFoundException)
    })

    it('throws ConflictException when email or phone already exists', async () => {
      mockPrisma.package.findFirst.mockResolvedValue(makePackage())
      mockPrisma.user.findFirst.mockResolvedValue(makeUser())

      await expect(service.createMember(dto as any, 1n)).rejects.toThrow(ConflictException)
    })

    it('happy path: calls $transaction, creates user/member/subscription/payment, calls audit.log', async () => {
      const pkg = makePackage()
      mockPrisma.package.findFirst.mockResolvedValue(pkg)
      mockPrisma.user.findFirst.mockResolvedValue(null)

      const createdUser = makeUser({ userId: 100n })
      const createdMember = makeMember({ memberId: 1n, userId: 100n })
      const createdSubscription = makeSubscription({ subscriptionId: 10n })
      const createdPayment = makePayment({ paymentId: 20n })

      tx.user.create.mockResolvedValue(createdUser)
      tx.member.create.mockResolvedValue(createdMember)
      tx.subscription.create.mockResolvedValue(createdSubscription)
      tx.payment.create.mockResolvedValue(createdPayment)

      const result = await service.createMember(dto as any, 1n)

      expect(mockPrisma.$transaction).toHaveBeenCalled()
      expect(tx.user.create).toHaveBeenCalled()
      expect(tx.member.create).toHaveBeenCalled()
      expect(tx.subscription.create).toHaveBeenCalled()
      expect(tx.payment.create).toHaveBeenCalled()
      expect(mockAudit.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'member.create' })
      )
      expect(result.data.memberId).toBe('1')
      expect(result.data.email).toBe('test@gym.local')
    })

    it('counter registration with referralCode applies 50% discount and notifies referrer with 100% reward code', async () => {
      const pkg = makePackage()
      mockPrisma.package.findFirst.mockResolvedValue(pkg)
      mockPrisma.user.findFirst.mockResolvedValue(null)
      mockReferralRewardService.validateReferrerByCode.mockResolvedValue({
        memberId: 99n,
        userId: 999n,
        memberCode: 'MEM-2026-000099',
      })
      mockPromotionsPricingService.resolveAndLockDiscount.mockResolvedValue({
        originalAmount: 500000,
        discountAmount: 250000,
        finalAmount: 250000,
        appliedDiscountType: 'referral_50',
        promotionId: null,
        promotionName: 'Ưu đãi giới thiệu hội viên mới (-50%)',
        appliedPromoCode: null,
        referralId: 77n,
      })
      mockReferralRewardService.completeReferralAndIssueReward.mockResolvedValue({
        referralId: 77n,
        referrerUserId: 999n,
        referrerMemberId: 99n,
        referredMemberName: 'New Member',
        promotionId: 301n,
        promoCode: 'K9M2P4',
      })

      tx.user.create.mockResolvedValue(makeUser({ userId: 100n }))
      tx.member.create.mockResolvedValue(makeMember({ memberId: 1n, userId: 100n }))
      tx.subscription.create.mockResolvedValue(makeSubscription({ subscriptionId: 10n }))
      tx.payment.create.mockResolvedValue(makePayment({ paymentId: 20n }))

      const result = await service.createMember(
        { ...dto, referralCode: 'MEM-2026-000099' } as any,
        1n
      )

      expect(mockReferralRewardService.createPendingReferral).toHaveBeenCalledWith(tx, {
        referrerMemberId: 99n,
        referredMemberId: 1n,
        referralCodeUsed: 'MEM-2026-000099',
      })
      expect(tx.payment.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            appliedDiscountType: 'referral_50',
            referralId: 77n,
          }),
        })
      )
      expect(mockReferralRewardService.notifyReferralReward).toHaveBeenCalledWith(
        expect.objectContaining({ promoCode: 'K9M2P4' })
      )
      expect(result.data.payment.finalAmount).toBe(250000)
    })

    it('[Review Focus #4] counter registration with referralCode + 100% promoCode pays 0 and still rewards referrer', async () => {
      mockPrisma.package.findFirst.mockResolvedValue(makePackage())
      mockPrisma.user.findFirst.mockResolvedValue(null)
      mockReferralRewardService.validateReferrerByCode.mockResolvedValue({
        memberId: 99n,
        userId: 999n,
        memberCode: 'MEM-2026-000099',
      })
      mockPromotionsPricingService.resolveAndLockDiscount.mockResolvedValue({
        originalAmount: 500000,
        discountAmount: 500000,
        finalAmount: 0,
        appliedDiscountType: 'promo_code',
        promotionId: 50n,
        promotionName: 'VIP 100%',
        appliedPromoCode: 'A7K9M2',
        referralId: null,
      })
      mockReferralRewardService.completeReferralAndIssueReward.mockResolvedValue({
        referralId: 77n,
        referrerUserId: 999n,
        referrerMemberId: 99n,
        referredMemberName: 'New Member',
        promotionId: 302n,
        promoCode: 'M2P4Q6',
      })
      tx.user.create.mockResolvedValue(makeUser({ userId: 100n }))
      tx.member.create.mockResolvedValue(makeMember({ memberId: 1n, userId: 100n }))
      tx.subscription.create.mockResolvedValue(makeSubscription({ subscriptionId: 10n }))
      tx.payment.create.mockResolvedValue(makePayment({ paymentId: 20n }))

      const result = await service.createMember(
        { ...dto, referralCode: 'MEM-2026-000099', promoCode: 'A7K9M2' } as any,
        1n
      )

      expect(result.data.payment.finalAmount).toBe(0)
      expect(mockReferralRewardService.notifyReferralReward).toHaveBeenCalledWith(
        expect.objectContaining({ promoCode: 'M2P4Q6' })
      )
    })
  })

  // -------------------------------------------------------------------------
  // selfRegister
  // -------------------------------------------------------------------------

  describe('selfRegister', () => {
    const baseDto = {
      email: 'self@gym.local',
      phone: '0922222222',
      fullName: 'Self Register',
      password: 'Password123!',
      dateOfBirth: '1990-05-15',
    }

    it('happy path without packageId: creates pending_verification user, issues OTP and audit.log', async () => {
      mockPrisma.user.findFirst.mockResolvedValue(null)

      const createdUser = makeUser({ userId: 200n, status: 'pending_verification' })
      const createdMember = makeMember({ memberId: 5n, userId: 200n })

      tx.user.create.mockResolvedValue(createdUser)
      tx.member.create.mockResolvedValue(createdMember)
      mockOtp.issue.mockResolvedValue('123456')
      mockMailer.sendOtp.mockResolvedValue(undefined)

      const result = await service.selfRegister(baseDto as any)

      expect(mockOtp.issue).toHaveBeenCalledWith(200n, 'email_verify')
      expect(mockAudit.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'member.create' })
      )
      expect(result.data.message).toBe('Registration created. Please verify email.')
      expect(result.data.subscription).toBeNull()
    })

    it('happy path with packageId: creates pending subscription, returns subscription info', async () => {
      const pkg = makePackage({ packageId: 2n })
      mockPrisma.user.findFirst.mockResolvedValue(null)
      mockPrisma.package.findFirst.mockResolvedValue(pkg)

      const createdUser = makeUser({ userId: 201n })
      const createdMember = makeMember({ memberId: 6n, userId: 201n })
      const createdSubscription = makeSubscription({
        subscriptionId: 11n,
        memberId: 6n,
        packageId: 2n,
        status: 'pending',
        package: pkg,
      })

      tx.user.create.mockResolvedValue(createdUser)
      tx.member.create.mockResolvedValue(createdMember)
      tx.subscription.create.mockResolvedValue(createdSubscription)
      mockOtp.issue.mockResolvedValue('123456')
      mockMailer.sendOtp.mockResolvedValue(undefined)

      const result = await service.selfRegister({ ...baseDto, packageId: '2' } as any)

      expect(result.data.subscription).not.toBeNull()
      expect(result.data.subscription!.subscriptionId).toBe('11')
      expect(result.data.subscription!.status).toBe('pending')
      expect(mockAudit.log).toHaveBeenCalledTimes(2)
    })

    it('throws BadRequestException when packageId is provided but package does not exist', async () => {
      mockPrisma.user.findFirst.mockResolvedValue(null)
      mockPrisma.package.findFirst.mockResolvedValue(null)

      await expect(service.selfRegister({ ...baseDto, packageId: '99' } as any)).rejects.toThrow(
        BadRequestException
      )
    })

    it('throws ConflictException when email already exists', async () => {
      mockPrisma.user.findFirst.mockResolvedValue(makeUser())

      await expect(service.selfRegister(baseDto as any)).rejects.toThrow(ConflictException)
    })

    it('creates pending referral when valid referralCode is provided on selfRegister', async () => {
      mockPrisma.user.findFirst.mockResolvedValue(null)
      mockReferralRewardService.validateReferrerByCode.mockResolvedValue({
        memberId: 88n,
        userId: 888n,
        memberCode: 'MEM-2026-000088',
      })
      tx.user.create.mockResolvedValue(makeUser({ userId: 205n, status: 'pending_verification' }))
      tx.member.create.mockResolvedValue(makeMember({ memberId: 15n, userId: 205n }))
      mockOtp.issue.mockResolvedValue('654321')
      mockMailer.sendOtp.mockResolvedValue(undefined)

      await service.selfRegister({ ...baseDto, referralCode: 'MEM-2026-000088' } as any)

      expect(mockReferralRewardService.validateReferrerByCode).toHaveBeenCalledWith(
        mockPrisma,
        'MEM-2026-000088'
      )
      expect(mockReferralRewardService.createPendingReferral).toHaveBeenCalledWith(tx, {
        referrerMemberId: 88n,
        referredMemberId: 15n,
        referralCodeUsed: 'MEM-2026-000088',
      })
    })

    it('[Review Focus #3] rejects selfRegister when referralCode is invalid before creating user', async () => {
      mockPrisma.user.findFirst.mockResolvedValue(null)
      mockReferralRewardService.validateReferrerByCode.mockRejectedValue(
        new BadRequestException({ code: 'REFERRAL_CODE_INVALID' })
      )

      await expect(
        service.selfRegister({ ...baseDto, referralCode: 'INVALID' } as any)
      ).rejects.toThrow(BadRequestException)
      expect(tx.user.create).not.toHaveBeenCalled()
    })
  })

  // -------------------------------------------------------------------------
  // listMembers
  // -------------------------------------------------------------------------

  describe('listMembers', () => {
    beforeEach(() => {
      mockPrisma.member.findMany.mockResolvedValue([])
      mockPrisma.member.count.mockResolvedValue(0)
    })

    it('owner: calls findMany without trainer filter', async () => {
      const caller = makeCaller({ roles: ['owner'] })

      await service.listMembers({} as any, caller)

      const whereArg = mockPrisma.member.findMany.mock.calls[0][0].where
      expect(whereArg.primaryTrainerId).toBeUndefined()
    })

    it('staff: calls findMany without trainer filter', async () => {
      const caller = makeCaller({ roles: ['staff'] })

      await service.listMembers({} as any, caller)

      const whereArg = mockPrisma.member.findMany.mock.calls[0][0].where
      expect(whereArg.primaryTrainerId).toBeUndefined()
    })

    it('trainer: filters by primaryTrainerId = caller.staffId', async () => {
      const caller = makeCaller({ roles: ['trainer'], staffId: 5n })

      await service.listMembers({} as any, caller)

      const whereArg = mockPrisma.member.findMany.mock.calls[0][0].where
      expect(whereArg.primaryTrainerId).toBe(5n)
    })

    it('trainer without staffId: throws ForbiddenException', async () => {
      const caller = makeCaller({ roles: ['trainer'], staffId: undefined })

      await expect(service.listMembers({} as any, caller)).rejects.toThrow(ForbiddenException)
    })

    it('search: applies OR filter', async () => {
      const caller = makeCaller({ roles: ['owner'] })

      await service.listMembers({ search: 'john' } as any, caller)

      const whereArg = mockPrisma.member.findMany.mock.calls[0][0].where
      expect(whereArg.OR).toBeDefined()
      expect(whereArg.OR.length).toBeGreaterThan(0)
    })

    it('returns pagination meta', async () => {
      mockPrisma.member.count.mockResolvedValue(45)
      const caller = makeCaller({ roles: ['owner'] })

      const result = await service.listMembers({ page: 2, pageSize: 10 } as any, caller)

      expect(result.meta).toEqual(
        expect.objectContaining({ page: 2, pageSize: 10, totalItems: 45 })
      )
      expect(result.meta.totalPages).toBe(5)
    })
  })

  // -------------------------------------------------------------------------
  // getMember
  // -------------------------------------------------------------------------

  describe('getMember', () => {
    it('throws NotFoundException when member does not exist', async () => {
      mockPrisma.member.findFirst.mockResolvedValue(null)

      await expect(service.getMember(999n)).rejects.toThrow(NotFoundException)
    })

    it('returns serialized member data with BigInt as string', async () => {
      const detail = makeMemberDetail()
      mockPrisma.member.findFirst.mockResolvedValue(detail)

      const result = await service.getMember(1n)

      expect(result.data.memberId).toBe('1')
      expect(result.data.userId).toBe('100')
    })
  })

  // -------------------------------------------------------------------------
  // getMemberForCaller
  // -------------------------------------------------------------------------

  describe('getMemberForCaller', () => {
    it('owner can view any member', async () => {
      const detail = makeMemberDetail()
      mockPrisma.member.findFirst.mockResolvedValue(detail)
      const caller = makeCaller({ roles: ['owner'] })

      const result = await service.getMemberForCaller(1n, caller)

      expect(result.data.memberId).toBe('1')
    })

    it('member can view own record via userId match', async () => {
      const detail = makeMemberDetail({ userId: 100n })
      mockPrisma.member.findFirst.mockResolvedValue(detail)
      const caller = makeCaller({ roles: ['member'], userId: 100n, memberId: 1n })

      await expect(service.getMemberForCaller(1n, caller)).resolves.not.toThrow()
    })

    it('trainer can view member they are assigned to', async () => {
      const detail = makeMemberDetail({ primaryTrainerId: 5n })
      mockPrisma.member.findFirst.mockResolvedValue(detail)
      const caller = makeCaller({ roles: ['trainer'], staffId: 5n })

      await expect(service.getMemberForCaller(1n, caller)).resolves.not.toThrow()
    })

    it('trainer not assigned to member: throws ForbiddenException', async () => {
      const detail = makeMemberDetail({ primaryTrainerId: 99n })
      mockPrisma.member.findFirst.mockResolvedValue(detail)
      const caller = makeCaller({ roles: ['trainer'], staffId: 5n })

      await expect(service.getMemberForCaller(1n, caller)).rejects.toThrow(ForbiddenException)
    })
  })

  // -------------------------------------------------------------------------
  // assignTrainer
  // -------------------------------------------------------------------------

  describe('assignTrainer', () => {
    it('delegates to trainerAssignmentService and returns its result', async () => {
      const expected = {
        data: { memberId: '1', primaryTrainerId: '5', primaryTrainerName: 'Trainer Name' },
      }
      mockTrainerAssignmentService.assignTrainer.mockResolvedValue(expected)

      const result = await service.assignTrainer(1n, 5, 1n)

      expect(mockTrainerAssignmentService.assignTrainer).toHaveBeenCalledWith(1n, 5, 1n)
      expect(result).toBe(expected)
    })
  })

  // -------------------------------------------------------------------------
  // getAvailableTrainers
  // -------------------------------------------------------------------------

  describe('getAvailableTrainers', () => {
    it('delegates to trainerAssignmentService and returns its result', async () => {
      const expected = {
        data: [
          { staffId: '1', staffCode: 'ST-001', fullName: 'Alice Trainer', position: 'trainer' },
        ],
      }
      mockTrainerAssignmentService.getAvailableTrainers.mockResolvedValue(expected)

      const result = await service.getAvailableTrainers()

      expect(mockTrainerAssignmentService.getAvailableTrainers).toHaveBeenCalled()
      expect(result).toBe(expected)
    })
  })

  describe('getTrainerReviews', () => {
    it('delegates to trainerAssignmentService and returns its result', async () => {
      const expected = {
        data: {
          trainer: { staffId: '1' },
          stats: {},
          reviews: [],
        },
      }
      mockTrainerAssignmentService.getTrainerReviews.mockResolvedValue(expected)

      const result = await service.getTrainerReviews(1n, { page: 1 })

      expect(mockTrainerAssignmentService.getTrainerReviews).toHaveBeenCalledWith(1n, { page: 1 })
      expect(result).toBe(expected)
    })
  })

  // -------------------------------------------------------------------------
  // updateMemberForCaller (Phase 10 — coverage gap)
  // -------------------------------------------------------------------------

  describe('updateMemberForCaller', () => {
    const memberDetail = makeMemberDetail({ userId: 100n, memberId: 1n })

    beforeEach(() => {
      mockPrisma.member.findFirst.mockResolvedValue(memberDetail)
      mockPrisma.$transaction.mockImplementation(async (cb: any) => {
        tx = makeTx()
        tx.user.update.mockResolvedValue({ ...makeUser(), fullName: 'Updated Name' })
        tx.member.update.mockResolvedValue(makeMember())
        return cb(tx)
      })
    })

    it('allows self update when userId matches', async () => {
      const caller = makeCaller({ userId: 100n, roles: ['member'], memberId: 1n })

      const result = await service.updateMemberForCaller(
        1n,
        { fullName: 'Updated Name' } as any,
        caller
      )

      expect(result.data.fullName).toBe('Updated Name')
    })

    it('allows staff to update any member', async () => {
      const staffCaller = makeCaller({ userId: 999n, roles: ['staff'] })

      const result = await service.updateMemberForCaller(
        1n,
        { fullName: 'Updated Name' } as any,
        staffCaller
      )

      expect(result.data).toBeDefined()
    })

    it('throws ForbiddenException when other member tries to update', async () => {
      const otherMember = makeCaller({ userId: 999n, roles: ['member'], memberId: 99n })

      await expect(
        service.updateMemberForCaller(1n, { fullName: 'Hacker' } as any, otherMember)
      ).rejects.toThrow(ForbiddenException)
    })
  })

  // -------------------------------------------------------------------------
  // deleteMember (Phase 10 — coverage gap)
  // -------------------------------------------------------------------------

  describe('deleteMember', () => {
    it('throws NotFoundException when member does not exist', async () => {
      mockPrisma.member.findFirst.mockResolvedValue(null)

      await expect(service.deleteMember(999n, 1n)).rejects.toThrow(NotFoundException)
    })

    it('soft-deletes member and user in transaction', async () => {
      const memberDetail = makeMemberDetail()
      mockPrisma.member.findFirst.mockResolvedValue(memberDetail)
      mockPrisma.$transaction.mockResolvedValue([
        { memberId: 1n, deletedAt: new Date() },
        { userId: 100n, deletedAt: new Date() },
      ])

      await service.deleteMember(1n, 200n)

      expect(mockPrisma.$transaction).toHaveBeenCalled()
      expect(mockAudit.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'member.delete', resourceId: '1' })
      )
    })
  })

  // -------------------------------------------------------------------------
  // updateMember (Phase 10 — coverage gap)
  // -------------------------------------------------------------------------

  describe('updateMember', () => {
    it('delegates to updateMemberInternal and returns result', async () => {
      const memberDetail = makeMemberDetail()
      mockPrisma.member.findFirst.mockResolvedValue(memberDetail)
      mockPrisma.$transaction.mockImplementation(async (cb: any) => {
        tx = makeTx()
        tx.user.update.mockResolvedValue({ ...makeUser(), fullName: 'Staff Updated' })
        tx.member.update.mockResolvedValue(makeMember())
        return cb(tx)
      })

      const result = await service.updateMember(1n, { fullName: 'Staff Updated' } as any, 200n)

      expect(result.data.fullName).toBe('Staff Updated')
    })
  })

  // -------------------------------------------------------------------------
  // selfAssignTrainer (Phase 10 — coverage gap)
  // -------------------------------------------------------------------------

  describe('selfAssignTrainer', () => {
    it('delegates to trainerAssignmentService and returns its result', async () => {
      const expected = { data: { trainerName: 'Alice PT', primaryTrainerId: '5' } }
      mockTrainerAssignmentService.selfAssignTrainer.mockResolvedValue(expected)

      const result = await service.selfAssignTrainer(100n, 5)

      expect(mockTrainerAssignmentService.selfAssignTrainer).toHaveBeenCalledWith(100n, 5)
      expect(result).toBe(expected)
    })
  })

  // -------------------------------------------------------------------------
  // recordSelfProgress (Phase 10 — coverage gap)
  // -------------------------------------------------------------------------

  describe('recordSelfProgress', () => {
    it('delegates to memberProgressService and returns its result', async () => {
      const dto = { weight: 70, height: 175 }
      const expected = { data: { progressId: '1', bmi: '22.9' } }
      mockMemberProgressService.recordSelfProgress.mockResolvedValue(expected)

      const result = await service.recordSelfProgress(1n, dto)

      expect(mockMemberProgressService.recordSelfProgress).toHaveBeenCalledWith(1n, dto)
      expect(result).toBe(expected)
    })
  })
})

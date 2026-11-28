import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common'
import {
  NutritionAssignmentStatus,
  NutritionGoalType,
  NutritionMealType,
  NutritionPlanStatus,
  NutritionScheduleMode,
} from '@prisma/client'
import { AuthenticatedUser } from '../auth/types/jwt-payload.interface'
import { NutritionPlansService } from './nutrition-plans.service'

describe('NutritionPlansService', () => {
  let service: NutritionPlansService
  let prisma: {
    nutritionPlan: Record<string, jest.Mock>
    nutritionPlanMeal: Record<string, jest.Mock>
    memberNutritionPlan: Record<string, jest.Mock>
    member: Record<string, jest.Mock>
    staff: Record<string, jest.Mock>
    user: Record<string, jest.Mock>
    $transaction: jest.Mock
  }
  let audit: { log: jest.Mock }
  let notifications: { safeNotifyUser: jest.Mock }
  let lineMessaging: {
    canBuildFlexLiffUrl: jest.Mock
    getLocale: jest.Mock
    buildNutritionPlanAssignedFlexMessage: jest.Mock
    buildNutritionAdviceFlexMessage: jest.Mock
    safePushFlexToUser: jest.Mock
  }
  let chatService: {
    hasActivePtSubscription: jest.Mock
    createFlexMessageForPrimaryPair: jest.Mock
  }
  let chatGateway: { broadcastNewMessage: jest.Mock }

  const trainerCaller: AuthenticatedUser = {
    userId: 10n,
    email: 'pt@rogym.vn',
    roles: ['trainer'],
    staffId: 20n,
  }

  const ownerCaller: AuthenticatedUser = {
    userId: 1n,
    email: 'owner@rogym.vn',
    roles: ['owner'],
  }

  const memberCaller: AuthenticatedUser = {
    userId: 30n,
    email: 'member@rogym.vn',
    roles: ['member'],
    memberId: 40n,
  }

  const now = new Date('2026-11-28T10:00:00.000Z')

  function makePlan(overrides: Record<string, unknown> = {}) {
    return {
      planId: 100n,
      creatorStaffId: 20n,
      name: 'Giam mo 2000 kcal',
      description: 'Thuc don mau',
      goalType: NutritionGoalType.fat_loss,
      scheduleMode: NutritionScheduleMode.daily,
      targetCalories: 2000,
      targetProteinG: 150,
      targetCarbsG: 180,
      targetFatG: 60,
      targetWaterMl: 2500,
      status: NutritionPlanStatus.draft,
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
      meals: [],
      _count: { assignments: 0 },
      ...overrides,
    }
  }

  function makeMeal(overrides: Record<string, unknown> = {}) {
    return {
      mealId: 200n,
      planId: 100n,
      dayOfWeek: null,
      mealType: NutritionMealType.breakfast,
      orderIndex: 1,
      name: 'Yen mach + Whey',
      portion: '1 bat',
      calories: 450,
      proteinG: 35,
      carbsG: 50,
      fatG: 10,
      notes: null,
      deletedAt: null,
      ...overrides,
    }
  }

  const mockFlex = {
    type: 'flex' as const,
    altText: '[RoGym] Thong bao dinh duong',
    contents: { type: 'bubble' as const },
  }

  beforeEach(() => {
    prisma = {
      nutritionPlan: {
        findMany: jest.fn(),
        findFirst: jest.fn(),
        findUniqueOrThrow: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
      nutritionPlanMeal: {
        findFirst: jest.fn(),
        create: jest.fn(),
        createMany: jest.fn(),
        update: jest.fn(),
      },
      memberNutritionPlan: {
        findMany: jest.fn(),
        findFirst: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
      },
      member: {
        findFirst: jest.fn(),
      },
      staff: {
        findFirst: jest.fn().mockResolvedValue(null),
      },
      user: {
        findUnique: jest.fn().mockResolvedValue({ fullName: 'Coach Alex' }),
      },
      $transaction: jest.fn(),
    }
    audit = { log: jest.fn().mockResolvedValue(undefined) }
    notifications = { safeNotifyUser: jest.fn().mockResolvedValue(true) }
    lineMessaging = {
      canBuildFlexLiffUrl: jest.fn().mockReturnValue(true),
      getLocale: jest.fn().mockReturnValue('vi'),
      buildNutritionPlanAssignedFlexMessage: jest.fn().mockReturnValue(mockFlex),
      buildNutritionAdviceFlexMessage: jest.fn().mockReturnValue(mockFlex),
      safePushFlexToUser: jest.fn().mockResolvedValue('sent'),
    }
    chatService = {
      hasActivePtSubscription: jest.fn().mockResolvedValue(true),
      createFlexMessageForPrimaryPair: jest.fn().mockResolvedValue({
        messageId: '999',
        conversationId: '555',
        senderUserId: '10',
        senderName: 'Coach Alex',
        senderAvatarUrl: null,
        isSender: true,
        messageType: 'flex',
        content: mockFlex.altText,
        flexPayload: mockFlex,
        attachmentUrl: null,
        createdAt: now.toISOString(),
      }),
    }
    chatGateway = { broadcastNewMessage: jest.fn().mockResolvedValue(undefined) }

    service = new NutritionPlansService(
      prisma as never,
      audit as never,
      notifications as never,
      lineMessaging as never,
      chatService as never,
      chatGateway as never
    )
  })

  it('creates draft nutrition plan for owner without staff profile (Q6)', async () => {
    prisma.nutritionPlan.create.mockResolvedValue(makePlan({ creatorStaffId: null }))

    const res = await service.create({ name: 'Giam mo 2000 kcal' }, ownerCaller)

    expect(res.creatorStaffId).toBeNull()
    expect(res.status).toBe(NutritionPlanStatus.draft)
    expect(audit.log).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'nutrition_plan.create' })
    )
  })

  it('blocks editing metadata when nutrition plan is active', async () => {
    prisma.nutritionPlan.findFirst.mockResolvedValue(
      makePlan({ status: NutritionPlanStatus.active, meals: [makeMeal()] })
    )

    await expect(
      service.update(100n, { name: 'Ten moi' }, trainerCaller)
    ).rejects.toThrow(ConflictException)
  })

  it('blocks activating an empty nutrition plan', async () => {
    prisma.nutritionPlan.findFirst.mockResolvedValue(makePlan({ meals: [] }))

    await expect(
      service.update(100n, { status: NutritionPlanStatus.active }, trainerCaller)
    ).rejects.toThrow(BadRequestException)
  })

  it('blocks changing scheduleMode when plan already has meals', async () => {
    prisma.nutritionPlan.findFirst.mockResolvedValue(
      makePlan({ scheduleMode: NutritionScheduleMode.daily, meals: [makeMeal()] })
    )

    await expect(
      service.update(100n, { scheduleMode: NutritionScheduleMode.weekly }, trainerCaller)
    ).rejects.toThrow(BadRequestException)
  })

  it('validates dayOfWeek strictly against scheduleMode (daily vs weekly)', async () => {
    prisma.nutritionPlan.findFirst.mockResolvedValue(
      makePlan({ scheduleMode: NutritionScheduleMode.daily })
    )

    await expect(
      service.addMeal(
        100n,
        { dayOfWeek: 1, mealType: NutritionMealType.breakfast, name: 'Pho' },
        trainerCaller
      )
    ).rejects.toThrow(BadRequestException)

    prisma.nutritionPlan.findFirst.mockResolvedValue(
      makePlan({ scheduleMode: NutritionScheduleMode.weekly })
    )

    await expect(
      service.addMeal(
        100n,
        { mealType: NutritionMealType.breakfast, name: 'Pho' },
        trainerCaller
      )
    ).rejects.toThrow(BadRequestException)
  })

  it('duplicates an active plan with all meals into a new draft', async () => {
    const meal = makeMeal()
    prisma.nutritionPlan.findFirst.mockResolvedValue(
      makePlan({ status: NutritionPlanStatus.active, meals: [meal] })
    )

    const tx = {
      nutritionPlan: {
        create: jest.fn().mockResolvedValue({ planId: 101n }),
        findUniqueOrThrow: jest.fn().mockResolvedValue(
          makePlan({
            planId: 101n,
            name: 'Giam mo 2000 kcal (Bản sao)',
            status: NutritionPlanStatus.draft,
            meals: [{ ...meal, mealId: 201n, planId: 101n }],
          })
        ),
      },
      nutritionPlanMeal: { createMany: jest.fn().mockResolvedValue({ count: 1 }) },
    }
    prisma.$transaction.mockImplementation(async (fn: (client: typeof tx) => Promise<unknown>) =>
      fn(tx)
    )

    const cloned = await service.duplicate(100n, trainerCaller)

    expect(cloned.planId).toBe('101')
    expect(cloned.status).toBe(NutritionPlanStatus.draft)
    expect(cloned.meals).toHaveLength(1)
    expect(tx.nutritionPlanMeal.createMany).toHaveBeenCalledTimes(1)
  })

  it('assigns active plan by primary trainer, replaces old active, and dispatches Notification + Chat + LINE', async () => {
    const activePlan = makePlan({
      status: NutritionPlanStatus.active,
      meals: [makeMeal()],
    })
    prisma.member.findFirst.mockResolvedValue({
      memberId: 40n,
      userId: 30n,
      primaryTrainerId: 20n,
    })
    prisma.nutritionPlan.findFirst.mockResolvedValue(activePlan)

    const tx = {
      $queryRaw: jest.fn().mockResolvedValue([{ assignmentId: 500n }]),
      memberNutritionPlan: {
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
        create: jest.fn().mockResolvedValue({
          assignmentId: 501n,
          memberId: 40n,
          planId: 100n,
          assignedByStaffId: 20n,
          startDate: new Date('2026-11-28T00:00:00.000Z'),
          status: NutritionAssignmentStatus.active,
          endedAt: null,
          notes: 'Uong du nuoc',
          createdAt: now,
          assignedByStaff: { user: { fullName: 'Coach Alex' } },
          plan: activePlan,
        }),
      },
    }
    prisma.$transaction.mockImplementation(async (fn: (client: typeof tx) => Promise<unknown>) =>
      fn(tx)
    )

    const res = await service.assignPlan(
      40n,
      { planId: '100', startDate: '2026-11-28', notes: 'Uong du nuoc' },
      trainerCaller
    )

    expect(res.assignment.assignmentId).toBe('501')
    expect(res.lineDeliveryStatus).toBe('sent')
    expect(tx.memberNutritionPlan.updateMany).toHaveBeenCalled()
    expect(notifications.safeNotifyUser).toHaveBeenCalled()
    expect(lineMessaging.safePushFlexToUser).toHaveBeenCalled()
    expect(chatService.createFlexMessageForPrimaryPair).toHaveBeenCalled()
    expect(chatGateway.broadcastNewMessage).toHaveBeenCalledWith('555', expect.any(Object))
  })

  it('does NOT impersonate primary trainer in Chat when owner assigns nutrition plan (Q6)', async () => {
    const activePlan = makePlan({
      status: NutritionPlanStatus.active,
      meals: [makeMeal()],
    })
    prisma.member.findFirst.mockResolvedValue({
      memberId: 40n,
      userId: 30n,
      primaryTrainerId: 20n,
    })
    prisma.nutritionPlan.findFirst.mockResolvedValue(activePlan)

    const tx = {
      $queryRaw: jest.fn().mockResolvedValue([]),
      memberNutritionPlan: {
        updateMany: jest.fn(),
        create: jest.fn().mockResolvedValue({
          assignmentId: 502n,
          memberId: 40n,
          planId: 100n,
          assignedByStaffId: null,
          startDate: new Date('2026-11-28T00:00:00.000Z'),
          status: NutritionAssignmentStatus.active,
          endedAt: null,
          notes: null,
          createdAt: now,
          assignedByStaff: null,
          plan: activePlan,
        }),
      },
    }
    prisma.$transaction.mockImplementation(async (fn: (client: typeof tx) => Promise<unknown>) =>
      fn(tx)
    )

    await service.assignPlan(40n, { planId: '100', startDate: '2026-11-28' }, ownerCaller)

    expect(notifications.safeNotifyUser).toHaveBeenCalled()
    expect(lineMessaging.safePushFlexToUser).toHaveBeenCalled()
    expect(chatService.createFlexMessageForPrimaryPair).not.toHaveBeenCalled()
  })

  it('rejects consultation when member has no active PT subscription (Q1)', async () => {
    prisma.member.findFirst.mockResolvedValue({
      memberId: 40n,
      userId: 30n,
      primaryTrainerId: 20n,
    })
    chatService.hasActivePtSubscription.mockResolvedValue(false)

    await expect(
      service.sendConsultation(
        { memberId: '40', mode: 'advice', topic: 'Protein', advice: 'An du dam' },
        trainerCaller
      )
    ).rejects.toThrow(BadRequestException)
  })

  it('rejects consultation when LINE_LIFF_URL is missing and mock is off (Q2)', async () => {
    prisma.member.findFirst.mockResolvedValue({
      memberId: 40n,
      userId: 30n,
      primaryTrainerId: 20n,
    })
    lineMessaging.canBuildFlexLiffUrl.mockReturnValue(false)

    await expect(
      service.sendConsultation(
        { memberId: '40', mode: 'advice', topic: 'Protein', advice: 'An du dam' },
        trainerCaller
      )
    ).rejects.toThrow(BadRequestException)
  })

  it('sends advice consultation with Chat Flex, bell Notification (Q5), and LINE status', async () => {
    prisma.member.findFirst.mockResolvedValue({
      memberId: 40n,
      userId: 30n,
      primaryTrainerId: 20n,
    })
    prisma.memberNutritionPlan.findFirst.mockResolvedValue({ assignmentId: 501n })
    lineMessaging.safePushFlexToUser.mockResolvedValue('not_linked')

    const res = await service.sendConsultation(
      {
        memberId: '40',
        mode: 'advice',
        locale: 'ja',
        topic: 'Post-workout meal',
        advice: '30g protein within 45m',
        targetCalories: 2100,
      },
      trainerCaller
    )

    expect(res.lineDeliveryStatus).toBe('not_linked')
    expect(res.message.messageType).toBe('flex')
    expect(lineMessaging.buildNutritionAdviceFlexMessage).toHaveBeenCalledWith(
      expect.objectContaining({ hasActiveNutritionPlan: true }),
      'ja'
    )
    expect(notifications.safeNotifyUser).toHaveBeenCalledWith(
      30n,
      expect.objectContaining({ type: 'nutrition.consultation' })
    )
  })

  it('sends share-only plan consultation without assigning and routes CTA safely (Q3)', async () => {
    prisma.member.findFirst.mockResolvedValue({
      memberId: 40n,
      userId: 30n,
      primaryTrainerId: 20n,
    })
    prisma.nutritionPlan.findFirst.mockResolvedValue(
      makePlan({ status: NutritionPlanStatus.active, meals: [makeMeal()] })
    )
    prisma.memberNutritionPlan.findFirst.mockResolvedValue(null)

    const res = await service.sendConsultation(
      {
        memberId: '40',
        mode: 'plan',
        planId: '100',
        assignPlanToMember: false,
      },
      trainerCaller
    )

    expect(res.assignment).toBeNull()
    expect(lineMessaging.buildNutritionPlanAssignedFlexMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: 'shared',
        memberHasActiveNutritionPlan: false,
      }),
      'vi'
    )
    expect(notifications.safeNotifyUser).toHaveBeenCalledWith(
      30n,
      expect.objectContaining({ type: 'nutrition.consultation' })
    )
  })

  it('denies member reading unassigned nutrition plan', async () => {
    prisma.nutritionPlan.findFirst.mockResolvedValue(makePlan({ status: NutritionPlanStatus.active }))
    prisma.memberNutritionPlan.findFirst.mockResolvedValue(null)

    await expect(service.findOne(100n, memberCaller)).rejects.toThrow(ForbiddenException)
  })
})

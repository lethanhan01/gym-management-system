import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common'
import {
  PackageStatus,
  PaymentStatus,
  Prisma,
  PromotionDiscountType,
  PromotionSource,
  PromotionStatus,
  PromotionType,
  ReferralStatus,
} from '@prisma/client'
import { AuthenticatedUser } from '../auth/types/jwt-payload.interface'
import { AuditService } from '../common/audit/audit.service'
import { PrismaService } from '../prisma/prisma.service'
import { CreatePromotionDto } from './dto/create-promotion.dto'
import { ListPromotionsDto } from './dto/list-promotions.dto'
import { PreviewPromotionDto } from './dto/preview-promotion.dto'
import { UpdatePromotionDto } from './dto/update-promotion.dto'
import {
  generatePromoCode6,
  isValidPromoCodeFormat,
  normalizePromoCode,
} from './promotion-code.util'
import { PromotionsPricingService } from './promotions-pricing.service'
import { ReferralRewardService } from './referral-reward.service'

function isOwnerOrStaff(user: Pick<AuthenticatedUser, 'roles'>): boolean {
  return user.roles.some((r) => r === 'owner' || r === 'staff')
}

const PROMOTION_INCLUDE = {
  assignedMember: {
    select: {
      memberId: true,
      memberCode: true,
      user: { select: { fullName: true } },
    },
  },
  packages: {
    include: {
      package: {
        select: { packageId: true, packageCode: true, name: true },
      },
    },
  },
} satisfies Prisma.PromotionInclude

type PromotionWithRelations = Prisma.PromotionGetPayload<{
  include: typeof PROMOTION_INCLUDE
}>

@Injectable()
export class PromotionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly pricing: PromotionsPricingService,
    private readonly referralReward: ReferralRewardService
  ) {}

  async list(dto: ListPromotionsDto) {
    const { page = 1, pageSize = 20, type, source, status, search } = dto
    const where: Prisma.PromotionWhereInput = { deletedAt: null }

    if (type) where.type = type
    if (source) where.source = source
    if (status) where.status = status
    if (search?.trim()) {
      const q = search.trim()
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { code: { contains: q.toUpperCase(), mode: 'insensitive' } },
      ]
    }

    const [rows, total] = await Promise.all([
      this.prisma.promotion.findMany({
        where,
        include: PROMOTION_INCLUDE,
        orderBy: [{ createdAt: 'desc' }, { promotionId: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.promotion.count({ where }),
    ])

    return {
      data: rows.map((row) => this.serializePromotion(row)),
      meta: {
        page,
        pageSize,
        totalItems: total,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
      },
    }
  }

  async getById(promotionId: bigint) {
    const promo = await this.prisma.promotion.findFirst({
      where: { promotionId, deletedAt: null },
      include: PROMOTION_INCLUDE,
    })
    if (!promo) {
      throw new NotFoundException({
        success: false,
        code: 'NOT_FOUND',
        message: 'Khuyến mãi không tồn tại',
      })
    }
    return { data: this.serializePromotion(promo) }
  }

  async create(dto: CreatePromotionDto, actorUserId: bigint) {
    if (dto.type === PromotionType.time_based) {
      return this.createTimeBased(dto, actorUserId)
    }
    return this.createPromoCode(dto, actorUserId)
  }

  async update(promotionId: bigint, dto: UpdatePromotionDto, actorUserId: bigint) {
    const existing = await this.prisma.promotion.findFirst({
      where: { promotionId, deletedAt: null },
      include: PROMOTION_INCLUDE,
    })
    if (!existing) {
      throw new NotFoundException({
        success: false,
        code: 'NOT_FOUND',
        message: 'Khuyến mãi không tồn tại',
      })
    }

    // Khóa sửa trường nhạy cảm sau khi khuyến mãi đã phát sinh lượt sử dụng
    if (existing.usedCount > 0) {
      const mutatesType = dto.type !== undefined && dto.type !== existing.type
      const mutatesCode = dto.code !== undefined && dto.code !== existing.code
      const mutatesDiscountType =
        dto.discountType !== undefined && dto.discountType !== existing.discountType
      const mutatesDiscountValue =
        dto.discountValue !== undefined &&
        Math.abs(dto.discountValue - Number(existing.discountValue)) > 0.001

      if (mutatesType || mutatesCode || mutatesDiscountType || mutatesDiscountValue) {
        throw new ConflictException({
          success: false,
          code: 'PROMOTION_IMMUTABLE_AFTER_USE',
          message: 'Không thể thay đổi loại, mã hoặc mức giảm của khuyến mãi đã có lượt sử dụng',
        })
      }
    }

    if (dto.maxUses !== undefined && dto.maxUses !== null && dto.maxUses < existing.usedCount) {
      throw new BadRequestException({
        success: false,
        code: 'INVALID_MAX_USES',
        message: 'Số lượt dùng tối đa không được nhỏ hơn số lượt đã sử dụng',
      })
    }

    const nextStartsAt =
      dto.startsAt === undefined
        ? existing.startsAt
        : dto.startsAt === null
          ? null
          : new Date(dto.startsAt)
    const nextEndsAt =
      dto.endsAt === undefined
        ? existing.endsAt
        : dto.endsAt === null
          ? null
          : new Date(dto.endsAt)

    if (existing.type === PromotionType.time_based) {
      if (!nextStartsAt || !nextEndsAt || nextStartsAt >= nextEndsAt) {
        throw new BadRequestException({
          success: false,
          code: 'INVALID_DATE_RANGE',
          message: 'Khuyến mãi theo thời gian yêu cầu ngày kết thúc sau ngày bắt đầu',
        })
      }
    } else if (nextStartsAt && nextEndsAt && nextStartsAt >= nextEndsAt) {
      throw new BadRequestException({
        success: false,
        code: 'INVALID_DATE_RANGE',
        message: 'Thời gian kết thúc phải sau thời gian bắt đầu',
      })
    }

    const nextDiscountType = dto.discountType ?? existing.discountType
    const nextDiscountValue =
      dto.discountValue !== undefined ? dto.discountValue : Number(existing.discountValue)

    if (
      existing.type === PromotionType.time_based &&
      nextDiscountType === PromotionDiscountType.percent &&
      (nextDiscountValue < 1 || nextDiscountValue > 100)
    ) {
      throw new BadRequestException({
        success: false,
        code: 'INVALID_DISCOUNT_VALUE',
        message: 'Phần trăm giảm giá phải nằm trong khoảng 1 đến 100',
      })
    }

    if (dto.code !== undefined && existing.type === PromotionType.promo_code) {
      const normalized = normalizePromoCode(dto.code)
      if (!isValidPromoCodeFormat(normalized)) {
        throw new BadRequestException({
          success: false,
          code: 'PROMO_CODE_INVALID_FORMAT',
          message: 'Mã khuyến mãi phải gồm đúng 6 ký tự chữ in hoa hoặc chữ số',
        })
      }
    }

    if (dto.assignedMemberId !== undefined && dto.assignedMemberId !== null) {
      await this.assertMemberExists(BigInt(dto.assignedMemberId))
    }

    const nextApplyAll = dto.applyToAllPackages ?? existing.applyToAllPackages
    let validatedPackageIds: bigint[] | undefined
    if (dto.packageIds !== undefined) {
      validatedPackageIds = await this.assertPackagesExist(dto.packageIds)
    }
    if (
      existing.type === PromotionType.time_based &&
      !nextApplyAll &&
      validatedPackageIds !== undefined &&
      validatedPackageIds.length === 0
    ) {
      throw new BadRequestException({
        success: false,
        code: 'PACKAGES_REQUIRED',
        message: 'Vui lòng chọn ít nhất 1 gói tập áp dụng',
      })
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      if (validatedPackageIds !== undefined) {
        await tx.promotionPackage.deleteMany({ where: { promotionId } })
        if (!nextApplyAll && validatedPackageIds.length > 0) {
          await tx.promotionPackage.createMany({
            data: validatedPackageIds.map((packageId) => ({ promotionId, packageId })),
            skipDuplicates: true,
          })
        }
      } else if (nextApplyAll && !existing.applyToAllPackages) {
        await tx.promotionPackage.deleteMany({ where: { promotionId } })
      }

      return tx.promotion.update({
        where: { promotionId },
        data: {
          ...(dto.name !== undefined ? { name: dto.name } : {}),
          ...(dto.description !== undefined ? { description: dto.description } : {}),
          ...(dto.code !== undefined && existing.type === PromotionType.promo_code
            ? { code: normalizePromoCode(dto.code) }
            : {}),
          ...(dto.discountType !== undefined && existing.type === PromotionType.time_based
            ? { discountType: dto.discountType }
            : {}),
          ...(dto.discountValue !== undefined && existing.type === PromotionType.time_based
            ? { discountValue: new Prisma.Decimal(dto.discountValue) }
            : {}),
          ...(dto.startsAt !== undefined ? { startsAt: nextStartsAt } : {}),
          ...(dto.endsAt !== undefined ? { endsAt: nextEndsAt } : {}),
          ...(dto.maxUses !== undefined ? { maxUses: dto.maxUses } : {}),
          ...(dto.assignedMemberId !== undefined
            ? {
                assignedMemberId:
                  dto.assignedMemberId === null ? null : BigInt(dto.assignedMemberId),
              }
            : {}),
          ...(dto.applyToAllPackages !== undefined ? { applyToAllPackages: nextApplyAll } : {}),
          ...(dto.status !== undefined ? { status: dto.status } : {}),
        },
        include: PROMOTION_INCLUDE,
      })
    })

    this.audit.log({
      actorUserId,
      action: 'promotion.update',
      resourceType: 'promotion',
      resourceId: promotionId.toString(),
      beforeData: {
        name: existing.name,
        status: existing.status,
        endsAt: existing.endsAt,
      } as unknown as Record<string, unknown>,
      afterData: {
        name: updated.name,
        status: updated.status,
        endsAt: updated.endsAt,
      } as unknown as Record<string, unknown>,
    })

    return { data: this.serializePromotion(updated) }
  }

  async updateStatus(promotionId: bigint, status: PromotionStatus, actorUserId: bigint) {
    const existing = await this.prisma.promotion.findFirst({
      where: { promotionId, deletedAt: null },
    })
    if (!existing) {
      throw new NotFoundException({
        success: false,
        code: 'NOT_FOUND',
        message: 'Khuyến mãi không tồn tại',
      })
    }

    const updated = await this.prisma.promotion.update({
      where: { promotionId },
      data: { status },
      include: PROMOTION_INCLUDE,
    })

    this.audit.log({
      actorUserId,
      action: 'promotion.status',
      resourceType: 'promotion',
      resourceId: promotionId.toString(),
      beforeData: { status: existing.status },
      afterData: { status },
    })

    return { data: this.serializePromotion(updated) }
  }

  async remove(promotionId: bigint, actorUserId: bigint) {
    const existing = await this.prisma.promotion.findFirst({
      where: { promotionId, deletedAt: null },
    })
    if (!existing) {
      throw new NotFoundException({
        success: false,
        code: 'NOT_FOUND',
        message: 'Khuyến mãi không tồn tại',
      })
    }

    await this.prisma.promotion.update({
      where: { promotionId },
      data: { deletedAt: new Date(), status: PromotionStatus.inactive },
    })

    this.audit.log({
      actorUserId,
      action: 'promotion.delete',
      resourceType: 'promotion',
      resourceId: promotionId.toString(),
      beforeData: { name: existing.name, code: existing.code, type: existing.type },
    })
  }

  async preview(dto: PreviewPromotionDto, caller: AuthenticatedUser) {
    const pkg = await this.prisma.package.findFirst({
      where: {
        packageId: BigInt(dto.packageId),
        status: PackageStatus.active,
        deletedAt: null,
      },
    })
    if (!pkg) {
      throw new NotFoundException({
        success: false,
        code: 'NOT_FOUND',
        message: 'Gói tập không tồn tại hoặc đã ngừng kinh doanh',
      })
    }

    let resolvedMemberId: bigint | null = null
    let hasPendingReferralOverride = false

    if (isOwnerOrStaff(caller)) {
      resolvedMemberId = dto.memberId ? BigInt(dto.memberId) : null
      if (dto.context === 'counter_register' && dto.referralCode?.trim()) {
        await this.referralReward.validateReferrerByCode(this.prisma, dto.referralCode)
        hasPendingReferralOverride = true
      }
    } else {
      if (dto.context === 'counter_register') {
        throw new ForbiddenException({
          success: false,
          code: 'FORBIDDEN',
          message: 'Không có quyền xem trước ngữ cảnh đăng ký tại quầy',
        })
      }
      const selfMemberId = await this.resolveCallerMemberId(caller)
      if (dto.memberId && BigInt(dto.memberId) !== selfMemberId) {
        throw new ForbiddenException({
          success: false,
          code: 'FORBIDDEN',
          message: 'Hội viên chỉ được tính giá khuyến mãi cho chính mình',
        })
      }
      resolvedMemberId = selfMemberId
    }

    const resolution = await this.pricing.previewDiscount({
      packageId: pkg.packageId,
      packagePrice: Number(pkg.price),
      context: dto.context,
      memberId: resolvedMemberId,
      promoCode: dto.promoCode,
      hasPendingReferralOverride,
    })

    return {
      data: {
        packageId: pkg.packageId.toString(),
        packageName: pkg.name,
        originalAmount: resolution.originalAmount,
        discountAmount: resolution.discountAmount,
        finalAmount: resolution.finalAmount,
        appliedDiscountType: resolution.appliedDiscountType,
        promotionId: resolution.promotionId?.toString() ?? null,
        promotionName: resolution.promotionName,
        appliedPromoCode: resolution.appliedPromoCode,
        referralId: resolution.referralId?.toString() ?? null,
      },
    }
  }

  async getMyPromotions(caller: AuthenticatedUser) {
    const memberId = await this.resolveCallerMemberId(caller)
    const now = new Date()

    const [member, myCodes, successfulReferralsCount, pendingReferral, priorSuccessPayments, activeTimePromos] =
      await Promise.all([
        this.prisma.member.findFirst({
          where: { memberId, deletedAt: null },
          select: { memberId: true, memberCode: true },
        }),
        this.prisma.promotion.findMany({
          where: {
            type: PromotionType.promo_code,
            assignedMemberId: memberId,
            deletedAt: null,
          },
          include: PROMOTION_INCLUDE,
          orderBy: [{ createdAt: 'desc' }, { promotionId: 'desc' }],
        }),
        this.prisma.referral.count({
          where: { referrerMemberId: memberId, status: ReferralStatus.rewarded },
        }),
        this.prisma.referral.findFirst({
          where: { referredMemberId: memberId, status: ReferralStatus.pending },
          select: { referralId: true },
        }),
        this.prisma.payment.count({
          where: { memberId, status: PaymentStatus.success },
        }),
        this.prisma.promotion.findMany({
          where: {
            type: PromotionType.time_based,
            status: PromotionStatus.active,
            deletedAt: null,
            startsAt: { lte: now },
            endsAt: { gte: now },
          },
          include: PROMOTION_INCLUDE,
          orderBy: { endsAt: 'asc' },
        }),
      ])

    if (!member) {
      throw new NotFoundException({
        success: false,
        code: 'MEMBER_PROFILE_NOT_FOUND',
        message: 'Không tìm thấy hồ sơ hội viên',
      })
    }

    return {
      data: {
        memberCode: member.memberCode,
        successfulReferralsCount,
        hasPendingReferralDiscount: Boolean(pendingReferral) && priorSuccessPayments === 0,
        myCodes: myCodes.map((p) => this.serializePromotion(p)),
        activeTimePromotions: activeTimePromos.map((p) => this.serializePromotion(p)),
      },
    }
  }

  private async createTimeBased(dto: CreatePromotionDto, actorUserId: bigint) {
    if (!dto.startsAt || !dto.endsAt) {
      throw new BadRequestException({
        success: false,
        code: 'INVALID_DATE_RANGE',
        message: 'Khuyến mãi theo thời gian cần ngày bắt đầu và ngày kết thúc',
      })
    }
    const startsAt = new Date(dto.startsAt)
    const endsAt = new Date(dto.endsAt)
    if (startsAt >= endsAt) {
      throw new BadRequestException({
        success: false,
        code: 'INVALID_DATE_RANGE',
        message: 'Ngày kết thúc phải sau ngày bắt đầu',
      })
    }
    if (!dto.discountType || dto.discountValue === undefined) {
      throw new BadRequestException({
        success: false,
        code: 'INVALID_DISCOUNT_VALUE',
        message: 'Vui lòng nhập hình thức và giá trị giảm giá',
      })
    }
    if (
      dto.discountType === PromotionDiscountType.percent &&
      (dto.discountValue < 1 || dto.discountValue > 100)
    ) {
      throw new BadRequestException({
        success: false,
        code: 'INVALID_DISCOUNT_VALUE',
        message: 'Phần trăm giảm giá phải nằm trong khoảng 1 đến 100',
      })
    }

    const applyToAllPackages = dto.applyToAllPackages ?? true
    const packageIds = applyToAllPackages ? [] : await this.assertPackagesExist(dto.packageIds ?? [])
    if (!applyToAllPackages && packageIds.length === 0) {
      throw new BadRequestException({
        success: false,
        code: 'PACKAGES_REQUIRED',
        message: 'Vui lòng chọn ít nhất 1 gói tập áp dụng',
      })
    }

    const created = await this.prisma.promotion.create({
      data: {
        name: dto.name,
        description: dto.description ?? null,
        type: PromotionType.time_based,
        source: PromotionSource.manual,
        code: null,
        discountType: dto.discountType,
        discountValue: new Prisma.Decimal(dto.discountValue),
        startsAt,
        endsAt,
        maxUses: null,
        assignedMemberId: null,
        applyToAllPackages,
        status: dto.status ?? PromotionStatus.active,
        createdByUserId: actorUserId,
        ...(packageIds.length > 0
          ? {
              packages: {
                create: packageIds.map((packageId) => ({ packageId })),
              },
            }
          : {}),
      },
      include: PROMOTION_INCLUDE,
    })

    this.audit.log({
      actorUserId,
      action: 'promotion.create',
      resourceType: 'promotion',
      resourceId: created.promotionId.toString(),
      afterData: { type: created.type, name: created.name, discountType: created.discountType },
    })

    return { data: this.serializePromotion(created) }
  }

  private async createPromoCode(dto: CreatePromotionDto, actorUserId: bigint) {
    let code = dto.code ? normalizePromoCode(dto.code) : ''
    if (!code && dto.autoGenerateCode) {
      code = await this.generateUniqueManualCode()
    }
    if (!isValidPromoCodeFormat(code)) {
      throw new BadRequestException({
        success: false,
        code: 'PROMO_CODE_INVALID_FORMAT',
        message: 'Mã khuyến mãi phải gồm đúng 6 ký tự chữ in hoa hoặc chữ số',
      })
    }

    const startsAt = dto.startsAt ? new Date(dto.startsAt) : null
    const endsAt = dto.endsAt ? new Date(dto.endsAt) : null
    if (startsAt && endsAt && startsAt >= endsAt) {
      throw new BadRequestException({
        success: false,
        code: 'INVALID_DATE_RANGE',
        message: 'Ngày kết thúc phải sau ngày bắt đầu',
      })
    }

    let assignedMemberId: bigint | null = null
    if (dto.assignedMemberId !== undefined && dto.assignedMemberId !== null) {
      assignedMemberId = BigInt(dto.assignedMemberId)
      await this.assertMemberExists(assignedMemberId)
    }

    const created = await this.prisma.promotion.create({
      data: {
        name: dto.name,
        description: dto.description ?? null,
        type: PromotionType.promo_code,
        source: PromotionSource.manual,
        code,
        discountType: PromotionDiscountType.percent,
        discountValue: new Prisma.Decimal(100),
        startsAt,
        endsAt,
        maxUses: dto.maxUses ?? 1,
        assignedMemberId,
        applyToAllPackages: true,
        status: dto.status ?? PromotionStatus.active,
        createdByUserId: actorUserId,
      },
      include: PROMOTION_INCLUDE,
    })

    this.audit.log({
      actorUserId,
      action: 'promotion.create',
      resourceType: 'promotion',
      resourceId: created.promotionId.toString(),
      afterData: { type: created.type, code: created.code, maxUses: created.maxUses },
    })

    return { data: this.serializePromotion(created) }
  }

  private async generateUniqueManualCode(): Promise<string> {
    for (let attempt = 0; attempt < 15; attempt++) {
      const candidate = generatePromoCode6()
      const existing = await this.prisma.promotion.findFirst({
        where: { code: candidate },
        select: { promotionId: true },
      })
      if (!existing) return candidate
    }
    throw new InternalServerErrorException({
      success: false,
      code: 'PROMO_CODE_GENERATION_FAILED',
      message: 'Không thể tạo mã khuyến mãi ngẫu nhiên',
    })
  }

  private async assertMemberExists(memberId: bigint): Promise<void> {
    const member = await this.prisma.member.findFirst({
      where: { memberId, deletedAt: null },
      select: { memberId: true },
    })
    if (!member) {
      throw new BadRequestException({
        success: false,
        code: 'MEMBER_NOT_FOUND',
        message: 'Hội viên được gắn mã không tồn tại',
      })
    }
  }

  private async assertPackagesExist(packageIds: number[]): Promise<bigint[]> {
    const uniqueIds = Array.from(new Set(packageIds)).map((id) => BigInt(id))
    if (uniqueIds.length === 0) return []
    const found = await this.prisma.package.findMany({
      where: { packageId: { in: uniqueIds }, deletedAt: null },
      select: { packageId: true },
    })
    if (found.length !== uniqueIds.length) {
      throw new BadRequestException({
        success: false,
        code: 'PACKAGE_NOT_FOUND',
        message: 'Một hoặc nhiều gói tập được chọn không tồn tại',
      })
    }
    return uniqueIds
  }

  private async resolveCallerMemberId(caller: AuthenticatedUser): Promise<bigint> {
    if (caller.memberId) return caller.memberId
    const member = await this.prisma.member.findFirst({
      where: { userId: caller.userId, deletedAt: null },
      select: { memberId: true },
    })
    if (!member) {
      throw new ForbiddenException({
        success: false,
        code: 'MEMBER_PROFILE_NOT_FOUND',
        message: 'Không tìm thấy hồ sơ hội viên',
      })
    }
    return member.memberId
  }

  private serializePromotion(promo: PromotionWithRelations) {
    return {
      promotionId: promo.promotionId.toString(),
      name: promo.name,
      description: promo.description,
      type: promo.type,
      source: promo.source,
      code: promo.code,
      discountType: promo.discountType,
      discountValue: promo.discountValue.toFixed(2),
      startsAt: promo.startsAt,
      endsAt: promo.endsAt,
      maxUses: promo.maxUses,
      usedCount: promo.usedCount,
      assignedMemberId: promo.assignedMemberId?.toString() ?? null,
      assignedMember: promo.assignedMember
        ? {
            memberId: promo.assignedMember.memberId.toString(),
            memberCode: promo.assignedMember.memberCode,
            fullName: promo.assignedMember.user.fullName,
          }
        : null,
      applyToAllPackages: promo.applyToAllPackages,
      packages: promo.packages.map((link) => ({
        packageId: link.package.packageId.toString(),
        packageCode: link.package.packageCode,
        name: link.package.name,
      })),
      status: promo.status,
      createdAt: promo.createdAt,
      updatedAt: promo.updatedAt,
    }
  }
}

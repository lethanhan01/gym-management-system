import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common'
import {
  NutritionAssignmentStatus,
  NutritionGoalType,
  NutritionPlanStatus,
  NutritionScheduleMode,
  Prisma,
} from '@prisma/client'
import { AuthenticatedUser } from '../auth/types/jwt-payload.interface'
import { ChatGateway } from '../chat/chat.gateway'
import { ChatService } from '../chat/chat.service'
import { ChatMessageResponseDto } from '../chat/dto'
import { AuditService } from '../common/audit/audit.service'
import {
  LineDeliveryStatus,
  LineMessagingService,
} from '../line-messaging/line-messaging.service'
import { getFlexLocales } from '../line-messaging/line-flex-locales'
import { NotificationsService } from '../notifications/notifications.service'
import { PrismaService } from '../prisma/prisma.service'
import { AssignNutritionPlanDto } from './dto/assign-nutrition-plan.dto'
import { CopyNutritionDayDto } from './dto/copy-nutrition-day.dto'
import { CreateNutritionPlanDto } from './dto/create-nutrition-plan.dto'
import { SendNutritionConsultationDto } from './dto/send-nutrition-consultation.dto'
import { UpdateNutritionPlanDto } from './dto/update-nutrition-plan.dto'
import {
  CreateNutritionMealDto,
  NutritionMealItemInputDto,
  UpdateNutritionMealDto,
  UpdateNutritionMealItemDto,
} from './dto/upsert-nutrition-meal.dto'
import { getVietnamDateContext } from './nutrition-meal-reminder.scheduler'
import {
  PresentedNutritionAssignment,
  PresentedNutritionMeal,
  PresentedNutritionMealItem,
  PresentedNutritionPlan,
  buildMealPortionSummary,
  deriveMealNameFromItems,
  presentNutritionAssignment,
  presentNutritionMeal,
  presentNutritionMealItem,
  presentNutritionPlan,
} from './nutrition-plans.presenter'

const MEAL_ITEMS_INCLUDE = {
  items: {
    where: { deletedAt: null },
    orderBy: [{ orderIndex: 'asc' }, { itemId: 'asc' }],
  },
} satisfies Prisma.NutritionPlanMealInclude

const PLAN_DETAIL_INCLUDE = {
  meals: {
    where: { deletedAt: null },
    orderBy: [{ dayOfWeek: 'asc' }, { orderIndex: 'asc' }, { mealId: 'asc' }],
    include: MEAL_ITEMS_INCLUDE,
  },
  _count: {
    select: {
      assignments: {
        where: { status: NutritionAssignmentStatus.active },
      },
    },
  },
} satisfies Prisma.NutritionPlanInclude

@Injectable()
export class NutritionPlansService {
  private readonly logger = new Logger(NutritionPlansService.name)

  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly notifications: NotificationsService,
    private readonly lineMessaging: LineMessagingService,
    private readonly chatService: ChatService,
    private readonly chatGateway: ChatGateway
  ) {}

  async findAll(caller: AuthenticatedUser): Promise<PresentedNutritionPlan[]> {
    const where: Prisma.NutritionPlanWhereInput = { deletedAt: null }

    if (this.isMemberOnly(caller)) {
      throw new ForbiddenException({
        success: false,
        code: 'FORBIDDEN',
        message: 'Hoi vien vui long xem giao an dinh duong qua danh sach duoc gan',
      })
    }

    if (this.isTrainerOnly(caller)) {
      const staffId = await this.resolveCallerStaffId(caller)
      if (!staffId) {
        throw new ForbiddenException({
          success: false,
          code: 'FORBIDDEN',
          message: 'Khong tim thay ho so huan luyen vien',
        })
      }
      where.creatorStaffId = staffId
    }

    const plans = await this.prisma.nutritionPlan.findMany({
      where,
      include: PLAN_DETAIL_INCLUDE,
      orderBy: [{ updatedAt: 'desc' }, { planId: 'desc' }],
    })

    return plans.map(presentNutritionPlan)
  }

  async findOne(planId: bigint, caller: AuthenticatedUser): Promise<PresentedNutritionPlan> {
    const plan = await this.getPlanOrThrow(planId)

    if (this.isMemberOnly(caller)) {
      const memberId = await this.resolveCallerMemberId(caller)
      if (!memberId) {
        throw new ForbiddenException({
          success: false,
          code: 'FORBIDDEN',
          message: 'Khong tim thay ho so hoi vien',
        })
      }
      const assignment = await this.prisma.memberNutritionPlan.findFirst({
        where: { memberId, planId },
        select: { assignmentId: true },
      })
      if (!assignment) {
        throw new ForbiddenException({
          success: false,
          code: 'FORBIDDEN',
          message: 'Ban khong co quyen xem giao an dinh duong nay',
        })
      }
    } else if (this.isTrainerOnly(caller)) {
      const staffId = await this.resolveCallerStaffId(caller)
      if (!staffId || plan.creatorStaffId !== staffId) {
        throw new ForbiddenException({
          success: false,
          code: 'FORBIDDEN',
          message: 'Ban khong co quyen xem giao an dinh duong nay',
        })
      }
    }

    return presentNutritionPlan(plan)
  }

  async create(
    dto: CreateNutritionPlanDto,
    caller: AuthenticatedUser
  ): Promise<PresentedNutritionPlan> {
    const creatorStaffId = await this.resolveCallerStaffId(caller)
    if (this.isTrainerOnly(caller) && !creatorStaffId) {
      throw new ForbiddenException({
        success: false,
        code: 'FORBIDDEN',
        message: 'Khong tim thay ho so huan luyen vien',
      })
    }

    const created = await this.prisma.nutritionPlan.create({
      data: {
        creatorStaffId,
        name: dto.name.trim(),
        description: dto.description?.trim() || null,
        goalType: dto.goalType ?? NutritionGoalType.maintenance,
        scheduleMode: dto.scheduleMode ?? NutritionScheduleMode.daily,
        targetCalories: dto.targetCalories ?? null,
        targetProteinG: dto.targetProteinG ?? null,
        targetCarbsG: dto.targetCarbsG ?? null,
        targetFatG: dto.targetFatG ?? null,
        targetWaterMl: dto.targetWaterMl ?? null,
        status: NutritionPlanStatus.draft,
      },
      include: PLAN_DETAIL_INCLUDE,
    })

    await this.audit.log({
      actorUserId: caller.userId,
      action: 'nutrition_plan.create',
      resourceType: 'nutrition_plan',
      resourceId: created.planId.toString(),
      afterData: {
        planId: created.planId.toString(),
        name: created.name,
        goalType: created.goalType,
        scheduleMode: created.scheduleMode,
      },
    })

    return presentNutritionPlan(created)
  }

  async update(
    planId: bigint,
    dto: UpdateNutritionPlanDto,
    caller: AuthenticatedUser
  ): Promise<PresentedNutritionPlan> {
    const plan = await this.getPlanOrThrow(planId)
    await this.assertCanMutatePlan(plan, caller)

    const hasMetadataChanges =
      dto.name !== undefined ||
      dto.description !== undefined ||
      dto.goalType !== undefined ||
      dto.scheduleMode !== undefined ||
      dto.targetCalories !== undefined ||
      dto.targetProteinG !== undefined ||
      dto.targetCarbsG !== undefined ||
      dto.targetFatG !== undefined ||
      dto.targetWaterMl !== undefined

    if (plan.status !== NutritionPlanStatus.draft && hasMetadataChanges) {
      throw new ConflictException({
        success: false,
        code: 'NUTRITION_PLAN_IMMUTABLE',
        message: 'Giao an da kich hoat hoac luu tru khong the chinh sua noi dung. Hay nhan ban de tao ban nhap moi.',
      })
    }

    if (
      dto.scheduleMode !== undefined &&
      dto.scheduleMode !== plan.scheduleMode &&
      plan.meals.length > 0
    ) {
      throw new BadRequestException({
        success: false,
        code: 'SCHEDULE_MODE_LOCKED',
        message: 'Khong the doi che do lich khi giao an da co bua an',
      })
    }

    if (dto.status !== undefined && dto.status !== plan.status) {
      this.assertValidStatusTransition(plan.status, dto.status)

      if (dto.status === NutritionPlanStatus.active && plan.meals.length === 0) {
        throw new BadRequestException({
          success: false,
          code: 'NUTRITION_PLAN_EMPTY',
          message: 'Giao an dinh duong can co it nhat 1 bua an truoc khi kich hoat',
        })
      }

      if (dto.status === NutritionPlanStatus.archived) {
        await this.assertNoActiveAssignment(planId)
      }
    }

    const updated = await this.prisma.nutritionPlan.update({
      where: { planId },
      data: {
        ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
        ...(dto.description !== undefined
          ? { description: dto.description ? dto.description.trim() : null }
          : {}),
        ...(dto.goalType !== undefined ? { goalType: dto.goalType } : {}),
        ...(dto.scheduleMode !== undefined ? { scheduleMode: dto.scheduleMode } : {}),
        ...(dto.targetCalories !== undefined ? { targetCalories: dto.targetCalories } : {}),
        ...(dto.targetProteinG !== undefined ? { targetProteinG: dto.targetProteinG } : {}),
        ...(dto.targetCarbsG !== undefined ? { targetCarbsG: dto.targetCarbsG } : {}),
        ...(dto.targetFatG !== undefined ? { targetFatG: dto.targetFatG } : {}),
        ...(dto.targetWaterMl !== undefined ? { targetWaterMl: dto.targetWaterMl } : {}),
        ...(dto.status !== undefined ? { status: dto.status } : {}),
      },
      include: PLAN_DETAIL_INCLUDE,
    })

    await this.audit.log({
      actorUserId: caller.userId,
      action: 'nutrition_plan.update',
      resourceType: 'nutrition_plan',
      resourceId: planId.toString(),
      beforeData: { name: plan.name, status: plan.status, scheduleMode: plan.scheduleMode },
      afterData: {
        name: updated.name,
        status: updated.status,
        scheduleMode: updated.scheduleMode,
      },
    })

    return presentNutritionPlan(updated)
  }

  async duplicate(
    planId: bigint,
    caller: AuthenticatedUser
  ): Promise<PresentedNutritionPlan> {
    const source = await this.getPlanOrThrow(planId)
    await this.assertCanMutatePlan(source, caller)

    const creatorStaffId = await this.resolveCallerStaffId(caller)
    if (this.isTrainerOnly(caller) && !creatorStaffId) {
      throw new ForbiddenException({
        success: false,
        code: 'FORBIDDEN',
        message: 'Khong tim thay ho so huan luyen vien',
      })
    }

    const suffix = ' (Bản sao)'
    const maxBaseLength = 120 - suffix.length
    const baseName =
      source.name.length > maxBaseLength
        ? source.name.slice(0, maxBaseLength).trimEnd()
        : source.name
    const copyName = `${baseName}${suffix}`

    const cloned = await this.prisma.$transaction(async (tx) => {
      const createdPlan = await tx.nutritionPlan.create({
        data: {
          creatorStaffId,
          name: copyName,
          description: source.description,
          goalType: source.goalType,
          scheduleMode: source.scheduleMode,
          targetCalories: source.targetCalories,
          targetProteinG: source.targetProteinG,
          targetCarbsG: source.targetCarbsG,
          targetFatG: source.targetFatG,
          targetWaterMl: source.targetWaterMl,
          status: NutritionPlanStatus.draft,
        },
      })

      for (const meal of source.meals) {
        const clonedItems = (meal.items ?? []).map((item, idx) => ({
          orderIndex: item.orderIndex ?? idx + 1,
          foodName: item.foodName,
          quantity: item.quantity,
          unit: item.unit,
        }))

        await tx.nutritionPlanMeal.create({
          data: {
            planId: createdPlan.planId,
            dayOfWeek: meal.dayOfWeek,
            mealType: meal.mealType,
            orderIndex: meal.orderIndex,
            name: meal.name,
            portion: meal.portion,
            calories: meal.calories,
            proteinG: meal.proteinG,
            carbsG: meal.carbsG,
            fatG: meal.fatG,
            notes: meal.notes,
            ...(clonedItems.length > 0 ? { items: { create: clonedItems } } : {}),
          },
        })
      }

      return tx.nutritionPlan.findUniqueOrThrow({
        where: { planId: createdPlan.planId },
        include: PLAN_DETAIL_INCLUDE,
      })
    })

    await this.audit.log({
      actorUserId: caller.userId,
      action: 'nutrition_plan.duplicate',
      resourceType: 'nutrition_plan',
      resourceId: cloned.planId.toString(),
      afterData: {
        sourcePlanId: source.planId.toString(),
        newPlanId: cloned.planId.toString(),
        mealCount: source.meals.length,
      },
    })

    return presentNutritionPlan(cloned)
  }

  async softDelete(planId: bigint, caller: AuthenticatedUser): Promise<void> {
    const plan = await this.getPlanOrThrow(planId)
    await this.assertCanMutatePlan(plan, caller)
    await this.assertNoActiveAssignment(planId)

    await this.prisma.nutritionPlan.update({
      where: { planId },
      data: { deletedAt: new Date() },
    })

    await this.audit.log({
      actorUserId: caller.userId,
      action: 'nutrition_plan.delete',
      resourceType: 'nutrition_plan',
      resourceId: planId.toString(),
      afterData: { planId: planId.toString() },
    })
  }

  async addMeal(
    planId: bigint,
    dto: CreateNutritionMealDto,
    caller: AuthenticatedUser
  ): Promise<PresentedNutritionMeal> {
    const plan = await this.getPlanOrThrow(planId)
    await this.assertCanMutatePlan(plan, caller)
    this.assertPlanDraft(plan.status)

    const dayOfWeek = this.validateMealDayOfWeek(plan.scheduleMode, dto.dayOfWeek)
    const normalizedItems = this.normalizeMealItemsInput(dto.items)
    const explicitName = dto.name?.trim() ?? ''
    const resolvedName = explicitName || deriveMealNameFromItems(normalizedItems)

    if (!resolvedName) {
      throw new BadRequestException({
        success: false,
        code: 'VALIDATION_ERROR',
        message: 'Vui long nhap it nhat 1 dong thuc pham hoac ten bua an',
      })
    }

    const resolvedPortion =
      normalizedItems.length > 0
        ? buildMealPortionSummary(normalizedItems)
        : (dto.portion?.trim() || null)

    const sameBucketMeals = plan.meals.filter((m) => m.dayOfWeek === dayOfWeek)
    const maxOrder = sameBucketMeals.reduce((max, m) => Math.max(max, m.orderIndex), 0)

    const created = await this.prisma.nutritionPlanMeal.create({
      data: {
        planId,
        dayOfWeek,
        mealType: dto.mealType,
        orderIndex: dto.orderIndex ?? maxOrder + 1,
        name: resolvedName,
        portion: resolvedPortion,
        calories: dto.calories ?? null,
        proteinG: dto.proteinG ?? null,
        carbsG: dto.carbsG ?? null,
        fatG: dto.fatG ?? null,
        notes: dto.notes?.trim() || null,
        ...(normalizedItems.length > 0 ? { items: { create: normalizedItems } } : {}),
      },
      include: MEAL_ITEMS_INCLUDE,
    })

    return presentNutritionMeal(created)
  }

  async updateMeal(
    planId: bigint,
    mealId: bigint,
    dto: UpdateNutritionMealDto,
    caller: AuthenticatedUser
  ): Promise<PresentedNutritionMeal> {
    const meal = await this.prisma.nutritionPlanMeal.findFirst({
      where: { mealId, planId, deletedAt: null },
      include: { plan: true, ...MEAL_ITEMS_INCLUDE },
    })
    if (!meal || meal.plan.deletedAt) {
      throw new NotFoundException({
        success: false,
        code: 'NOT_FOUND',
        message: 'Bua an khong ton tai',
      })
    }

    await this.assertCanMutatePlan(meal.plan, caller)
    this.assertPlanDraft(meal.plan.status)

    const nextDayOfWeek =
      dto.dayOfWeek !== undefined
        ? this.validateMealDayOfWeek(meal.plan.scheduleMode, dto.dayOfWeek)
        : undefined

    const hasItemsPayload = dto.items !== undefined
    const normalizedItems = hasItemsPayload ? this.normalizeMealItemsInput(dto.items) : null
    if (hasItemsPayload && normalizedItems && normalizedItems.length === 0) {
      const candidateName = dto.name !== undefined ? dto.name.trim() : meal.name.trim()
      if (!candidateName) {
        throw new BadRequestException({
          success: false,
          code: 'VALIDATION_ERROR',
          message: 'Bua an can co it nhat 1 dong thuc pham hoac ten bua an',
        })
      }
    }

    let nextName: string | undefined
    if (dto.name !== undefined) {
      const trimmedName = dto.name.trim()
      if (trimmedName) {
        nextName = trimmedName
      } else {
        const sourceItems = normalizedItems ?? meal.items.map((item) => ({ foodName: item.foodName }))
        const derived = deriveMealNameFromItems(sourceItems)
        if (!derived) {
          throw new BadRequestException({
            success: false,
            code: 'VALIDATION_ERROR',
            message: 'Vui long nhap ten bua an hoac it nhat 1 dong thuc pham',
          })
        }
        nextName = derived
      }
    }

    const nextPortion =
      normalizedItems !== null
        ? buildMealPortionSummary(normalizedItems)
        : dto.portion !== undefined
          ? (dto.portion ? dto.portion.trim() : null)
          : undefined

    const updated = await this.prisma.$transaction(async (tx) => {
      if (normalizedItems !== null) {
        await tx.nutritionPlanMealItem.updateMany({
          where: { mealId, deletedAt: null },
          data: { deletedAt: new Date() },
        })
        if (normalizedItems.length > 0) {
          await tx.nutritionPlanMealItem.createMany({
            data: normalizedItems.map((item) => ({
              mealId,
              orderIndex: item.orderIndex,
              foodName: item.foodName,
              quantity: item.quantity,
              unit: item.unit,
            })),
          })
        }
      }

      return tx.nutritionPlanMeal.update({
        where: { mealId },
        data: {
          ...(nextDayOfWeek !== undefined ? { dayOfWeek: nextDayOfWeek } : {}),
          ...(dto.mealType !== undefined ? { mealType: dto.mealType } : {}),
          ...(dto.orderIndex !== undefined ? { orderIndex: dto.orderIndex } : {}),
          ...(nextName !== undefined ? { name: nextName } : {}),
          ...(nextPortion !== undefined ? { portion: nextPortion } : {}),
          ...(dto.calories !== undefined ? { calories: dto.calories } : {}),
          ...(dto.proteinG !== undefined ? { proteinG: dto.proteinG } : {}),
          ...(dto.carbsG !== undefined ? { carbsG: dto.carbsG } : {}),
          ...(dto.fatG !== undefined ? { fatG: dto.fatG } : {}),
          ...(dto.notes !== undefined ? { notes: dto.notes ? dto.notes.trim() : null } : {}),
        },
        include: MEAL_ITEMS_INCLUDE,
      })
    })

    return presentNutritionMeal(updated)
  }

  async deleteMeal(
    planId: bigint,
    mealId: bigint,
    caller: AuthenticatedUser
  ): Promise<void> {
    const meal = await this.prisma.nutritionPlanMeal.findFirst({
      where: { mealId, planId, deletedAt: null },
      include: { plan: true },
    })
    if (!meal || meal.plan.deletedAt) {
      throw new NotFoundException({
        success: false,
        code: 'NOT_FOUND',
        message: 'Bua an khong ton tai',
      })
    }

    await this.assertCanMutatePlan(meal.plan, caller)
    this.assertPlanDraft(meal.plan.status)

    await this.prisma.nutritionPlanMeal.update({
      where: { mealId },
      data: { deletedAt: new Date() },
    })
  }

  /**
   * Thêm nhanh 1 dòng thực phẩm trực tiếp vào bữa ăn (chỉ khi giáo án ở trạng thái draft)
   */
  async addMealItem(
    planId: bigint,
    mealId: bigint,
    dto: NutritionMealItemInputDto,
    caller: AuthenticatedUser
  ): Promise<PresentedNutritionMealItem> {
    const meal = await this.prisma.nutritionPlanMeal.findFirst({
      where: { mealId, planId, deletedAt: null },
      include: { plan: true, ...MEAL_ITEMS_INCLUDE },
    })
    if (!meal || meal.plan.deletedAt) {
      throw new NotFoundException({
        success: false,
        code: 'NOT_FOUND',
        message: 'Bua an khong ton tai',
      })
    }

    await this.assertCanMutatePlan(meal.plan, caller)
    this.assertPlanDraft(meal.plan.status)

    const foodName = dto.foodName.trim()
    const unit = dto.unit.trim()
    if (!foodName || !unit) {
      throw new BadRequestException({
        success: false,
        code: 'VALIDATION_ERROR',
        message: 'Ten thuc pham va don vi khong duoc de trong',
      })
    }

    const maxOrder = meal.items.reduce((max, item) => Math.max(max, item.orderIndex), 0)
    const nextOrderIndex = dto.orderIndex ?? maxOrder + 1

    const created = await this.prisma.$transaction(async (tx) => {
      const item = await tx.nutritionPlanMealItem.create({
        data: {
          mealId,
          orderIndex: nextOrderIndex,
          foodName,
          quantity: dto.quantity,
          unit,
        },
      })

      await this.syncMealPortionFromItemsTx(tx, mealId)
      return item
    })

    return presentNutritionMealItem(created)
  }

  /**
   * Sửa nhanh 1 dòng thực phẩm trong bữa ăn (chỉ khi draft)
   */
  async updateMealItem(
    planId: bigint,
    mealId: bigint,
    itemId: bigint,
    dto: UpdateNutritionMealItemDto,
    caller: AuthenticatedUser
  ): Promise<PresentedNutritionMealItem> {
    const existing = await this.prisma.nutritionPlanMealItem.findFirst({
      where: { itemId, mealId, deletedAt: null },
      include: { meal: { include: { plan: true } } },
    })
    if (!existing || existing.meal.deletedAt || existing.meal.planId !== planId || existing.meal.plan.deletedAt) {
      throw new NotFoundException({
        success: false,
        code: 'NOT_FOUND',
        message: 'Dong thuc pham khong ton tai',
      })
    }

    await this.assertCanMutatePlan(existing.meal.plan, caller)
    this.assertPlanDraft(existing.meal.plan.status)

    const foodName = dto.foodName !== undefined ? dto.foodName.trim() : undefined
    const unit = dto.unit !== undefined ? dto.unit.trim() : undefined
    if ((foodName !== undefined && !foodName) || (unit !== undefined && !unit)) {
      throw new BadRequestException({
        success: false,
        code: 'VALIDATION_ERROR',
        message: 'Ten thuc pham va don vi khong duoc de trong',
      })
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const item = await tx.nutritionPlanMealItem.update({
        where: { itemId },
        data: {
          ...(foodName !== undefined ? { foodName } : {}),
          ...(dto.quantity !== undefined ? { quantity: dto.quantity } : {}),
          ...(unit !== undefined ? { unit } : {}),
          ...(dto.orderIndex !== undefined ? { orderIndex: dto.orderIndex } : {}),
        },
      })

      await this.syncMealPortionFromItemsTx(tx, mealId)
      return item
    })

    return presentNutritionMealItem(updated)
  }

  /**
   * Xóa mềm 1 dòng thực phẩm trong bữa ăn và đồng bộ lại chuỗi portion tóm tắt
   */
  async deleteMealItem(
    planId: bigint,
    mealId: bigint,
    itemId: bigint,
    caller: AuthenticatedUser
  ): Promise<void> {
    const existing = await this.prisma.nutritionPlanMealItem.findFirst({
      where: { itemId, mealId, deletedAt: null },
      include: { meal: { include: { plan: true } } },
    })
    if (!existing || existing.meal.deletedAt || existing.meal.planId !== planId || existing.meal.plan.deletedAt) {
      throw new NotFoundException({
        success: false,
        code: 'NOT_FOUND',
        message: 'Dong thuc pham khong ton tai',
      })
    }

    await this.assertCanMutatePlan(existing.meal.plan, caller)
    this.assertPlanDraft(existing.meal.plan.status)

    await this.prisma.$transaction(async (tx) => {
      await tx.nutritionPlanMealItem.update({
        where: { itemId },
        data: { deletedAt: new Date() },
      })
      await this.syncMealPortionFromItemsTx(tx, mealId)
    })
  }

  /**
   * Sao chép toàn bộ bữa ăn + dòng thực phẩm từ 1 ngày nguồn sang nhiều ngày đích (ghi đè ngày đích, chỉ cho weekly/draft)
   */
  async copyDay(
    planId: bigint,
    sourceDay: number,
    dto: CopyNutritionDayDto,
    caller: AuthenticatedUser
  ): Promise<PresentedNutritionPlan> {
    const plan = await this.getPlanOrThrow(planId)
    await this.assertCanMutatePlan(plan, caller)
    this.assertPlanDraft(plan.status)

    if (plan.scheduleMode !== NutritionScheduleMode.weekly) {
      throw new BadRequestException({
        success: false,
        code: 'INVALID_SCHEDULE_MODE',
        message: 'Chi ho tro sao chep ngay cho giao an che do theo tuan (weekly)',
      })
    }

    if (!Number.isInteger(sourceDay) || sourceDay < 1 || sourceDay > 7) {
      throw new BadRequestException({
        success: false,
        code: 'INVALID_DAY_OF_WEEK',
        message: 'Ngay nguon phai nam trong khoang tu 1 den 7',
      })
    }

    const uniqueTargets = Array.from(new Set(dto.targetDays))
      .filter((day) => day !== sourceDay)
      .sort((a, b) => a - b)

    if (uniqueTargets.length === 0) {
      throw new BadRequestException({
        success: false,
        code: 'VALIDATION_ERROR',
        message: 'Vui long chon it nhat 1 ngay dich khac ngay nguon',
      })
    }

    const sourceMeals = plan.meals.filter((meal) => meal.dayOfWeek === sourceDay)
    if (sourceMeals.length === 0) {
      throw new BadRequestException({
        success: false,
        code: 'SOURCE_DAY_EMPTY',
        message: 'Ngay nguon chua co bua an nao de sao chep',
      })
    }

    const updatedPlan = await this.prisma.$transaction(async (tx) => {
      // Ghi đè ngày đích bằng soft-delete toàn bộ bữa cũ trước khi clone
      await tx.nutritionPlanMeal.updateMany({
        where: {
          planId,
          dayOfWeek: { in: uniqueTargets },
          deletedAt: null,
        },
        data: { deletedAt: new Date() },
      })

      for (const targetDay of uniqueTargets) {
        for (const meal of sourceMeals) {
          const clonedItems = (meal.items ?? []).map((item, idx) => ({
            orderIndex: item.orderIndex ?? idx + 1,
            foodName: item.foodName,
            quantity: item.quantity,
            unit: item.unit,
          }))

          await tx.nutritionPlanMeal.create({
            data: {
              planId,
              dayOfWeek: targetDay,
              mealType: meal.mealType,
              orderIndex: meal.orderIndex,
              name: meal.name,
              portion: meal.portion,
              calories: meal.calories,
              proteinG: meal.proteinG,
              carbsG: meal.carbsG,
              fatG: meal.fatG,
              notes: meal.notes,
              ...(clonedItems.length > 0 ? { items: { create: clonedItems } } : {}),
            },
          })
        }
      }

      return tx.nutritionPlan.findUniqueOrThrow({
        where: { planId },
        include: PLAN_DETAIL_INCLUDE,
      })
    })

    await this.audit.log({
      actorUserId: caller.userId,
      action: 'nutrition_plan.copy_day',
      resourceType: 'nutrition_plan',
      resourceId: planId.toString(),
      afterData: {
        sourceDay,
        targetDays: uniqueTargets,
        copiedMealsPerDay: sourceMeals.length,
      },
    })

    return presentNutritionPlan(updatedPlan)
  }

  async listMemberAssignments(
    memberId: bigint,
    caller: AuthenticatedUser
  ): Promise<PresentedNutritionAssignment[]> {
    const member = await this.prisma.member.findFirst({
      where: { memberId, deletedAt: null },
      select: { memberId: true, primaryTrainerId: true },
    })
    if (!member) {
      throw new NotFoundException({
        success: false,
        code: 'NOT_FOUND',
        message: 'Hoi vien khong ton tai',
      })
    }

    if (this.isMemberOnly(caller)) {
      const callerMemberId = await this.resolveCallerMemberId(caller)
      if (!callerMemberId || callerMemberId !== memberId) {
        throw new ForbiddenException({
          success: false,
          code: 'FORBIDDEN',
          message: 'Khong co quyen xem giao an dinh duong cua hoi vien khac',
        })
      }
    } else if (this.isTrainerOnly(caller)) {
      const callerStaffId = await this.resolveCallerStaffId(caller)
      if (!callerStaffId || member.primaryTrainerId !== callerStaffId) {
        throw new ForbiddenException({
          success: false,
          code: 'TRAINER_NOT_ASSIGNED',
          message: 'Hoc vien khong thuoc pham vi quan ly cua trainer',
        })
      }
    }

    const assignments = await this.prisma.memberNutritionPlan.findMany({
      where: { memberId },
      orderBy: [{ createdAt: 'desc' }, { assignmentId: 'desc' }],
      take: 20,
      include: {
        assignedByStaff: {
          include: { user: { select: { fullName: true } } },
        },
        plan: {
          include: PLAN_DETAIL_INCLUDE,
        },
      },
    })

    return assignments.map(presentNutritionAssignment)
  }

  async assignPlan(
    memberId: bigint,
    dto: AssignNutritionPlanDto,
    caller: AuthenticatedUser,
    options?: { skipDispatch?: boolean }
  ): Promise<{
    assignment: PresentedNutritionAssignment
    lineDeliveryStatus: LineDeliveryStatus
  }> {
    const member = await this.prisma.member.findFirst({
      where: { memberId, deletedAt: null },
      select: { memberId: true, userId: true, primaryTrainerId: true },
    })
    if (!member) {
      throw new NotFoundException({
        success: false,
        code: 'NOT_FOUND',
        message: 'Hoi vien khong ton tai',
      })
    }

    const callerStaffId = await this.resolveCallerStaffId(caller)
    if (this.isTrainerOnly(caller)) {
      if (!callerStaffId || member.primaryTrainerId !== callerStaffId) {
        throw new ForbiddenException({
          success: false,
          code: 'TRAINER_NOT_ASSIGNED',
          message: 'Hoc vien khong thuoc pham vi quan ly cua trainer',
        })
      }
    }

    const plan = await this.getPlanOrThrow(BigInt(dto.planId))
    if (this.isTrainerOnly(caller) && plan.creatorStaffId !== callerStaffId) {
      throw new ForbiddenException({
        success: false,
        code: 'FORBIDDEN',
        message: 'Ban chi co the gan giao an dinh duong do minh tao',
      })
    }
    if (plan.status !== NutritionPlanStatus.active) {
      throw new BadRequestException({
        success: false,
        code: 'PLAN_NOT_ACTIVE',
        message: 'Chi co the gan giao an dinh duong dang kich hoat (active)',
      })
    }
    if (plan.meals.length === 0) {
      throw new BadRequestException({
        success: false,
        code: 'NUTRITION_PLAN_EMPTY',
        message: 'Giao an dinh duong can co it nhat 1 bua an',
      })
    }

    const startDate = this.parseDateOnly(dto.startDate)

    const result = await this.prisma.$transaction(async (tx) => {
      const lockedAssignments = await tx.$queryRaw<Array<{ assignmentId: bigint }>>`
        SELECT assignment_id AS "assignmentId"
        FROM member_nutrition_plans
        WHERE member_id = ${memberId} AND status = 'active'
        FOR UPDATE
      `

      const replacedAssignmentId = lockedAssignments[0]?.assignmentId ?? null
      if (lockedAssignments.length > 0) {
        await tx.memberNutritionPlan.updateMany({
          where: {
            assignmentId: { in: lockedAssignments.map((row) => row.assignmentId) },
          },
          data: {
            status: NutritionAssignmentStatus.replaced,
            endedAt: new Date(),
          },
        })
      }

      const created = await tx.memberNutritionPlan.create({
        data: {
          memberId,
          planId: plan.planId,
          assignedByStaffId: callerStaffId,
          startDate,
          status: NutritionAssignmentStatus.active,
          notes: dto.notes?.trim() || null,
        },
        include: {
          assignedByStaff: {
            include: { user: { select: { fullName: true } } },
          },
          plan: {
            include: PLAN_DETAIL_INCLUDE,
          },
        },
      })

      return { created, replacedAssignmentId }
    })

    await this.audit.log({
      actorUserId: caller.userId,
      action: 'nutrition_plan.assign',
      resourceType: 'nutrition_plan_assignment',
      resourceId: result.created.assignmentId.toString(),
      afterData: {
        assignmentId: result.created.assignmentId.toString(),
        memberId: memberId.toString(),
        planId: plan.planId.toString(),
        replacedAssignmentId: result.replacedAssignmentId?.toString() ?? null,
      },
    })

    let lineDeliveryStatus: LineDeliveryStatus = 'disabled'

    if (!options?.skipDispatch) {
      const trainerName = await this.resolveActorName(caller.userId)

      await this.notifications.safeNotifyUser(member.userId, {
        type: 'nutrition_plan.assigned',
        title: 'Giao an dinh duong moi',
        message: `PT ${trainerName} da gan giao an dinh duong "${plan.name}" cho ban.`,
        resourceType: 'nutrition_plan_assignment',
        resourceId: result.created.assignmentId.toString(),
        metadata: {
          planId: plan.planId.toString(),
          planName: plan.name,
          trainerName,
        },
        dedupeKey: `nutrition_plan:${result.created.assignmentId.toString()}:assigned`,
      })

      try {
        const flex = this.lineMessaging.buildNutritionPlanAssignedFlexMessage({
          mode: 'assigned',
          planName: plan.name,
          goalType: plan.goalType,
          trainerName,
          startDate,
          mealCount: plan.meals.length,
          macros: {
            calories: plan.targetCalories,
            proteinG: plan.targetProteinG,
            carbsG: plan.targetCarbsG,
            fatG: plan.targetFatG,
            waterMl: plan.targetWaterMl,
          },
          notes: dto.notes ?? null,
        })

        lineDeliveryStatus = await this.lineMessaging.safePushFlexToUser(
          member.userId,
          flex,
          'nutrition_plan.assigned'
        )

        // Quy tắc Q1 & Q6: chỉ ghi vào Chat khi người gán là primaryTrainer của học viên
        if (callerStaffId && member.primaryTrainerId === callerStaffId) {
          try {
            const chatMessage = await this.chatService.createFlexMessageForPrimaryPair({
              memberId,
              trainerStaffId: callerStaffId,
              senderUserId: caller.userId,
              flexMessage: flex,
            })
            if (chatMessage) {
              await this.chatGateway.broadcastNewMessage(chatMessage.conversationId, chatMessage)
            }
          } catch (error) {
            this.logger.warn(
              `Chat Flex dispatch failed for nutrition_plan.assigned: ${error instanceof Error ? error.message : String(error)}`
            )
          }
        }
      } catch (error) {
        // Quy tắc Q2: thiếu LINE_LIFF_URL khi không bật mock -> log warn & bỏ qua Flex
        this.logger.warn(
          `Skip NutritionPlan Flex sync (assignmentId=${result.created.assignmentId.toString()}): ${error instanceof Error ? error.message : String(error)}`
        )
      }
    }

    return {
      assignment: presentNutritionAssignment(result.created),
      lineDeliveryStatus,
    }
  }

  async unassignMember(assignmentId: bigint, caller: AuthenticatedUser): Promise<void> {
    const assignment = await this.prisma.memberNutritionPlan.findFirst({
      where: { assignmentId },
      include: {
        member: { select: { primaryTrainerId: true } },
        plan: { select: { creatorStaffId: true } },
      },
    })
    if (!assignment) {
      throw new NotFoundException({
        success: false,
        code: 'NOT_FOUND',
        message: 'Ban ghi gan giao an dinh duong khong ton tai',
      })
    }

    if (this.isTrainerOnly(caller)) {
      const callerStaffId = await this.resolveCallerStaffId(caller)
      const isAuthorized =
        callerStaffId != null &&
        (assignment.member.primaryTrainerId === callerStaffId ||
          assignment.plan.creatorStaffId === callerStaffId)
      if (!isAuthorized) {
        throw new ForbiddenException({
          success: false,
          code: 'FORBIDDEN',
          message: 'Ban khong co quyen go gan giao an dinh duong nay',
        })
      }
    }

    await this.prisma.memberNutritionPlan.update({
      where: { assignmentId },
      data: {
        status: NutritionAssignmentStatus.completed,
        endedAt: new Date(),
      },
    })

    await this.audit.log({
      actorUserId: caller.userId,
      action: 'nutrition_plan.unassign',
      resourceType: 'nutrition_plan_assignment',
      resourceId: assignmentId.toString(),
      afterData: { assignmentId: assignmentId.toString(), status: 'completed' },
    })
  }

  /**
   * PT gửi tư vấn dinh dưỡng ngay trong khung Chat (mode 'advice' | 'plan').
   * Tuân thủ đủ Q1 (bắt buộc primaryTrainer + gói PT active), Q2 (kiểm tra cấu hình LIFF),
   * Q3 (share-only không 403), Q4 (locale), Q5 (tạo thông báo chuông nutrition.consultation).
   */
  async sendConsultation(
    dto: SendNutritionConsultationDto,
    caller: AuthenticatedUser
  ): Promise<{
    message: ChatMessageResponseDto
    assignment?: PresentedNutritionAssignment | null
    lineDeliveryStatus: LineDeliveryStatus
  }> {
    const memberId = BigInt(dto.memberId)
    const member = await this.prisma.member.findFirst({
      where: { memberId, deletedAt: null },
      select: { memberId: true, userId: true, primaryTrainerId: true },
    })
    if (!member) {
      throw new NotFoundException({
        success: false,
        code: 'NOT_FOUND',
        message: 'Hoi vien khong ton tai',
      })
    }

    const callerStaffId = await this.resolveCallerStaffId(caller)
    if (!callerStaffId || member.primaryTrainerId !== callerStaffId) {
      throw new ForbiddenException({
        success: false,
        code: 'TRAINER_NOT_ASSIGNED',
        message: 'Chi PT phu trach chinh cua hoc vien moi co the gui tu van trong khung chat nay',
      })
    }

    // Q1: Siết chặt — bắt buộc học viên có gói PT active
    const hasActivePt = await this.chatService.hasActivePtSubscription(memberId)
    if (!hasActivePt) {
      throw new BadRequestException({
        success: false,
        code: 'NO_ACTIVE_PT_SUBSCRIPTION',
        message: 'Hoc vien hien khong co goi tap kem PT dang hoat dong',
      })
    }

    // Q2: Không tự bịa fallback URL nếu thiếu LINE_LIFF_URL (khi không bật mock)
    if (!this.lineMessaging.canBuildFlexLiffUrl()) {
      throw new BadRequestException({
        success: false,
        code: 'LINE_LIFF_NOT_CONFIGURED',
        message: 'Chua cau hinh LINE_LIFF_URL hoac LINE_MOCK_ENABLED de dung the Flex',
      })
    }

    const trainerName = await this.resolveActorName(caller.userId)
    const locale = dto.locale ?? this.lineMessaging.getLocale()

    if (dto.mode === 'advice') {
      const topic = dto.topic?.trim()
      const advice = dto.advice?.trim()
      if (!topic || !advice) {
        throw new BadRequestException({
          success: false,
          code: 'VALIDATION_ERROR',
          message: 'Vui long nhap chu de va noi dung tu van dinh duong',
        })
      }

      const activeNutritionAssignment = await this.prisma.memberNutritionPlan.findFirst({
        where: { memberId, status: NutritionAssignmentStatus.active },
        select: { assignmentId: true },
      })

      const flex = this.lineMessaging.buildNutritionAdviceFlexMessage(
        {
          topic,
          advice,
          trainerName,
          macros: {
            calories: dto.targetCalories,
            proteinG: dto.targetProteinG,
            carbsG: dto.targetCarbsG,
            fatG: dto.targetFatG,
            waterMl: dto.targetWaterMl,
          },
          hasActiveNutritionPlan: Boolean(activeNutritionAssignment),
        },
        locale
      )

      const chatMessage = await this.chatService.createFlexMessageForPrimaryPair({
        memberId,
        trainerStaffId: callerStaffId,
        senderUserId: caller.userId,
        flexMessage: flex,
        throwOnIneligible: true,
      })
      if (!chatMessage) {
        throw new BadRequestException({
          success: false,
          code: 'CHAT_DISPATCH_FAILED',
          message: 'Khong the gui tin nhan tu van vao hoi thoai',
        })
      }

      await this.chatGateway.broadcastNewMessage(chatMessage.conversationId, chatMessage)

      // Q5: tạo thông báo chuông cho tư vấn dinh dưỡng
      await this.notifications.safeNotifyUser(member.userId, {
        type: 'nutrition.consultation',
        title: 'Tu van dinh duong tu PT',
        message: `PT ${trainerName} da gui tu van dinh duong: "${topic}".`,
        resourceType: 'chat_message',
        resourceId: chatMessage.messageId,
        metadata: { topic, trainerName, conversationId: chatMessage.conversationId },
        dedupeKey: `nutrition:consultation:${chatMessage.messageId}`,
      })

      const lineDeliveryStatus = await this.lineMessaging.safePushFlexToUser(
        member.userId,
        flex,
        'nutrition.consultation.advice'
      )

      return {
        message: chatMessage,
        assignment: null,
        lineDeliveryStatus,
      }
    }

    if (dto.mode === 'meal') {
      if (!dto.mealId) {
        throw new BadRequestException({
          success: false,
          code: 'VALIDATION_ERROR',
          message: 'Vui long chon bua an can gui',
        })
      }

      const activeAssignment = await this.prisma.memberNutritionPlan.findFirst({
        where: {
          memberId,
          status: NutritionAssignmentStatus.active,
          plan: {
            deletedAt: null,
            status: NutritionPlanStatus.active,
          },
        },
        select: {
          assignmentId: true,
          planId: true,
          plan: { select: { scheduleMode: true } },
        },
      })

      if (!activeAssignment) {
        throw new BadRequestException({
          success: false,
          code: 'NO_ACTIVE_NUTRITION_PLAN',
          message: 'Hoc vien hien chua duoc gan giao an dinh duong dang hoat dong',
        })
      }

      const meal = await this.prisma.nutritionPlanMeal.findFirst({
        where: {
          mealId: BigInt(dto.mealId),
          planId: activeAssignment.planId,
          deletedAt: null,
        },
        include: MEAL_ITEMS_INCLUDE,
      })

      if (!meal) {
        throw new NotFoundException({
          success: false,
          code: 'MEAL_NOT_FOUND',
          message: 'Bua an khong ton tai trong giao an dinh duong hien tai cua hoc vien',
        })
      }

      // Q7: PT pre-fill trong modal có thể sửa hoặc xóa trắng; chỉ fallback meal.notes nếu caller bỏ qua field notes
      const resolvedNotes = dto.notes !== undefined ? (dto.notes.trim() || null) : meal.notes

      const flex = this.lineMessaging.buildNutritionMealReminderFlexMessage(
        {
          mealType: meal.mealType,
          mealName: meal.name,
          macros: {
            calories: meal.calories,
            proteinG: meal.proteinG,
            carbsG: meal.carbsG,
            fatG: meal.fatG,
          },
          items: meal.items.map((item) => ({
            foodName: item.foodName,
            quantity: Number(item.quantity),
            unit: item.unit,
          })),
          portion: meal.portion,
          notes: resolvedNotes,
        },
        locale
      )

      const chatMessage = await this.chatService.createFlexMessageForPrimaryPair({
        memberId,
        trainerStaffId: callerStaffId,
        senderUserId: caller.userId,
        flexMessage: flex,
        throwOnIneligible: true,
      })
      if (!chatMessage) {
        throw new BadRequestException({
          success: false,
          code: 'CHAT_DISPATCH_FAILED',
          message: 'Khong the gui the thuc don bua an vao hoi thoai',
        })
      }

      await this.chatGateway.broadcastNewMessage(chatMessage.conversationId, chatMessage)

      const { todayStr, isoWeekday } = getVietnamDateContext()
      const mealDict = getFlexLocales(locale).nutritionMealReminder
      const mealTypeLabel = mealDict.mealTypeLabels[meal.mealType] ?? mealDict.mealTypeLabels.breakfast
      const kcalSuffix = meal.calories != null ? ` (${meal.calories} kcal)` : ''
      const isTodayMeal =
        activeAssignment.plan.scheduleMode === NutritionScheduleMode.daily ||
        meal.dayOfWeek === isoWeekday

      const notifBase = {
        type: 'nutrition.meal_reminder',
        title:
          locale === 'ja'
            ? `${mealTypeLabel}の食事メニュー`
            : `Thực đơn ${mealTypeLabel.toLowerCase()}`,
        message: `${meal.name}${kcalSuffix}`,
        resourceType: 'nutrition_plan_meal',
        resourceId: meal.mealId.toString(),
        metadata: {
          assignmentId: activeAssignment.assignmentId.toString(),
          planId: activeAssignment.planId.toString(),
          mealId: meal.mealId.toString(),
          mealType: meal.mealType,
          trainerName,
          conversationId: chatMessage.conversationId,
          date: todayStr,
        },
      }

      // Q9: nếu là bữa hôm nay, lần gửi tay đầu đánh dấu chung dedupeKey để Cron tự bỏ qua; các lần gửi lại dùng key riêng
      if (isTodayMeal) {
        const claimedDaily = await this.notifications.safeNotifyUser(member.userId, {
          ...notifBase,
          dedupeKey: `nutrition:meal:${activeAssignment.assignmentId.toString()}:${meal.mealId.toString()}:${todayStr}`,
        })
        if (!claimedDaily) {
          await this.notifications.safeNotifyUser(member.userId, {
            ...notifBase,
            dedupeKey: `nutrition:meal:manual:${chatMessage.messageId}`,
          })
        }
      } else {
        await this.notifications.safeNotifyUser(member.userId, {
          ...notifBase,
          dedupeKey: `nutrition:meal:manual:${chatMessage.messageId}`,
        })
      }

      const lineDeliveryStatus = await this.lineMessaging.safePushFlexToUser(
        member.userId,
        flex,
        'nutrition.meal_reminder.manual'
      )

      return {
        message: chatMessage,
        assignment: null,
        lineDeliveryStatus,
      }
    }

    // mode === 'plan'
    if (!dto.planId) {
      throw new BadRequestException({
        success: false,
        code: 'VALIDATION_ERROR',
        message: 'Vui long chon giao an dinh duong can chia se',
      })
    }

    const plan = await this.getPlanOrThrow(BigInt(dto.planId))
    if (this.isTrainerOnly(caller) && plan.creatorStaffId !== callerStaffId) {
      throw new ForbiddenException({
        success: false,
        code: 'FORBIDDEN',
        message: 'Ban chi co the chia se giao an dinh duong do minh tao',
      })
    }
    if (plan.status !== NutritionPlanStatus.active) {
      throw new BadRequestException({
        success: false,
        code: 'PLAN_NOT_ACTIVE',
        message: 'Chi co the chia se giao an dinh duong o trang thai active',
      })
    }
    if (plan.meals.length === 0) {
      throw new BadRequestException({
        success: false,
        code: 'NUTRITION_PLAN_EMPTY',
        message: 'Giao an dinh duong can co it nhat 1 bua an',
      })
    }

    let createdAssignment: PresentedNutritionAssignment | null = null
    const shouldAssign = Boolean(dto.assignPlanToMember)
    const startDateStr = dto.startDate ?? this.todayDateOnlyString()

    if (shouldAssign) {
      const assigned = await this.assignPlan(
        memberId,
        {
          planId: plan.planId.toString(),
          startDate: startDateStr,
          notes: dto.notes,
        },
        caller,
        { skipDispatch: true }
      )
      createdAssignment = assigned.assignment
    }

    // Q3: nếu không gán, kiểm tra học viên có đang có giáo án active khác không để điều hướng CTA an toàn
    const memberHasActiveNutritionPlan = shouldAssign
      ? true
      : Boolean(
          await this.prisma.memberNutritionPlan.findFirst({
            where: { memberId, status: NutritionAssignmentStatus.active },
            select: { assignmentId: true },
          })
        )

    const flex = this.lineMessaging.buildNutritionPlanAssignedFlexMessage(
      {
        mode: shouldAssign ? 'assigned' : 'shared',
        planName: plan.name,
        goalType: plan.goalType,
        trainerName,
        startDate: shouldAssign ? this.parseDateOnly(startDateStr) : undefined,
        mealCount: plan.meals.length,
        macros: {
          calories: plan.targetCalories,
          proteinG: plan.targetProteinG,
          carbsG: plan.targetCarbsG,
          fatG: plan.targetFatG,
          waterMl: plan.targetWaterMl,
        },
        notes: dto.notes ?? null,
        memberHasActiveNutritionPlan,
      },
      locale
    )

    const chatMessage = await this.chatService.createFlexMessageForPrimaryPair({
      memberId,
      trainerStaffId: callerStaffId,
      senderUserId: caller.userId,
      flexMessage: flex,
      throwOnIneligible: true,
    })
    if (!chatMessage) {
      throw new BadRequestException({
        success: false,
        code: 'CHAT_DISPATCH_FAILED',
        message: 'Khong the gui the giao an dinh duong vao hoi thoai',
      })
    }

    await this.chatGateway.broadcastNewMessage(chatMessage.conversationId, chatMessage)

    // Q5: gửi chuông cho cả gán mới (nutrition_plan.assigned) lẫn chia sẻ (nutrition.consultation)
    await this.notifications.safeNotifyUser(member.userId, {
      type: shouldAssign ? 'nutrition_plan.assigned' : 'nutrition.consultation',
      title: shouldAssign ? 'Giao an dinh duong moi' : 'Goi y giao an dinh duong tu PT',
      message: shouldAssign
        ? `PT ${trainerName} da gan giao an dinh duong "${plan.name}" cho ban.`
        : `PT ${trainerName} da chia se giao an dinh duong "${plan.name}" trong khung chat.`,
      resourceType: shouldAssign ? 'nutrition_plan_assignment' : 'chat_message',
      resourceId: shouldAssign
        ? (createdAssignment?.assignmentId ?? chatMessage.messageId)
        : chatMessage.messageId,
      metadata: {
        planId: plan.planId.toString(),
        planName: plan.name,
        trainerName,
        conversationId: chatMessage.conversationId,
      },
      dedupeKey: shouldAssign
        ? `nutrition_plan:${createdAssignment?.assignmentId ?? chatMessage.messageId}:assigned`
        : `nutrition:consultation:${chatMessage.messageId}`,
    })

    const lineDeliveryStatus = await this.lineMessaging.safePushFlexToUser(
      member.userId,
      flex,
      shouldAssign ? 'nutrition_plan.assigned' : 'nutrition.consultation.plan'
    )

    return {
      message: chatMessage,
      assignment: createdAssignment,
      lineDeliveryStatus,
    }
  }

  private async getPlanOrThrow(planId: bigint) {
    const plan = await this.prisma.nutritionPlan.findFirst({
      where: { planId, deletedAt: null },
      include: PLAN_DETAIL_INCLUDE,
    })
    if (!plan) {
      throw new NotFoundException({
        success: false,
        code: 'NOT_FOUND',
        message: `Giao an dinh duong ${planId.toString()} khong ton tai`,
      })
    }
    return plan
  }

  private assertPlanDraft(status: NutritionPlanStatus) {
    if (status !== NutritionPlanStatus.draft) {
      throw new ConflictException({
        success: false,
        code: 'NUTRITION_PLAN_IMMUTABLE',
        message: 'Chi co the chinh sua bua an khi giao an dang o trang thai nhap (draft)',
      })
    }
  }

  private assertValidStatusTransition(
    current: NutritionPlanStatus,
    next: NutritionPlanStatus
  ) {
    const allowed =
      (current === NutritionPlanStatus.draft &&
        (next === NutritionPlanStatus.active || next === NutritionPlanStatus.archived)) ||
      (current === NutritionPlanStatus.active && next === NutritionPlanStatus.archived)

    if (!allowed) {
      throw new BadRequestException({
        success: false,
        code: 'INVALID_TRANSITION',
        message: `Khong the chuyen trang thai giao an tu ${current} sang ${next}`,
      })
    }
  }

  private validateMealDayOfWeek(
    scheduleMode: NutritionScheduleMode,
    dayOfWeek?: number | null
  ): number | null {
    if (scheduleMode === NutritionScheduleMode.daily) {
      if (dayOfWeek !== undefined && dayOfWeek !== null) {
        throw new BadRequestException({
          success: false,
          code: 'INVALID_DAY_OF_WEEK',
          message: 'Giao an che do hang ngay (daily) khong duoc truyen dayOfWeek',
        })
      }
      return null
    }

    if (
      dayOfWeek === undefined ||
      dayOfWeek === null ||
      !Number.isInteger(dayOfWeek) ||
      dayOfWeek < 1 ||
      dayOfWeek > 7
    ) {
      throw new BadRequestException({
        success: false,
        code: 'INVALID_DAY_OF_WEEK',
        message: 'Giao an che do theo tuan (weekly) bat buoc dayOfWeek tu 1 den 7',
      })
    }

    return dayOfWeek
  }

  private async assertNoActiveAssignment(planId: bigint): Promise<void> {
    const active = await this.prisma.memberNutritionPlan.findFirst({
      where: { planId, status: NutritionAssignmentStatus.active },
      select: { assignmentId: true },
    })
    if (active) {
      throw new ConflictException({
        success: false,
        code: 'NUTRITION_PLAN_HAS_ACTIVE_ASSIGNMENT',
        message: 'Giao an dang duoc gan cho hoc vien, khong the luu tru hoac xoa',
      })
    }
  }

  private async assertCanMutatePlan(
    plan: { creatorStaffId: bigint | null },
    caller: AuthenticatedUser
  ): Promise<void> {
    if (this.isTrainerOnly(caller)) {
      const callerStaffId = await this.resolveCallerStaffId(caller)
      if (!callerStaffId || plan.creatorStaffId !== callerStaffId) {
        throw new ForbiddenException({
          success: false,
          code: 'FORBIDDEN',
          message: 'Ban khong co quyen thao tac tren giao an dinh duong nay',
        })
      }
    }
  }

  private async resolveCallerStaffId(user: AuthenticatedUser): Promise<bigint | null> {
    if (user.staffId) return user.staffId
    const staff = await this.prisma.staff.findFirst({
      where: { userId: user.userId, deletedAt: null },
      select: { staffId: true },
    })
    return staff?.staffId ?? null
  }

  private async resolveCallerMemberId(user: AuthenticatedUser): Promise<bigint | null> {
    if (user.memberId) return user.memberId
    const member = await this.prisma.member.findFirst({
      where: { userId: user.userId, deletedAt: null },
      select: { memberId: true },
    })
    return member?.memberId ?? null
  }

  private async resolveActorName(userId: bigint): Promise<string> {
    const user = await this.prisma.user.findUnique({
      where: { userId },
      select: { fullName: true },
    })
    return user?.fullName || 'RoGym'
  }

  private isMemberOnly(user: AuthenticatedUser): boolean {
    return (
      user.roles.includes('member') &&
      !user.roles.includes('staff') &&
      !user.roles.includes('trainer') &&
      !user.roles.includes('owner')
    )
  }

  private isTrainerOnly(user: AuthenticatedUser): boolean {
    return (
      user.roles.includes('trainer') &&
      !user.roles.includes('staff') &&
      !user.roles.includes('owner')
    )
  }

  private normalizeMealItemsInput(
    items?: NutritionMealItemInputDto[]
  ): Array<{ orderIndex: number; foodName: string; quantity: number; unit: string }> {
    if (!items || items.length === 0) return []
    return items.map((item, idx) => {
      const foodName = item.foodName.trim()
      const unit = item.unit.trim()
      if (!foodName || !unit || !(item.quantity > 0)) {
        throw new BadRequestException({
          success: false,
          code: 'VALIDATION_ERROR',
          message: 'Moi dong thuc pham can co ten, khoi luong lon hon 0 va don vi hop le',
        })
      }
      return {
        orderIndex: item.orderIndex ?? idx + 1,
        foodName,
        quantity: item.quantity,
        unit,
      }
    })
  }

  private async syncMealPortionFromItemsTx(
    tx: Prisma.TransactionClient,
    mealId: bigint
  ): Promise<void> {
    const activeItems = await tx.nutritionPlanMealItem.findMany({
      where: { mealId, deletedAt: null },
      orderBy: [{ orderIndex: 'asc' }, { itemId: 'asc' }],
    })
    const summary = buildMealPortionSummary(
      activeItems.map((item) => ({
        foodName: item.foodName,
        quantity: Number(item.quantity),
        unit: item.unit,
      }))
    )
    await tx.nutritionPlanMeal.update({
      where: { mealId },
      data: { portion: summary },
    })
  }

  private parseDateOnly(value: string): Date {
    return new Date(`${value}T00:00:00+07:00`)
  }

  private todayDateOnlyString(): string {
    return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' })
  }
}

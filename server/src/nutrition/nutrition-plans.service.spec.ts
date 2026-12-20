import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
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
    nutritionPlanMealItem: Record<string, jest.Mock>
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
    buildNutritionMealReminderFlexMessage: jest.Mock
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

  function makeMealItem(overrides: Record<string, unknown> = {}) {
    return {
      itemId: 300n,
      mealId: 200n,
      orderIndex: 1,
      foodName: 'Ức gà phi lê',
      quantity: 180,
      unit: 'g',
      deletedAt: null,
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
      items: [],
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
        updateMany: jest.fn(),
      },
      nutritionPlanMealItem: {
        findFirst: jest.fn(),
        findMany: jest.fn(),
        create: jest.fn(),
        createMany: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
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
      buildNutritionMealReminderFlexMessage: jest.fn().mockReturnValue(mockFlex),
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

  it('duplicates an active plan with all meals and food items into a new draft', async () => {
    const item = makeMealItem()
    const meal = makeMeal({ items: [item] })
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
            meals: [{ ...meal, mealId: 201n, planId: 101n, items: [{ ...item, itemId: 301n, mealId: 201n }] }],
          })
        ),
      },
      nutritionPlanMeal: { create: jest.fn().mockResolvedValue({ mealId: 201n }) },
    }
    prisma.$transaction.mockImplementation(async (fn: (client: typeof tx) => Promise<unknown>) =>
      fn(tx)
    )

    const cloned = await service.duplicate(100n, trainerCaller)

    expect(cloned.planId).toBe('101')
    expect(cloned.status).toBe(NutritionPlanStatus.draft)
    expect(cloned.meals).toHaveLength(1)
    expect(cloned.meals[0].items).toHaveLength(1)
    expect(tx.nutritionPlanMeal.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          items: {
            create: [
              expect.objectContaining({
                foodName: 'Ức gà phi lê',
                quantity: 180,
                unit: 'g',
              }),
            ],
          },
        }),
      })
    )
  })

  it('adds meal with structured food items, auto-derives meal name when blank, and syncs portion summary', async () => {
    prisma.nutritionPlan.findFirst.mockResolvedValue(
      makePlan({ scheduleMode: NutritionScheduleMode.daily, meals: [] })
    )
    prisma.nutritionPlanMeal.create.mockImplementation(async ({ data }: { data: Record<string, unknown> }) =>
      makeMeal({
        mealId: 210n,
        name: data.name,
        portion: data.portion,
        items: [
          makeMealItem({ itemId: 310n, mealId: 210n, orderIndex: 1, foodName: 'Ức gà áp chảo', quantity: 180, unit: 'g' }),
          makeMealItem({ itemId: 311n, mealId: 210n, orderIndex: 2, foodName: 'Cơm gạo lứt', quantity: 150, unit: 'g' }),
        ],
      })
    )

    const created = await service.addMeal(
      100n,
      {
        mealType: NutritionMealType.lunch,
        name: '   ',
        calories: 580,
        items: [
          { foodName: 'Ức gà áp chảo', quantity: 180, unit: 'g' },
          { foodName: 'Cơm gạo lứt', quantity: 150, unit: 'g' },
        ],
      },
      trainerCaller
    )

    expect(created.name).toBe('Ức gà áp chảo & Cơm gạo lứt')
    expect(created.portion).toBe('180g Ức gà áp chảo + 150g Cơm gạo lứt')
    expect(created.items).toHaveLength(2)
  })

  it('rejects addMeal when both name and items are empty', async () => {
    prisma.nutritionPlan.findFirst.mockResolvedValue(makePlan())

    await expect(
      service.addMeal(
        100n,
        { mealType: NutritionMealType.breakfast, name: '  ', items: [] },
        trainerCaller
      )
    ).rejects.toThrow(BadRequestException)
  })

  it('adds, updates, and soft-deletes a food item inline while syncing meal portion', async () => {
    const draftPlan = makePlan({ status: NutritionPlanStatus.draft })
    prisma.nutritionPlanMeal.findFirst.mockResolvedValue(
      makeMeal({ plan: draftPlan, items: [makeMealItem()] })
    )

    const txAdd = {
      nutritionPlanMealItem: {
        create: jest.fn().mockResolvedValue(
          makeMealItem({ itemId: 302n, orderIndex: 2, foodName: 'Bông cải xanh', quantity: 150, unit: 'g' })
        ),
        findMany: jest.fn().mockResolvedValue([
          makeMealItem({ itemId: 300n, orderIndex: 1, foodName: 'Ức gà phi lê', quantity: 180, unit: 'g' }),
          makeMealItem({ itemId: 302n, orderIndex: 2, foodName: 'Bông cải xanh', quantity: 150, unit: 'g' }),
        ]),
      },
      nutritionPlanMeal: { update: jest.fn().mockResolvedValue(undefined) },
    }
    prisma.$transaction.mockImplementationOnce(async (fn: (client: typeof txAdd) => Promise<unknown>) =>
      fn(txAdd)
    )

    const added = await service.addMealItem(
      100n,
      200n,
      { foodName: 'Bông cải xanh', quantity: 150, unit: 'g' },
      trainerCaller
    )
    expect(added.orderIndex).toBe(2)
    expect(txAdd.nutritionPlanMeal.update).toHaveBeenCalledWith({
      where: { mealId: 200n },
      data: { portion: '180g Ức gà phi lê + 150g Bông cải xanh' },
    })

    prisma.nutritionPlanMealItem.findFirst.mockResolvedValue({
      ...makeMealItem({ itemId: 302n }),
      meal: { ...makeMeal(), plan: draftPlan },
    })
    const txDel = {
      nutritionPlanMealItem: {
        update: jest.fn().mockResolvedValue(undefined),
        findMany: jest.fn().mockResolvedValue([makeMealItem()]),
      },
      nutritionPlanMeal: { update: jest.fn().mockResolvedValue(undefined) },
    }
    prisma.$transaction.mockImplementationOnce(async (fn: (client: typeof txDel) => Promise<unknown>) =>
      fn(txDel)
    )

    await service.deleteMealItem(100n, 200n, 302n, trainerCaller)
    expect(txDel.nutritionPlanMealItem.update).toHaveBeenCalledWith({
      where: { itemId: 302n },
      data: { deletedAt: expect.any(Date) },
    })
    expect(txDel.nutritionPlanMeal.update).toHaveBeenCalledWith({
      where: { mealId: 200n },
      data: { portion: '180g Ức gà phi lê' },
    })
  })

  it('copies all meals and items from sourceDay to multiple targetDays (overwriting targetDays)', async () => {
    const sourceMeal = makeMeal({
      mealId: 201n,
      dayOfWeek: 1,
      items: [makeMealItem({ itemId: 301n, mealId: 201n })],
    })
    const weeklyPlan = makePlan({
      scheduleMode: NutritionScheduleMode.weekly,
      status: NutritionPlanStatus.draft,
      meals: [sourceMeal],
    })
    prisma.nutritionPlan.findFirst.mockResolvedValue(weeklyPlan)

    const tx = {
      nutritionPlanMeal: {
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
        create: jest.fn().mockResolvedValue({ mealId: 250n }),
      },
      nutritionPlan: {
        findUniqueOrThrow: jest.fn().mockResolvedValue({
          ...weeklyPlan,
          meals: [
            sourceMeal,
            { ...sourceMeal, mealId: 250n, dayOfWeek: 3 },
            { ...sourceMeal, mealId: 251n, dayOfWeek: 5 },
          ],
        }),
      },
    }
    prisma.$transaction.mockImplementation(async (fn: (client: typeof tx) => Promise<unknown>) =>
      fn(tx)
    )

    const res = await service.copyDay(100n, 1, { targetDays: [5, 3, 1] }, trainerCaller)

    expect(tx.nutritionPlanMeal.updateMany).toHaveBeenCalledWith({
      where: { planId: 100n, dayOfWeek: { in: [3, 5] }, deletedAt: null },
      data: { deletedAt: expect.any(Date) },
    })
    expect(tx.nutritionPlanMeal.create).toHaveBeenCalledTimes(2)
    expect(res.meals).toHaveLength(3)
    expect(audit.log).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'nutrition_plan.copy_day',
        afterData: { sourceDay: 1, targetDays: [3, 5], copiedMealsPerDay: 1 },
      })
    )
  })

  it('rejects copyDay on daily plan or empty source day', async () => {
    prisma.nutritionPlan.findFirst.mockResolvedValue(
      makePlan({ scheduleMode: NutritionScheduleMode.daily, meals: [makeMeal()] })
    )
    await expect(
      service.copyDay(100n, 1, { targetDays: [2] }, trainerCaller)
    ).rejects.toThrow(BadRequestException)

    prisma.nutritionPlan.findFirst.mockResolvedValue(
      makePlan({ scheduleMode: NutritionScheduleMode.weekly, meals: [] })
    )
    await expect(
      service.copyDay(100n, 1, { targetDays: [2] }, trainerCaller)
    ).rejects.toThrow(BadRequestException)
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

  it('sends single meal menu via mode="meal", claims daily dedupeKey, and falls back to manual key on resend (Q7 & Q9)', async () => {
    prisma.member.findFirst.mockResolvedValue({
      memberId: 40n,
      userId: 30n,
      primaryTrainerId: 20n,
    })
    prisma.memberNutritionPlan.findFirst.mockResolvedValue({
      assignmentId: 501n,
      planId: 100n,
      plan: { scheduleMode: NutritionScheduleMode.daily },
    })
    prisma.nutritionPlanMeal.findFirst.mockResolvedValue(
      makeMeal({
        mealId: 200n,
        name: 'Ức gà áp chảo',
        notes: 'Ghi chú gốc',
        items: [makeMealItem()],
      })
    )

    // Lần 1: PT xóa trắng ô ghi chú (notes: '') -> Flex nhận notes: null, claim daily dedupeKey
    const firstRes = await service.sendConsultation(
      { memberId: '40', mode: 'meal', locale: 'ja', mealId: '200', notes: '' },
      trainerCaller
    )
    expect(firstRes.lineDeliveryStatus).toBe('sent')
    expect(lineMessaging.buildNutritionMealReminderFlexMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        mealName: 'Ức gà áp chảo',
        notes: null,
        items: [{ foodName: 'Ức gà phi lê', quantity: 180, unit: 'g' }],
      }),
      'ja'
    )
    expect(notifications.safeNotifyUser).toHaveBeenCalledWith(
      30n,
      expect.objectContaining({
        type: 'nutrition.meal_reminder',
        dedupeKey: expect.stringMatching(/^nutrition:meal:501:200:\d{4}-\d{2}-\d{2}$/),
      })
    )

    // Lần 2 trong cùng ngày: daily key đã tồn tại -> fallback manual dedupeKey, vẫn gửi bình thường
    notifications.safeNotifyUser.mockResolvedValueOnce(false).mockResolvedValueOnce(true)
    await service.sendConsultation(
      { memberId: '40', mode: 'meal', mealId: '200' }, // bỏ qua notes -> fallback meal.notes
      trainerCaller
    )
    expect(lineMessaging.buildNutritionMealReminderFlexMessage).toHaveBeenLastCalledWith(
      expect.objectContaining({ notes: 'Ghi chú gốc' }),
      'vi'
    )
    expect(notifications.safeNotifyUser).toHaveBeenLastCalledWith(
      30n,
      expect.objectContaining({ dedupeKey: 'nutrition:meal:manual:999' })
    )
  })

  it('rejects mode="meal" when member has no active nutrition plan or mealId is outside active plan (IDOR guard)', async () => {
    prisma.member.findFirst.mockResolvedValue({
      memberId: 40n,
      userId: 30n,
      primaryTrainerId: 20n,
    })
    prisma.memberNutritionPlan.findFirst.mockResolvedValue(null)

    await expect(
      service.sendConsultation({ memberId: '40', mode: 'meal', mealId: '200' }, trainerCaller)
    ).rejects.toThrow(BadRequestException)

    prisma.memberNutritionPlan.findFirst.mockResolvedValue({
      assignmentId: 501n,
      planId: 100n,
      plan: { scheduleMode: NutritionScheduleMode.weekly },
    })
    prisma.nutritionPlanMeal.findFirst.mockResolvedValue(null)

    await expect(
      service.sendConsultation({ memberId: '40', mode: 'meal', mealId: '999' }, trainerCaller)
    ).rejects.toThrow(NotFoundException)
  })
})

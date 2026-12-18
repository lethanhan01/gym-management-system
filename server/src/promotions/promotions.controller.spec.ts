import { PromotionStatus, PromotionType } from '@prisma/client'
import { AuthenticatedUser } from '../auth/types/jwt-payload.interface'
import { PromotionsController } from './promotions.controller'
import { PromotionsService } from './promotions.service'

describe('PromotionsController', () => {
  let controller: PromotionsController
  let service: Record<string, jest.Mock>

  const caller: AuthenticatedUser = {
    userId: BigInt(10),
    email: 'owner@rogym.vn',
    roles: ['owner'],
  }

  beforeEach(() => {
    service = {
      getMyPromotions: jest.fn().mockResolvedValue({ data: { memberCode: 'MEM-2026-000001' } }),
      preview: jest.fn().mockResolvedValue({ data: { finalAmount: 0 } }),
      list: jest.fn().mockResolvedValue({ data: [], meta: { page: 1 } }),
      getById: jest.fn().mockResolvedValue({ data: { promotionId: '1' } }),
      create: jest.fn().mockResolvedValue({ data: { promotionId: '1' } }),
      update: jest.fn().mockResolvedValue({ data: { promotionId: '1' } }),
      updateStatus: jest.fn().mockResolvedValue({ data: { promotionId: '1', status: 'inactive' } }),
      remove: jest.fn().mockResolvedValue(undefined),
    }
    controller = new PromotionsController(service as unknown as PromotionsService)
  })

  it('delegates CRUD, preview, and myPromotions calls with standard success envelope', async () => {
    await expect(controller.myPromotions(caller)).resolves.toEqual({
      success: true,
      data: { memberCode: 'MEM-2026-000001' },
    })
    await expect(
      controller.preview({ packageId: 1, context: 'buy' }, caller)
    ).resolves.toEqual({ success: true, data: { finalAmount: 0 } })
    await expect(controller.list({})).resolves.toEqual({
      success: true,
      data: [],
      meta: { page: 1 },
    })
    await expect(controller.detail(1)).resolves.toEqual({
      success: true,
      data: { promotionId: '1' },
    })
    await expect(
      controller.create({ name: 'Promo', type: PromotionType.promo_code, code: 'A7K9M2' }, caller)
    ).resolves.toEqual({ success: true, data: { promotionId: '1' } })
    await expect(controller.update(1, { name: 'Updated' }, caller)).resolves.toEqual({
      success: true,
      data: { promotionId: '1' },
    })
    await expect(
      controller.updateStatus(1, { status: PromotionStatus.inactive }, caller)
    ).resolves.toEqual({
      success: true,
      data: { promotionId: '1', status: 'inactive' },
    })
    await expect(controller.remove(1, caller)).resolves.toBeUndefined()
  })
})

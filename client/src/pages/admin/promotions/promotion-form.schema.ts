import { z } from 'zod'
import type {
  CreatePromotionPayload,
  Promotion,
  PromotionDiscountType,
  PromotionStatus,
  PromotionType,
  UpdatePromotionPayload,
} from '@/types/promotion'

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export function generateClientPromoCode6(): string {
  const bytes = new Uint8Array(6)
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes)
  } else {
    for (let i = 0; i < 6; i++) bytes[i] = Math.floor(Math.random() * 256)
  }
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('')
}

export interface PromotionFormValues {
  name: string
  description: string
  type: PromotionType
  code: string
  discountType: PromotionDiscountType
  discountValue: string
  startsAt: string
  endsAt: string
  maxUses: string
  assignedMemberId: string
  applyToAllPackages: boolean
  packageIds: string[]
  status: PromotionStatus
}

function toDatetimeLocal(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function buildInitialPromotionForm(promo?: Promotion): PromotionFormValues {
  if (!promo) {
    return {
      name: '',
      description: '',
      type: 'time_based',
      code: '',
      discountType: 'percent',
      discountValue: '20',
      startsAt: '',
      endsAt: '',
      maxUses: '1',
      assignedMemberId: '',
      applyToAllPackages: true,
      packageIds: [],
      status: 'active',
    }
  }
  return {
    name: promo.name,
    description: promo.description ?? '',
    type: promo.type,
    code: promo.code ?? '',
    discountType: promo.discountType,
    discountValue: String(Number(promo.discountValue)),
    startsAt: toDatetimeLocal(promo.startsAt),
    endsAt: toDatetimeLocal(promo.endsAt),
    maxUses: promo.maxUses !== null ? String(promo.maxUses) : '',
    assignedMemberId: promo.assignedMemberId ?? '',
    applyToAllPackages: promo.applyToAllPackages,
    packageIds: promo.packages.map((p) => p.packageId),
    status: promo.status,
  }
}

export const promotionFormSchema = z
  .object({
    name: z.string().trim().min(2, 'Tên khuyến mãi cần tối thiểu 2 ký tự').max(120),
    description: z.string().trim().max(500).optional().default(''),
    type: z.enum(['time_based', 'promo_code']),
    code: z.string().trim().toUpperCase(),
    discountType: z.enum(['percent', 'fixed']),
    discountValue: z.string(),
    startsAt: z.string(),
    endsAt: z.string(),
    maxUses: z.string(),
    assignedMemberId: z.string(),
    applyToAllPackages: z.boolean(),
    packageIds: z.array(z.string()),
    status: z.enum(['active', 'inactive']),
  })
  .superRefine((val, ctx) => {
    if (val.type === 'time_based') {
      const numericDiscount = Number(val.discountValue)
      if (!Number.isFinite(numericDiscount) || numericDiscount <= 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['discountValue'],
          message: 'Giá trị giảm phải lớn hơn 0',
        })
      } else if (val.discountType === 'percent' && (numericDiscount < 1 || numericDiscount > 100)) {
        ctx.addIssue({
          code: 'custom',
          path: ['discountValue'],
          message: 'Phần trăm giảm phải trong khoảng 1–100%',
        })
      }
      if (!val.startsAt) {
        ctx.addIssue({ code: 'custom', path: ['startsAt'], message: 'Chọn thời gian bắt đầu' })
      }
      if (!val.endsAt) {
        ctx.addIssue({ code: 'custom', path: ['endsAt'], message: 'Chọn thời gian kết thúc' })
      }
      if (val.startsAt && val.endsAt && new Date(val.startsAt) >= new Date(val.endsAt)) {
        ctx.addIssue({
          code: 'custom',
          path: ['endsAt'],
          message: 'Thời gian kết thúc phải sau thời gian bắt đầu',
        })
      }
      if (!val.applyToAllPackages && val.packageIds.length === 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['packageIds'],
          message: 'Chọn ít nhất 1 gói tập áp dụng',
        })
      }
    } else {
      if (!/^[A-Z0-9]{6}$/.test(val.code)) {
        ctx.addIssue({
          code: 'custom',
          path: ['code'],
          message: 'Mã khuyến mãi phải gồm đúng 6 ký tự chữ in hoa hoặc số',
        })
      }
      if (val.maxUses.trim()) {
        const max = Number(val.maxUses)
        if (!Number.isInteger(max) || max < 1) {
          ctx.addIssue({
            code: 'custom',
            path: ['maxUses'],
            message: 'Số lượt dùng tối đa phải là số nguyên dương',
          })
        }
      }
      if (val.startsAt && val.endsAt && new Date(val.startsAt) >= new Date(val.endsAt)) {
        ctx.addIssue({
          code: 'custom',
          path: ['endsAt'],
          message: 'Thời gian kết thúc phải sau thời gian bắt đầu',
        })
      }
    }
  })

export function toCreatePromotionPayload(values: PromotionFormValues): CreatePromotionPayload {
  if (values.type === 'time_based') {
    return {
      name: values.name.trim(),
      description: values.description.trim() || undefined,
      type: 'time_based',
      discountType: values.discountType,
      discountValue: Number(values.discountValue),
      startsAt: new Date(values.startsAt).toISOString(),
      endsAt: new Date(values.endsAt).toISOString(),
      applyToAllPackages: values.applyToAllPackages,
      packageIds: values.applyToAllPackages ? [] : values.packageIds.map(Number),
      status: values.status,
    }
  }
  return {
    name: values.name.trim(),
    description: values.description.trim() || undefined,
    type: 'promo_code',
    code: values.code.trim().toUpperCase(),
    discountType: 'percent',
    discountValue: 100,
    startsAt: values.startsAt ? new Date(values.startsAt).toISOString() : undefined,
    endsAt: values.endsAt ? new Date(values.endsAt).toISOString() : undefined,
    maxUses: values.maxUses.trim() ? Number(values.maxUses) : 1,
    assignedMemberId: values.assignedMemberId ? Number(values.assignedMemberId) : null,
    status: values.status,
  }
}

export function toUpdatePromotionPayload(
  values: PromotionFormValues,
  original: Promotion
): UpdatePromotionPayload {
  const locked = original.usedCount > 0
  const base: UpdatePromotionPayload = {
    name: values.name.trim(),
    description: values.description.trim() || null,
    status: values.status,
    startsAt: values.startsAt ? new Date(values.startsAt).toISOString() : null,
    endsAt: values.endsAt ? new Date(values.endsAt).toISOString() : null,
  }

  if (original.type === 'time_based') {
    return {
      ...base,
      ...(!locked
        ? {
            discountType: values.discountType,
            discountValue: Number(values.discountValue),
          }
        : {}),
      applyToAllPackages: values.applyToAllPackages,
      packageIds: values.applyToAllPackages ? [] : values.packageIds.map(Number),
    }
  }

  return {
    ...base,
    ...(!locked ? { code: values.code.trim().toUpperCase() } : {}),
    maxUses: values.maxUses.trim() ? Number(values.maxUses) : null,
    assignedMemberId: values.assignedMemberId ? Number(values.assignedMemberId) : null,
  }
}

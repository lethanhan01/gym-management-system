import { toDateInput } from '@/utils/date'

export function startOfWeekVN(value: Date) {
  const vnDateStr = toDateInput(value)
  const vnDate = new Date(`${vnDateStr}T00:00:00+07:00`)
  const day = vnDate.getDay()
  vnDate.setDate(vnDate.getDate() - (day === 0 ? 6 : day - 1))
  return vnDate
}

export const LIST_PAGE_SIZE = 12

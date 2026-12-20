import i18n from '@/lib/i18n'

import type { StaffSchedule } from '@/types/staff'

export function shiftLabel(shift: StaffSchedule['shift']): string {
  return i18n.t(`shift.${shift}`, { ns: 'common' })
}

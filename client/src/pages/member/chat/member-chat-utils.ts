import { format, parseISO, isValid } from 'date-fns'
import { vi, ja } from 'date-fns/locale'

export function formatConversationDate(lastMessageAt: string | undefined | null, isJa: boolean): string {
  if (!lastMessageAt) return ''
  try {
    const d = parseISO(lastMessageAt)
    if (!isValid(d)) return ''
    const dateFormat = isJa ? 'yyyy/MM/dd' : 'dd/MM/yyyy'
    const dateLocale = isJa ? ja : vi
    return format(d, dateFormat, { locale: dateLocale })
  } catch {
    return ''
  }
}

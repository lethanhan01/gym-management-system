export function formatDateKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function getNext7Days(): Array<{ dateStr: string; dateObj: Date }> {
  const days: Array<{ dateStr: string; dateObj: Date }> = []
  const base = new Date()
  for (let i = 0; i < 7; i++) {
    const d = new Date(base)
    d.setDate(base.getDate() + i)
    days.push({
      dateStr: formatDateKey(d),
      dateObj: d,
    })
  }
  return days
}

export function formatSlotTime(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
}

export function getAvailableDayLabel(
  idx: number,
  dateObj: Date,
  locale: string,
  todayLabel: string,
  tomorrowLabel: string
): string {
  if (idx === 0) return todayLabel
  if (idx === 1) return tomorrowLabel
  return dateObj.toLocaleDateString(locale, { weekday: 'short' })
}

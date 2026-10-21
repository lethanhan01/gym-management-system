export function isSyntheticLineEmail(email?: string | null): boolean {
  if (!email) return false
  return (
    email.startsWith('line_') ||
    email.includes('@line.user') ||
    email.includes('@mockline') ||
    email.includes('@line.local')
  )
}

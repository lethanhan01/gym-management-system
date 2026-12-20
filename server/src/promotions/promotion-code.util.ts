import { randomBytes } from 'node:crypto'

// Loại bỏ 0, O, 1, I để tránh hội viên nhập nhầm khi đọc từ thông báo
const PROMO_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const PROMO_CODE_LENGTH = 6
const PROMO_CODE_REGEX = /^[A-Z0-9]{6}$/

export function normalizePromoCode(raw: string): string {
  return raw.trim().toUpperCase()
}

export function isValidPromoCodeFormat(code: string): boolean {
  return PROMO_CODE_REGEX.test(code)
}

export function generatePromoCode6(): string {
  const bytes = randomBytes(PROMO_CODE_LENGTH)
  let result = ''
  for (let i = 0; i < PROMO_CODE_LENGTH; i++) {
    result += PROMO_CODE_ALPHABET[bytes[i] % PROMO_CODE_ALPHABET.length]
  }
  return result
}

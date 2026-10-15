import { z } from 'zod'

export const envSchema = z.object({
  VITE_API_URL: z
    .string()
    .url('VITE_API_URL phải là một URL hợp lệ')
    .optional()
    .or(z.literal('')),
  VITE_WS_URL: z.string().optional().default(''),
  VITE_LIFF_ID: z.string().optional().default(''),
  VITE_APP_MODE: z.enum(['development', 'production', 'test']).default('development'),
  VITE_ENABLE_MOCK: z
    .union([z.boolean(), z.string()])
    .transform((v) => v === true || v === 'true')
    .optional()
    .default(false),
})

export type Env = z.infer<typeof envSchema>

export function validateEnv(
  rawEnv: Record<string, unknown> = typeof import.meta !== 'undefined' && import.meta.env
    ? (import.meta.env as Record<string, unknown>)
    : {}
): Env {
  const result = envSchema.safeParse(rawEnv)
  if (!result.success) {
    const errorDetails = result.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ')
    console.error('❌ Cấu hình biến môi trường không hợp lệ:', errorDetails)
    throw new Error(`Cấu hình biến môi trường không hợp lệ: ${errorDetails}`)
  }
  return result.data
}

let cachedEnv: Env | null = null

export function getEnv(): Env {
  if (!cachedEnv) {
    cachedEnv = validateEnv()
  }
  return cachedEnv
}

export const env = validateEnv()

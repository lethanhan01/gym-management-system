import { describe, it, expect } from 'vitest'
import { validateEnv, envSchema } from './env'

describe('Environment Validator (env.ts)', () => {
  it('parses valid environment with empty API URL (dev proxy)', () => {
    const raw = {
      VITE_API_URL: '',
      VITE_APP_MODE: 'development',
      VITE_ENABLE_MOCK: 'false',
    }
    const parsed = validateEnv(raw)
    expect(parsed.VITE_API_URL).toBe('')
    expect(parsed.VITE_APP_MODE).toBe('development')
    expect(parsed.VITE_ENABLE_MOCK).toBe(false)
  })

  it('parses valid environment with absolute API URL', () => {
    const raw = {
      VITE_API_URL: 'https://api.rogym.com',
      VITE_APP_MODE: 'production',
      VITE_ENABLE_MOCK: 'true',
    }
    const parsed = validateEnv(raw)
    expect(parsed.VITE_API_URL).toBe('https://api.rogym.com')
    expect(parsed.VITE_APP_MODE).toBe('production')
    expect(parsed.VITE_ENABLE_MOCK).toBe(true)
  })

  it('throws descriptive error on invalid URL', () => {
    const raw = {
      VITE_API_URL: 'not-a-valid-url',
    }
    expect(() => validateEnv(raw)).toThrowError(/VITE_API_URL/)
  })

  it('transforms boolean flag accurately', () => {
    const raw = {
      VITE_ENABLE_MOCK: true,
    }
    const parsed = validateEnv(raw)
    expect(parsed.VITE_ENABLE_MOCK).toBe(true)
  })
})

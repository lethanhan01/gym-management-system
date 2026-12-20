/**
 * ============================================================================
 * AUTHENTICATION & IDENTITY TYPES
 * ============================================================================
 */

import type { AuthUser, Role, AuthProvider } from '@/stores/authStore'

// 1. RE-EXPORTS FROM AUTH STORE (Source of Truth)
export type { AuthUser, Role, AuthProvider }

// 2. DOMAIN MODELS & ENTITIES (Server Data Shapes)
export interface ServerLoginData {
  accessToken: string
  user: {
    userId: string
    email: string
    fullName: string
    roles: string[]
    staffId?: string | null
    memberId?: string | null
  }
}

export interface ServerMeData {
  userId: string
  email: string
  fullName: string
  roles: string[]
  status?: string
  phone?: string | null
  staffId?: string | null
  memberId?: string | null
  lineLinked?: boolean
}

// 3. DTOS & REQUEST PAYLOADS
export interface LoginCredentials {
  email: string
  password: string
}

export interface ChangePasswordPayload {
  currentPassword: string
  newPassword: string
}

export interface ForgotPasswordPayload {
  email: string
}

export interface VerifyResetOtpPayload {
  email: string
  otp: string
}

export interface ResetPasswordPayload {
  newPassword: string
}

export interface RegisterPayload {
  fullName: string
  phone: string
  email: string
  password: string
  dateOfBirth: string
  address?: string
}

export interface VerifyEmailPayload {
  email: string
  otp: string
}

export interface ResendVerificationPayload {
  email: string
}

// 4. RESULTS & RESPONSES
export interface AuthLoginResult {
  user: AuthUser
  token: string
}

export interface RegisterResult {
  userId: string
  email: string
  message: string
}

export interface LineLinkResult {
  lineName: string
  avatarUrl?: string | null
}

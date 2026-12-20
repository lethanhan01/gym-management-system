import { lazy } from 'react'
import { Route } from 'react-router-dom'
import AuthLayout from '../layouts/AuthLayout'

// Auth
const LoginPage = lazy(() => import('../pages/auth/LoginPage'))
const ForgotPasswordPage = lazy(() => import('../pages/auth/ForgotPasswordPage'))
const ResetPasswordPage = lazy(() => import('../pages/auth/ResetPasswordPage'))
const NewPasswordPage = lazy(() => import('../pages/auth/NewPasswordPage'))

export const authRoutes = (
  <Route element={<AuthLayout />}>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
    <Route path="/reset-password" element={<ResetPasswordPage />} />
    <Route path="/reset-password/new-password" element={<NewPasswordPage />} />
  </Route>
)

import { Routes, Route, Navigate } from 'react-router-dom'
import { publicRoutes } from './public.routes'
import { authRoutes } from './auth.routes'
import { memberRoutes } from './member.routes'
import { trainerRoutes } from './trainer.routes'
import { staffRoutes } from './staff.routes'
import { ownerRoutes } from './owner.routes'

export function AppRoutes() {
  return (
    <Routes>
      {publicRoutes}
      {authRoutes}
      {memberRoutes}
      {trainerRoutes}
      {staffRoutes}
      {ownerRoutes}

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

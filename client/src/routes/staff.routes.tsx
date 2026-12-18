import { lazy } from 'react'
import { Route, Navigate } from 'react-router-dom'
import { ProtectedRoute } from '../components/shared/protected-route/ProtectedRoute'
import { DashboardLayout } from './dashboard-layout.lazy'

// Staff
const StaffDashboardPage = lazy(() => import('../pages/staff/DashboardPage'))
const StaffProfilePage = lazy(() => import('../pages/staff/ProfilePage'))
const StaffSchedulePage = lazy(() => import('../pages/staff/SchedulePage'))
const MembersPage = lazy(() => import('../pages/staff/members/MembersPage'))
const MemberDetailPage = lazy(() => import('../pages/staff/members/MemberDetailPage'))
const MemberRegisterPage = lazy(() => import('../pages/staff/members/MemberRegisterPage'))
const RenewalPage = lazy(() => import('../pages/staff/renewal/RenewalPage'))
const PromotionsPage = lazy(() => import('../pages/admin/promotions/PromotionsPage'))
const NewsManagementPage = lazy(() => import('../pages/admin/news/NewsManagementPage'))
const CheckInPage = lazy(() => import('../pages/staff/check-in/CheckInPage'))
const StaffAttendancePage = lazy(() => import('../pages/staff/attendance/AttendancePage'))
const StaffFeedbackPage = lazy(() => import('../pages/staff/feedback/FeedbackPage'))
const FacilityPage = lazy(() => import('../pages/staff/facility/FacilityPage'))
const EquipmentPage = lazy(() => import('../pages/staff/equipment/EquipmentPage'))

export const staffRoutes = (
  <Route
    element={
      <ProtectedRoute allowedRoles={['staff', 'owner']}>
        <DashboardLayout />
      </ProtectedRoute>
    }
  >
    <Route path="/staff" element={<StaffDashboardPage />} />
    <Route path="/staff/profile" element={<StaffProfilePage />} />
    <Route path="/staff/schedule" element={<Navigate to="/staff/schedules" replace />} />
    <Route path="/staff/schedules" element={<StaffSchedulePage />} />
    <Route path="/staff/members" element={<MembersPage />} />
    <Route path="/staff/members/register" element={<MemberRegisterPage />} />
    <Route path="/staff/members/:id" element={<MemberDetailPage />} />
    <Route path="/staff/renewal" element={<RenewalPage />} />
    <Route path="/staff/promotions" element={<PromotionsPage />} />
    <Route path="/staff/news" element={<NewsManagementPage />} />
    <Route path="/staff/check-in" element={<CheckInPage />} />
    <Route path="/staff/attendance" element={<StaffAttendancePage />} />
    <Route path="/staff/feedback" element={<StaffFeedbackPage />} />
    <Route path="/staff/facility" element={<FacilityPage />} />
    <Route path="/staff/equipment" element={<EquipmentPage />} />
  </Route>
)

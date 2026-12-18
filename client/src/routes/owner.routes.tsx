import { lazy } from 'react'
import { Route, Navigate } from 'react-router-dom'
import { ProtectedRoute } from '../components/shared/protected-route/ProtectedRoute'
import { DashboardLayout } from './dashboard-layout.lazy'

// Owner
const OwnerDashboardPage = lazy(() => import('../pages/owner/DashboardPage'))
const OwnerProfilePage = lazy(() => import('../pages/owner/ProfilePage'))
const StaffFeedbackPage = lazy(() => import('../pages/staff/feedback/FeedbackPage'))
const OwnerPackagesPage = lazy(() => import('../pages/owner/packages/PackagesPage'))
const PromotionsPage = lazy(() => import('../pages/admin/promotions/PromotionsPage'))
const NewsManagementPage = lazy(() => import('../pages/admin/news/NewsManagementPage'))
const UsersOverviewPage = lazy(() => import('../pages/owner/users/UsersOverviewPage'))
const UsersPage = lazy(() => import('../pages/owner/staff-management/UsersPage'))
const UserDetailPage = lazy(() => import('../pages/owner/staff-management/UserDetailPage'))
const OwnerSchedulePage = lazy(() => import('../pages/owner/staff-management/SchedulePage'))
const GroupsPage = lazy(() => import('../pages/owner/rbac/GroupsPage'))
const PermissionsPage = lazy(() => import('../pages/owner/rbac/PermissionsPage'))
const RevenuePage = lazy(() => import('../pages/owner/reports/RevenuePage'))
const OwnerEquipmentPage = lazy(() => import('../pages/owner/equipment/EquipmentPage'))
const EmployeePerformanceReportPage = lazy(
  () => import('../pages/owner/reports/EmployeePerformanceReportPage')
)
const TransactionInvoicesPage = lazy(
  () => import('../pages/owner/reports/TransactionInvoicesPage')
)

export const ownerRoutes = (
  <Route
    element={
      <ProtectedRoute allowedRoles={['owner']}>
        <DashboardLayout />
      </ProtectedRoute>
    }
  >
    <Route path="/owner" element={<OwnerDashboardPage />} />
    <Route path="/owner/profile" element={<OwnerProfilePage />} />
    <Route path="/owner/feedback" element={<StaffFeedbackPage />} />
    <Route path="/owner/packages" element={<OwnerPackagesPage />} />
    <Route path="/owner/promotions" element={<PromotionsPage />} />
    <Route path="/owner/news" element={<NewsManagementPage />} />
    <Route path="/owner/users" element={<UsersOverviewPage />} />
    <Route path="/owner/staff" element={<UsersPage />} />
    <Route path="/owner/staff/new" element={<UserDetailPage />} />
    <Route path="/owner/staff/schedules" element={<OwnerSchedulePage />} />
    <Route path="/owner/staff/:id" element={<UserDetailPage />} />
    <Route path="/owner/equipment" element={<OwnerEquipmentPage />} />
    <Route path="/owner/rbac/groups" element={<GroupsPage />} />
    <Route path="/owner/rbac/permissions" element={<PermissionsPage />} />
    <Route path="/owner/revenue" element={<RevenuePage />} />
    <Route
      path="/owner/reports/staff-performance"
      element={<Navigate to="/owner/reports/employee-performance" replace />}
    />
    <Route
      path="/owner/reports/employee-performance"
      element={<EmployeePerformanceReportPage />}
    />
    <Route path="/owner/reports/transaction-invoices" element={<TransactionInvoicesPage />} />
  </Route>
)

import { lazy } from 'react'
import { Route } from 'react-router-dom'
import { ProtectedRoute } from '../components/shared/protected-route/ProtectedRoute'
import { SubscriptionRequired } from '../components/shared/subscription-required/SubscriptionRequired'
import { DashboardLayout } from './dashboard-layout.lazy'

// Member — public registration flow
const RegisterPage = lazy(() => import('../pages/member/register/RegisterPage'))
const VerifyEmailPage = lazy(() => import('../pages/member/register/VerifyEmailPage'))
const PaymentPage = lazy(() => import('../pages/member/subscription/PaymentPage'))
const RegisterSuccessPage = lazy(() => import('../pages/member/register/RegisterSuccessPage'))

// Member — protected
const MemberDashboardPage = lazy(() => import('../pages/member/DashboardPage'))
const MemberProfilePage = lazy(() => import('../pages/member/ProfilePage'))
const PaymentAccountsPage = lazy(() => import('../pages/member/PaymentAccountsPage'))
const CurrentPackagePage = lazy(() => import('../pages/member/subscription/CurrentPackagePage'))
const RenewPackagePage = lazy(() => import('../pages/member/subscription/RenewPackagePage'))
const PackageHistoryPage = lazy(() => import('../pages/member/subscription/PackageHistoryPage'))
const SubscriptionSetupPage = lazy(
  () => import('../pages/member/subscription/SubscriptionSetupPage')
)
const SubscriptionCheckoutPage = lazy(
  () => import('../pages/member/subscription/SubscriptionCheckoutPage')
)
const MyPlanPage = lazy(() => import('../pages/member/workout/MyPlanPage'))
const MemberPlanBuilderPage = lazy(() => import('../pages/member/workout/PlanBuilderPage'))
const MemberExercisesPage = lazy(() => import('../pages/member/workout/ExercisesPage'))
const WorkoutHistoryPage = lazy(() => import('../pages/member/workout/WorkoutHistoryPage'))
const WorkoutSessionPage = lazy(() => import('../pages/member/workout/WorkoutSessionPage'))
const WorkoutSchedulePage = lazy(() => import('../pages/member/workout/WorkoutSchedulePage'))
const CreateWorkoutSessionPage = lazy(
  () => import('../pages/member/workout/CreateWorkoutSessionPage')
)
const CreateWorkoutDaySessionPage = lazy(
  () => import('../pages/member/workout/CreateWorkoutDaySessionPage')
)
const MemberAttendancePage = lazy(() => import('../pages/member/attendance/AttendancePage'))
const MemberCheckInPage = lazy(() => import('../pages/member/check-in/CheckInPage'))
const ProgressPage = lazy(() => import('../pages/member/progress/ProgressPage'))
const MyFeedbackPage = lazy(() => import('../pages/member/feedback/MyFeedbackPage'))
const SendFeedbackPage = lazy(() => import('../pages/member/feedback/SendFeedbackPage'))
const ChooseTrainerPage = lazy(() => import('../pages/member/ChooseTrainerPage'))
const MemberChatPage = lazy(() => import('../pages/member/chat/MemberChatPage'))
const MyNutritionPlanPage = lazy(() => import('../pages/member/nutrition/MyNutritionPlanPage'))
const MemberNewsListPage = lazy(() => import('../pages/member/news/MemberNewsListPage'))
const MemberNewsDetailPage = lazy(() => import('../pages/member/news/MemberNewsDetailPage'))

export const memberRoutes = (
  <>
    {/* Member — public registration flow */}
    <Route path="/member/register" element={<RegisterPage />} />
    <Route path="/member/verify-email" element={<VerifyEmailPage />} />
    <Route path="/member/payment" element={<PaymentPage />} />
    <Route path="/member/register-success" element={<RegisterSuccessPage />} />

    {/* Member — protected */}
    <Route
      element={
        <ProtectedRoute allowedRoles={['member']}>
          <DashboardLayout />
        </ProtectedRoute>
      }
    >
      {/* Accessible regardless of subscription */}
      <Route path="/member/profile" element={<MemberProfilePage />} />
      <Route path="/member/payment-accounts" element={<PaymentAccountsPage />} />
      <Route path="/member/subscription/setup" element={<SubscriptionSetupPage />} />
      <Route path="/member/subscription/buy" element={<SubscriptionSetupPage />} />
      <Route
        path="/member/subscription/buy/payment"
        element={<SubscriptionCheckoutPage mode="buy" />}
      />
      <Route path="/member/subscription/current" element={<CurrentPackagePage />} />
      <Route path="/member/subscription/renew" element={<RenewPackagePage />} />
      <Route
        path="/member/subscription/renew/payment"
        element={<SubscriptionCheckoutPage mode="renew" />}
      />
      <Route path="/member/subscription/history" element={<PackageHistoryPage />} />
      <Route path="/member/news" element={<MemberNewsListPage />} />
      <Route path="/member/news/:id" element={<MemberNewsDetailPage />} />

      {/* Require active subscription */}
      <Route element={<SubscriptionRequired />}>
        <Route path="/member" element={<MemberDashboardPage />} />
        <Route path="/member/workout/plan" element={<MyPlanPage />} />
        <Route path="/member/workout/exercises" element={<MemberExercisesPage />} />
        <Route path="/member/workout/builder" element={<MemberPlanBuilderPage />} />
        <Route path="/member/workout/builder/:planId" element={<MemberPlanBuilderPage />} />
        <Route path="/member/workout/history" element={<WorkoutHistoryPage />} />
        <Route path="/member/workout/session/:id" element={<WorkoutSessionPage />} />
        <Route path="/member/workout/sessions" element={<WorkoutSchedulePage />} />
        <Route path="/member/workout/create-session" element={<CreateWorkoutSessionPage />} />
        <Route path="/member/workout/create-session/day/:planDayId" element={<CreateWorkoutDaySessionPage />} />
        <Route path="/member/check-in" element={<MemberCheckInPage />} />
        <Route path="/member/attendance" element={<MemberAttendancePage />} />
        <Route path="/member/progress" element={<ProgressPage />} />
        <Route path="/member/feedback" element={<MyFeedbackPage />} />
        <Route path="/member/feedback/send" element={<SendFeedbackPage />} />
        <Route path="/member/choose-trainer" element={<ChooseTrainerPage />} />
        <Route path="/member/chat" element={<MemberChatPage />} />
        <Route path="/member/nutrition" element={<MyNutritionPlanPage />} />
      </Route>
    </Route>
  </>
)

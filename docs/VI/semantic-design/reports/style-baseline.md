# Báo Cáo Đo Đạc Style Baseline (Phase 0)

> Tự động tạo bởi `scripts/audit/measure-styles.mjs` vào lúc 2026-10-16T15:26:03.386Z.
> Phạm vi quét: `client/src/` (bỏ qua test files).

## 1. Tổng Hợp Toàn Dự Án

| Chỉ số | Giá trị Hiện tại | Mục tiêu Sau Dự án |
|---|---|---|
| **Tổng số files quét** | 305 | – |
| **Số files có vết style/token** | 166 | – |
| **HEX hardcode (TSX & CSS ngoài tokens.css)** | **501** | **0** |
| **Class raw palette Tailwind** | **1788** | **0** |
| **Tham chiếu token cũ (`rogym-*`)** | **2870** | **0** |
| **Tham chiếu class tĩnh (`rogym-sx-*`)** | **525** | **0** |
| **Khai báo token cục bộ trong `components/*.css`** | **24** | **0** |
| **Inline styles (`style={{...}}`)** | 42 | Giảm thiểu |
| **Dark variant Tailwind (`dark:*`)** | 3 | Chuẩn hóa |

## 2. Thống Kê Chi Tiết Từng File

| File | HEX | Raw Palette | `rogym-*` Refs | `rogym-sx-*` | Component Decls | Inline Styles | Dark Variants |
|---|---|---|---|---|---|---|---|
| `src/components/charts/MemberWeightChart.tsx` | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| `src/components/chat/ChatImageModal.tsx` | 0 | 1 | 0 | 0 | 0 | 0 | 0 |
| `src/components/chat/ChatInput.tsx` | 0 | 20 | 11 | 0 | 0 | 0 | 0 |
| `src/components/chat/ChatWindow.tsx` | 0 | 21 | 15 | 0 | 0 | 0 | 0 |
| `src/components/chat/FloatingChatWidget.tsx` | 0 | 18 | 21 | 0 | 0 | 2 | 0 |
| `src/components/chat/LazyEmojiPicker.tsx` | 0 | 2 | 2 | 0 | 0 | 1 | 0 |
| `src/components/home/HomeNavbar.tsx` | 0 | 3 | 8 | 0 | 0 | 0 | 0 |
| `src/components/OwnerUI.tsx` | 0 | 0 | 2 | 0 | 0 | 1 | 0 |
| `src/components/PackagePicker.tsx` | 0 | 8 | 50 | 1 | 0 | 0 | 0 |
| `src/components/profile/ProfileInfoRow.tsx` | 0 | 3 | 1 | 0 | 0 | 0 | 0 |
| `src/components/shared/BottomNav.tsx` | 0 | 0 | 12 | 0 | 0 | 0 | 0 |
| `src/components/shared/NotificationBell.tsx` | 0 | 0 | 19 | 0 | 0 | 0 | 0 |
| `src/components/shared/NotificationUI.tsx` | 0 | 0 | 11 | 0 | 0 | 0 | 0 |
| `src/components/shared/OwnerDateRangeFilter.tsx` | 0 | 0 | 4 | 0 | 0 | 0 | 0 |
| `src/components/shared/Sidebar.tsx` | 0 | 0 | 13 | 0 | 0 | 0 | 0 |
| `src/components/shared/Spinner.tsx` | 0 | 0 | 0 | 0 | 0 | 2 | 0 |
| `src/components/shared/SubscriptionRequired.tsx` | 0 | 0 | 2 | 0 | 0 | 0 | 0 |
| `src/components/shared/Topbar.tsx` | 0 | 0 | 5 | 0 | 0 | 0 | 0 |
| `src/components/staff/StaffScheduleCalendar.tsx` | 0 | 12 | 17 | 0 | 0 | 0 | 0 |
| `src/components/trainer/SessionDetailModal.tsx` | 0 | 18 | 14 | 0 | 0 | 0 | 0 |
| `src/components/ui/button-utils.ts` | 0 | 0 | 27 | 0 | 0 | 0 | 0 |
| `src/components/ui/Card.tsx` | 0 | 1 | 6 | 0 | 0 | 0 | 0 |
| `src/components/ui/DatePickerInput.tsx` | 0 | 4 | 18 | 0 | 0 | 1 | 0 |
| `src/components/ui/DateTimePickerInput.tsx` | 0 | 0 | 14 | 0 | 0 | 1 | 0 |
| `src/components/ui/FilterDropdown.tsx` | 0 | 0 | 1 | 0 | 0 | 0 | 0 |
| `src/components/ui/input-utils.ts` | 0 | 0 | 1 | 0 | 0 | 0 | 0 |
| `src/components/ui/LanguageSwitcher.tsx` | 0 | 0 | 6 | 0 | 0 | 0 | 0 |
| `src/components/ui/PageUI.tsx` | 0 | 0 | 1 | 0 | 0 | 0 | 0 |
| `src/components/ui/ProgressBar.tsx` | 0 | 0 | 0 | 0 | 0 | 1 | 0 |
| `src/components/ui/SanitizedHTML.tsx` | 0 | 0 | 1 | 0 | 0 | 0 | 1 |
| `src/components/ui/SearchInput.tsx` | 0 | 0 | 1 | 0 | 0 | 0 | 0 |
| `src/components/ui/SearchToolbar.tsx` | 0 | 0 | 2 | 0 | 0 | 0 | 0 |
| `src/components/ui/SegmentedControl.tsx` | 0 | 6 | 4 | 0 | 0 | 0 | 0 |
| `src/components/ui/Select.tsx` | 0 | 0 | 6 | 0 | 0 | 0 | 0 |
| `src/components/ui/Skeleton.tsx` | 0 | 0 | 0 | 0 | 0 | 1 | 0 |
| `src/components/ui/StatCard.tsx` | 0 | 0 | 2 | 0 | 0 | 0 | 0 |
| `src/components/ui/Tabs.tsx` | 0 | 1 | 0 | 0 | 0 | 0 | 0 |
| `src/components/ui/TagInput.tsx` | 0 | 10 | 3 | 0 | 0 | 0 | 0 |
| `src/components/ui/textarea-utils.ts` | 0 | 0 | 1 | 0 | 0 | 0 | 0 |
| `src/components/ui/VirtualDataTable.tsx` | 0 | 0 | 0 | 0 | 0 | 5 | 0 |
| `src/components/workout/ExerciseSearchPicker.tsx` | 0 | 16 | 17 | 0 | 0 | 0 | 0 |
| `src/components/workout/ExerciseUI.tsx` | 0 | 4 | 7 | 0 | 0 | 0 | 0 |
| `src/components/workout/PlanBuilderUI.tsx` | 0 | 0 | 4 | 0 | 0 | 0 | 0 |
| `src/layouts/DashboardLayout.tsx` | 0 | 0 | 2 | 0 | 0 | 0 | 0 |
| `src/lib/liff.ts` | 0 | 0 | 2 | 0 | 0 | 0 | 0 |
| `src/lib/owner-constants.ts` | 13 | 0 | 0 | 0 | 0 | 0 | 0 |
| `src/lib/score-utils.ts` | 4 | 0 | 0 | 0 | 0 | 0 | 0 |
| `src/lib/toast.tsx` | 0 | 0 | 3 | 0 | 0 | 0 | 0 |
| `src/pages/auth/_authui.tsx` | 3 | 0 | 23 | 13 | 0 | 0 | 0 |
| `src/pages/auth/ForgotPasswordPage.tsx` | 0 | 0 | 8 | 8 | 0 | 0 | 0 |
| `src/pages/auth/LoginPage.tsx` | 0 | 6 | 2 | 0 | 0 | 0 | 0 |
| `src/pages/auth/NewPasswordPage.tsx` | 0 | 0 | 6 | 5 | 0 | 0 | 0 |
| `src/pages/auth/OtpInput.tsx` | 0 | 0 | 3 | 1 | 0 | 0 | 0 |
| `src/pages/auth/ResetPasswordPage.tsx` | 0 | 0 | 6 | 4 | 0 | 0 | 0 |
| `src/pages/dev/DesignSystemShowcasePage.tsx` | 7 | 12 | 5 | 0 | 0 | 2 | 0 |
| `src/pages/dev/LineMockInboxPage.tsx` | 4 | 340 | 29 | 0 | 0 | 6 | 0 |
| `src/pages/dev/showcase/components/ComponentPlaygroundCard.tsx` | 0 | 9 | 1 | 0 | 0 | 0 | 0 |
| `src/pages/dev/showcase/components/QuickComponentFinder.tsx` | 0 | 27 | 6 | 0 | 0 | 0 | 0 |
| `src/pages/dev/showcase/sections/ButtonsShowcase.tsx` | 0 | 14 | 0 | 0 | 0 | 0 | 0 |
| `src/pages/dev/showcase/sections/DataDisplayShowcase.tsx` | 0 | 30 | 9 | 0 | 0 | 0 | 0 |
| `src/pages/dev/showcase/sections/FeedbackShowcase.tsx` | 1 | 4 | 0 | 0 | 0 | 0 | 0 |
| `src/pages/dev/showcase/sections/FormsShowcase.tsx` | 0 | 21 | 2 | 0 | 0 | 0 | 0 |
| `src/pages/dev/showcase/sections/GymDomainFlowsShowcase.tsx` | 0 | 66 | 9 | 0 | 0 | 0 | 0 |
| `src/pages/dev/showcase/sections/NavigationShowcase.tsx` | 0 | 11 | 1 | 0 | 0 | 0 | 0 |
| `src/pages/dev/showcase/sections/OverlaysShowcase.tsx` | 0 | 14 | 0 | 0 | 0 | 0 | 0 |
| `src/pages/home/ContactPage.tsx` | 0 | 19 | 9 | 1 | 0 | 0 | 0 |
| `src/pages/home/HomePage.tsx` | 2 | 4 | 76 | 55 | 0 | 0 | 0 |
| `src/pages/home/PackagesPage.tsx` | 0 | 6 | 8 | 1 | 0 | 0 | 0 |
| `src/pages/home/ProgramsPage.tsx` | 0 | 5 | 3 | 1 | 0 | 0 | 0 |
| `src/pages/home/TrainersPage.tsx` | 0 | 5 | 3 | 1 | 0 | 0 | 0 |
| `src/pages/member/attendance/AttendancePage.tsx` | 0 | 5 | 16 | 11 | 0 | 0 | 0 |
| `src/pages/member/chat/MemberChatPage.tsx` | 0 | 31 | 22 | 0 | 0 | 0 | 0 |
| `src/pages/member/check-in/CheckInPage.tsx` | 1 | 10 | 7 | 0 | 0 | 0 | 0 |
| `src/pages/member/ChooseTrainerPage.tsx` | 0 | 15 | 4 | 0 | 0 | 0 | 0 |
| `src/pages/member/components/TrainerReviewsModal.tsx` | 0 | 28 | 9 | 0 | 0 | 0 | 0 |
| `src/pages/member/DashboardPage.tsx` | 1 | 17 | 22 | 3 | 0 | 0 | 0 |
| `src/pages/member/feedback/MyFeedbackPage.tsx` | 0 | 40 | 2 | 0 | 0 | 0 | 0 |
| `src/pages/member/feedback/SendFeedbackPage.tsx` | 0 | 58 | 11 | 0 | 0 | 0 | 0 |
| `src/pages/member/PaymentAccountsPage.tsx` | 0 | 2 | 8 | 3 | 0 | 0 | 0 |
| `src/pages/member/ProfilePage.tsx` | 0 | 20 | 7 | 0 | 0 | 0 | 0 |
| `src/pages/member/progress/ProgressPage.tsx` | 0 | 14 | 17 | 4 | 0 | 0 | 0 |
| `src/pages/member/register/RegisterPage.tsx` | 0 | 0 | 5 | 4 | 0 | 0 | 0 |
| `src/pages/member/register/RegisterSuccessPage.tsx` | 0 | 1 | 17 | 15 | 0 | 0 | 0 |
| `src/pages/member/register/VerifyEmailPage.tsx` | 0 | 0 | 6 | 4 | 0 | 0 | 0 |
| `src/pages/member/subscription/CurrentPackagePage.tsx` | 0 | 25 | 24 | 0 | 0 | 0 | 0 |
| `src/pages/member/subscription/PackageHistoryPage.tsx` | 0 | 6 | 3 | 1 | 0 | 0 | 0 |
| `src/pages/member/subscription/PaymentPage.tsx` | 0 | 0 | 19 | 15 | 0 | 0 | 0 |
| `src/pages/member/subscription/RenewPackagePage.tsx` | 0 | 5 | 4 | 0 | 0 | 0 | 0 |
| `src/pages/member/subscription/SubscriptionCheckoutPage.tsx` | 0 | 2 | 14 | 13 | 0 | 0 | 0 |
| `src/pages/member/subscription/SubscriptionSetupPage.tsx` | 0 | 5 | 7 | 0 | 0 | 0 | 0 |
| `src/pages/member/workout/BookPtSessionModal.tsx` | 0 | 72 | 22 | 0 | 0 | 0 | 0 |
| `src/pages/member/workout/CancelPtBookingModal.tsx` | 0 | 6 | 1 | 0 | 0 | 0 | 0 |
| `src/pages/member/workout/create-session/SessionConfigModal.tsx` | 0 | 4 | 1 | 1 | 0 | 0 | 0 |
| `src/pages/member/workout/create-session/WorkoutFocusModal.tsx` | 0 | 49 | 0 | 0 | 0 | 3 | 0 |
| `src/pages/member/workout/create-session/WorkoutPlanList.tsx` | 0 | 4 | 7 | 5 | 0 | 0 | 0 |
| `src/pages/member/workout/CreateWorkoutDaySessionPage.tsx` | 0 | 9 | 11 | 10 | 0 | 0 | 0 |
| `src/pages/member/workout/ExercisesPage.tsx` | 0 | 5 | 7 | 6 | 0 | 0 | 0 |
| `src/pages/member/workout/MyPlanPage.tsx` | 0 | 18 | 27 | 22 | 0 | 1 | 0 |
| `src/pages/member/workout/PlanBuilderPage.tsx` | 0 | 28 | 43 | 24 | 0 | 0 | 0 |
| `src/pages/member/workout/WorkoutHistoryPage.tsx` | 0 | 7 | 14 | 11 | 0 | 0 | 0 |
| `src/pages/member/workout/WorkoutSchedulePage.tsx` | 0 | 35 | 57 | 39 | 0 | 0 | 0 |
| `src/pages/member/workout/WorkoutSessionPage.tsx` | 0 | 5 | 15 | 8 | 0 | 0 | 0 |
| `src/pages/owner/DashboardPage.tsx` | 0 | 15 | 20 | 0 | 0 | 0 | 0 |
| `src/pages/owner/equipment/EquipmentPage.tsx` | 0 | 4 | 5 | 0 | 0 | 0 | 0 |
| `src/pages/owner/packages/PackagesPage.tsx` | 4 | 5 | 4 | 0 | 0 | 1 | 0 |
| `src/pages/owner/ProfilePage.tsx` | 0 | 9 | 14 | 0 | 0 | 0 | 0 |
| `src/pages/owner/rbac/GroupsPage.tsx` | 0 | 23 | 22 | 0 | 0 | 0 | 0 |
| `src/pages/owner/rbac/PermissionsPage.tsx` | 11 | 6 | 5 | 0 | 0 | 1 | 0 |
| `src/pages/owner/reports/EmployeePerformanceReportPage.tsx` | 0 | 29 | 28 | 0 | 0 | 1 | 0 |
| `src/pages/owner/reports/RevenuePage.tsx` | 0 | 17 | 32 | 0 | 0 | 5 | 0 |
| `src/pages/owner/reports/TransactionInvoicesPage.tsx` | 2 | 0 | 27 | 0 | 0 | 0 | 0 |
| `src/pages/owner/staff-management/SchedulePage.tsx` | 0 | 6 | 5 | 0 | 0 | 0 | 0 |
| `src/pages/owner/staff-management/UserDetailPage.tsx` | 4 | 7 | 6 | 0 | 0 | 2 | 0 |
| `src/pages/owner/staff-management/UsersPage.tsx` | 4 | 1 | 2 | 0 | 0 | 2 | 0 |
| `src/pages/owner/users/UsersOverviewPage.tsx` | 6 | 4 | 16 | 0 | 0 | 3 | 0 |
| `src/pages/staff/attendance/AttendancePage.tsx` | 0 | 10 | 21 | 9 | 0 | 0 | 0 |
| `src/pages/staff/check-in/CheckInPage.tsx` | 0 | 20 | 20 | 0 | 0 | 0 | 0 |
| `src/pages/staff/DashboardPage.tsx` | 0 | 13 | 20 | 1 | 0 | 0 | 0 |
| `src/pages/staff/equipment/EquipmentPage.tsx` | 0 | 14 | 9 | 0 | 0 | 0 | 0 |
| `src/pages/staff/facility/FacilityPage.tsx` | 0 | 1 | 3 | 0 | 0 | 0 | 0 |
| `src/pages/staff/feedback/FeedbackPage.tsx` | 0 | 45 | 14 | 0 | 0 | 0 | 0 |
| `src/pages/staff/members/MemberDetailPage.tsx` | 0 | 6 | 8 | 0 | 0 | 0 | 0 |
| `src/pages/staff/members/MemberRegisterPage.tsx` | 0 | 14 | 20 | 0 | 0 | 0 | 0 |
| `src/pages/staff/members/MembersPage.tsx` | 0 | 2 | 7 | 0 | 0 | 0 | 0 |
| `src/pages/staff/ProfilePage.tsx` | 0 | 3 | 10 | 0 | 0 | 0 | 0 |
| `src/pages/staff/renewal/RenewalPage.tsx` | 0 | 38 | 70 | 0 | 0 | 0 | 0 |
| `src/pages/staff/SchedulePage.tsx` | 0 | 1 | 1 | 0 | 0 | 0 | 0 |
| `src/pages/trainer/chat/TrainerChatPage.tsx` | 0 | 20 | 16 | 0 | 0 | 0 | 0 |
| `src/pages/trainer/DashboardPage.tsx` | 0 | 5 | 21 | 0 | 0 | 0 | 0 |
| `src/pages/trainer/exercises/ExercisesPage.tsx` | 0 | 0 | 13 | 0 | 0 | 0 | 0 |
| `src/pages/trainer/plans/PlanBuilderPage.tsx` | 0 | 11 | 30 | 0 | 0 | 0 | 0 |
| `src/pages/trainer/plans/WorkoutPlansPage.tsx` | 0 | 11 | 4 | 0 | 0 | 0 | 0 |
| `src/pages/trainer/profile/TrainerMainCard.tsx` | 0 | 27 | 26 | 0 | 0 | 0 | 0 |
| `src/pages/trainer/profile/TrainerPasswordCard.tsx` | 0 | 2 | 2 | 0 | 0 | 0 | 0 |
| `src/pages/trainer/profile/TrainerPreviewCard.tsx` | 0 | 18 | 7 | 0 | 0 | 0 | 0 |
| `src/pages/trainer/sessions/CalendarPage.tsx` | 0 | 14 | 28 | 0 | 0 | 0 | 0 |
| `src/pages/trainer/sessions/CreateSessionPage.tsx` | 0 | 24 | 11 | 0 | 0 | 0 | 0 |
| `src/pages/trainer/students/AddProgressPage.tsx` | 0 | 2 | 15 | 0 | 0 | 0 | 0 |
| `src/pages/trainer/students/ProgressListPage.tsx` | 0 | 7 | 12 | 0 | 0 | 0 | 0 |
| `src/pages/trainer/students/StudentDetailPage.tsx` | 0 | 46 | 31 | 0 | 0 | 0 | 0 |
| `src/pages/trainer/students/StudentsListPage.tsx` | 0 | 3 | 6 | 0 | 0 | 0 | 0 |
| `src/stores/themeStore.ts` | 0 | 0 | 1 | 0 | 0 | 0 | 0 |
| `src/styles/components/auth.css` | 0 | 0 | 74 | 0 | 0 | 0 | 0 |
| `src/styles/components/buttons.css` | 0 | 3 | 123 | 0 | 9 | 0 | 0 |
| `src/styles/components/cards.css` | 0 | 8 | 125 | 0 | 1 | 0 | 2 |
| `src/styles/components/checkout.css` | 0 | 0 | 28 | 0 | 0 | 0 | 0 |
| `src/styles/components/date-picker.css` | 0 | 0 | 36 | 0 | 0 | 0 | 0 |
| `src/styles/components/forms.css` | 0 | 6 | 51 | 0 | 0 | 0 | 0 |
| `src/styles/components/layout.css` | 0 | 0 | 23 | 0 | 0 | 0 | 0 |
| `src/styles/components/misc.css` | 0 | 0 | 85 | 0 | 7 | 0 | 0 |
| `src/styles/components/notification.css` | 0 | 0 | 68 | 0 | 5 | 0 | 0 |
| `src/styles/components/package-picker.css` | 0 | 0 | 59 | 0 | 0 | 0 | 0 |
| `src/styles/components/sessions.css` | 0 | 0 | 45 | 0 | 0 | 0 | 0 |
| `src/styles/components/sidebar.css` | 0 | 1 | 102 | 0 | 2 | 0 | 0 |
| `src/styles/components/tables.css` | 0 | 0 | 48 | 0 | 0 | 0 | 0 |
| `src/styles/generated.css` | 262 | 0 | 230 | 225 | 0 | 0 | 0 |
| `src/styles/globals.css` | 0 | 0 | 9 | 0 | 0 | 0 | 0 |
| `src/styles/reset.css` | 0 | 0 | 6 | 0 | 0 | 0 | 0 |
| `src/styles/theme.css` | 0 | 0 | 38 | 0 | 0 | 0 | 0 |
| `src/styles/token-values.ts` | 35 | 5 | 35 | 0 | 0 | 0 | 0 |
| `src/styles/tokens/compat.css` | 0 | 6 | 36 | 0 | 0 | 0 | 0 |
| `src/styles/tokens/non-color.css` | 17 | 0 | 23 | 0 | 0 | 0 | 0 |
| `src/styles/tokens/primitive.css` | 119 | 3 | 0 | 0 | 0 | 0 | 0 |
| `src/styles/tokens/semantic.css` | 0 | 3 | 0 | 0 | 0 | 0 | 0 |
| `src/styles/typography.css` | 0 | 0 | 15 | 0 | 0 | 0 | 0 |
| `src/styles/utilities.css` | 0 | 3 | 25 | 0 | 0 | 0 | 0 |

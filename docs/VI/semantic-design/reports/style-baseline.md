# Báo Cáo Đo Đạc Style Baseline (Phase 0)

> Tự động tạo bởi `scripts/audit/measure-styles.mjs` vào lúc 2026-10-17T18:14:53.025Z.
> Phạm vi quét: `client/src/` (bỏ qua test files).

## 1. Tổng Hợp Toàn Dự Án

| Chỉ số | Giá trị Hiện tại | Mục tiêu Sau Dự án |
|---|---|---|
| **Tổng số files quét** | 321 | – |
| **Số files có vết style/token** | 123 | – |
| **HEX hardcode (TSX & CSS ngoài tokens.css)** | **186** | **0** |
| **Class raw palette Tailwind** | **748** | **0** |
| **Tham chiếu token cũ (`rogym-*`)** | **1624** | **0** |
| **Tham chiếu class tĩnh (`rogym-sx-*`)** | **0** | **0** |
| **Khai báo token cục bộ trong `components/*.css`** | **17** | **0** |
| **Inline styles (`style={{...}}`)** | 33 | Giảm thiểu |
| **Dark variant Tailwind (`dark:*`)** | 4 | Chuẩn hóa |

## 2. Thống Kê Chi Tiết Từng File

| File | HEX | Raw Palette | `rogym-*` Refs | `rogym-sx-*` | Component Decls | Inline Styles | Dark Variants |
|---|---|---|---|---|---|---|---|
| `src/components/chat/ChatImageModal.tsx` | 0 | 1 | 0 | 0 | 0 | 0 | 0 |
| `src/components/chat/ChatInput.tsx` | 0 | 18 | 11 | 0 | 0 | 0 | 0 |
| `src/components/chat/ChatWindow.tsx` | 0 | 13 | 15 | 0 | 0 | 0 | 0 |
| `src/components/chat/FloatingChatWidget.tsx` | 0 | 14 | 21 | 0 | 0 | 2 | 0 |
| `src/components/chat/LazyEmojiPicker.tsx` | 0 | 2 | 2 | 0 | 0 | 1 | 0 |
| `src/components/home/HomeNavbar.tsx` | 0 | 3 | 8 | 0 | 0 | 0 | 0 |
| `src/components/layouts/AnalyticsPanel.tsx` | 0 | 0 | 1 | 0 | 0 | 0 | 0 |
| `src/components/layouts/DashboardLayout.tsx` | 0 | 0 | 1 | 0 | 0 | 0 | 0 |
| `src/components/layouts/SplitPane.tsx` | 0 | 0 | 1 | 0 | 0 | 0 | 0 |
| `src/components/OwnerUI.tsx` | 0 | 0 | 0 | 0 | 0 | 1 | 0 |
| `src/components/PackagePicker.tsx` | 0 | 7 | 48 | 0 | 0 | 0 | 0 |
| `src/components/profile/ProfileInfoRow.tsx` | 0 | 3 | 1 | 0 | 0 | 0 | 0 |
| `src/components/shared/BottomNav.tsx` | 0 | 0 | 12 | 0 | 0 | 0 | 0 |
| `src/components/shared/NotificationBell.tsx` | 0 | 0 | 19 | 0 | 0 | 0 | 0 |
| `src/components/shared/NotificationUI.tsx` | 0 | 0 | 7 | 0 | 0 | 0 | 0 |
| `src/components/shared/OwnerDateRangeFilter.tsx` | 0 | 0 | 4 | 0 | 0 | 0 | 0 |
| `src/components/shared/Sidebar.tsx` | 0 | 0 | 13 | 0 | 0 | 0 | 0 |
| `src/components/shared/Spinner.tsx` | 0 | 0 | 0 | 0 | 0 | 2 | 0 |
| `src/components/shared/SubscriptionRequired.tsx` | 0 | 0 | 2 | 0 | 0 | 0 | 0 |
| `src/components/shared/Topbar.tsx` | 0 | 0 | 5 | 0 | 0 | 0 | 0 |
| `src/components/staff/StaffScheduleCalendar.tsx` | 0 | 0 | 4 | 0 | 0 | 0 | 0 |
| `src/components/trainer/SessionDetailModal.tsx` | 0 | 0 | 6 | 0 | 0 | 0 | 0 |
| `src/components/ui/Alert.tsx` | 0 | 2 | 0 | 0 | 0 | 0 | 1 |
| `src/components/ui/button-utils.ts` | 0 | 0 | 5 | 0 | 0 | 0 | 0 |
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
| `src/components/ui/Select.tsx` | 0 | 0 | 1 | 0 | 0 | 0 | 0 |
| `src/components/ui/Skeleton.tsx` | 0 | 0 | 0 | 0 | 0 | 1 | 0 |
| `src/components/ui/Tabs.tsx` | 0 | 1 | 0 | 0 | 0 | 0 | 0 |
| `src/components/ui/TagInput.tsx` | 0 | 7 | 3 | 0 | 0 | 0 | 0 |
| `src/components/ui/textarea-utils.ts` | 0 | 0 | 1 | 0 | 0 | 0 | 0 |
| `src/components/ui/VirtualDataTable.tsx` | 0 | 0 | 0 | 0 | 0 | 5 | 0 |
| `src/components/workout/ExerciseSearchPicker.tsx` | 0 | 16 | 17 | 0 | 0 | 0 | 0 |
| `src/components/workout/ExerciseUI.tsx` | 0 | 4 | 7 | 0 | 0 | 0 | 0 |
| `src/components/workout/PlanBuilderUI.tsx` | 0 | 0 | 4 | 0 | 0 | 0 | 0 |
| `src/layouts/DashboardLayout.tsx` | 0 | 0 | 2 | 0 | 0 | 0 | 0 |
| `src/lib/liff.ts` | 0 | 0 | 2 | 0 | 0 | 0 | 0 |
| `src/lib/toast.tsx` | 0 | 0 | 3 | 0 | 0 | 0 | 0 |
| `src/pages/auth/_authui.tsx` | 0 | 0 | 10 | 0 | 0 | 0 | 0 |
| `src/pages/auth/LoginPage.tsx` | 0 | 6 | 2 | 0 | 0 | 0 | 0 |
| `src/pages/auth/OtpInput.tsx` | 0 | 0 | 2 | 0 | 0 | 0 | 0 |
| `src/pages/auth/ResetPasswordPage.tsx` | 0 | 0 | 1 | 0 | 0 | 0 | 0 |
| `src/pages/dev/DesignSystemShowcasePage.tsx` | 7 | 12 | 6 | 0 | 0 | 2 | 0 |
| `src/pages/dev/LineMockInboxPage.tsx` | 4 | 340 | 30 | 0 | 0 | 6 | 0 |
| `src/pages/dev/showcase/components/ComponentPlaygroundCard.tsx` | 0 | 9 | 2 | 0 | 0 | 0 | 0 |
| `src/pages/dev/showcase/components/QuickComponentFinder.tsx` | 0 | 27 | 7 | 0 | 0 | 0 | 0 |
| `src/pages/dev/showcase/sections/ButtonsShowcase.tsx` | 0 | 14 | 1 | 0 | 0 | 0 | 0 |
| `src/pages/dev/showcase/sections/DataDisplayShowcase.tsx` | 0 | 30 | 10 | 0 | 0 | 0 | 0 |
| `src/pages/dev/showcase/sections/FeedbackShowcase.tsx` | 1 | 4 | 1 | 0 | 0 | 0 | 0 |
| `src/pages/dev/showcase/sections/FormsShowcase.tsx` | 0 | 21 | 3 | 0 | 0 | 0 | 0 |
| `src/pages/dev/showcase/sections/GymDomainFlowsShowcase.tsx` | 0 | 66 | 10 | 0 | 0 | 0 | 0 |
| `src/pages/dev/showcase/sections/NavigationShowcase.tsx` | 0 | 11 | 2 | 0 | 0 | 0 | 0 |
| `src/pages/dev/showcase/sections/OverlaysShowcase.tsx` | 0 | 14 | 1 | 0 | 0 | 0 | 0 |
| `src/pages/home/ContactPage.tsx` | 0 | 19 | 8 | 0 | 0 | 0 | 0 |
| `src/pages/home/HomePage.tsx` | 0 | 5 | 21 | 0 | 0 | 0 | 0 |
| `src/pages/home/PackagesPage.tsx` | 0 | 6 | 7 | 0 | 0 | 0 | 0 |
| `src/pages/home/ProgramsPage.tsx` | 0 | 5 | 2 | 0 | 0 | 0 | 0 |
| `src/pages/home/TrainersPage.tsx` | 0 | 5 | 2 | 0 | 0 | 0 | 0 |
| `src/pages/member/attendance/AttendancePage.tsx` | 0 | 0 | 5 | 0 | 0 | 0 | 0 |
| `src/pages/member/DashboardPage.tsx` | 1 | 17 | 19 | 0 | 0 | 0 | 0 |
| `src/pages/member/PaymentAccountsPage.tsx` | 0 | 0 | 4 | 0 | 0 | 0 | 0 |
| `src/pages/member/progress/ProgressPage.tsx` | 0 | 0 | 4 | 0 | 0 | 0 | 0 |
| `src/pages/member/register/RegisterPage.tsx` | 0 | 0 | 1 | 0 | 0 | 0 | 0 |
| `src/pages/member/register/RegisterSuccessPage.tsx` | 0 | 0 | 2 | 0 | 0 | 0 | 0 |
| `src/pages/member/register/VerifyEmailPage.tsx` | 0 | 0 | 1 | 0 | 0 | 0 | 0 |
| `src/pages/member/workout/create-session/WorkoutFocusModal.tsx` | 0 | 0 | 0 | 0 | 0 | 3 | 0 |
| `src/pages/member/workout/MyPlanPage.tsx` | 0 | 0 | 0 | 0 | 0 | 1 | 0 |
| `src/pages/owner/DashboardPage.tsx` | 0 | 0 | 8 | 0 | 0 | 0 | 0 |
| `src/pages/owner/ProfilePage.tsx` | 0 | 0 | 8 | 0 | 0 | 0 | 0 |
| `src/pages/owner/rbac/GroupsPage.tsx` | 0 | 0 | 6 | 0 | 0 | 0 | 0 |
| `src/pages/owner/reports/EmployeePerformanceReportPage.tsx` | 0 | 0 | 6 | 0 | 0 | 1 | 0 |
| `src/pages/owner/reports/invoice-excel.ts` | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| `src/pages/owner/reports/RevenuePage.tsx` | 0 | 0 | 9 | 0 | 0 | 5 | 0 |
| `src/pages/owner/reports/TransactionInvoicesPage.tsx` | 0 | 0 | 15 | 0 | 0 | 0 | 0 |
| `src/pages/staff/attendance/AttendancePage.tsx` | 0 | 0 | 9 | 0 | 0 | 0 | 0 |
| `src/pages/staff/check-in/CheckInPage.tsx` | 0 | 0 | 9 | 0 | 0 | 0 | 0 |
| `src/pages/staff/DashboardPage.tsx` | 0 | 0 | 6 | 0 | 0 | 0 | 0 |
| `src/pages/staff/feedback/FeedbackPage.tsx` | 0 | 0 | 5 | 0 | 0 | 0 | 0 |
| `src/pages/staff/members/MemberDetailPage.tsx` | 0 | 0 | 1 | 0 | 0 | 0 | 0 |
| `src/pages/staff/ProfilePage.tsx` | 0 | 0 | 10 | 0 | 0 | 0 | 0 |
| `src/pages/staff/renewal/RenewalPage.tsx` | 0 | 0 | 16 | 0 | 0 | 0 | 0 |
| `src/pages/trainer/DashboardPage.tsx` | 0 | 0 | 14 | 0 | 0 | 0 | 0 |
| `src/pages/trainer/exercises/ExercisesPage.tsx` | 0 | 0 | 13 | 0 | 0 | 0 | 0 |
| `src/pages/trainer/plans/PlanBuilderPage.tsx` | 0 | 0 | 14 | 0 | 0 | 0 | 0 |
| `src/pages/trainer/profile/TrainerMainCard.tsx` | 0 | 0 | 11 | 0 | 0 | 0 | 0 |
| `src/pages/trainer/profile/TrainerPasswordCard.tsx` | 0 | 0 | 1 | 0 | 0 | 0 | 0 |
| `src/pages/trainer/profile/TrainerPreviewCard.tsx` | 0 | 0 | 1 | 0 | 0 | 0 | 0 |
| `src/pages/trainer/sessions/CalendarPage.tsx` | 0 | 0 | 12 | 0 | 0 | 0 | 0 |
| `src/pages/trainer/students/AddProgressPage.tsx` | 0 | 0 | 9 | 0 | 0 | 0 | 0 |
| `src/pages/trainer/students/StudentDetailPage.tsx` | 0 | 0 | 4 | 0 | 0 | 0 | 0 |
| `src/stores/themeStore.ts` | 0 | 0 | 1 | 0 | 0 | 0 | 0 |
| `src/styles/components/auth.css` | 0 | 0 | 74 | 0 | 0 | 0 | 0 |
| `src/styles/components/buttons.css` | 0 | 3 | 123 | 0 | 9 | 0 | 0 |
| `src/styles/components/cards.css` | 0 | 6 | 109 | 0 | 1 | 0 | 2 |
| `src/styles/components/checkout.css` | 0 | 0 | 28 | 0 | 0 | 0 | 0 |
| `src/styles/components/date-picker.css` | 0 | 0 | 36 | 0 | 0 | 0 | 0 |
| `src/styles/components/forms.css` | 0 | 6 | 51 | 0 | 0 | 0 | 0 |
| `src/styles/components/layout.css` | 0 | 0 | 23 | 0 | 0 | 0 | 0 |
| `src/styles/components/misc.css` | 0 | 0 | 66 | 0 | 0 | 0 | 0 |
| `src/styles/components/notification.css` | 0 | 0 | 46 | 0 | 5 | 0 | 0 |
| `src/styles/components/package-picker.css` | 0 | 0 | 59 | 0 | 0 | 0 | 0 |
| `src/styles/components/sessions.css` | 0 | 0 | 45 | 0 | 0 | 0 | 0 |
| `src/styles/components/sidebar.css` | 0 | 1 | 102 | 0 | 2 | 0 | 0 |
| `src/styles/components/tables.css` | 0 | 0 | 48 | 0 | 0 | 0 | 0 |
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

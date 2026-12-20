# Feature Spec: Đặt Lịch PT & Quản Lý Ca Tập (`Training Sessions`)

> **Phiên bản:** 1.0 (As-Built) | **Cổng quy chuẩn:** [`../../AGENTS.md`](../../AGENTS.md) | [`../02-state-management.md`](../02-state-management.md)

## 1. Điều hướng & Màn hình

```mermaid
flowchart LR
    MemberSched["Lịch tập Hội viên (WorkoutSchedulePage)"] --> BookModal["Đặt lịch PT (BookPtSessionModal)"]
    BookModal --> PlanDays["Chọn ngày giáo án & khung giờ trống"]
    MemberSched --> CancelModal["Hủy lịch đặt (CancelPtBookingModal)"]
    TrainerCal["Lịch dạy HLV (CalendarPage)"] --> CreateSess["Tạo ca tập theo slot (CreateSessionPage)"]
```

## 2. Hợp đồng API & State phía Client

| Chức năng | Endpoint API (`/api/v1/...`) | Service & Query Key | UI / Component chính |
| :--- | :--- | :--- | :--- |
| Danh sách & Chi tiết ca tập | `GET /training-sessions`, `GET /training-sessions/:id` | `trainingSessionService.getSessions`, `queryKeys.sessions` | `WorkoutSchedulePage.tsx`, `CalendarPage.tsx` |
| Khung giờ trống của HLV (Member) | `GET /training-sessions/trainer-availability?date=...` | `trainingSessionService.getTrainerAvailability`, `queryKeys.sessions` | `BookPtSessionModal.tsx` |
| Ngày giáo án cho Member đặt lịch | `GET /training-sessions/member-booking/plan-days` | `trainingSessionService`, `queryKeys.workouts` | `BookPtSessionModal.tsx` |
| Member đặt / hủy lịch PT | `POST /training-sessions/book`, `POST /training-sessions/:id/cancel-booking` | `trainingSessionService` (invalidate `queryKeys.sessions.all`) | `BookPtSessionModal.tsx`, `CancelPtBookingModal.tsx` |
| Khung giờ trống cho HLV tạo ca | `GET /training-sessions/trainer-availability-for-trainer` | `trainingSessionService.getTrainerAvailabilityForTrainer` | `CreateSessionPage.tsx` |
| HLV tạo / sửa / đổi trạng thái / hủy | `POST /training-sessions`, `PATCH /training-sessions/:id`, `POST /training-sessions/:id/status`, `POST /training-sessions/:id/cancel` | `trainingSessionService`, `useTrainerSessionsQuery` | `CreateSessionPage.tsx`, `CalendarPage.tsx` |

## 3. Rào chắn Edge-Case & Contract Guardrails

- **Không thay lỗi API bằng dữ liệu mẫu:** Khi `trainer-availability` hoặc `getSessions` trả lỗi mạng/409, hiển thị thông báo lỗi qua `@/lib/api-error` và giữ nguyên lựa chọn hiện tại của người dùng trong modal.
- **BigInt String IDs:** Mọi `id`, `memberId`, `trainerStaffId`, `roomId`, `planDayId` từ Prisma `BIGSERIAL` trả về dạng `string` — không ép kiểu số nguy hiểm gây mất độ chính xác.
- **Invalidation sau Mutation:** Sau `book`, `cancel-booking`, `createSession`, `updateSession`, `updateSessionStatus`, bắt buộc invalidate `queryKeys.sessions.all` (và refetch danh sách slot trống) để lịch Member và HLV không bị lệch trạng thái.
- **Múi giờ UTC+7:** Gửi API theo ISO-8601 UTC; mọi nhãn ngày/khung giờ hiển thị trên lịch bắt buộc format qua `@/utils/date` (`formatDate`, `formatDateTime`, `formatTimeSlot`).

## 4. Bản đồ Mã nguồn (`client/src/`)

- [`training-session.service.ts`](../../src/services/training-session.service.ts) | [`attendance.service.ts`](../../src/services/attendance.service.ts)
- [`useTrainerSessionsQuery.ts`](../../src/hooks/queries/useTrainerSessionsQuery.ts) | [`query-keys.ts`](../../src/lib/query-keys.ts)
- [`WorkoutSchedulePage.tsx`](../../src/pages/member/workout/WorkoutSchedulePage.tsx) | [`BookPtSessionModal.tsx`](../../src/pages/member/workout/BookPtSessionModal.tsx) | [`CancelPtBookingModal.tsx`](../../src/pages/member/workout/CancelPtBookingModal.tsx)
- [`CalendarPage.tsx`](../../src/pages/trainer/sessions/CalendarPage.tsx) | [`CreateSessionPage.tsx`](../../src/pages/trainer/sessions/CreateSessionPage.tsx)

## 5. Kiểm thử & Nghiệm thu

```bash
npm --prefix client run verify:docs
npm --prefix client run audit:strict
npm --prefix client run type-check
npm --prefix client test
```

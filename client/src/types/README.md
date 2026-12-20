# RoGym Master Types System Architecture (README)

> **Cẩm Nang Kiến Trúc Quản Trị Hệ Thống TypeScript Types (`client/src/types/`)**  
> *Phiên bản:* 1.0.0 (Enterprise Strict Quality Standard)  
> *Phạm vi áp dụng:* Toàn bộ các định nghĩa TypeScript types, interfaces, DTOs, Enums, Query Params và API responses trong RoGym Frontend.  
> *Tài liệu liên quan:* [Cổng Quy Chuẩn Master Frontend](../../FRONTEND_CONVENTIONS.md) | [Chuyên Đề 01: Kiến Trúc & Cấu Trúc Thư Mục](../../docs/01-architecture-and-structure.md) | [Cẩm Nang RESTful Services (`src/services/README.md`)](../services/README.md)

---

## 1. TRIẾT LÝ KIẾN TRÚC & PHÂN TẦNG TRÁCH NHIỆM

Trong kiến trúc RoGym Frontend, thư mục `client/src/types/` đóng vai trò là **Nguồn sự thật duy nhất (Single Source of Truth - SSOT)** cho toàn bộ hợp đồng dữ liệu giữa Backend (NestJS API) và Frontend (React SPA).

### Nguyên Tắc Tách Bạch Tuyệt Đối (Separation of Concerns):
1. **Tầng Services (`src/services/`) — Dumb Transport Only:** Chỉ chịu trách nhiệm gửi nhận HTTP request, xử lý URL query, unwrap response data và bắt lỗi mạng. Tuyệt đối **CẤM** khai báo hoặc export `interface`/`type` trực tiếp tại tệp service.
2. **Tầng Types (`src/types/`) — Data Contracts:** Lưu trữ các định nghĩa kiểu dữ liệu thuần túy, không chứa code logic runtime.
3. **Tầng UI / Components (`src/pages/`, `src/components/`) — Consumers:** Chỉ import types từ `@/types` hoặc `@/types/[domain]`.

---

## 2. QUY CHUẨN 4 KHỐI NỘI BỘ (INTERNAL 4-BLOCK PATTERN)

Mỗi tệp `types/<domain>.ts` được chuẩn hóa theo trật tự 4 khối thống nhất:

```
┌────────────────────────────────────────────────────────┐
│ 1. ENUMS & UNION TYPES (Trạng thái, Phân loại, Tùy chọn)│
├────────────────────────────────────────────────────────┤
│ 2. DOMAIN MODELS & ENTITIES (Thực thể dữ liệu Backend)  │
├────────────────────────────────────────────────────────┤
│ 3. DTOS & REQUEST PAYLOADS (Dữ liệu gửi lên Backend)   │
├────────────────────────────────────────────────────────┤
│ 4. QUERY PARAMS & RESULT SETS (Tham số lọc, phân trang) │
└────────────────────────────────────────────────────────┘
```

---

## 3. QUY TẮC IMPORT TYPES CHUẨN TRONG CODEBASE

1. **Domain-first Direct Import (Ưu tiên số 1):**
   Khi một component, page hoặc hook làm việc với một miền nghiệp vụ cụ thể, luôn ưu tiên import trực tiếp từ tệp domain để tối ưu độ rõ ràng và tốc độ biên dịch:
   ```typescript
   import type { WorkoutPlan, Exercise } from '@/types/workout'
   import type { MemberProfile } from '@/types/member'
   ```

2. **Root Barrel Import (`@/types`):**
   Khi màn hình nghiệp vụ mang tính chất tổng hợp (ví dụ Dashboard) hoặc cần types từ 3+ domains khác nhau:
   ```typescript
   import type { WorkoutPlan, MemberProfile, Subscription } from '@/types'
   ```

3. **Tách biệt Type-only Import & Runtime Import:**
   Luôn dùng từ khóa `import type` khi chỉ cần types nhằm hỗ trợ Vite/Babel loại bỏ hoàn toàn mã thừa (Dead Code Elimination / Tree-Shaking).

---

## 4. CATALOG TOÀN DIỆN DANH MỤC DOMAIN TYPES

| STT | Tệp Types | Trách Nhiệm Nghiệp Vụ | Service Tương Ứng |
| :---: | :--- | :--- | :--- |
| 1 | `common.ts` | Envelope chuẩn API, PaginationMeta, BaseQueryParams | `services/api.ts` |
| 2 | `auth.ts` | Đăng nhập, đăng ký, OTP, đổi mật khẩu, AuthUser | `services/auth.service.ts` |
| 3 | `attendance.ts` | Điểm danh, mã QR check-in, lịch sử tập luyện | `services/attendance.service.ts` |
| 4 | `chat.ts` | Tin nhắn thời gian thực, WebSocket payloads, hội thoại | `services/chat.service.ts` |
| 5 | `facility.ts` | Phòng tập, danh mục thiết bị, lịch bảo trì máy tập | `services/facility.service.ts` |
| 6 | `feedback.ts` | Đánh giá buổi tập, phản ánh dịch vụ của học viên | `services/feedback.service.ts` |
| 7 | `member.ts` | Hồ sơ hội viên, tiến độ InBody, đánh giá huấn luyện viên | `services/member.service.ts` |
| 8 | `member-progress.ts`| Dữ liệu InBody chi tiết và bộ phân giải tiến độ | `services/member-progress.service.ts` |
| 9 | `notification.ts` | Thông báo đẩy, đếm số tin chưa đọc | `services/notification.service.ts` |
| 10 | `owner.ts` | Tổng quan tài chính & báo cáo quản trị chủ phòng | `services/owner.service.ts` |
| 11 | `package.ts` | Danh mục gói tập, giá niêm yết, thời hạn | `services/package.service.ts` |
| 12 | `payment.ts` | Hóa đơn thanh toán, đối soát, phương thức chi trả | `services/payment.service.ts` |
| 13 | `payment-account.ts`| Tài khoản ngân hàng thụ hưởng, QR phòng tập | `services/paymentAccount.service.ts` |
| 14 | `rbac.ts` | Nhóm quyền, vai trò người dùng, ma trận phân quyền | `services/rbac.service.ts` |
| 15 | `report.ts` | Báo cáo doanh thu, chấm công, hiệu suất nhân sự | `services/report.service.ts` |
| 16 | `staff.ts` | Hồ sơ nhân viên, lịch trực ca, vị trí công tác | `services/staff.service.ts` |
| 17 | `staff-attendance.ts`| Chấm công ca trực của nhân viên | `services/staffAttendance.service.ts` |
| 18 | `subscription.ts` | Hợp đồng gói tập, bảo lưu, chuyển nhượng | `services/subscription.service.ts` |
| 19 | `trainer.ts` | Huấn luyện viên thể hình cá nhân (PT) | `services/trainer.service.ts` |
| 20 | `training-session.ts`| Lịch tập 1:1, đặt buổi tập với PT, điểm danh buổi tập | `services/training-session.service.ts` |
| 21 | `workout.ts` | Giáo án tập luyện, bài tập chi tiết, nhật ký tập | `services/workout.service.ts` |
| 22 | `i18next.d.ts` | Khai báo TypeScript mở rộng cho react-i18next | N/A |
| 23 | `index.ts` | Master Re-export Barrel cho toàn bộ hệ thống | N/A |

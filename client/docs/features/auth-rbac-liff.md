# Feature Spec: Xác Thực, Phân Quyền RBAC & LINE LIFF

> **Phiên bản:** 1.0 (As-Built) | **Cổng quy chuẩn:** [`../../AGENTS.md`](../../AGENTS.md) | [`../10-frontend-security-and-auth.md`](../10-frontend-security-and-auth.md)

## 1. Điều hướng & Màn hình

```mermaid
flowchart LR
    Login["Đăng nhập (Email / LINE LIFF)"] --> Me["GET /auth/me (Nạp Profile & Roles)"]
    Me --> Guard["ProtectedRoute & RoleNavGuard"]
    Guard --> RoleHome["Dashboard theo vai trò (5 Roles)"]
    Login --> Register["Đăng ký & Xác thực Email"]
    Login --> Reset["Quên mật khẩu (OTP -> HttpOnly Cookie -> Reset)"]
```

## 2. Hợp đồng API & State phía Client

| Chức năng | Endpoint API (`/api/v1/...`) | Service & State | UI / Component chính |
| :--- | :--- | :--- | :--- |
| Đăng nhập / Đăng xuất | `POST /auth/login`, `POST /auth/logout` | `authService`, `useAuthStore` | Login page, Header logout |
| Hồ sơ & Vai trò hiện tại | `GET /auth/me` | `authService`, `useAuthStore` | `ProtectedRoute`, `RoleNavGuard` |
| Quên & Đặt lại mật khẩu | `POST /auth/forgot-password`, `POST /auth/verify-reset-otp`, `POST /auth/reset-password` | `authService` (cookie `password_reset_grant` HttpOnly 10 phút) | Forgot / Reset Password flow |
| Đăng ký & Xác thực Email | `POST /auth/register`, `POST /auth/verify-email`, `POST /auth/resend-verify` | `authService` | `RegisterPage.tsx`, `VerifyEmailPage.tsx` |
| Đăng nhập & Liên kết LINE | `POST /auth/line-login`, `lineLinked` từ `/auth/me` | `authService`, `@line/liff` | `LineAccountCard.tsx` |
| Quản trị phân quyền RBAC | `/rbac/groups`, `/rbac/permissions`, `/rbac/users` | `rbacService` | Owner RBAC pages |

## 3. Rào chắn Edge-Case & Contract Guardrails

- **Dọn phiên sạch khi đăng xuất (`SEC-010`):** Khi gọi logout hoặc gặp lỗi 401 không khôi phục được, bắt buộc xóa sạch state trong `authStore`, chạy `queryClient.clear()` và ngắt kết nối Socket.IO chat để tránh rò rỉ dữ liệu giữa 2 tài khoản.
- **OTP Reset Grant Cookie:** Bước `verify-reset-otp` cấp HttpOnly cookie `password_reset_grant` (hiệu lực 10 phút, path `/api/v1/auth`); client phải gửi `withCredentials: true` khi gọi `reset-password`, không lưu grant token vào `localStorage`.
- **RBAC 5 vai trò (`admin`, `owner`, `staff`, `trainer`, `member`):** `RoleNavGuard`, `RequireRole` và `useRoleAccess` chỉ điều khiển hiển thị UI; quyền thực thi luôn do backend `PermissionsGuard` quyết định.
- **LINE LIFF Testing:** Khi chạy Vitest tuyệt đối không gọi SDK LINE thật — sử dụng `@line/liff-mock` (`npm --prefix client run dev:liff-mock` khi debug local).

## 4. Bản đồ Mã nguồn (`client/src/`)

- [`auth.service.ts`](../../src/services/auth.service.ts) | [`rbac.service.ts`](../../src/services/rbac.service.ts)
- [`authStore.ts`](../../src/stores/authStore.ts)
- [`LineAccountCard.tsx`](../../src/pages/member/profile/LineAccountCard.tsx)
- [`RegisterPage.tsx`](../../src/pages/member/register/RegisterPage.tsx) | [`VerifyEmailPage.tsx`](../../src/pages/member/register/VerifyEmailPage.tsx)

## 5. Kiểm thử & Nghiệm thu

```bash
npm --prefix client run verify:docs
npm --prefix client run audit:strict
npm --prefix client run type-check
npm --prefix client test
```

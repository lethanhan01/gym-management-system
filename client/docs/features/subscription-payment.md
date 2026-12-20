# Feature Spec: Gói Tập, Hợp Đồng Hội Viên & Thanh Toán (`Subscriptions & Payments`)

> **Phiên bản:** 1.0 (As-Built) | **Cổng quy chuẩn:** [`../../AGENTS.md`](../../AGENTS.md) | [`../02-state-management.md`](../02-state-management.md)

## 1. Điều hướng & Màn hình

```mermaid
flowchart LR
    CurrPkg["Gói hiện tại (CurrentPackagePage)"] --> Setup["Chọn gói & HLV (SubscriptionSetupPage)"]
    Setup --> Checkout["Xác nhận hợp đồng (SubscriptionCheckoutPage)"]
    Checkout --> Pay["Thanh toán (PaymentPage)"]
    CurrPkg --> Renew["Gia hạn gói (RenewPackagePage)"]
    CurrPkg --> History["Lịch sử gói & hóa đơn (PackageHistoryPage)"]
```

## 2. Hợp đồng API & State phía Client

| Chức năng | Endpoint API (`/api/v1/...`) | Service & Query Key | UI / Component chính |
| :--- | :--- | :--- | :--- |
| Danh mục gói tập đang mở bán | `GET /packages` | `packageService`, `useActivePackagesQuery`, `queryKeys.packages` | `CurrentPackagePage.tsx`, `SubscriptionSetupPage.tsx` |
| Hợp đồng của hội viên | `GET /subscriptions`, `GET /subscriptions/member/:memberId`, `GET /subscriptions/:id` | `subscriptionService`, `useSubscriptionQueries`, `queryKeys.subscription` | `CurrentPackagePage.tsx`, `PackageHistoryPage.tsx` |
| Đăng ký / Gia hạn / Hủy hợp đồng | `POST /subscriptions`, `POST /subscriptions/:id/renew`, `PATCH /subscriptions/:id/cancel` | `subscriptionService`, `useSubscriptionQueries` | `SubscriptionCheckoutPage.tsx`, `RenewPackagePage.tsx`, `RenewalPage.tsx` |
| Tạo & Xem lịch sử thanh toán | `POST /payments`, `GET /payments` | `paymentService`, `queryKeys.payments` | `PaymentPage.tsx`, `PackageHistoryPage.tsx` |
| Quản lý tài khoản thanh toán | `GET/POST/PATCH/DELETE /members/:memberId/payment-accounts` | `paymentAccountService`, `queryKeys.payments.accounts` | `PaymentPage.tsx` |

## 3. Rào chắn Edge-Case & Contract Guardrails

- **100% Server State qua TanStack Query v5:** Không lưu dữ liệu hợp đồng/gói tập vào Zustand store (`subscriptionStore` cũ đã loại bỏ); luôn truy vấn qua `useSubscriptionQueries` và `queryKeys.subscription`.
- **Cross-Domain Cache Invalidation:** Sau khi tạo/gia hạn/hủy hợp đồng hoặc hoàn tất thanh toán, bắt buộc invalidate đồng thời `queryKeys.subscription.all` và `queryKeys.payments.all` để badge trạng thái gói, lịch sử giao dịch và quyền đặt PT đồng bộ ngay lập tức.
- **Bảo vệ PII & Quyền truy cập (`SEC-004`):** Mọi số tài khoản ngân hàng / thông tin định danh hiển thị trên giao diện phải che giấu qua `@/utils/pii-masker`. Endpoint `payment-accounts` chỉ cho phép chính chủ `memberId` hoặc `staff`/`owner`.
- **Định dạng tiền tệ & ngày hết hạn:** Dùng formatter tiền tệ chuẩn (`Intl.NumberFormat` VND) và `@/utils/date` cho ngày bắt đầu/kết thúc gói; giữ trạng thái thanh toán chống double-submit bằng `SubmitButton` (`isLoading`).

## 4. Bản đồ Mã nguồn (`client/src/`)

- [`package.service.ts`](../../src/services/package.service.ts) | [`subscription.service.ts`](../../src/services/subscription.service.ts) | [`payment.service.ts`](../../src/services/payment.service.ts) | [`paymentAccount.service.ts`](../../src/services/paymentAccount.service.ts)
- [`useSubscriptionQueries.ts`](../../src/hooks/queries/useSubscriptionQueries.ts) | [`useActivePackagesQuery.ts`](../../src/hooks/queries/useActivePackagesQuery.ts) | [`query-keys.ts`](../../src/lib/query-keys.ts)
- [`CurrentPackagePage.tsx`](../../src/pages/member/subscription/CurrentPackagePage.tsx) | [`SubscriptionSetupPage.tsx`](../../src/pages/member/subscription/SubscriptionSetupPage.tsx) | [`SubscriptionCheckoutPage.tsx`](../../src/pages/member/subscription/SubscriptionCheckoutPage.tsx) | [`PaymentPage.tsx`](../../src/pages/member/subscription/PaymentPage.tsx) | [`RenewPackagePage.tsx`](../../src/pages/member/subscription/RenewPackagePage.tsx) | [`PackageHistoryPage.tsx`](../../src/pages/member/subscription/PackageHistoryPage.tsx) | [`RenewalPage.tsx`](../../src/pages/staff/renewal/RenewalPage.tsx)

## 5. Kiểm thử & Nghiệm thu

```bash
npm --prefix client run verify:docs
npm --prefix client run audit:strict
npm --prefix client run type-check
npm --prefix client test
```

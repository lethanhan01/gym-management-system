# Feature Spec: [Tên Phân Hệ Nghiệp Vụ]

> **Phiên bản:** 1.0 (As-Built) | **Cổng quy chuẩn:** [`../../AGENTS.md`](../../AGENTS.md) | [`../QUICK_REFERENCE.md`](../QUICK_REFERENCE.md)

## 1. Điều hướng & Màn hình

```mermaid
flowchart LR
    Entry["Màn hình vào (Entry)"] --> Main["Màn hình chính"]
    Main --> Detail["Chi tiết / Modal thao tác"]
```

## 2. Hợp đồng API & State phía Client

| Chức năng | Endpoint API (`/api/v1/...`) | Service & Query Key / Store | UI Route / Component |
| :--- | :--- | :--- | :--- |
| Danh sách | `GET /resource` | `resourceService.list`, `queryKeys.resource.list` | `/role/resource` |
| Tạo / Cập nhật | `POST /resource` | `resourceService.create` | `ResourceModal.tsx` |

## 3. Rào chắn Edge-Case & Contract Guardrails

- **Không fallback mock khi API lỗi:** Hiển thị trạng thái lỗi rõ ràng qua `@/lib/api-error` và `@/lib/toast`.
- **Cache & Mutation:** Invalidate đúng namespace trong [`query-keys.ts`](../../src/lib/query-keys.ts); tách riêng cache danh sách thường và phân trang.
- **ID & Thời gian:** ID từ Prisma `BigInt` là `string`; hiển thị thời gian qua `@/utils/date` (múi giờ UTC+7).
- **Hủy request:** Truyền `signal?: AbortSignal` vào mọi lệnh gọi GET trong service.

## 4. Bản đồ Mã nguồn (`client/src/`)

- Services: [`../../src/services/api.ts`](../../src/services/api.ts)
- Query Keys: [`../../src/lib/query-keys.ts`](../../src/lib/query-keys.ts)

## 5. Kiểm thử & Nghiệm thu

```bash
npm --prefix client run verify:docs
npm --prefix client run audit:strict
npm --prefix client run type-check
npm --prefix client test
```

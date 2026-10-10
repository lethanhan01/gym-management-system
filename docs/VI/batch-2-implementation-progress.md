# Báo Cáo Kế Hoạch & Tiến Độ Triển Khai Batch 2: Bộ Tài Liệu Cốt Lõi, Kiến Trúc & 16 Tiêu Chuẩn Doanh Nghiệp

> **Dự án:** RoGym Management System  
> **Tài liệu tham chiếu gốc:** [`docs/VI/frontend-conventions-implementation-plan.md`](./frontend-conventions-implementation-plan.md)  
> **Cổng thông tin quy chuẩn:** [`client/FRONTEND_CONVENTIONS.md`](../../client/FRONTEND_CONVENTIONS.md) | [`client/docs/README.md`](../../client/docs/README.md)  
> **Phiên bản:** 2.1 (Cập nhật tiến độ sau Sub-phase 2.3)  
> **Ngày cập nhật:** 10/10/2026  
> **Trạng thái tổng thể Batch 2:** ĐANG THỰC HIỆN (Hoàn thành 3/5 Sub-phases — Sẵn sàng cho Sub-phase 2.4a)  

---

## MỤC LỤC
1. [Tổng Quan Tiến Độ & Bảng Điều Khiển (Dashboard Matrix)](#1-tổng-quan-tiến-độ--bảng-điều-khiển-dashboard-matrix)
2. [Chi Tiết Kết Quả Đã Hoàn Thành (Completed Deliverables)](#2-chi-tiết-kết-quả-đã-hoàn-thành-completed-deliverables)
   - [Sub-phase 2.1: Master Portal & Docs Index](#sub-phase-21-master-portal--docs-index)
   - [Sub-phase 2.2: Chuyên Đề 01 - Kiến Trúc & Cấu Trúc Thư Mục](#sub-phase-22-chuyên-đề-01---kiến-trúc--cấu-trúc-thư-mục)
   - [Sub-phase 2.3: Chuyên Đề 02 - Quản Lý State 4 Lớp](#sub-phase-23-chuyên-đề-02---quản-lý-state-4-lớp)
3. [Kế Hoạch Chi Tiết Các Chặng Tiếp Theo (Upcoming Sub-phases)](#3-kế-hoạch-chi-tiết-các-chặng-tiếp-theo-upcoming-sub-phases)
   - [Sub-phase 2.4a: Chuyên Đề 03 (Phần 1: Tiêu Chuẩn 1 - 8)](#sub-phase-24a-chuyên-đề-03-phần-1-tiêu-chuẩn-1---8)
   - [Sub-phase 2.4b: Chuyên Đề 03 (Phần 2: Tiêu Chuẩn 9 - 16 & Bảng Ánh Xạ 1-1)](#sub-phase-24b-chuyên-đề-03-phần-2-tiêu-chuẩn-9---16--bảng-ánh-xạ-1-1)
4. [Cơ Chế Kiểm Tra Tự Động 4 Chiều (`verify-batch-2.mjs`)](#4-cơ-chế-kiểm-tra-tự-động-4-chiều-verify-batch-2mjs)
5. [Không Gian Nhận Xét & Điều Chỉnh Của Người Dùng (User Notes & Feedback)](#5-không-gian-nhận-xét--điều-chỉnh-của-người-dùng-user-notes--feedback)

---

## 1. Tổng Quan Tiến Độ & Bảng Điều Khiển (Dashboard Matrix)

| Sub-phase | Sản phẩm đầu ra | Trạng thái kỹ thuật | Checkpoint Gate | Git Commit / Tham chiếu |
| :---: | :--- | :---: | :---: | :--- |
| **2.1** | `client/FRONTEND_CONVENTIONS.md`<br>`client/docs/README.md`<br>`client/scripts/verify-batch-2.mjs` | **ĐÃ HOÀN THÀNH**<br>(225 dòng portal, 177 dòng index) | **GATE 2.1 PASS**<br>(Xác nhận qua modal) | Commit `ff80c89`: *docs: complete sub-phase 2.1 master portal and docs index* |
| **2.2** | `client/docs/01-architecture-and-structure.md` | **ĐÃ HOÀN THÀNH**<br>(526 dòng, 14 mục chi tiết) | **GATE 2.2 PASS**<br>(Xác nhận qua modal) | Sẵn sàng tạo commit cho Sub-phase 2.2 |
| **2.3** | `client/docs/02-state-management.md` | **ĐÃ HOÀN THÀNH**<br>(830 dòng, 9 mục chuyên sâu) | **GATE 2.3 PASS**<br>(Xác nhận qua modal) | Commit `3ce8c57`: *docs: complete sub-phase 2.3 4-layer state management conventions* |
| **2.4a**| `client/docs/03-coding-standards.md` (Part 1)| **CHỜ THỰC HIỆN**<br>(Tiêu chuẩn 1 đến 8) | **GATE 2.4a CHỜ DUYỆT**| Mục tiêu: ~500 dòng, khung 4 phần chuẩn |
| **2.4b**| `client/docs/03-coding-standards.md` (Part 2)| **CHỜ THỰC HIỆN**<br>(Tiêu chuẩn 9-16 + Bảng 1-1) | **FINAL GATE 2 CHỜ DUYỆT**| Nghiệm thu toàn diện Batch 2 |

---

## 2. Chi Tiết Kết Quả Đã Hoàn Thành (Completed Deliverables)

### Sub-phase 2.1: Master Portal & Docs Index
- **File tạo mới:**
  1. [`client/scripts/verify-batch-2.mjs`](../../client/scripts/verify-batch-2.mjs) (~300 dòng): Tooling tự động kiểm tra 4 chiều (File size, Relative links, Anti-patterns scanner, Query keys parity).
  2. [`client/FRONTEND_CONVENTIONS.md`](../../client/FRONTEND_CONVENTIONS.md) (225 dòng): Cổng quy chuẩn chính, tuyên ngôn 4 trụ cột (Predictability, Modularity, Accessibility, Testability), Tháp Ngữ Nghĩa (Semantic Hierarchy), Ma trận 16 tiêu chuẩn, cú pháp chú thích ngoại lệ `{/* exception-nonsemantic: ... */}` và checklist 10 điều mở PR.
  3. [`client/docs/README.md`](../../client/docs/README.md) (177 dòng): Sitemaps 7 chuyên đề, 3 lộ trình đọc theo vai trò (Onboarding, Feature Dev, Lead/QA), ma trận trách nhiệm và quy trình RFC Governance.
  4. Bộ 7 skeleton files trong `client/docs/01` đến `07` giúp toàn bộ liên kết nội bộ không bị 404.
- **Kết quả nghiệm thu:** `node client/scripts/verify-batch-2.mjs --step 2.1` đạt PASS (0 lỗi), `npm run build` client thành công 100%.

### Sub-phase 2.2: Chuyên Đề 01 - Kiến Trúc & Cấu Trúc Thư Mục
- **File hoàn thiện:** [`client/docs/01-architecture-and-structure.md`](../../client/docs/01-architecture-and-structure.md) (526 dòng).
- **Nội dung chuyên sâu đã tích hợp:**
  1. *Triết lý Bulletproof React:* Co-location, Strict Public API qua `index.ts`, Low coupling.
  2. *Bản đồ 12 thư mục trong `client/src/`.*
  3. *Ranh giới quyền hạn tuyệt đối giữa `layouts/`, `components/shared/` và `pages/`:* Bảng đối sánh 5 tiêu chí (Mục đích, Quyền import, Trách nhiệm render, Điều cấm đoán, Ví dụ điển hình) kèm sơ đồ phân cấp luồng Mermaid.
  4. *Case Study Co-location Chuyên Sâu:* Cấu trúc thư mục của màn hình phức tạp `client/src/pages/trainer/schedule/` kèm sơ đồ luồng luân chuyển dữ liệu.
  5. *Quy tắc Thăng Cấp (Rule of Three):* Quy trình 5 bước đưa component/hook lên tầng dùng chung.
  6. *Kỷ luật CSS trong Co-location:* Phân định rạch ròi khi nào dùng Tailwind utility (< 6 classes) và khi nào tạo BEM Stylesheet chuyên biệt (`.rogym-{block}__{element}--{modifier}`).
  7. *Component Anatomy Chuẩn Mực:* Cấu trúc 4 khối (Hooks ➔ Derived State ➔ Handlers ➔ JSX Return) và ví dụ thực tế `TrainerItemCard.tsx` (dùng `Card as="article"`, cấm premature `useMemo`).
  8. *So sánh Anti-Pattern vs Chuẩn Mực.*
  9. *Kiểm soát vòng lặp phụ thuộc (Circular Dependencies Guard).*
  10. *Tích hợp Router Lazy Loading:* Chuẩn mực nạp động qua `React.lazy()` và fallback `Suspense` hỗ trợ W3C ARIA (`role="status"`, `aria-busy="true"`).
- **Kết quả nghiệm thu:** `node client/scripts/verify-batch-2.mjs --step 2.2` đạt PASS (0 lỗi), `npm run build` client thành công 100%.

### Sub-phase 2.3: Chuyên Đề 02 - Quản Lý State 4 Lớp
- **File hoàn thiện:** [`client/docs/02-state-management.md`](../../client/docs/02-state-management.md) (830 dòng).
- **Nội dung chuyên sâu đã tích hợp:**
  1. *Triết lý Data Ownership Separation & Cơ sở tham chiếu:* TkDodo's Practical React Query, React.dev (You Might Not Need An Effect), Zustand Documentation.
  2. *Mô hình 4 Lớp State:* Server State (TanStack Query v5), Global Client State (Zustand), URL State (`useSearchParams`), Local UI State (`useState`, `useReducer`).
  3. *Bảng ma trận 6 tiêu chí phân định trách nhiệm 4 lớp state (bao gồm Chiến lược xử lý & phục hồi khi lỗi).*
  4. *Đặc tả kỹ thuật chuyên sâu:*
     - Server State: `staleTime` vs `gcTime`, `isLoading` vs `isFetching`, chiến lược Invalidation với Query Key Factory tập trung.
     - Xử lý lỗi phân cấp: Global QueryCache onError, Route vs Widget Error Boundaries với `<QueryErrorResetBoundary>`.
     - Global Client State: Zustand `persist` kết hợp whitelist `partialize`, vòng đời Hydration `hasHydrated` ngăn FOUC, và cơ chế `onLogout` listener độc lập tránh Circular Dependency.
  5. *State Decision Tree mở rộng:* Sơ đồ Mermaid hỗ trợ nhánh Realtime WebSocket Pipeline và Multi-step Wizard Form draft state kèm Bộ 6 câu hỏi vàng định vị State.
  6. *Nguyên tắc Derived State ("Compute, Don't Duplicate"):* Phân tích 3 anti-patterns kinh điển của `useEffect` (Props Mirroring, Chaining Effects, Resetting State on prop change), bảng quy tắc định lượng Render trực tiếp vs `useMemo`, và kỹ thuật reset state tự nhiên bằng React Key.
  7. *Case Study Thực Chiến Đa Tầng:* Luồng `PackagePaymentFlow` tích hợp ĐỦ 4 LỚP trong màn hình thực tế, tuân thủ 100% Semantic HTML (`Card as="section"`, `Form`, `SubmitButton`, `Button`, `Badge`) và Query Key Factory.
  8. *Bảng ma trận đối sánh 6 cặp Anti-patterns vs Chuẩn mực RoGym.*
  9. *Checklist 10 Tiêu Chuẩn State Management trước khi mở PR.*
- **Kết quả nghiệm thu:** `node client/scripts/verify-batch-2.mjs --step 2.3` đạt PASS (0 lỗi, 830 dòng), `npm run build` client thành công 100%.

---

## 3. Kế Hoạch Chi Tiết Các Chặng Tiếp Theo (Upcoming Sub-phases)

### 🔹 Sub-phase 2.3: Chuyên Đề 02 — Quản Lý State 4 Lớp
- **File mục tiêu:** [`client/docs/02-state-management.md`](../../client/docs/02-state-management.md) (Dự kiến ~480 dòng).
- **Cơ sở tham chiếu quốc tế:** [TkDodo's Practical React Query](https://tkdodo.eu/blog), [React.dev - You Might Not Need An Effect](https://react.dev/learn/you-might-not-need-an-effect), [Zustand Documentation](https://zustand.docs.pmnd.rs).
- **Nội dung trọng tâm cần hoàn thiện:**
  1. *Phân tầng State 4 lớp:*
     - Lớp 1: Server State (TanStack Query v5, `queryKeys` từ `@/lib/query-keys.ts`, tối ưu qua `select`).
     - Lớp 2: Global Client State (Zustand: `authStore`, `subscriptionStore`, Atomic Selectors, `useShallow`).
     - Lớp 3: URL State (`useSearchParams`: page, filter, search, tab).
     - Lớp 4: Local UI State (`useState`, `useReducer`: modal, dropdown, temporary input).
  2. *Nguyên tắc Derived State:* "Compute, Don't Duplicate" — Loại bỏ triệt để việc sao chép state qua `useEffect`.
  3. *State Decision Tree:* Hướng dẫn chọn tầng state trong 30 giây bằng biểu đồ Mermaid.
  4. *Ví dụ thực tế:* Áp dụng `packageService` kết hợp `queryKeys.packages.active()` và `authStore`.
- **Lệnh kiểm tra:** `node client/scripts/verify-batch-2.mjs --step 2.3`

### 🔹 Sub-phase 2.4a: Chuyên Đề 03 (Phần 1: Tiêu Chuẩn 1 - 8)
- **File mục tiêu:** [`client/docs/03-coding-standards.md`](../../client/docs/03-coding-standards.md) (Phần 1, dự kiến ~500 dòng).
- **Khung 4 phần bắt buộc cho mỗi tiêu chuẩn:** Mục tiêu ➔ ❌ Don't code ➔ ✅ Do code ➔ 🔍 Checklist.
- **8 Tiêu chuẩn đầu tiên:**
  - Tiêu chuẩn 1: Semantic HTML First & Tháp Phân Tầng Ngữ Nghĩa.
  - Tiêu chuẩn 2: Cơ Chế Ngoại Lệ & Cú Pháp Chú Thích Bắt Buộc (`{/* exception-nonsemantic: ... */}`).
  - Tiêu chuẩn 3: Primitive Boundary Enforcement (Chỉ `ui/` và `shared/` chứa native interactive tags).
  - Tiêu chuẩn 4: Performance & Memoization Tỉnh Táo (Cấm premature `useMemo`).
  - Tiêu chuẩn 5: Server State qua TanStack Query v5 & Query Key Factory.
  - Tiêu chuẩn 6: Global Client State Tối Giản qua Zustand & Atomic Selectors.
  - Tiêu chuẩn 7: URL State First Cho Phân Trang, Lọc & Điều Hướng.
  - Tiêu chuẩn 8: Design Tokens & 100% Mã Màu HEX Trong CSS (6-digit & 8-digit alpha).
- **Lệnh kiểm tra:** `node client/scripts/verify-batch-2.mjs --step 2.4a`

### 🔹 Sub-phase 2.4b: Chuyên Đề 03 (Phần 2: Tiêu Chuẩn 9 - 16 & Bảng Ánh Xạ 1-1)
- **File mục tiêu:** Hoàn thiện [`client/docs/03-coding-standards.md`](../../client/docs/03-coding-standards.md) (Tổng cộng >950 dòng).
- **8 Tiêu chuẩn tiếp theo:**
  - Tiêu chuẩn 9: Kỷ Luật Sử Dụng Tailwind CSS Utility Classes.
  - Tiêu chuẩn 10: Form Architecture Chuẩn Mực Tầng 1 (Primitive `<Form>`, `<FormField>`, `<SubmitButton>`).
  - Tiêu chuẩn 11: Type Safety & Kỷ Luật TypeScript Tuyệt Đối (Cấm `any`).
  - Tiêu chuẩn 12: Khả Năng Tiếp Cận Tự Nhiên (Accessibility First - a11y).
  - Tiêu chuẩn 13: Xử Lý Lỗi Tập Trung & Error Boundaries Phân Cấp.
  - Tiêu chuẩn 14: Clean Code & Khử Rác Debugging (`console.log`, dead-code).
  - Tiêu chuẩn 15: Bắt Buộc ForwardRef & DisplayName Trên UI Primitives.
  - Tiêu chuẩn 16: Kiểm Thử Khả Dụng & Test-Driven Accessibility với Vitest 2.1 + RTL.
  - *Tích hợp nguyên văn Bảng Ánh Xạ Toàn Diện 1-1 Native sang Primitive (19 cặp ánh xạ).*
- **Lệnh kiểm tra tổng thể:** `node client/scripts/verify-batch-2.mjs --all`

---

## 4. Cơ Chế Kiểm Tra Tự Động 4 Chiều (`verify-batch-2.mjs`)

Script [`client/scripts/verify-batch-2.mjs`](../../client/scripts/verify-batch-2.mjs) hoạt động bằng Node.js thuần và có thể chạy bất kỳ lúc nào:

```bash
# Kiểm tra từng chặng cụ thể
node client/scripts/verify-batch-2.mjs --step 2.1
node client/scripts/verify-batch-2.mjs --step 2.2
node client/scripts/verify-batch-2.mjs --step 2.3
node client/scripts/verify-batch-2.mjs --step 2.4a
node client/scripts/verify-batch-2.mjs --step 2.4b

# Kiểm tra tổng thể toàn bộ Batch 2
node client/scripts/verify-batch-2.mjs --all
```

---

## 5. Không Gian Nhận Xét & Điều Chỉnh Của Người Dùng (User Notes & Feedback)

> *Khu vực này dành riêng để bạn ghi chú, góp ý hoặc điều chỉnh các yêu cầu kỹ thuật cho Batch 2 trước khi bắt đầu phiên làm việc tiếp theo:*

```markdown
### Ghi chú / Yêu cầu điều chỉnh từ User:
- [ ] 1. (Ví dụ: Cần bổ sung thêm ví dụ cụ thể nào cho Chuyên đề 02?)
- [ ] 2. (Ví dụ: Điều chỉnh định nghĩa hoặc quy ước nào cho Chuyên đề 03?)
- [ ] 3. ...
```

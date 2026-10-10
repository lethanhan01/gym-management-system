# Báo Cáo Kế Hoạch & Tiến Độ Triển Khai Batch 2: Bộ Tài Liệu Cốt Lõi, Kiến Trúc & 16 Tiêu Chuẩn Doanh Nghiệp

> **Dự án:** RoGym Management System  
> **Tài liệu tham chiếu gốc:** [`docs/VI/frontend-conventions-implementation-plan.md`](./frontend-conventions-implementation-plan.md)  
> **Cổng thông tin quy chuẩn:** [`client/FRONTEND_CONVENTIONS.md`](../../client/FRONTEND_CONVENTIONS.md) | [`client/docs/README.md`](../../client/docs/README.md)  
> **Phiên bản:** 3.0 (Hoàn thành 100% Batch 2 — Nghiệm thu toàn diện Final Gate 2)  
> **Ngày cập nhật:** 11/10/2026  
> **Trạng thái tổng thể Batch 2:** ĐÃ HOÀN THÀNH 100% (5/5 Sub-phases PASS — Sẵn sàng cho Batch 3)  

---

## MỤC LỤC
1. [Tổng Quan Tiến Độ & Bảng Điều Khiển (Dashboard Matrix)](#1-tổng-quan-tiến-độ--bảng-điều-khiển-dashboard-matrix)
2. [Chi Tiết Kết Quả Đã Hoàn Thành (Completed Deliverables)](#2-chi-tiết-kết-quả-đã-hoàn-thành-completed-deliverables)
   - [Sub-phase 2.1: Master Portal & Docs Index](#sub-phase-21-master-portal--docs-index)
   - [Sub-phase 2.2: Chuyên Đề 01 - Kiến Trúc & Cấu Trúc Thư Mục](#sub-phase-22-chuyên-đề-01---kiến-trúc--cấu-trúc-thư-mục)
   - [Sub-phase 2.3: Chuyên Đề 02 - Quản Lý State 4 Lớp](#sub-phase-23-chuyên-đề-02---quản-lý-state-4-lớp)
   - [Sub-phase 2.4a: Chuyên Đề 03 (Phần 1: Tiêu Chuẩn 1 - 8)](#sub-phase-24a-chuyên-đề-03-phần-1-tiêu-chuẩn-1---8)
   - [Sub-phase 2.4b: Chuyên Đề 03 (Phần 2: Tiêu Chuẩn 9 - 16 & Bảng Ánh Xạ 1-1)](#sub-phase-24b-chuyên-đề-03-phần-2-tiêu-chuẩn-9---16--bảng-ánh-xạ-1-1)
3. [Kế Hoạch Cho Batch 3: Tài Liệu Nâng Cao & Script Audit Tĩnh 13 Rules](#3-kế-hoạch-cho-batch-3-tài-liệu-nâng-cao--script-audit-tĩnh-13-rules)
4. [Cơ Chế Kiểm Tra Tự Động 4 Chiều (`verify-batch-2.mjs`)](#4-cơ-chế-kiểm-tra-tự-động-4-chiều-verify-batch-2mjs)
5. [Không Gian Nhận Xét & Điều Chỉnh Của Người Dùng (User Notes & Feedback)](#5-không-gian-nhận-xét--điều-chỉnh-của-người-dùng-user-notes--feedback)

---

## 1. Tổng Quan Tiến Độ & Bảng Điều Khiển (Dashboard Matrix)

| Sub-phase | Sản phẩm đầu ra | Trạng thái kỹ thuật | Checkpoint Gate | Git Commit / Tham chiếu |
| :---: | :--- | :--- :---: | :---: | :--- |
| **2.1** | `client/FRONTEND_CONVENTIONS.md`<br>`client/docs/README.md`<br>`client/scripts/verify-batch-2.mjs` | **ĐÃ HOÀN THÀNH**<br>(225 dòng portal, 177 dòng index) | **GATE 2.1 PASS**<br>(Xác nhận qua modal) | Commit `ff80c89`: *docs: complete sub-phase 2.1 master portal and docs index* |
| **2.2** | `client/docs/01-architecture-and-structure.md` | **ĐÃ HOÀN THÀNH**<br>(526 dòng, 14 mục chi tiết) | **GATE 2.2 PASS**<br>(Xác nhận qua modal) | Commit `22a9f5c`: *docs: complete sub-phase 2.2 and save batch 2 progress* |
| **2.3** | `client/docs/02-state-management.md` | **ĐÃ HOÀN THÀNH**<br>(830 dòng, 9 mục chuyên sâu) | **GATE 2.3 PASS**<br>(Xác nhận qua modal) | Commit `d6059c0`: *docs: complete sub-phase 2.3 4-layer state management conventions* |
| **2.4a**| `client/docs/03-coding-standards.md` (Part 1)| **ĐÃ HOÀN THÀNH**<br>(871 dòng, Tiêu chuẩn 1 đến 8) | **GATE 2.4a PASS**<br>(Xác nhận qua modal) | Commit `f199a9e`: *docs: complete sub-phase 2.4a coding standards part 1 (standards 1-8)* |
| **2.4b**| `client/docs/03-coding-standards.md` (Part 2)| **ĐÃ HOÀN THÀNH**<br>(2.275 dòng toàn văn, Tiêu chuẩn 9-16 + Bảng 1-1) | **FINAL GATE 2 PASS**<br>(Nghiệm thu toàn diện Batch 2) | Commit `17b8295`: *done batch 2 (sub-phase 2.4b hoàn tất 100%)* |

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

### Sub-phase 2.4a: Chuyên Đề 03 (Phần 1: Tiêu Chuẩn 1 - 8)
- **File hoàn thiện:** [`client/docs/03-coding-standards.md`](../../client/docs/03-coding-standards.md) (871 dòng ban đầu).
- **Nội dung chuyên sâu đã tích hợp:**
  1. *Khung chuẩn mực 4 phần bắt buộc:* 🎯 Mục tiêu ➔ ❌ Anti-pattern ➔ ✅ Do code ➔ 🔍 Checklist.
  2. *Tiêu chuẩn 1: Semantic HTML First & Tháp phân tầng ngữ nghĩa:* Tháp 5 tầng, `Card as="article"`, semantic table.
  3. *Tiêu chuẩn 2: Cơ chế ngoại lệ bắt buộc `{/* exception-nonsemantic: ... */}`.*
  4. *Tiêu chuẩn 3: Primitive Boundary Enforcement.*
  5. *Tiêu chuẩn 4: Performance & Memoization Tỉnh Táo.*
  6. *Tiêu chuẩn 5: Server State qua TanStack Query v5 & Query Key Factory.*
  7. *Tiêu chuẩn 6: Global Client State qua Zustand & Atomic Selectors.*
  8. *Tiêu chuẩn 7: URL State First qua `useSearchParams`.*
  9. *Tiêu chuẩn 8: Design Tokens & 100% Mã Màu HEX Trong CSS (Bảng tra cứu 19 mức alpha).*
- **Kết quả nghiệm thu:** `node client/scripts/verify-batch-2.mjs --step 2.4a` đạt PASS (0 lỗi), `npm run build` client thành công 100%.

### Sub-phase 2.4b: Chuyên Đề 03 (Phần 2: Tiêu Chuẩn 9 - 16 & Bảng Ánh Xạ 1-1)
- **File hoàn thiện toàn diện:** [`client/docs/03-coding-standards.md`](../../client/docs/03-coding-standards.md) (**2.275 dòng toàn văn**).
- **Nội dung chuyên sâu hoàn thiện:**
  1. *Tiêu chuẩn 9: Kỷ Luật Sử Dụng Tailwind CSS Utility Classes & BEM Stylesheet Boundaries:*
     - Ma trận quyết định phân định 6 tiêu chí (ngưỡng $\le 6$ classes).
     - Quy tắc đặt tên BEM + State Architecture: Block, Element, Static Modifier (`--modifier`) vs Dynamic State (`.is-{state}`). Cấm trộn lẫn `.rogym-btn--is-active`.
     - 3 Nguồn gốc State trong CSS: `.is-*` (JS), `[data-state]` (Radix UI), `[data-*]` (Domain API field).
     - Kỷ luật arbitrary values và helper `cn()`.
  2. *Tiêu chuẩn 10: Form Architecture Chuẩn Mực Tầng 1 & Tầng 2:*
     - Tầng 1: Primitive `<Form>`, `<FormField>`, `<Input>`, `<SubmitButton>` + Controlled State.
     - Tầng 2: React Hook Form (`useForm`) + Zod Schema Validation (`z.infer`).
  3. *Tiêu chuẩn 11: Type Safety & Kỷ Luật TypeScript Tuyệt Đối (Cấm `any`):*
     - Cấm triệt để `any`, sử dụng `unknown` + Custom Type Guards, Discriminated Unions cho quy trình giao dịch thanh toán.
  4. *Tiêu chuẩn 12: Khả Năng Tiếp Cận Tự Nhiên (Accessibility First - a11y):*
     - WCAG 2.2 Level AA, Accessible Name cho icon-only button qua `aria-label`, liên kết `htmlFor`/`id`, tháp phân cấp heading `h1` ➔ `h2` ➔ `h3`.
  5. *Tiêu chuẩn 13: Xử Lý Lỗi Tập Trung & Error Boundaries Phân Cấp:*
     - Ma trận Hard Error (5xx, crash) vs Soft Error (4xx, validation).
     - Phối hợp giữa TanStack Query `<QueryErrorResetBoundary>` + RoGym `<ErrorBoundary>` với `throwOnError: true` và `resetKeys`.
     - Xử lý lỗi mềm an toàn qua Toast Notification (`parseErrorMessage` + `toast.error`).
  6. *Tiêu chuẩn 14: Clean Code & Khử Rác Debugging:*
     - Cấm `console.log`, `debugger`, dead code.
     - Quy chuẩn thứ tự sắp xếp Imports 6 nhóm phân tầng rõ ràng.
  7. *Tiêu chuẩn 15: Bắt Buộc ForwardRef & DisplayName Trên UI Primitives:*
     - Bọc `forwardRef` và khai báo `Component.displayName` trên toàn bộ UI primitives.
  8. *Tiêu chuẩn 16: Kiểm Thử Khả Dụng & Test-Driven Accessibility với Vitest 2.1 + RTL:*
     - Thứ tự ưu tiên query theo W3C APG: `getByRole` > `getByLabelText` > `getByPlaceholderText` > `getByText` > hạn chế tối đa `getByTestId`.
     - Quy ước đặt tên test case chuẩn `TC-[COMPONENT]-[INDEX]`.
  9. *Mục 3: Bảng Ánh Xạ Toàn Diện 1-1 Native & Nonsemantic sang Primitives & Semantic Tags:*
     - Ma trận đầy đủ **19 cặp ánh xạ chuẩn mực** (4 cột chi tiết).
     - Cú pháp comment ngoại lệ bắt buộc: `{/* exception-nonsemantic: [lý do] */}`.
     - **3 Mini Code Snippets Xử Lý Tình Huống Phức Tạp:**
       - Snippet 1: Semantic Table W3C (`caption`, `thead`, `tbody`, `th scope="col"`, `td`).
       - Snippet 2: Multi-Step Wizard Form Container (`<section>`, `<ol>` stepper, `<Form>`, `<fieldset>`, `<legend>`, `<SubmitButton>`).
       - Snippet 3: Icon-Only Action Buttons (`aria-label`, Lucide SVG icons).
- **Kết quả nghiệm thu:** `node client/scripts/verify-batch-2.mjs --all` đạt PASS (5/5 files, 0 lỗi), `npm run build` client thành công 100%.

---

## 3. Kế Hoạch Cho Batch 3: Tài Liệu Nâng Cao & Script Audit Tĩnh 13 Rules

Sau khi Batch 2 hoàn tất và được nghiệm thu toàn diện, dự án đã sẵn sàng chuyển giao sang **Batch 3**:
- **Chuyên đề 04:** React Design Patterns nâng cao (`client/docs/04-component-patterns.md`).
- **Chuyên đề 05:** Form Architecture chuyên sâu (`client/docs/05-forms-and-validation.md`).
- **Chuyên đề 06:** Styling 100% HEX & Design Tokens (`client/docs/06-styling-and-design-tokens.md`).
- **Chuyên đề 07:** Kiểm thử Vitest, Code Review & DoD (`client/docs/07-testing-and-quality-assurance.md`).
- **Tooling:** Xây dựng script kiểm tra tĩnh 13 Rules tự động ([`client/scripts/audit-conventions.mjs`](../../client/scripts/audit-conventions.mjs)).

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

# Kiểm tra tổng thể toàn bộ Batch 2 (Nghiệm thu toàn diện)
node client/scripts/verify-batch-2.mjs --all
```

---

## 5. Không Gian Nhận Xét & Điều Chỉnh Của Người Dùng (User Notes & Feedback)

> *Khu vực này dành riêng để bạn ghi chú, góp ý hoặc điều chỉnh các yêu cầu kỹ thuật cho Batch 2 trước khi bắt đầu phiên làm việc tiếp theo:*

```markdown
### Ghi chú / Yêu cầu điều chỉnh từ User:
- [x] 1. Đã chia nhỏ Sub-phase 2.4b thành 3 chặng nhỏ an toàn theo phỏng vấn /grill-me.
- [x] 2. Đã hoàn thiện Tiêu chuẩn 10 hỗ trợ cả 2 tầng: Controlled State & React Hook Form + Zod.
- [x] 3. Đã nâng cấp Tiêu chuẩn 9: Ma trận Tailwind vs BEM, quy tắc Static Modifier vs Dynamic State (.is-*), 3 State patterns.
- [x] 4. Đã nâng cấp Tiêu chuẩn 13: Ma trận Hard Error vs Soft Error, phối hợp QueryErrorResetBoundary + ErrorBoundary và Toast Notification.
- [x] 5. Đã hoàn thiện Mục 3: Bảng 19 cặp ánh xạ 1-1 và 3 Mini Code Snippets thực chiến.
- [x] 6. Nghiệm thu toàn diện Batch 2 (5/5 files PASS 100%, npm run build PASS).
- [x] 7. Đã hoàn tất thẩm định khách quan qua /grill-me và khắc phục triệt để 4 rủi ro kỹ thuật (đồng bộ TypeScript types TrainerSummary, Package.price, chuẩn hóa Primitive Table snippet và mở rộng regex scanner verify-batch-2.mjs).
```


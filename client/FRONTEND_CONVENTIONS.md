# Quy Chuẩn Lập Trình Frontend Doanh Nghiệp (RoGym Frontend Conventions)

> **Dự án:** RoGym Management System  
> **Phạm vi kỹ thuật:** Frontend SPA (`client/`) — React 18.3, TypeScript 5.4, Vite 5.2, Tailwind CSS 3.4, TanStack Query 5.35, Zustand 4.5, Radix UI, Vitest 2.1  
> **Cổng vào tài liệu chuyên sâu:** [Bản Đồ Tài Liệu & 3 Lộ Trình Đọc](./docs/README.md)  
> **Cơ sở tham chiếu quốc tế:** [React.dev](https://react.dev), [Bulletproof React](https://github.com/alan2207/bulletproof-react), [TkDodo's Practical React Query](https://tkdodo.eu/blog), [W3C WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/), [Zustand](https://zustand.docs.pmnd.rs)  
> **Phiên bản:** 6.0 (Enterprise Standard)  
> **Trạng thái:** Bắt buộc tuân thủ 100% đối với toàn bộ kỹ sư, AI Assistant và quy trình Code Review / CI Scan  

---

## MỤC LỤC
1. [Tuyên Ngôn 4 Trụ Cột Kỹ Thuật](#1-tuyên-ngôn-4-trụ-cột-kỹ-thuật)
2. [Cơ Sở Tham Chiếu Chuẩn Quốc Tế (Authoritative References)](#2-cơ-sở-tham-chiếu-chuẩn-quốc-tế-authoritative-references)
3. [Tháp Phân Tầng Ngữ Nghĩa (Semantic Hierarchy & Boundaries)](#3-tháp-phân-tầng-ngữ-nghĩa-semantic-hierarchy--boundaries)
4. [Ma Trận 16 Tiêu Chuẩn Doanh Nghiệp](#4-ma-trận-16-tiêu-chuẩn-doanh-nghiệp)
5. [Cơ Chế Ngoại Lệ & Kỷ Luật Viết Code (Exception Handling)](#5-cơ-chế-ngoại-lệ--kỷ-luật-viết-code-exception-handling)
6. [Hệ Thống Kiểm Toán Tự Động & CI Gate (Tooling Integration)](#6-hệ-thống-kiểm-toán-tự-động--ci-gate-tooling-integration)
7. [Quick Checklist 10 Điều Cần Nhớ Trước Khi Mở PR](#7-quick-checklist-10-điều-cần-nhớ-trước-khi-mở-pr)
8. [Bản Đồ 7 Chuyên Đề Chuyên Sâu](#8-bản-đồ-7-chuyên-đề-chuyên-sâu)
9. [Chỉ Dẫn Dành Cho AI Assistant (LLM Pair-Programming Rules)](#9-chỉ-dẫn-dành-cho-ai-assistant-llm-pair-programming-rules)

---

## 1. Tuyên Ngôn 4 Trụ Cột Kỹ Thuật

Mọi dòng mã nguồn được viết trên hệ thống Frontend của RoGym đều phải phụng sự và thỏa mãn 4 giá trị kỹ thuật cốt lõi:

```
┌────────────────────────────────────────────────────────────────────────┐
│                   4 TRỤ CỘT KỸ THUẬT ROGYM FRONTEND                    │
├──────────────────┬──────────────────┬──────────────────┬───────────────┤
│ 1. PREDICTABILITY│ 2. MODULARITY    │ 3. ACCESSIBILITY │ 4. TESTABILITY│
│  (Dự đoán được)  │  (Mô-đun hóa)    │  (Khả năng a11y) │ (Dễ kiểm thử) │
├──────────────────┼──────────────────┼──────────────────┼───────────────┤
│ State rõ nguồn   │ Co-location theo │ Semantic HTML5   │ UI bóc tách   │
│ gốc; Luồng dữ    │ tính năng; Ranh  │ tự nhiên; Tuân   │ side-effects; │
│ liệu 1 chiều;    │ giới Primitive rõ│ thủ W3C ARIA APG;│ Test theo vai │
│ Không side-effect│ ràng; Tái sử dụng│ Trợ năng không   │ trò người dùng│
│ ngầm trong UI.   │ có kỷ luật cao.  │ cần vá víu.      │ (RTL / Vitest)│
└──────────────────┴──────────────────┴──────────────────┴───────────────┘
```

1. **Predictability (Tính dự đoán được):** Phân định rạch ròi 4 tầng state (Server State với TanStack Query v5, Global State với Zustand, URL State với search params, và Local State với `useState`). Tuyệt đối không sao chép state phụ qua `useEffect`. Trạng thái của một component phải hoàn toàn suy luận được từ đầu vào của nó mà không bị phân kỳ ngầm.
2. **Modularity (Tính mô-đun hóa cao):** Tổ chức mã nguồn theo mô hình Feature-Driven Co-location của Bulletproof React. Code của tính năng nào nằm trọn vẹn trong thư mục tính năng đó. Giảm thiểu tối đa bán kính ảnh hưởng (blast radius) khi chỉnh sửa hoặc gỡ bỏ một module.
3. **Accessibility (Khả năng tiếp cận tự nhiên):** Áp dụng triết lý *First Rule of ARIA*: 100% sử dụng thẻ Semantic HTML chuẩn W3C trước khi can thiệp ARIA roles. Không xem trợ năng là tính năng bổ sung phụ trợ, mà là yêu cầu chất lượng nền tảng ngay từ dòng code đầu tiên.
4. **Testability (Tính dễ kiểm thử):** Tách biệt UI thuần túy (Presentational) khỏi logic truy vấn (Hooks/Queries). Kiểm thử Vitest 2.1 bám sát hành vi người dùng (`getByRole`, `getByLabelText`) thay vì bám vào CSS selector hay cấu trúc DOM nội bộ.

---

## 2. Cơ Sở Tham Chiếu Chuẩn Quốc Tế (Authoritative References)

Để đảm bảo tính khách quan và khoa học, toàn bộ quy chuẩn lập trình của RoGym được xây dựng dựa trên các tiêu chuẩn kỹ thuật có thật được công nhận rộng rãi trên thế giới:

| Nguồn tham chiếu | Tác giả / Tổ chức | Tài liệu / Khái niệm áp dụng vào RoGym |
| :--- | :--- | :--- |
| **[Bulletproof React](https://github.com/alan2207/bulletproof-react)** | Alan Eicker / Sandro Roth | Kiến trúc Feature-Driven, Co-location, Rule of Three, ranh giới Primitive UI. |
| **[TkDodo's Practical React Query](https://tkdodo.eu/blog)** | Dominik Dorfmeister (TanStack) | Query Key Factory (`queryKeys`), Data transformation qua `select`, Caching. |
| **[Zustand Docs](https://zustand.docs.pmnd.rs)** | Poimandres Team | Atomic Selectors (`useAuthStore(s => s.user)`), `useShallow`, tách Actions. |
| **[W3C WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/)** | W3C Web Accessibility Initiative | First Rule of ARIA, Landmark Roles, Accessible Name (`aria-labelledby`). |
| **[React.dev Official Docs](https://react.dev)** | React Core Team (Meta) | "You Might Not Need An Effect", Derived state trong render body, `useMemo` đúng lúc. |
| **[Testing Library](https://testing-library.com)** | Kent C. Dodds | Guiding Principles: Kiểm thử phần mềm theo cách người dùng tương tác. |

---

## 3. Tháp Phân Tầng Ngữ Nghĩa (Semantic Hierarchy & Boundaries)

Để loại bỏ triệt để hiện tượng "thẻ div lộn xộn" (div soup) và đảm bảo cấu trúc trang chuẩn SEO & Trợ năng (A11y), RoGym thiết lập ranh giới tuyệt đối giữa 2 tầng component:

```
                      ▲
                     / \
                    /   \     TẦNG 2: HIGH-LEVEL & PAGE COMPONENTS (client/src/pages/)
                   /     \    - CẤM 100% native <button>, <a>, <form>
                  /  PAGE \   - CẤM 100% <div>, <span>, <b>, <i>, <u> không có chú thích
                 /  LAYER  \  - Dùng 100% Semantic HTML5 (<header>, <nav>, <section>...)
                /───────────\ - Bọc UI bằng Primitives: <Button>, <Page>, <Card as="...">
               /  PRIMITIVE  \
              /    BOUNDARY   \ TẦNG 1: UI PRIMITIVES (client/src/components/ui/ & shared/)
             /─────────────────\- DUY NHẤT được chứa thẻ native <button>, <a>, <form>
            ─────────────────────
```

### 3.1. Ranh giới Tầng 1: UI Primitives (`src/components/ui/` & `src/components/shared/`)
- Là nơi **DUY NHẤT** trong toàn bộ dự án được phép chứa các thẻ native tương tác (`<button>`, `<a>`, `<form>`).
- Cung cấp các khối gạch nền tảng: `Button`, `ButtonLink`, `ButtonAnchor`, `SubmitButton`, `BackButton`, `Form`, `FormField`, `Input`, `Card`, `Badge`, `Page`.
- Mọi component tại đây bắt buộc bọc `forwardRef`, kế thừa HTML attributes tiêu chuẩn và có `displayName`.

### 3.2. Ranh giới Tầng 2: High-Level & Page Components (`src/pages/`)
- **TUYỆT ĐỐI CẤM** sử dụng trực tiếp các thẻ native tương tác:
  - Cấm `<button>` ➔ Bắt buộc dùng `<Button>`, `<SubmitButton>` hoặc `<BackButton>`.
  - Cấm `<a href="...">` ➔ Bắt buộc dùng `<ButtonLink to="...">` (nội bộ) hoặc `<ButtonAnchor href="...">` (ngoài).
  - Cấm `<form>` ➔ Bắt buộc dùng `<Form onSubmit={handleSubmit} noValidate>`.
- **TUYỆT ĐỐI CẤM** sử dụng các thẻ Non-semantic (`<div>`, `<span>`, `<b>`, `<i>`, `<u>`) một cách tùy tiện:
  - Thay thế 100% bằng thẻ HTML5 Semantic: `<header>`, `<main>`, `<nav>`, `<aside>`, `<section>`, `<article>`, `<footer>`, `<figure>`, `<p>`, `<h1-h6>`, `<ul>`, `<ol>`, `<li>`, `<strong>`, `<em>`...
  - Hoặc bọc bằng UI Primitives: `<Page>`, `<Card as="section">`, `<Card as="article">`, `<Badge>`, `<Separator>`.

### 3.3. Bảng Tóm Tắt Ánh Xạ Nhanh 1-1 Cho Lập Trình Viên

| Thẻ Bị Cấm Trên Trang | Nhóm Phân Loại | Thành Phần / Thẻ Bắt Buộc Dùng Thay Thế |
| :--- | :--- | :--- |
| `<button>` | Native Interactive | `<Button>`, `<SubmitButton>`, `<BackButton>` |
| `<a href="...">` (Nội bộ) | Native Interactive | `<ButtonLink to="...">`, `<BreadcrumbLink to="...">` |
| `<a href="...">` (Ngoài) | Native Interactive | `<ButtonAnchor href="..." target="_blank" rel="noopener noreferrer">` |
| `<form>` | Native Interactive | `<Form onSubmit={handleSubmit} noValidate>` |
| `<div>` (Bọc toàn trang) | Non-semantic Layout | `<Page>`, `<PageHeader>` |
| `<div>` (Khối nội dung độc lập) | Non-semantic Layout | `<Card as="article">`, `<Card as="section">` |
| `<div>` (Thanh điều hướng / tabs) | Non-semantic Layout | `<nav aria-label="...">`, `<Tabs>` |
| `<span>` (Nhãn trạng thái / badge) | Non-semantic Text | `<Badge tone="...">`, `<StatusBadge>` |
| `<span>` (Đoạn văn bản phụ) | Non-semantic Text | `<p>`, `<small>`, `<time>` |
| `<b>`, `<i>`, `<u>` | Non-semantic Text | `<strong>`, `<em>`, Lucide SVG Icons |

---

## 4. Ma Trận 16 Tiêu Chuẩn Doanh Nghiệp

Dưới đây là ma trận 16 tiêu chuẩn lập trình cốt lõi, được phân loại theo mức độ nghiêm ngặt và đối tượng kiểm soát:

| STT | Tiêu Chuẩn Lập Trình | Mức Độ | Trọng Tâm Quy Chuẩn | Cơ Chế Kiểm Soát |
| :---: | :--- | :---: | :--- | :--- |
| **01** | **Semantic HTML First** | `STRICT` | Cấm native tags trên page; cấm thẻ nonsemantic thiếu chú thích. | Script tĩnh + Code Review |
| **02** | **Cơ Chế Ngoại Lệ & Chú Thích** | `STRICT` | Comment bắt buộc `{/* exception-nonsemantic: ... */}` cho `div`/`span`. | Script tĩnh (Rule 2) |
| **03** | **Primitive Boundary Enforcement** | `STRICT` | Chỉ `ui/` và `shared/` được chứa native `<button>`, `<a>`, `<form>`. | Script tĩnh (Rule 1) |
| **04** | **Memoization & Performance Tỉnh Táo**| `STRICT` | Cấm premature `useMemo`/`useCallback` cho chuỗi/boolean đơn giản. | Code Review + DoD |
| **05** | **Server State qua TanStack Query v5**| `STRICT` | Bắt buộc dùng `queryKeys` factory từ `@/lib/query-keys.ts`; dùng `select`.| Code Review + Test |
| **06** | **Global State qua Zustand Tối Giản** | `STRICT` | Dùng Atomic Selectors; cấm lấy cả store; dùng `useShallow`. | Code Review |
| **07** | **URL State First cho Phân Trang/Lọc**| `STRICT` | Đồng bộ 2 chiều pagination, filter, search vào `useSearchParams`. | Code Review + UX Test |
| **08** | **Design Tokens & 100% CSS HEX** | `STRICT` | 100% mã màu trong `styles/` dùng HEX (6/8-digit); cấm `rgba`, `color-mix`, `#fff`.| Script tĩnh (Rule 1) |
| **09** | **Tailwind Utility & Clean Code Discipline** | `STRICT`  | Cấm mã màu thô (HEX/RGB) trong JSX; cấm magic dimensions, magic z-index, raw svg. | Script tĩnh (Rule 6, 12, 13) |
| **10** | **Form Architecture Tầng 1** | `STRICT` | Bắt buộc dùng primitive `<Form>`, `<FormField>`, `<SubmitButton>`. | Code Review + DoD |
| **11** | **Type Safety & TypeScript Strict** | `STRICT` | Cấm hoàn toàn `any` (`: any`, `as any`, `<any>`); typing tường minh. | TSC Build + Script (Rule 7) |
| **12** | **Accessibility (a11y) Tự Nhiên** | `STRICT` | Form field có label nối id; icon button có `aria-label`; alt cho ảnh. | Vitest RTL + APG Scan |
| **13** | **Xử Lý Lỗi Tập Trung & Error Boundary**| `STRICT` | Widget-level Error Boundary cho bảng biểu/widget; toast cho API error. | Code Review |
| **14** | **Clean Code & Khử Debug Artefacts**| `STRICT` | Cấm commit `console.log`, code comment thừa; imports có cấu trúc. | Script tĩnh (Rule 11) |
| **15** | **ForwardRef & DisplayName Bắt Buộc** | `STRICT` | Mọi UI component bọc `forwardRef` bắt buộc có `displayName`. | Script tĩnh (Rule 10) |
| **16** | **Test-Driven Accessibility (Vitest)** | `STRICT` | Kiểm thử Vitest 2.1 + RTL; query theo vai trò (`getByRole`, `getByLabelText`).| Vitest Runner CI |

*Chi tiết tài liệu, ví dụ Do/Don't và checklist từng tiêu chuẩn: Xem tại [`client/docs/03-coding-standards.md`](./docs/03-coding-standards.md).*

---

## 5. Cơ Chế Ngoại Lệ & Kỷ Luật Viết Code (Exception Handling)

Trong quá trình phát triển thực tế, có những tình huống bắt buộc kỹ thuật khiến việc sử dụng thẻ Semantic thuần túy không khả thi:
1. **Rào cản từ thư viện bên thứ ba:** Ví dụ Recharts yêu cầu container bọc ngoài phải là thẻ `<div>` có kích thước tuyệt đối (`ResponsiveContainer`), hoặc Radix UI Slot yêu cầu cấu trúc DOM cụ thể.
2. **Layout Flexbox / Grid đa trục phức tạp:** Các container phục vụ căn chỉnh vị trí thuần túy mà không mang ý nghĩa vùng nội dung.

### Quy định Cú Pháp Chú Thích Ngoại Lệ (Exception Comment Specification)
Mọi thẻ `<div>` hoặc `<span>` xuất hiện trên Tầng High-level / Page **bắt buộc phải có comment giải trình kỹ thuật** ngay phía trên hoặc cùng dòng theo đúng cú pháp:

```tsx
{/* exception-nonsemantic: [Lý do kỹ thuật cụ thể] */}
<div className="h-64 w-full">
  <ResponsiveContainer width="100%" height="100%">
    {/* ... biểu đồ ... */}
  </ResponsiveContainer>
</div>
```

Hoặc trong dòng inline:
```tsx
{/* exception-nonsemantic: Radix Tooltip Trigger wrapper */}
<span tabIndex={0}>...</span>
```

> [!CAUTION]
> Script kiểm tra tĩnh `audit-conventions.mjs` và quy trình Code Review sẽ đánh dấu vi phạm nghiêm trọng (Exit code 1) đối với bất kỳ thẻ `<div>` hay `<span>` nào xuất hiện ngoài thư mục `components/ui/` và `components/shared/` mà thiếu chú thích giải trình này.

---

## 6. Hệ Thống Kiểm Toán Tự Động & CI Gate (Tooling Integration)

Để tránh việc quy chuẩn chỉ nằm trên giấy, RoGym tích hợp hệ thống kiểm toán tự động theo 3 cấp độ:
1. **Cấp độ 1: Script Kiểm Tra Nhanh Khi Phát Triển Local**
   - Chạy `node client/scripts/verify-batch-2.mjs --step X` trong quá trình hoàn thiện tài liệu.
   - Chạy `node client/scripts/audit-conventions.mjs` để quét toàn bộ mã nguồn `client/src/`.
2. **Cấp độ 2: Git Pre-commit Hook & Pre-push**
   - Chặn đứng mọi commit chứa vi phạm nghiêm trọng (thẻ `<button>` trần, `console.log`, mã màu non-HEX).
3. **Cấp độ 3: GitHub Actions & SonarQube Cloud Quality Gate**
   - Mọi Pull Request đều phải vượt qua bài kiểm tra: `npm run lint`, `npm run test` (Vitest), `npm run build` và Quality Gate của SonarQube.

---

## 7. Quick Checklist 10 Điều Cần Nhớ Trước Khi Mở PR

Trước khi commit mã nguồn hoặc tạo Pull Request, mọi kỹ sư bắt buộc tự kiểm tra 10 điều sau:

- [ ] **1. Tháp Ngữ Nghĩa:** Trang của tôi có chứa thẻ `<button>`, `<a>`, `<form>` native nào không? (Nếu có ➔ thay bằng `Button`, `ButtonLink`, `Form`).
- [ ] **2. Thẻ Non-semantic:** Có thẻ `<div>` hoặc `<span>` nào thiếu comment `{/* exception-nonsemantic: ... */}` không?
- [ ] **3. Phân Tầng State:** Dữ liệu API có được quản lý bằng TanStack Query v5 với đúng `queryKeys` factory không?
- [ ] **4. Khử useEffect Thừa:** Tôi có đang dùng `useEffect` để đồng bộ state phụ từ props/queries không? (Nếu có ➔ tính trực tiếp trong render body).
- [ ] **5. Zustand Selector:** Khi dùng Zustand Store, tôi đã dùng atomic selector (`useStore(s => s.prop)`) chưa?
- [ ] **6. URL Params:** Trạng thái trang (trang hiện tại, bộ lọc, tab) đã được đẩy lên URL search params chưa?
- [ ] **7. Biểu Mẫu:** Biểu mẫu đã bọc bằng `<Form noValidate>` và dùng `<SubmitButton>` chưa?
- [ ] **8. Màu Sắc CSS:** Toàn bộ CSS mới viết có tuân thủ 100% mã HEX (không còn `rgba` hay `color-mix`) không?
- [ ] **9. Khử Console & Type Any:** Code đã được dọn sạch `console.log` và không còn kiểu dữ liệu `any` chưa?
- [ ] **10. Accessibility & Test:** Các nút bấm icon đã có `aria-label`, các trường nhập có label, và test Vitest đã pass không?

---

## 8. Bản Đồ 7 Chuyên Đề Chuyên Sâu

Để nghiên cứu sâu từng lĩnh vực, vui lòng truy cập trực tiếp vào các tài liệu chuyên đề:

1. **Kiến Trúc & Co-location:** [`docs/01-architecture-and-structure.md`](./docs/01-architecture-and-structure.md) — Bản đồ 12 thư mục, Bulletproof React, Rule of Three.  
2. **Quản Lý State 4 Lớp:** [`docs/02-state-management.md`](./docs/02-state-management.md) — TanStack Query v5, Zustand, URL State, Derived State.  
3. **16 Tiêu Chuẩn Coding Standards:** [`docs/03-coding-standards.md`](./docs/03-coding-standards.md) — 16 quy chuẩn kèm ví Do/Don't và Bảng ánh xạ 1-1.  
4. **React Component Design Patterns:** [`docs/04-component-patterns.md`](./docs/04-component-patterns.md) — Compound Components, Error Boundaries phân cấp.  
5. **Biểu Mẫu Nghiệp Vụ & Form Architecture:** [`docs/05-forms-and-validation.md`](./docs/05-forms-and-validation.md) — Primitive `<Form>`, `<FormField>`, Form Tầng 1 & Tầng 2.  
6. **Hệ Thống Styling & 100% CSS HEX Tokens:** [`docs/06-styling-and-design-tokens.md`](./docs/06-styling-and-design-tokens.md) — 100% mã màu HEX (6 & 8-digit), `--rogym-*` tokens.  
7. **Kiểm Thử Vitest 2.1 & Definition of Done:** [`docs/07-testing-and-quality-assurance.md`](./docs/07-testing-and-quality-assurance.md) — Accessibility-Driven Queries, DoD PR.  

*(Xem tổng quan sơ đồ và hướng dẫn đọc tại [`docs/README.md`](./docs/README.md)).*

---

## 9. Chỉ Dẫn Dành Cho AI Assistant (LLM Pair-Programming Rules)

Toàn bộ các mô hình AI (Claude, Gemini, Copilot) khi hỗ trợ lập trình trong repository này bắt buộc phải nạp và tuân thủ các quy định sau:
1. **Tuyệt đối không sinh thẻ `<button>`, `<a>`, `<form>`** khi tạo mới hoặc sửa đổi các component trong `client/src/pages/`.
2. **Tuyệt đối không sinh thẻ `<div>` hoặc `<span>`** mà không có dòng comment `{/* exception-nonsemantic: ... */}` liền kề.
3. **Tuyệt đối không dùng `rgba()` hay `color-mix()`** khi viết mã CSS trong `client/src/styles/`; bắt buộc chuyển đổi sang 8-digit HEX (`#RRGGBBAA`).
4. **Không đề xuất `useEffect` để đồng bộ state phụ**; hướng dẫn lập trình viên tính toán trực tiếp trong render body.
5. **Tôn trọng cấu trúc co-location**: Code phục vụ riêng cho một trang phải nằm trong thư mục của trang đó, không tự ý tạo thêm file rác trong các thư mục dùng chung cấp cao.

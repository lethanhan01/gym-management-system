# Kế Hoạch Triển Khai: Bộ Quy Chuẩn Lập Trình Frontend Doanh Nghiệp & Chuẩn Hóa Mã Nguồn (RoGym Frontend Conventions & Foundation Suite)

> **Dự án:** RoGym Management System  
> **Phạm vi kỹ thuật:** Frontend `client/` (React 18.3, TypeScript 5.4, Vite 5.2, Tailwind CSS 3.4, TanStack Query 5.35, Zustand 4.5, Radix UI, Vitest 2.1)  
> **Phiên bản tài liệu:** 6.0 — Bộ 16 Tiêu Chuẩn Doanh Nghiệp Chuẩn Hóa Theo Thẩm Định `/grill-me` (Semantic Primitive Hierarchy, 100% CSS HEX Tokens & Actionable Production Refactor)  
> **Ngày cập nhật:** 10/10/2026  
> **Trạng thái:** Đã qua phỏng vấn kỹ thuật chuyên sâu (/grill-me) — Thống nhất 100% quyết định thiết kế — Sẵn sàng thực thi 4 Batches

---

## MỤC LỤC
1. [Tổng quan, Bối cảnh & 4 Quyết Định Thiết Kế Cốt Lõi (/grill-me)](#1-tổng-quan-bối-cảnh--4-quyết-định-thiết-kế-cốt-lõi-grill-me)
2. [Kiến trúc Bộ Tài liệu Quy chuẩn & Tầng Mã nguồn Nền tảng](#2-kiến-trúc-bộ-tài-liệu-quy-chuẩn--tầng-mã-nguồn-nền-tảng)
3. [Bảng Ánh Xạ Toàn Diện 1-1: Native & Nonsemantic Elements sang Primitives & Semantic Tags](#3-bảng-ánh-xạ-toàn-diện-1-1-native--nonsemantic-elements-sang-primitives--semantic-tags)
4. [Lộ trình Triển khai Chi tiết theo 4 Batches Tuần tự](#4-lộ-trình-triển-khai-chi-tiết-theo-4-batches-tuần-tự)
   - [Batch 1: Mã Nguồn Nền Tảng — Primitive Form & Refactor 100% CSS sang HEX](#batch-1-mã-nguồn-nền-tảng--primitive-form--refactor-100-css-sang-hex)
   - [Batch 2: Tài Liệu Cốt Lõi — Hub Portals, Kiến Trúc & 16 Tiêu Chuẩn Doanh Nghiệp](#batch-2-tài-liệu-cốt-lõi--hub-portals-kiến-trúc--16-tiêu-chuẩn-doanh-nghiệp)
   - [Batch 3: Tài Liệu Nâng Cao, Form State & Script Audit Tĩnh 13 Rules](#batch-3-tài-liệu-nâng-cao-form-state--script-audit-tĩnh-13-rules)
   - [Batch 4: Đồng Bộ Toàn Diện Hệ Thống Tài Liệu Hiện Hữu & Nghiệm Thu Chéo](#batch-4-đồng-bộ-toàn-diện-hệ-thống-tài-liệu-hiện-hữu--nghiệm-thu-chéo)
5. [Kịch bản Thực thi 4 Batches Kèm Checkpoint Gates (Execution Playbook)](#5-kịch-bản-thực-thi-4-batches-kèm-checkpoint-gates-execution-playbook)
6. [Ma trận Sản phẩm Đầu ra (Deliverables Matrix - 19 Sản phẩm)](#6-ma-trận-sản-phẩm-đầu-ra-deliverables-matrix---19-sản-phẩm)
7. [Quy chuẩn Nghiệm thu Toàn diện (Final Acceptance Gates)](#7-quy-chuẩn-nghiệm-thu-toàn-diện-final-acceptance-gates)
8. [Chiến lược Quản trị Rủi ro & Chuyển giao Kỹ thuật](#8-chiến-lược-quản-trị-rủi-ro--chuyển-giao-kỹ-thuật)

---

## 1. TỔNG QUAN, BỐI CẢNH & 4 QUYẾT ĐỊNH THIẾT KẾ CỐT LÕI (/GRILL-ME)

### 1.1. Bối cảnh kỹ thuật hiện tại
Hệ thống Frontend `client/` của RoGym là một SPA quy mô lớn phục vụ 5 nhóm đối tượng (Admin, Owner, Staff, Trainer, Member) với:
- Hơn **30 màn hình nghiệp vụ** phân chia theo vai trò.
- Thư viện UI phong phú: **hơn 40 core components** (`src/components/ui/`, bao gồm cả bộ unit test tương ứng `*.test.tsx`), 10 shell/guard components (`src/components/shared/`), và 4 facade module (`*UI.tsx`).
- Hệ thống Design Token và CSS 3 lớp cấu trúc tại `src/styles/` với 13 stylesheet component chuyên biệt.
- Quản trị State hỗn hợp: Zustand (Auth, Session, Subscription), TanStack Query v5 (Data fetching & Caching), và React State nội bộ.
- Kiểm thử: Runner Vitest 2.1 + React Testing Library trong `client/` và tích hợp CI GitHub Actions + SonarQube Cloud scan.

### 1.2. Bốn quyết định thiết kế then chốt đạt được qua thẩm định `/grill-me`
Qua phiên phỏng vấn kỹ thuật chuyên sâu (`/grill-me`), 4 điểm bất hợp lý, xung đột và thiếu cụ thể trong kế hoạch trước đây đã được xác định và tái thiết kế triệt để:

1. **Phân tầng Tháp Ngữ Nghĩa Semantic HTML & Primitive Boundary**:
   - **Tầng Primitive (`client/src/components/ui/` & `client/src/components/shared/`)**: Là nơi DUY NHẤT trong toàn bộ dự án được phép chứa các thẻ native tương tác (`<button>`, `<a>`, `<form>`).
   - **Tầng Page & High-level UI Components**: **TUYỆT ĐỐI CẤM** sử dụng trực tiếp các raw native element (`<button>`, `<a>`, `<form>`). Bắt buộc 100% phải sử dụng các primitive component có sẵn (`Button`, `ButtonLink`, `ButtonAnchor`, `SubmitButton`, `BackButton`, và component mới `Form`).
   - **Quy tắc cấm Nonsemantic HTML (`<div>`, `<span>`, `<b>`, `<i>`, `<u>`)**: Bị nghiêm cấm trên toàn bộ các component cấp cao và trang. Thay thế 100% bằng thẻ HTML5 semantic (`<header>`, `<main>`, `<nav>`, `<aside>`, `<section>`, `<article>`, `<footer>`, `<figure>`, `<p>`, `<h1-h6>`, `<ul>`, `<ol>`, `<li>`...) hoặc UI primitives (`Card`, `Page`, `Badge`, `Separator`).
   - **Cơ chế Ngoại lệ Bắt buộc**: Chỉ được phép dùng `<div>` hoặc `<span>` khi gặp rào cản kỹ thuật bắt buộc từ thư viện thứ ba (Recharts container, Radix portal slot) hoặc layout flex/grid đa trục không có thẻ ngữ nghĩa tương đương; **ĐỒNG THỜI BẮT BUỘC** phải có comment định dạng: `{/* exception-nonsemantic: [lý do kỹ thuật cụ thể] */}` ngay cạnh hoặc ngay trên thẻ.
2. **Bổ sung Primitive Component `Form.tsx` vào Codebase**:
   - Hiện tại `@/components/ui` chỉ có `FormField` và `SubmitButton`, thiếu component bao bọc thẻ `<form>`. Kế hoạch bổ sung việc tạo mới [`client/src/components/ui/Form.tsx`](../../client/src/components/ui/forms/Form.tsx) (bọc `<form>` native, chuyển tiếp `ref`, xử lý `onSubmit`, tích hợp ARIA attributes và `noValidate`) để các page có primitive chuẩn mực thay thế hoàn toàn thẻ `<form>` raw.
3. **Chuẩn hóa 100% Định nghĩa Màu sắc trong CSS sang Mã HEX**:
   - **Quy tắc tuyệt đối**: Toàn bộ thuộc tính màu sắc (color, background, border, shadow, gradient stops) trong TẤT CẢ các file CSS tại `client/src/styles/` bắt buộc phải sử dụng mã HEX.
   - **Định dạng cho phép**: 6-digit HEX (`#06c384`) cho màu đặc, và 8-digit HEX (`#42e09e66`, `#ffffff12`) cho màu có độ trong suốt (alpha channel). Cho phép từ khóa `transparent` và `currentColor`.
   - **Cấm tuyệt đối**: `rgb()`, `rgba()`, `hsl()`, `hsla()`, `color-mix()`.
   - **Hành động mã nguồn thực tế**: Batch 1 sẽ tiến hành refactor sạch sẽ toàn bộ các file CSS hiện hữu (`tokens.css`, `utilities.css`, `reset.css`, `third-party.css`, `generated.css`, và 13 file `components/*.css`) chuyển đổi toàn bộ `rgba(...)` sang 8-digit HEX và loại bỏ `color-mix()`.
4. **Sửa đổi Toàn bộ Ví dụ Minh họa & Cụ thể hóa Quy chuẩn**:
   - Loại bỏ toàn bộ các anti-pattern trong tài liệu: Không còn ví dụ dùng thẻ `<div>` bừa bãi, không dùng `useMemo` sớm cho các biểu thức format chuỗi đơn giản, chuẩn hóa 100% ví dụ Query Key theo đúng file [`client/src/lib/query-keys.ts`](../../client/src/lib/query-keys.ts) thực tế của dự án (`packages`, `trainers`, `subscription`).
   - Mở rộng script kiểm tra tĩnh [`client/scripts/audit-conventions.mjs`](../../client/scripts/audit-conventions.mjs) lên **13 Rules**, bao gồm kiểm tra vi phạm thẻ native ngoài thư mục quy định, thẻ nonsemantic thiếu chú thích ngoại lệ, và mã màu không phải HEX trong file CSS.

### 1.3. Phạm vi triển khai toàn diện (Scope Boundary)
> [!IMPORTANT]
> - **Batch 1 (Mã nguồn nền tảng - Production Code Foundation)**:
>   - Tạo mới primitive component [`client/src/components/ui/Form.tsx`](../../client/src/components/ui/forms/Form.tsx) và re-export tại `client/src/components/ui/index.ts`.
>   - Refactor toàn bộ các file CSS tại `client/src/styles/` sang 100% mã HEX (loại bỏ toàn bộ `rgba` và `color-mix`).
> - **Batch 2 (Tài liệu cốt lõi & 16 Tiêu chuẩn Doanh nghiệp)**:
>   - Master Portal [`client/FRONTEND_CONVENTIONS.md`](../../client/FRONTEND_CONVENTIONS.md) và [`client/docs/README.md`](../../client/docs/README.md).
>   - [`client/docs/01-architecture-and-structure.md`](../../client/docs/01-architecture-and-structure.md) & [`client/docs/02-state-management.md`](../../client/docs/02-state-management.md).
>   - [`client/docs/03-coding-standards.md`](../../client/docs/03-coding-standards.md) (16 Tiêu chuẩn kèm Bảng ánh xạ 1-1 Semantic và ví dụ Do/Don't chuẩn mực).
> - **Batch 3 (Chuyên đề nâng cao & Tooling Automation)**:
>   - [`client/docs/04-component-patterns.md`](../../client/docs/04-component-patterns.md) & [`client/docs/05-forms-and-validation.md`](../../client/docs/05-forms-and-validation.md).
>   - [`client/docs/06-styling-and-design-tokens.md`](../../client/docs/06-styling-and-design-tokens.md) & [`client/docs/07-testing-and-quality-assurance.md`](../../client/docs/07-testing-and-quality-assurance.md).
>   - Script kiểm tra tĩnh [`client/scripts/audit-conventions.mjs`](../../client/scripts/audit-conventions.mjs) (13 Rules tự động).
> - **Batch 4 (Đồng bộ hệ thống & Nghiệm thu chéo)**:
>   - Cập nhật [`client/UI_COMPONENTS.md`](../../client/UI_COMPONENTS.md), sửa 2 link hỏng trong [`client/design.md`](../../client/design.md), cập nhật [`client/QUICK_START.md`](../../client/QUICK_START.md), đính chính [`CLAUDE.md`](../../CLAUDE.md), đồng bộ [`.claude/rules/ui.md`](../../.claude/rules/ui.md), liên kết [`client/src/styles/CONVENTIONS.md`](../../client/src/styles/CONVENTIONS.md).

---

## 2. KIẾN TRÚC BỘ TÀI LIỆU QUY CHUẨN & TẦNG MÃ NGUỒN NỀN TẢNG

Hệ thống tài liệu và mã nguồn nền tảng kết hợp chặt chẽ theo mô hình **Foundation Code + Hub & Spoke**:

```
client/
├── FRONTEND_CONVENTIONS.md                 ← [HUB] Cổng vào chính, Ma trận 16 Tiêu chuẩn & Tháp Semantic
├── docs/                                   ← [SPOKES] 7 Chuyên đề chuyên sâu
│   ├── README.md                           ← Sitemaps, Mục lục & 3 Lộ trình đọc theo vai trò
│   ├── 01-architecture-and-structure.md    ← Chuyên đề 1: Kiến trúc thư mục, Co-location & Component Anatomy
│   ├── 02-state-management.md              ← Chuyên đề 2: Phân tầng State 4 lớp (Server, Global, URL, Local)
│   ├── 03-coding-standards.md              ← Chuyên đề 3: 16 Tiêu chuẩn Coding Standards & Bảng Ánh Xạ 1-1 Semantic
│   ├── 04-component-patterns.md            ← Chuyên đề 4: React Design Patterns (Compound, Container/Presentational, Error Boundary)
│   ├── 05-forms-and-validation.md          ← Chuyên đề 5: Form Architecture với primitive <Form> & <FormField>
│   ├── 06-styling-and-design-tokens.md     ← Chuyên đề 6: Styling 100% HEX, Tokens --rogym-*, BEM & Mobile-First
│   └── 07-testing-and-quality-assurance.md ← Chuyên đề 7: Kiểm thử Vitest, Code Review & Definition of Done
├── scripts/
│   └── audit-conventions.mjs               ← [TOOL] Script kiểm tra tĩnh 13 Rules trên client/src/
└── src/
    ├── components/
    │   └── ui/
    │       ├── Form.tsx                    ← [PRODUCTION CODE] Primitive Form wrapper mới
    │       └── index.ts                    ← [PRODUCTION CODE] Re-export primitive Form
    └── styles/                             ← [PRODUCTION CODE] 100% CSS chuẩn hóa mã HEX (6-digit & 8-digit)
        ├── tokens.css
        ├── utilities.css
        ├── reset.css
        ├── third-party.css
        ├── generated.css
        └── components/*.css
```

---

## 3. BẢNG ÁNH XẠ TOÀN DIỆN 1-1: NATIVE & NONSEMANTIC ELEMENTS SANG PRIMITIVES & SEMANTIC TAGS

Để loại bỏ hoàn toàn tính "chung chung", bảng dưới đây quy định bắt buộc cho toàn bộ lập trình viên và reviewer khi xây dựng UI tại `client/src/pages/` và các component ngoài thư mục `ui/`/`shared/`:

| Thẻ Bị Cấm trên Page / High-Level | Nhóm Phân Loại | Thành Phần / Thẻ Bắt Buộc Dùng Thay Thế | Ghi Chú & Cách Dùng Chuẩn |
| :--- | :--- | :--- | :--- |
| `<button>` | Native Interactive | `<Button>`, `<SubmitButton>`, `<BackButton>` | Import từ `@/components/ui`. Chọn đúng variant (`primary`, `secondary`, `danger`, `outline-white`...) và size. |
| `<a href="...">` (Internal) | Native Interactive | `<ButtonLink to="...">`, `<BreadcrumbLink to="...">` | Dùng cho liên kết nội bộ `react-router-dom`. Đồng bộ giao diện Button. |
| `<a href="...">` (External) | Native Interactive | `<ButtonAnchor href="..." target="_blank" rel="noopener noreferrer">` | Dùng cho liên kết ngoài. Tự động kiểm soát an toàn rel noopener. |
| `<form>` | Native Interactive | `<Form onSubmit={handleSubmit} noValidate>` | Import từ `@/components/ui`. Bọc toàn bộ form nghiệp vụ. |
| `<div>` (Container chính của Page) | Nonsemantic Layout | `<Page>`, `<PageHeader>` | Import từ `@/components/ui`. Chuẩn hóa layout container 1280px. |
| `<div>` (Khối nội dung độc lập) | Nonsemantic Layout | `<Card as="article">`, `<Card as="section">` | Import từ `@/components/ui`. Chọn variant (`default`, `compact`, `glass`...). |
| `<div>` (Section phân vùng nội dung) | Nonsemantic Layout | `<section aria-labelledby="...">` | Thẻ HTML5 Semantic bắt buộc có heading liên kết. |
| `<div>` (Khối bài viết / item danh sách) | Nonsemantic Layout | `<article>` hoặc `<Card as="article">` | Đại diện cho một đơn vị dữ liệu hoàn chỉnh (StudentCard, PackageCard). |
| `<div>` (Header / Footer của card/vùng) | Nonsemantic Layout | `<header>`, `<footer>` hoặc `<CardHeader>`, `<CardFooter>` | Cấu trúc phân cấp ngữ nghĩa chuẩn W3C. |
| `<div>` (Thanh điều hướng / tabs bar) | Nonsemantic Layout | `<nav aria-label="...">` hoặc `<Tabs>`, `<Breadcrumb>` | Đảm bảo khả năng điều hướng bằng phím và screen reader. |
| `<div>` (Sidebar / Cột thông tin phụ) | Nonsemantic Layout | `<aside>` hoặc `<Sidebar>` | Phân tách nội dung phụ trợ khỏi luồng chính. |
| `<div>` (Đường kẻ phân cách) | Nonsemantic Layout | `<Separator>` hoặc `<hr>` | Import từ `@/components/ui`. Hỗ trợ label chữ ở giữa. |
| `<div>` (Chỉ để flexbox/grid layout) | Nonsemantic Layout | Bọc trực tiếp bằng thẻ ngữ nghĩa (`<section>`, `<fieldset>`, `<ul/ol>`) | **Nếu bắt buộc dùng div**: `{/* exception-nonsemantic: Multi-axis grid layout wrapper */}`. |
| `<span>` (Nhãn trạng thái / tag) | Nonsemantic Text | `<Badge>`, `<StatusBadge>`, `<Chip>` | Import từ `@/components/ui`. Chuẩn hóa tone màu brand. |
| `<span>` (Đoạn văn / text mô tả) | Nonsemantic Text | `<p>`, `<small>`, `<time>`, `<data>` | Dùng đúng thẻ ngữ nghĩa văn bản theo chuẩn HTML5. |
| `<span>` (Nhãn tiêu đề trường nhập) | Nonsemantic Text | `<FormField label="...">` hoặc `<label htmlFor="...">` | Đảm bảo liên kết trực tiếp với id của input field. |
| `<span>` (Chỉ để đổi màu/font inline) | Nonsemantic Text | `<strong className="...">`, `<em className="...">` | **Nếu bắt buộc dùng span**: `{/* exception-nonsemantic: Text truncation wrapper */}`. |
| `<b>` | Nonsemantic Formatting | `<strong>` | Nhấn mạnh tầm quan trọng của nội dung văn bản. |
| `<i>` | Nonsemantic Formatting | `<em>` (nhấn mạnh ngữ nghĩa) hoặc SVG icons từ `lucide-react` | Cấm dùng `<i>` làm icon class hoặc text in nghiêng. |
| `<u>` | Nonsemantic Formatting | `<ins>` (chỉnh sửa), `<abbr>` (viết tắt), hoặc `<span className="underline">` | Bắt buộc chú thích nếu dùng để gạch chân trang trí. |

> [!CAUTION]
> **Quy định Cú Pháp Chú Thích Ngoại Lệ (Exception Comment Specification)**:  
> Mọi thẻ `<div>` hoặc `<span>` xuất hiện trên component cấp cao bắt buộc phải có chú thích ngay phía trên hoặc cùng dòng theo đúng cú pháp:  
> `{/* exception-nonsemantic: [Lý do kỹ thuật cụ thể] */}`  
> Ví dụ hợp lệ:  
> ```tsx
> {/* exception-nonsemantic: Recharts ResponsiveContainer yêu cầu div wrapper có kích thước cụ thể */}
> <div className="h-64 w-full">
>   <ResponsiveContainer>...</ResponsiveContainer>
> </div>
> ```
> Script `audit-conventions.mjs` sẽ quét kiểm tra và báo lỗi nghiêm trọng đối với bất kỳ thẻ `<div>` hay `<span>` nào thiếu comment này.

---

## 4. LỘ TRÌNH TRIỂN KHAI CHI TIẾT THEO 4 BATCHES TUẦN TỰ

```mermaid
flowchart TD
    subgraph B1 ["BATCH 1: Mã Nguồn Nền Tảng (Production Code)"]
        T1["Task 1.1: Tạo primitive Form.tsx & re-export trong index.ts"]
        T2["Task 1.2: Refactor 100% CSS sang mã HEX (6 & 8-digit)"]
        T1 --> T2
    end

    subgraph B2 ["BATCH 2: Tài Liệu Cốt Lõi (Core Foundations)"]
        P1["Phase 1: Master Portals (FRONTEND_CONVENTIONS.md & README.md)"]
        P2["Phase 2: Kiến trúc 01 & Phân tầng State 02"]
        P3["Phase 3: 16 Tiêu chuẩn Coding Standards 03 & Bảng ánh xạ 1-1"]
        P1 --> P2 --> P3
    end

    subgraph B3 ["BATCH 3: Chuyên Đề Nâng Cao & Tooling (Advanced & QA Tooling)"]
        P4["Phase 4: Component Patterns 04 & Form State Architecture 05"]
        P5["Phase 5: Styling 06, Vitest QA 07 & Script audit-conventions.mjs (13 Rules)"]
        P4 --> P5
    end

    subgraph B4 ["BATCH 4: Đồng Bộ Hệ Thống & Nghiệm Thu (Sync & Final Acceptance)"]
        P6["Phase 6: Đồng bộ UI_COMPONENTS, design, QUICK_START, CLAUDE, rules, CONVENTIONS"]
    end

    B1 --> B2 --> B3 --> B4
```

---

### BATCH 1: MÃ NGUỒN NỀN TẢNG — PRIMITIVE FORM & REFACTOR 100% CSS SANG HEX

#### 1. 🎯 Mục tiêu Batch
Thiết lập đầy đủ nền tảng mã nguồn phục vụ quy chuẩn: Cung cấp primitive component `Form` chuẩn doanh nghiệp cho toàn bộ ứng dụng; đồng thời làm sạch 100% các file CSS trong `client/src/styles/`, chuyển đổi triệt để toàn bộ các hàm `rgba(...)` và `color-mix(...)` sang mã HEX (6-digit hoặc 8-digit HEX), đảm bảo tính nhất quán tuyệt đối về mặt phong cách thiết kế.

#### 2. 📋 Chi tiết các Task

- **Task 1.1: Xây dựng Primitive Component `client/src/components/ui/Form.tsx` & Cập nhật `index.ts`**:
  - *Mục tiêu*: Cung cấp primitive component đại diện cho `<form>` native.
  - *Đặc tả kỹ thuật của `Form.tsx`*:
    - Bọc thẻ `<form>` native, chuyển tiếp `ref` (`forwardRef<HTMLFormElement, FormProps>`).
    - Props: Kế thừa đầy đủ `FormHTMLAttributes<HTMLFormElement>`.
    - Hỗ trợ prop `preventEnterSubmit?: boolean` để chặn submit form vô ý khi người dùng nhấn Enter trên ô input đơn lẻ.
    - Tự động bổ sung `noValidate` (mặc định `true` để kiểm soát validation bằng logic ứng dụng, có thể override).
    - Tự động tích hợp ARIA attributes (`role="form"` nếu có `aria-label`).
    - Gán `Form.displayName = 'Form'`.
  - *Cập nhật `client/src/components/ui/index.ts`*:
    - Re-export `Form` và `type FormProps` trong nhóm `Form Controls & Inputs`.

- **Task 1.2: Refactor 100% Thuộc tính Màu sắc trong Tất cả File CSS sang Mã HEX**:
  - *Phạm vi file*:
    - `client/src/styles/tokens.css`
    - `client/src/styles/utilities.css`
    - `client/src/styles/reset.css`
    - `client/src/styles/third-party.css`
    - `client/src/styles/generated.css`
    - 13 file stylesheet trong `client/src/styles/components/*.css`
  - *Quy tắc chuyển đổi `rgba(r, g, b, alpha)` sang 8-digit HEX `#RRGGBBAA`*:
    - Alpha 0.04 ➔ `0a`
    - Alpha 0.05 ➔ `0d`
    - Alpha 0.07 ➔ `12`
    - Alpha 0.08 ➔ `14`
    - Alpha 0.10 ➔ `1a`
    - Alpha 0.12 ➔ `1f`
    - Alpha 0.15 ➔ `26`
    - Alpha 0.18 ➔ `2e`
    - Alpha 0.20 ➔ `33`
    - Alpha 0.25 ➔ `40`
    - Alpha 0.30 ➔ `4d`
    - Alpha 0.35 ➔ `59`
    - Alpha 0.40 ➔ `66`
    - Alpha 0.45 ➔ `73`
    - Alpha 0.50 ➔ `80`
    - Alpha 0.55 ➔ `8c`
    - Alpha 0.60 ➔ `99`
    - Alpha 0.82 ➔ `d1`
    - Alpha 0.97 ➔ `f7`
  - *Ví dụ chuyển đổi thực tế trong `tokens.css`*:
    - `rgba(12, 22, 17, 0.82)` ➔ `#0c1611d1`
    - `rgba(255, 255, 255, 0.45)` ➔ `#ffffff73`
    - `rgba(255, 255, 255, 0.07)` ➔ `#ffffff12`
    - `rgba(66, 224, 158, 0.1)` ➔ `#42e09e1a`
    - `rgba(6, 195, 132, 0.3)` ➔ `#06c3844d`
  - *Loại bỏ `color-mix()` trong `third-party.css`*:
    - Thay thế bằng các mã token 8-digit HEX cụ thể (ví dụ `#42e09e57` thay cho `color-mix(in srgb, ... 34%)`).

#### 3. 📦 Sản phẩm đầu ra Batch 1
- [`client/src/components/ui/Form.tsx`](../../client/src/components/ui/forms/Form.tsx) (File mới, ~50 dòng).
- [`client/src/components/ui/index.ts`](../../client/src/components/ui/index.ts) (Cập nhật export `Form`).
- Toàn bộ các file CSS tại `client/src/styles/` (Chuẩn hóa 100% mã HEX).

#### 4. 🔍 Kiểm tra xác thực (Checkpoint Gate 1)
- Chạy `npm run build` hoặc `npm run test` trong `client/` để xác nhận không có lỗi cú pháp CSS hay TypeScript sau khi tạo `Form.tsx` và refactor CSS.
- Chạy tìm kiếm regex `rgba?\(|hsla?\(|color-mix\(` trong toàn bộ `client/src/styles/` để bảo đảm 0 kết quả.

---

### BATCH 2: TÀI LIỆU CỐT LÕI — HUB PORTALS, KIẾN TRÚC & 16 TIÊU CHUẨN DOANH NGHIỆP

#### 1. 🎯 Mục tiêu Batch
Xây dựng Master Portal [`client/FRONTEND_CONVENTIONS.md`](../../client/FRONTEND_CONVENTIONS.md), bản đồ thư mục [`client/docs/README.md`](../../client/docs/README.md), và 3 chuyên đề nền tảng: Kiến trúc thư mục (01), Phân tầng State (02), và 16 Tiêu chuẩn Coding Standards (03) tích hợp đầy đủ Bảng ánh xạ 1-1 Semantic và các ví dụ Do/Don't chuẩn mực.

#### 2. 📋 Chi tiết các Task

- **Task 2.1: Biên soạn Master Portal `client/FRONTEND_CONVENTIONS.md` & `client/docs/README.md`**:
  - Tuyên ngôn 4 trụ cột kỹ thuật: Predictability, Modularity, Accessibility, Testability.
  - Ma trận 16 Tiêu chuẩn Doanh nghiệp có phân loại mức độ bắt buộc (Strict Mandatory vs Guideline).
  - Tháp phân tầng Ngữ nghĩa: Primitive Boundary vs High-level / Page Component.
  - Quick Checklist 10 điều ghi nhớ trước khi tạo component / trang mới.
  - 3 Lộ trình đọc tài liệu theo vai trò tại `docs/README.md`.

- **Task 2.2: Biên soạn Chuyên đề 1: `client/docs/01-architecture-and-structure.md`**:
  - Bản đồ thư mục `client/src/`.
  - Quy tắc Co-location theo Bulletproof React: `pages/{feature}/components`, `pages/{feature}/hooks`.
  - Quy tắc Thăng cấp (Rule of Three).
  - **Component Anatomy Chuẩn Mực (Đã sửa lỗi ví dụ)**:

```tsx
// Ví dụ chuẩn mực trong 01-architecture-and-structure.md
import { forwardRef, useState } from 'react'
import { Card, Button, Badge } from '@/components/ui'
import { useAvailableTrainersQuery } from '@/hooks/queries/useAvailableTrainersQuery'
import type { TrainerSummary } from '@/services/member.service'

export interface TrainerItemProps {
  trainer: TrainerSummary
  onSelect: (trainerId: number) => void
  className?: string
}

export const TrainerItemCard = forwardRef<HTMLElement, TrainerItemProps>(
  ({ trainer, onSelect, className }, ref) => {
    // 1. Hooks
    const [isExpanded, setIsExpanded] = useState(false)

    // 2. Derived State (Tính toán thuần túy, KHÔNG dùng useMemo cho phép tính đơn giản)
    const formattedSpecialty = trainer.specialties.join(' • ')
    const isTopRated = trainer.rating >= 4.8

    // 3. Handlers
    const handleToggle = () => setIsExpanded((prev) => !prev)
    const handleChoose = () => onSelect(trainer.id)

    // 4. JSX Return (Tuân thủ 100% Semantic: dùng Card as="article", KHÔNG dùng thẻ div bừa bãi)
    return (
      <Card
        ref={ref}
        as="article"
        variant="compact"
        className={className}
        aria-labelledby={`trainer-name-${trainer.id}`}
      >
        <header className="flex items-center justify-between gap-3">
          <h3 id={`trainer-name-${trainer.id}`} className="text-base font-semibold text-white">
            {trainer.fullName}
          </h3>
          {isTopRated && <Badge tone="accent">Top Rated</Badge>}
        </header>

        <p className="mt-1 text-sm text-[var(--rogym-text-secondary)]">
          {formattedSpecialty}
        </p>

        <footer className="mt-4 flex items-center gap-2">
          <Button variant="outline-white" size="compact" onClick={handleToggle}>
            {isExpanded ? 'Thu gọn' : 'Xem thêm'}
          </Button>
          <Button variant="primary" size="compact" onClick={handleChoose}>
            Chọn huấn luyện viên
          </Button>
        </footer>
      </Card>
    )
  }
)
TrainerItemCard.displayName = 'TrainerItemCard'
```

- **Task 2.3: Biên soạn Chuyên đề 2: `client/docs/02-state-management.md`**:
  - Mô hình Phân tầng State 4 Lớp:
    - Lớp 1: Server State — TanStack Query v5 (`useQuery`, `useMutation`, `queryKeys` factory từ `@/lib/query-keys`).
    - Lớp 2: Global Client State — Zustand (`authStore`, `subscriptionStore`).
    - Lớp 3: URL State — `useSearchParams` (pagination, filter, tab).
    - Lớp 4: Local UI State — `useState`/`useReducer`.
  - Derived State: "Compute, Don't Duplicate" — Loại bỏ toàn bộ `useEffect` đồng bộ state phụ.

- **Task 2.4: Biên soạn Chuyên đề 3: `client/docs/03-coding-standards.md`**:
  - Chi tiết 16 Tiêu chuẩn Coding Standards (Mục tiêu ➔ ❌ Don't ➔ ✅ Do ➔ 🔍 Checklist).
  - Tích hợp **Bảng Ánh Xạ Toàn Diện 1-1** (Mục 3 của plan này).
  - Quy định cú pháp comment ngoại lệ `{/* exception-nonsemantic: ... */}`.
  - **Sửa đổi 100% ví dụ Query Key** theo đúng `@/lib/query-keys.ts` thực tế:

```tsx
// Ví dụ minh họa Server State chuẩn TanStack Query v5 trong 03-coding-standards.md
// ✅ DO: Sử dụng đúng Query Key Factory thực tế tại @/lib/query-keys.ts
import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import packageService, { type Package } from '@/services/package.service'

export function useActivePackagesQuery() {
  return useQuery({
    queryKey: queryKeys.packages.active(),
    queryFn: async () => {
      const res = await packageService.list({ status: 'active' })
      return res.data
    },
    // Chuyển đổi dữ liệu tối ưu qua select (TkDodo guideline)
    select: (packages: Package[]) => packages.filter((pkg) => pkg.price > 0),
    staleTime: 5 * 60 * 1000,
  })
}
```

#### 3. 📦 Sản phẩm đầu ra Batch 2
- [`client/FRONTEND_CONVENTIONS.md`](../../client/FRONTEND_CONVENTIONS.md) (~250 dòng).
- [`client/docs/README.md`](../../client/docs/README.md) (~150 dòng).
- [`client/docs/01-architecture-and-structure.md`](../../client/docs/01-architecture-and-structure.md) (~450 dòng).
- [`client/docs/02-state-management.md`](../../client/docs/02-state-management.md) (~450 dòng).
- [`client/docs/03-coding-standards.md`](../../client/docs/03-coding-standards.md) (~900 dòng).

#### 4. 🔍 Kiểm tra xác thực (Checkpoint Gate 2)
- Kiểm tra tính đầy đủ của 16 nguyên tắc theo khung 4 phần.
- Rà soát 100% các đoạn code ví dụ không chứa `<div>` hay `<span>` bừa bãi, không có premature `useMemo`.

---

### BATCH 3: TÀI LIỆU NÂNG CAO, FORM STATE & SCRIPT AUDIT TĨNH 13 RULES

#### 1. 🎯 Mục tiêu Batch
Biên soạn các chuyên đề kỹ thuật nâng cao: React Design Patterns (04), Form Architecture chuẩn mực với primitive `Form` (05), Styling 100% HEX & Design Tokens (06), Vitest Testing & DoD (07); đồng thời phát triển script kiểm tra tĩnh [`client/scripts/audit-conventions.mjs`](../../client/scripts/audit-conventions.mjs) hỗ trợ **13 Rules** tự động quét toàn diện codebase.

#### 2. 📋 Chi tiết các Task

- **Task 3.1: Biên soạn Chuyên đề 4: `client/docs/04-component-patterns.md`**:
  - Compound Components Pattern (`Card`, `Tabs`).
  - Container / Presentational Pattern.
  - Multi-level Error Boundaries Pattern (Widget-level vs Route-level).
  - Polymorphic Component Pattern (`as="article" | "section" | "form"`).

- **Task 3.2: Biên soạn Chuyên đề 5: `client/docs/05-forms-and-validation.md`**:
  - Chuẩn Form Tầng 1 (Bắt buộc hiện tại): Sử dụng primitive `<Form>` kết hợp `<FormField>` và `<SubmitButton>`, loại bỏ triệt để việc dùng `<div>` trong layout form:

```tsx
// Ví dụ Form chuẩn mực trong 05-forms-and-validation.md
import { useState, type FormEvent } from 'react'
import { Form, FormField, Input, SubmitButton, Card } from '@/components/ui'

interface MemberRegisterValues {
  fullName: string
  phone: string
}

export function MemberRegisterForm({ onSuccess }: { onSuccess: () => void }) {
  const [values, setValues] = useState<MemberRegisterValues>({ fullName: '', phone: '' })
  const [errors, setErrors] = useState<Partial<Record<keyof MemberRegisterValues, string>>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    // Form component đã hỗ trợ noValidate và e.preventDefault()
    if (!values.fullName.trim()) {
      setErrors({ fullName: 'Vui lòng nhập họ và tên' })
      return
    }
    setIsSubmitting(true)
    try {
      // Gọi service API...
      onSuccess()
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card as="section" variant="compact" aria-label="Đăng ký hội viên mới">
      <Form onSubmit={handleSubmit} className="space-y-4">
        <FormField label="Họ và tên" required error={errors.fullName}>
          <Input
            value={values.fullName}
            onChange={(e) => setValues((v) => ({ ...v, fullName: e.target.value }))}
            placeholder="Nguyễn Văn A"
          />
        </FormField>

        <FormField label="Số điện thoại" required error={errors.phone}>
          <Input
            value={values.phone}
            onChange={(e) => setValues((v) => ({ ...v, phone: e.target.value }))}
            placeholder="0912345678"
          />
        </FormField>

        <footer className="pt-2">
          <SubmitButton loading={isSubmitting} fullWidth>
            Đăng ký hội viên
          </SubmitButton>
        </footer>
      </Form>
    </Card>
  )
}
```

  - Định hướng Form Tầng 2 (RFC tương lai với `react-hook-form` & `zod` kèm disclaimer rõ ràng).

- **Task 3.3: Biên soạn Chuyên đề 6: `client/docs/06-styling-and-design-tokens.md`**:
  - Quy chuẩn 100% HEX: 6-digit cho màu đặc và 8-digit cho màu trong suốt.
  - Bảng tra cứu toàn bộ `--rogym-*` tokens.
  - Kiến trúc BEM: `.rogym-{block}__{element}--{modifier}` và trạng thái JS `.is-*`.

- **Task 3.4: Biên soạn Chuyên đề 7: `client/docs/07-testing-and-quality-assurance.md`**:
  - Kim tự tháp kiểm thử Vitest 2.1 + React Testing Library.
  - Accessibility-Driven Queries (`getByRole`, `getByLabelText`).
  - PR Definition of Done (DoD).

- **Task 3.5: Xây dựng Script Kiểm tra Tĩnh `client/scripts/audit-conventions.mjs` (13 Rules)**:
  - *Môi trường*: Node.js thuần (ESM `.mjs`), không cài thêm thư viện phụ thuộc.
  - *Bộ 13 Rules toàn diện*:
    1. `NO_RAW_INTERACTIVE_ELEMENTS`: Báo lỗi nếu phát hiện `<button>`, `<a `, `<form>` trong các file `.tsx` ngoài `src/components/ui/` và `src/components/shared/`.
    2. `NO_NONSEMANTIC_TAGS`: Báo lỗi nếu phát hiện `<div>`, `<span>`, `<b>`, `<i>`, `<u>` trong các component ngoài `ui/` và `shared/` mà KHÔNG có comment `{/* exception-nonsemantic:` hoặc `// exception-nonsemantic:` liền kề.
    3. `HEX_COLOR_ONLY_IN_CSS`: Báo lỗi nếu phát hiện `rgb(`, `rgba(`, `hsl(`, `hsla(`, `color-mix(` trong bất kỳ file `.css` nào thuộc `client/src/styles/`.
    4. `NO_INLINE_STYLE`: Báo lỗi `style={{...}}` trong JSX (trừ hook `--rogym-tone`).
    5. `NO_UNSTABLE_KEY`: Báo lỗi `key={index}` trong vòng lặp JSX.
    6. `SEMANTIC_CLICK`: Báo lỗi thẻ non-button có `onClick` mà không có ARIA role tương ứng.
    7. `NO_TS_ANY`: Báo lỗi `: any`, `as any`, `<any>`.
    8. `NO_HARDCODED_HEX_IN_JSX`: Báo lỗi mã màu hex tùy ý hardcode trong class Tailwind JSX (`bg-[#...]`).
    9. `NO_EFFECT_FETCH`: Báo lỗi gọi API trực tiếp (`fetch(`, `axios.`) trong `useEffect`.
    10. `FORWARD_REF_NAME`: Báo lỗi `forwardRef` thiếu `displayName`.
    11. `NO_CONSOLE_LOG`: Báo lỗi `console.log` còn sót lại.
    12. `NO_DANGEROUS_HTML`: Báo lỗi `dangerouslySetInnerHTML` chưa sanitize.
    13. `NO_UNSAFE_TARGET_BLANK`: Báo lỗi `target="_blank"` thiếu `rel="noopener noreferrer"`.
  - Hỗ trợ cờ `--strict` (Exit code 1 nếu có vi phạm) và bảng tổng kết trực quan bằng ký tự UTF-8.

#### 3. 📦 Sản phẩm đầu ra Batch 3
- [`client/docs/04-component-patterns.md`](../../client/docs/04-component-patterns.md) (~450 dòng).
- [`client/docs/05-forms-and-validation.md`](../../client/docs/05-forms-and-validation.md) (~450 dòng).
- [`client/docs/06-styling-and-design-tokens.md`](../../client/docs/06-styling-and-design-tokens.md) (~450 dòng).
- [`client/docs/07-testing-and-quality-assurance.md`](../../client/docs/07-testing-and-quality-assurance.md) (~450 dòng).
- [`client/scripts/audit-conventions.mjs`](../../client/scripts/audit-conventions.mjs) (~300 dòng Node.js thuần).

#### 4. 🔍 Kiểm tra xác thực (Checkpoint Gate 3)
- Chạy thử nghiệm script: `node client/scripts/audit-conventions.mjs`.
- Xác nhận script quét thành công toàn bộ thư mục `client/src/` và in ra danh sách phân loại 13 rules chuẩn xác.

---

### BATCH 4: DỌN DẸP TÀI LIỆU & TRIỆT TIÊU 100% LỖI & CẢNH BÁO CODEBASE FRONTEND (ZERO-DEBT ENTERPRISE SUITE)

> ⚠️ **LƯU Ý QUAN TRỌNG:** Kế hoạch thực thi chi tiết toàn diện của Batch 4 đã được nâng cấp lên phiên bản **2.0.0-ENTERPRISE-ZERO-DEBT** theo thẩm định `/grill-me`.  
> 📄 **Tài liệu đặc tả chi tiết 12 Phases:** [docs/VI/batch-4-implementation-plan.md](./batch-4-implementation-plan.md)

#### 1. 🎯 Mục tiêu Batch 4 (Nâng Cấp Toàn Diện)
1. **Dọn dẹp triệt để tài liệu thừa**: Xóa 6 tài liệu cũ bên ngoài (`UI_COMPONENTS.md`, `QUICK_START.md`, `design.md`, `design-system-kit/`, `DESIGN_SYSTEM.md`, `styles/CONVENTIONS.md`); gom nguồn chân lý duy nhất về `client/FRONTEND_CONVENTIONS.md` và `client/docs/`.
2. **Chiến lược 2 Tầng Lũy Tiến (Two-Tier Progressive)**:
   - **TẦNG 1 (Phase 4.1 -> 4.7)**: Triệt tiêu **100% vi phạm cấp ERROR (345 lỗi trên 78 files)** theo từng nhóm Module vật lý (Core -> Auth -> Member -> Staff & Trainer -> Owner) -> Đạt mốc **0 ERRORS**.
   - **TẦNG 2 (Phase 4.8 -> 4.12)**: Triệt tiêu **100% vi phạm cấp WARNING (2,768 cảnh báo trên 276 files)** theo 4 Phase chuyên biệt (Data Flow/Logic -> Design System/Hygiene -> Tách file > 250 dòng -> Tháp Ngữ Nghĩa Semantic Tags 2,533 vị trí) -> Đạt mốc **0 WARNINGS**.
3. **Kỷ luật thực thi**: Làm chắc chắn từng bước, sau mỗi Phase/Sub-Phase tiến hành kiểm tra tự động và **đợi User xác nhận** rồi mới chuyển sang Phase tiếp theo.

#### 2. 📋 Danh mục 12 Phases thực thi:
- **Phase 4.1**: Dọn dẹp 6 tài liệu cũ, cập nhật liên kết trong `client/README.md`, `CLAUDE.md`, `.claude/rules/ui.md`, tạo script `verify-batch-4.mjs` & nhật ký `batch-4-implementation-progress.md`.
- **Phase 4.2**: Triệt tiêu 21 errors tầng dùng chung Core & Layouts (12 files).
- **Phase 4.3**: Triệt tiêu 45 errors tầng Auth, Home, Public, Dev, Liff (14 files).
- **Phase 4.4**: Triệt tiêu 95 errors Module Member (20 files).
- **Phase 4.5**: Triệt tiêu 110 errors Module Staff & Trainer, khử lỗi XSS trong `RenewalPage.tsx` (22 files).
- **Phase 4.6**: Triệt tiêu 73 errors Module Owner (10 files).
- **Phase 4.7**: Quét tổng thể Tầng 1, đóng cổng **0 ERRORS MILESTONE** (Kiểm thử Vitest + Type-check pass).
- **Phase 4.8 (W1)**: Triệt tiêu 24 warnings Kiến trúc dữ liệu & Type Safety (`fetch` trong `useEffect`, API URL hardcode, `: any`).
- **Phase 4.9 (W2)**: Triệt tiêu 133 warnings Design System & Code Hygiene (`dimensions`, `inline style`, `unstable keys`, `semantic click`, `raw svg`, `z-index`).
- **Phase 4.10 (W3)**: Tái cấu trúc 78 files vượt quá 250 dòng vật lý (`FILE_SIZE_LIMIT`).
- **Phase 4.11 (W4)**: Chuẩn hóa 2,533 vị trí thẻ non-semantic `div`/`span` theo Tháp Ngữ Nghĩa (4 Sub-Phases: 4.11.1 Shared/Public -> 4.11.2 Member -> 4.11.3 Staff/Trainer -> 4.11.4 Owner).
- **Phase 4.12**: Nghiệm thu toàn diện hệ thống: **0 ERRORS | 0 WARNINGS**, update baseline snapshot sạch, Vitest 100% pass, Type-check pass, Build dist/ pass.

#### 3. 📦 Chi tiết xem tại:
👉 [Kế Hoạch Triển Khai Batch 4 Chi Tiết Toàn Diện (Zero-Debt Suite)](./batch-4-implementation-plan.md)

---

## 5. KỊCH BẢN THỰC THI 4 BATCHES KÈM CHECKPOINT GATES (EXECUTION PLAYBOOK)

```
┌────────────────────────────────────────────────────────────────────────┐
│ BATCH 1: MÃ NGUỒN NỀN TẢNG (PRODUCTION CODE FOUNDATION)                │
│ 1. Tạo client/src/components/ui/Form.tsx (Primitive wrapper)           │
│ 2. Cập nhật client/src/components/ui/index.ts (Re-export Form)         │
│ 3. Refactor 100% file CSS tại client/src/styles/ sang mã HEX (6 & 8-digit│
│ ➔ CHECKPOINT GATE 1: Build & Test pass, 0 rgba()/color-mix() trong CSS │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│ BATCH 2: TÀI LIỆU CỐT LÕI (CORE FOUNDATIONS)                           │
│ 1. Tạo client/FRONTEND_CONVENTIONS.md (Master Portal & Tháp Ngữ Nghĩa) │
│ 2. Tạo client/docs/README.md (Sitemaps & 3 Lộ trình)                   │
│ 3. Tạo client/docs/01-architecture-and-structure.md                    │
│ 4. Tạo client/docs/02-state-management.md                              │
│ 5. Tạo client/docs/03-coding-standards.md (16 Tiêu chuẩn & Bảng 1-1)  │
│ ➔ CHECKPOINT GATE 2: Rà soát 100% code mẫu Do/Don't không vi phạm      │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│ BATCH 3: CHUYÊN ĐỀ NÂNG CAO, FORMS & AUDIT TOOLING                     │
│ 1. Tạo client/docs/04-component-patterns.md (Error Boundaries)         │
│ 2. Tạo client/docs/05-forms-and-validation.md (Primitive Form + Tầng 2)│
│ 3. Tạo client/docs/06-styling-and-design-tokens.md (100% HEX Tokens)   │
│ 4. Tạo client/docs/07-testing-and-quality-assurance.md (Vitest 2.1)    │
│ 5. Tạo script client/scripts/audit-conventions.mjs (13 Rules)          │
│ ➔ CHECKPOINT GATE 3: Chạy node client/scripts/audit-conventions.mjs   │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│ BATCH 4: ĐỒNG BỘ TOÀN DIỆN HỆ THỐNG & NGHIỆM THU TỔNG THỂ              │
│ 1. Cập nhật client/UI_COMPONENTS.md (Mục II Form & Mục VI Quy chuẩn)   │
│ 2. Sửa 2 link hỏng trong client/design.md                              │
│ 3. Cập nhật client/QUICK_START.md                                      │
│ 4. Cập nhật CLAUDE.md (Vitest & link quy chuẩn)                        │
│ 5. Cập nhật .claude/rules/ui.md (13 luật cô đọng cho AI)               │
│ 6. Cập nhật client/src/styles/CONVENTIONS.md (Banner 100% HEX)         │
│ ➔ CHECKPOINT GATE 4: 100% relative links hợp lệ, nghiệm thu hoàn tất   │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 6. MA TRẬN SẢN PHẨM ĐẦU RA (DELIVERABLES MATRIX - 19 SẢN PHẨM)

| STT | Trạng thái | Đường dẫn File (Tương đối) | Loại sản phẩm | Batch | Mô tả sản phẩm |
| :---: | :---: | :--- | :--- | :---: | :--- |
| **1** | **[NEW]** | [`client/src/components/ui/Form.tsx`](../../client/src/components/ui/forms/Form.tsx) | Mã nguồn UI | **Batch 1** | Primitive Form bọc `<form>`, chuyển tiếp ref, a11y, noValidate |
| **2** | **[MODIFY]** | [`client/src/components/ui/index.ts`](../../client/src/components/ui/index.ts) | Mã nguồn UI | **Batch 1** | Re-export primitive `Form` và `type FormProps` |
| **3** | **[MODIFY]** | [`client/src/styles/*.css`](../../client/src/styles/) (Toàn bộ) | Stylesheet | **Batch 1** | Chuẩn hóa 100% thuộc tính màu sắc sang mã HEX (6-digit & 8-digit) |
| **4** | **[NEW]** | [`client/FRONTEND_CONVENTIONS.md`](../../client/FRONTEND_CONVENTIONS.md) | Master Portal | **Batch 2** | Cổng vào chính, Tháp Ngữ Nghĩa & Ma trận 16 Tiêu chuẩn |
| **5** | **[NEW]** | [`client/docs/README.md`](../../client/docs/README.md) | Điều hướng | **Batch 2** | Sitemaps & 3 Lộ trình đọc theo vai trò |
| **6** | **[NEW]** | [`client/docs/01-architecture-and-structure.md`](../../client/docs/01-architecture-and-structure.md) | Chuyên đề 1 | **Batch 2** | Kiến trúc thư mục, Co-location & Component Anatomy |
| **7** | **[NEW]** | [`client/docs/02-state-management.md`](../../client/docs/02-state-management.md) | Chuyên đề 2 | **Batch 2** | Phân tầng State 4 lớp & Derived State |
| **8** | **[NEW]** | [`client/docs/03-coding-standards.md`](../../client/docs/03-coding-standards.md) | Chuyên đề 3 | **Batch 2** | 16 Tiêu chuẩn, Bảng ánh xạ 1-1 & Cú pháp chú thích ngoại lệ |
| **9** | **[NEW]** | [`client/docs/04-component-patterns.md`](../../client/docs/04-component-patterns.md) | Chuyên đề 4 | **Batch 3** | React Design Patterns nâng cao (Multi-level ErrorBoundary) |
| **10** | **[NEW]** | [`client/docs/05-forms-and-validation.md`](../../client/docs/05-forms-and-validation.md) | Chuyên đề 5 | **Batch 3** | Form Architecture Tầng 1 (Primitive Form) & Định hướng Tầng 2 |
| **11** | **[NEW]** | [`client/docs/06-styling-and-design-tokens.md`](../../client/docs/06-styling-and-design-tokens.md) | Chuyên đề 6 | **Batch 3** | Styling 100% HEX, Tokens `--rogym-*`, BEM & Mobile-first |
| **12** | **[NEW]** | [`client/docs/07-testing-and-quality-assurance.md`](../../client/docs/07-testing-and-quality-assurance.md) | Chuyên đề 7 | **Batch 3** | Kiểm thử Vitest 2.1, Code Review & Definition of Done |
| **13** | **[NEW]** | [`client/scripts/audit-conventions.mjs`](../../client/scripts/audit-conventions.mjs) | Tooling Script | **Batch 3** | Script Node.js kiểm tra tĩnh 13 Rules trên `client/src/` |
| **14** | **[MODIFY]** | [`client/UI_COMPONENTS.md`](../../client/UI_COMPONENTS.md) | Tài liệu UI | **Batch 4** | Bổ sung primitive `Form` và Mục VI Tiêu chuẩn Coding |
| **15** | **[MODIFY]** | [`client/design.md`](../../client/design.md) | Tài liệu Design | **Batch 4** | Sửa dứt điểm 2 link hỏng (`reusable-ui.md` & `COMPONENT_CONVENTIONS.md`) |
| **16** | **[MODIFY]** | [`client/QUICK_START.md`](../../client/QUICK_START.md) | Onboarding | **Batch 4** | Thêm tham chiếu bộ quy chuẩn cho dev mới |
| **17** | **[MODIFY]** | [`CLAUDE.md`](../../CLAUDE.md) | Hướng dẫn AI Root | **Batch 4** | Đính chính Vitest cho client & tham chiếu quy chuẩn |
| **18** | **[MODIFY]** | [`.claude/rules/ui.md`](../../.claude/rules/ui.md) | Quy tắc AI | **Batch 4** | Bổ sung 13 quy tắc cô đọng (Tháp Semantic & 100% HEX) cho AI |
| **19** | **[MODIFY]** | [`client/src/styles/CONVENTIONS.md`](../../client/src/styles/CONVENTIONS.md) | Styling Docs | **Batch 4** | Bổ sung banner chuẩn 100% HEX liên kết sang docs 06 |

---

## 7. QUY CHUẨN NGHIỆM THU TOÀN DIỆN (FINAL ACCEPTANCE GATES)

Hệ thống sản phẩm đầu ra phải vượt qua 6 cổng nghiệm thu khắt khe:

- **Gate 1: Tính Khả Thi Của Mã Nguồn Nền Tảng (Production Code Quality)**:
  - Component `Form.tsx` hoạt động hoàn hảo, TypeScript biên dịch không lỗi (`npm run build` thành công).
  - 100% các file CSS trong `client/src/styles/` chỉ chứa mã màu định dạng HEX (6-digit hoặc 8-digit), không còn bất kỳ hàm `rgba()` hay `color-mix()` nào.
- **Gate 2: Tính Đầy Đủ & Khung Chuẩn Hóa Tài Liệu (Completeness & Framework)**:
  - 16 Tiêu chuẩn Coding Standards được biên soạn đầy đủ theo khung 4 phần: Rationale, ❌ Don't code, ✅ Do code, 🔍 Checklist.
  - Tích hợp đầy đủ Bảng ánh xạ 1-1 và quy định cú pháp chú thích ngoại lệ `{/* exception-nonsemantic: ... */}`.
- **Gate 3: Tính Chính Xác Kỹ Thuật Tuyệt Đối (Technical Accuracy)**:
  - 100% các đoạn code ví dụ minh họa phản ánh đúng domain và API thực tế của RoGym: Dùng `Card as="article"`, không dùng `useMemo` bừa bãi, dùng đúng query keys trong `@/lib/query-keys.ts`, dùng đúng primitive `Form`.
  - Phân định rõ ràng Form Tầng 1 (áp dụng ngay) và Form Tầng 2 (định hướng tương lai kèm disclaimer).
- **Gate 4: Hiệu Năng & Độ Bao Phủ Của Script Audit (Tooling Automation)**:
  - Script `client/scripts/audit-conventions.mjs` chạy độc lập bằng Node.js thuần, kiểm tra đầy đủ 13 Rules, quét được toàn bộ thư mục `client/src/`.
- **Gate 5: Tính Toàn Vẹn Liên Kết Hệ Thống (Link Integrity)**:
  - 100% markdown relative links giữa các tài liệu hoạt động chính xác.
  - Đã khắc phục triệt để 2 link hỏng trong `client/design.md` và đồng bộ `CLAUDE.md`, `.claude/rules/ui.md`, `CONVENTIONS.md`.
- **Gate 6: Kiểm Soát Rủi Ro & Ổn Định Ứng Dụng (Application Stability)**:
  - Ngoại trừ việc tạo mới `Form.tsx` và refactor CSS sang HEX trong Batch 1, không có bất kỳ logic nghiệp vụ nào trong các file trang (`pages/`) bị xáo trộn ngoài ý muốn.

---

## 8. CHIẾN LƯỢC QUẢN TRỊ RỦI RO & CHUYỂN GIAO KỸ THUẬT

| Rủi ro tiềm ẩn | Mức độ | Biện pháp phòng ngừa & Giảm thiểu |
| :--- | :---: | :--- |
| **Chuyển đổi CSS sang HEX gây lệch màu hoặc mất độ trong suốt** | Cao | Sử dụng bảng quy đổi alpha chuẩn xác sang 8-digit HEX (`0.1` ➔ `1a`, `0.45` ➔ `73`), chạy test Vitest và kiểm tra trực quan giao diện sau Batch 1. |
| **Trang web vỡ layout do ép buộc thẻ Semantic quá cứng nhắc** | Trung bình | Cho phép cơ chế ngoại lệ kèm comment bắt buộc `{/* exception-nonsemantic: ... */}` để lập trình viên giải quyết các bài toán layout CSS phức tạp. |
| **Nhầm lẫn sử dụng thư viện chưa cài đặt (Zod, React Hook Form)** | Trung bình | Gắn disclaimer cảnh báo nổi bật ở đầu Mục Form Tầng 2, quy định rõ Form Tầng 1 (với primitive `Form`) là chuẩn bắt buộc duy nhất hiện tại. |
| **Lạm dụng premature memoization gây hại hiệu năng** | Trung bình | Cấm triệt để `useMemo` cho các hàm tính toán chuỗi đơn giản trong Component Anatomy (Chuyên đề 01) và Tiêu chuẩn 4. |
| **Quá tải context window khi thực thi** | Trung bình | Chia nhỏ quy trình thành 4 Batches độc lập kèm Checkpoint Gates, cho phép dừng/nghỉ hoặc kiểm tra chất lượng ở từng chặng. |
| **Quy chuẩn ban hành nhưng lập trình viên không tuân thủ** | Cao | Cung cấp sẵn script kiểm tra tĩnh `audit-conventions.mjs` với 13 Rules và đồng bộ trực tiếp vào `.claude/rules/ui.md` để AI Assistant tự động tuân thủ khi viết mã. |

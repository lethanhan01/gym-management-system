# Chuyên Đề 08: Hệ Thống Thiết Kế Ngữ Nghĩa (Semantic Design System)

> **Dự án:** RoGym Management System  
> **Cổng quy chuẩn chính:** [`client/FRONTEND_CONVENTIONS.md`](../FRONTEND_CONVENTIONS.md) | [Mục lục tài liệu](./README.md)  
> **Phiên bản:** 8.0 (Semantic Design System — V1.0 Water-Tight)  
> **Trạng thái:** Bắt buộc tuân thủ 100% (Strict Mandatory)  
> **Vị trí tài liệu:** Nguồn Chân Lý Cao Nhất (Single Source of Truth - SSOT) cho toàn bộ kiến trúc Semantic Design của Frontend RoGym, bao quát trọn vẹn 4 trụ cột: **Trụ cột S1** (Semantic HTML), **Trụ cột S2** (Semantic Design Tokens), **Trụ cột S3** (Semantic Component Props), và **Trụ cột S4** (Semantic Accessibility).  
> **Mô hình phối hợp:** Đóng vai trò là **Hub trung tâm** trong mô hình Hub-and-Spoke. Các chuyên đề kỹ thuật khác (`03-coding-standards.md`, `04-component-patterns.md`, `05-forms-and-validation.md`, `06-styling-and-design-tokens.md`, `07-testing-and-quality-assurance.md`, `09-accessibility.md`) đều dẫn chiếu về tài liệu này.

---

## 1. Triết Lý & Khái Niệm Cốt Lõi

### 1.1 Presentational Design vs. Semantic-Driven Design
Trong kiến trúc truyền thống (*Presentational Design*), giao diện được xây dựng dựa trên hình thức và màu sắc cụ thể: class tiện ích mô tả trực tiếp pixel (`bg-red-500`, `text-[#06c384]`, `p-[15px]`), component nhận các props biểu đạt hình thức (`color="green"`, `bgColor="#000"`). Cách tiếp cận này dẫn tới:
- Khó khăn khi hỗ trợ đa chủ đề (Dark / Light Theme).
- Trôi dạt thẩm mỹ và phân mảnh màu sắc (codebase xuất hiện hàng chục sắc thái xanh, đỏ khác nhau).
- Rào cản lớn đối với khả năng tiếp cận (Accessibility - a11y) vì màu sắc không gắn liền với vai trò ngữ nghĩa.

Ngược lại, **Semantic-Driven Design** ưu tiên *ý nghĩa, vai trò, và mục đích*:
- Phần tử DOM thể hiện đúng vai trò ngữ nghĩa (`button`, `nav`, `main`, `h1..h6`).
- Màu sắc được trừu tượng hóa theo vai trò (`surface-card`, `status-danger-fg`, `action-primary`).
- Props component mô tả ý định nghiệp vụ (`tone="danger"`, `emphasis="solid"`, `size="md"`).
- Trợ năng được tích hợp tự nhiên thông qua vai trò và độ tương phản định lượng (WCAG 2.1 AA).

### 1.2 Bốn Trụ Cột Semantic

```mermaid
flowchart TD
    subgraph S["HỆ THỐNG SEMANTIC DESIGN ROGYM"]
        S1["S1: Semantic HTML\n(Thẻ đúng vai trò DOM)"]
        S2["S2: Semantic Design Tokens\n(Token theo vai trò & 2 tầng)"]
        S3["S3: Semantic React Props\n(tone / emphasis / size & CVA)"]
        S4["S4: Semantic Accessibility\n(WCAG AA, focus, touch targets)"]
    end
    S1 --> UI["UI Primitives & Business Components"]
    S2 --> UI
    S3 --> UI
    S4 --> UI
    UI --> App["Ứng Dụng Web & Mobile LINE LIFF"]
```

---

## 2. S1 – Semantic HTML & Primitives Boundary

### 2.1 Nguyên Tắc Ranh Giới Thẻ Thô
Toàn bộ các thẻ HTML tương tác (`<button>`, `<a>`, `<form>`, `<input>`, `<select>`, `<textarea>`) và các thẻ container thô (`<div>`, `<span>`) phải tuân theo ranh giới phân tầng:
1. **Thẻ tương tác**: Cấm xuất hiện trần (raw) trên các trang nghiệp vụ (`src/pages/*`) và business components; bắt buộc sử dụng UI Primitives chuẩn hóa (`<Button>`, `<ButtonLink>`, `<Form>`, `<FormField>`, `<Input>`).
2. **Thẻ phi ngữ nghĩa**: Khi bắt buộc dùng `<div>` hoặc `<span>` để phục vụ căn chỉnh flex/grid layout, phải có ghi chú ngữ cảnh hoặc sử dụng các thẻ HTML5 ngữ nghĩa thay thế (`<header>`, `<nav>`, `<main>`, `<article>`, `<section>`, `<aside>`, `<footer>`).

### 2.2 Danh Mục Quy Chuẩn S1

#### `SEM-HTML-001` Cấm Thẻ Tương Tác Thô Ngoài Thư Mục UI & Shared
- **Trạng thái:** `Enforced`
- **Mức độ kiểm toán:** `ERROR` (`NO_RAW_INTERACTIVE_ELEMENTS`)
- **Mô tả:** Cấm sử dụng trực tiếp `<button>`, `<a>`, `<form>` ngoài thư mục `components/ui/` và `components/shared/`.
- **Lý do:** Đảm bảo toàn bộ tương tác đều có đầy đủ focus-visible, keyboard access, ripple effect, loading state và bảo đảm tính nhất quán giao diện.
- **Ví dụ:**
  - ❌ *Vi phạm:* `<button className="p-2" onClick={handleSave}>Lưu</button>`
  - ✅ *Chuẩn:* `<Button tone="success" onClick={handleSave}>Lưu</Button>`

#### `SEM-HTML-002` Hạn Chế Thẻ Phi Ngữ Nghĩa Thiếu Giải Trình
- **Trạng thái:** `Audited` (Phase 2) → `Enforced` (Phase 8)
- **Mức độ kiểm toán:** `WARNING` (`NO_NONSEMANTIC_TAGS`)
- **Mô tả:** Hạn chế các thẻ `<div>`, `<span>` lồng nhau vô nghĩa khi có thể thay thế bằng semantic tags.
- **Lý do:** Cải thiện cấu trúc cây DOM cho screen readers và tối ưu SEO.
- **Ví dụ:**
  - ❌ *Vi phạm:* `<div className="flex justify-between items-center"><div className="text-xl">Tiêu đề</div></div>`
  - ✅ *Chuẩn:* `<header className="flex justify-between items-center"><h2 className="text-xl">Tiêu đề</h2></header>`

#### `SEM-HTML-003` Gắn Role ARIA Khi Thẻ Non-Interactive Nhận onClick
- **Trạng thái:** `Audited` (Phase 2) → `Enforced` (Phase 8)
- **Mức độ kiểm toán:** `WARNING` (`SEMANTIC_CLICK`)
- **Mô tả:** Khi một thẻ non-interactive (`<div>`, `<span>`, `<li>`) có thuộc tính `onClick`, bắt buộc phải có thuộc tính `role="button"` (hoặc role phù hợp) và hỗ trợ phím `onKeyDown`.
- **Lý do:** Người dùng bàn phím hoặc công nghệ trợ năng không thể kích hoạt click trên thẻ thường nếu không có role tương ứng.
- **Ví dụ:**
  - ❌ *Vi phạm:* `<div onClick={toggleOpen}>Mở rộng</div>`
  - ✅ *Chuẩn:* `<div role="button" tabIndex={0} onClick={toggleOpen} onKeyDown={handleKeyDown}>Mở rộng</div>` (Khuyến nghị tốt nhất: dùng primitive `<Button variant="ghost">`).

---

## 3. S2 – Semantic Design Tokens & Theme Management

### 3.1 Kiến Trúc Token 2 Tầng Cốt Lõi (+ Lớp Tương Thích)

Hệ thống token của RoGym được thiết kế phân tầng triệt để, cấm tuyệt đối việc sử dụng trực tiếp mã màu HEX hoặc token primitive trong các components:

```mermaid
flowchart TD
    subgraph L1["TẦNG 1: PRIMITIVE TOKENS (tokens/primitive.css)"]
        P1["--rogym-green: #06c384"]
        P2["--rogym-teal: #42e09e"]
        P3["--rogym-bg-base: #080e0b"]
        P4["--rogym-error: #ff6b6b"]
    end

    subgraph L2["TẦNG 2: SEMANTIC TOKENS (tokens/semantic.css)"]
        S_Dark[":root (Dark Theme Mặc Định)"]
        S_Light["[data-theme=light] (Light Theme Đối Xứng)"]
        S_Dark --> ST1["--color-action-primary: var(--rogym-green)"]
        S_Dark --> ST2["--color-surface-base: var(--rogym-bg-base)"]
        S_Dark --> ST3["--color-status-danger-fg: var(--rogym-error)"]
        S_Light --> STL1["--color-action-primary: #059669"]
        S_Light --> STL2["--color-surface-base: #f8fafc"]
        S_Light --> STL3["--color-status-danger-fg: #dc2626"]
    end

    subgraph COMPAT["LỚP TƯƠNG THÍCH (Compatibility Layer)"]
        C1["tokens/compat.css (Chứa alias --rogym-* cũ, ratchet giảm dần)"]
        C2["tokens/shadcn.css (--primary, --card trỏ vào semantic)"]
    end

    subgraph USAGE["SỬ DỤNG TRONG GIAO DIỆN"]
        T1["Tailwind Utilities (bg-action-primary, text-status-danger-fg)"]
        T2["CSS Stylesheets (var(--color-surface-card))"]
        T3["Canvas / Recharts (TOKEN_COLORS từ token-values.ts)"]
    end

    L1 --> L2
    L2 --> COMPAT
    L2 --> USAGE
    COMPAT --> USAGE
```

### 3.2 Quy Ước Đặt Tên Token Semantic
Mọi token ngữ nghĩa tuân theo định dạng:
`--color-<category>-<role>[-<state>]`

- **Category**: `surface` (nền/bề mặt), `text` (chữ), `border` (đường viền), `action` (tương tác/nút), `status` (trạng thái nghiệp vụ), `focus` (tiêu điểm), `overlay` (lớp phủ).
- **Status Roles**:
  - `-fg`: Màu chữ hoặc icon hiển thị trên nền mềm.
  - `-bg`: Nền mềm nhẹ (alpha/tint) của thẻ/hộp thoại.
  - `-border`: Đường viền phân cách.
  - `-solid`: Màu nền khối đặc của badge hoặc notification.
  - `-on-solid`: Màu chữ/icon hiển thị trực tiếp trên nền khối đặc `-solid`.
  - `-surface`: Bề mặt chuyên biệt cho thẻ card trạng thái.

### 3.3 Danh Mục Quy Chuẩn S2

#### `SEM-TOKEN-001` Kỷ Luật 100% HEX Cho Lớp Primitive
- **Trạng thái:** `Enforced`
- **Mức độ kiểm toán:** `ERROR` (`HEX_COLOR_ONLY_IN_CSS`)
- **Mô tả:** Mọi khai báo giá trị màu trong `tokens/primitive.css` bắt buộc phải sử dụng mã HEX 6 hoặc 8 ký tự. Lớp `semantic.css` được phép sử dụng `color-mix()` hoặc `var()`. Cấm `rgb()`, `hsl()`, hoặc mã HEX viết tắt 3 ký tự.
- **Lý do:** Đảm bảo độ chính xác tuyệt đối của bảng màu và hỗ trợ kiểm thử tự động.
- **Ví dụ:**
  - ❌ *Vi phạm:* `--rogym-green: rgba(6, 195, 132, 1);` hoặc `--rogym-error: #f00;`
  - ✅ *Chuẩn:* `--rogym-green: #06c384;` hoặc `--rogym-green-soft: #06c38414;`

#### `SEM-TOKEN-002` Cấm Hardcode Mã Màu Thô Trong JSX/TSX
- **Trạng thái:** `Enforced`
- **Mức độ kiểm toán:** `ERROR` (`NO_RAW_COLORS_IN_JSX`)
- **Mô tả:** Cấm hardcode trực tiếp các chuỗi HEX, RGB, HSL trong mã TSX (kể cả inline style hoặc props của Recharts). Bắt buộc sử dụng `TOKEN_COLORS` từ `token-values.ts` hoặc class Tailwind ngữ nghĩa.
- **Lý do:** Tránh rò rỉ mã màu không kiểm soát, đảm bảo khi đổi theme không bị lỗi hiển thị.
- **Ví dụ:**
  - ❌ *Vi phạm:* `<span style={{ color: '#06c384' }}>Hoạt động</span>`
  - ✅ *Chuẩn:* `<span className="text-status-success-fg">Hoạt động</span>`

#### `SEM-TOKEN-003` Cấm Inline Style Trong JSX/TSX
- **Trạng thái:** `Audited` (Phase 2) → `Enforced` (Phase 8)
- **Mức độ kiểm toán:** `WARNING` (`NO_INLINE_STYLE`)
- **Mô tả:** Cấm sử dụng thuộc tính `style={{...}}` trong component TSX, ngoại trừ trường hợp gán biến động `--rogym-tone` hoặc tính toán kích thước động từ dữ liệu server đã có comment giải trình.
- **Lý do:** Tuân thủ kiến trúc tách biệt giữa cấu trúc và kiểu dáng, tối ưu hiệu năng render.
- **Ví dụ:**
  - ❌ *Vi phạm:* `<div style={{ marginTop: 20, padding: 10 }}>...</div>`
  - ✅ *Chuẩn:* `<div className="mt-5 p-2.5">...</div>`

#### `SEM-TOKEN-004` Cấm Khai Báo Component-Level Tokens Chứa Màu
- **Trạng thái:** `Planned` (Phase 2) → `Enforced` (Phase 8)
- **Mức độ kiểm toán:** `WARNING` (`NO_COMPONENT_COLOR_TOKEN`)
- **Mô tả:** Cấm khai báo các biến CSS màu cục bộ dạng `--rogym-<tone|session|button-sweep|...>: #HEX` trong các file `styles/components/*.css`.
- **Lý do:** Xóa bỏ tình trạng phân mảnh 158 mã HEX cục bộ và 78 khai báo token rải rác ngoài `tokens.css`. Toàn bộ phải được đưa về Semantic Tokens.
- **Ví dụ:**
  - ❌ *Vi phạm (trong notification.css):* `.notification-tone-success { --rogym-tone: #42e09e; }`
  - ✅ *Chuẩn:* Sử dụng token semantic `--color-status-success-fg` và variants CVA.

#### `SEM-TOKEN-005` Cấm Sử Dụng Primitive Token Trong Component
- **Trạng thái:** `Planned` (Phase 2) → `Enforced` (Phase 8)
- **Mức độ kiểm toán:** `WARNING` (`NO_PRIMITIVE_IN_COMPONENT`)
- **Mô tả:** Cấm sử dụng trực tiếp `var(--rogym-*)` hoặc class `*-rogym-*` trong component UI; bắt buộc sử dụng Semantic Tokens tương ứng.
- **Lý do:** Giữ vững ranh giới giữa tầng định nghĩa gốc (Primitive) và tầng ngữ nghĩa (Semantic), cho phép theme chuyển đổi mượt mà.
- **Ví dụ:**
  - ❌ *Vi phạm:* `color: var(--rogym-green);` hoặc `className="text-rogym-green"`
  - ✅ *Chuẩn:* `color: var(--color-action-primary);` hoặc `className="text-action-primary"`

#### `SEM-TOKEN-006` Cấm Class Bảng Màu Thô Tailwind Trong TSX
- **Trạng thái:** `Planned` (Phase 2) → `Enforced` (Phase 8)
- **Mức độ kiểm toán:** `WARNING` (`NO_RAW_TAILWIND_PALETTE`)
- **Mô tả:** Cấm sử dụng các class màu mặc định của Tailwind (`bg-red-500`, `text-green-600`, `border-slate-800`, `bg-white`, `text-black`) trong mã nguồn TSX.
- **Lý do:** Triệt tiêu 2.212 vi phạm class raw palette đo được ở Phase 0; thay thế 100% bằng semantic utilities.
- **Ví dụ:**
  - ❌ *Vi phạm:* `<div className="bg-red-500 text-white">Lỗi</div>`
  - ✅ *Chuẩn:* `<div className="bg-status-danger-solid text-status-danger-on-solid">Lỗi</div>`

#### `SEM-TOKEN-007` Cấm Opacity Modifier Trên Primitive Tokens
- **Trạng thái:** `Planned` (Phase 2) → `Enforced` (Phase 8)
- **Mức độ kiểm toán:** `WARNING` (`NO_OPACITY_MODIFIER_ON_PRIMITIVE`)
- **Mô tả:** Cấm sử dụng cú pháp modifier độ trong suốt của Tailwind (như `bg-rogym-green/20`) trên các biến CSS primitive.
- **Lý do:** Cú pháp slash opacity không hoạt động tin cậy trên các biến `var()` trong Tailwind v3 và làm sai lệch giá trị HEX 8-digit đã qua tính toán tương phản.
- **Ví dụ:**
  - ❌ *Vi phạm:* `<div className="bg-rogym-green/20">...</div>`
  - ✅ *Chuẩn:* `<div className="bg-action-primary-soft">...</div>`

#### `SEM-TOKEN-008` Bắt Buộc Đối Xứng Dual-Theme (Dark & Light)
- **Trạng thái:** `Planned` (Phase 4) → `Enforced` (Phase 8)
- **Mức độ kiểm toán:** Test Suite `semantic-tokens.test.ts`
- **Mô tả:** Mọi Semantic Token khai báo tại `:root` (dark theme) bắt buộc phải có khai báo đối xứng tại `[data-theme=light]` (light theme) với độ tương phản đạt chuẩn WCAG AA.
- **Lý do:** Đảm bảo khi người dùng chuyển sang giao diện sáng, toàn bộ ứng dụng đổi màu hoàn hảo, không có hiện tượng chữ trắng chìm trên nền trắng.

#### `SEM-TOKEN-009` Cấm Sử Dụng Biến Thể `dark:` Thủ Công Cho Màu Sắc
- **Trạng thái:** `Planned` (Phase 2) → `Enforced` (Phase 8)
- **Mức độ kiểm toán:** `WARNING` (`NO_DARK_VARIANT_COLOR`)
- **Mô tả:** Cấm sử dụng các class gắn tiền tố `dark:` để đảo màu thủ công trong TSX (vd: `text-black dark:text-white`).
- **Lý do:** Màu sắc phải tự động chuyển đổi thông qua CSS Variables của hệ thống token 2 tầng. Việc hardcode `dark:` gây phân mảnh và khó bảo trì.
- **Ví dụ:**
  - ❌ *Vi phạm:* `<p className="text-gray-900 dark:text-gray-100">Nội dung</p>`
  - ✅ *Chuẩn:* `<p className="text-surface-card-fg">Nội dung</p>`

#### `SEM-TOKEN-010` Kỷ Luật Thang Z-Index 5 Tầng Chuẩn
- **Trạng thái:** `Audited` (Phase 2) → `Enforced` (Phase 8)
- **Mức độ kiểm toán:** `WARNING` (`NO_MAGIC_Z_INDEX`)
- **Mô tả:** Cấm sử dụng các giá trị arbitrary z-index (`z-[9999]`, `z-[100]`, `z-[50]`). Bắt buộc sử dụng đúng thang 5 tầng chuẩn của RoGym:
  - `z-0`: Tầng nền mặc định.
  - `z-10`: Sticky headers, tables, sticky nav.
  - `z-20`: Dropdowns, popovers, tooltips thông thường.
  - `z-50`: Modals, dialogs, slide-over sheets, drawer.
  - `z-100`: Toasts (Sonner), global alerts tối thượng.
- **Lý do:** Triệt tiêu hoàn toàn xung đột hiển thị đè tầng (z-index wars).

#### `SEM-TOKEN-011` Kỷ Luật Spacing & Kích Thước Bội Số 4px
- **Trạng thái:** `Audited` (Phase 2) → `Enforced` (Phase 8)
- **Mức độ kiểm toán:** `WARNING` (`NO_MAGIC_DIMENSIONS`)
- **Mô tả:** Cấm các class arbitrary pixel dimensions (`w-[320px]`, `h-[45px]`, `p-[15px]`, `gap-[13px]`). Bắt buộc sử dụng thang đo chuẩn của Tailwind (`p-1`, `p-2`, `p-3`, `p-4`, `p-6`, `gap-4`...).
- **Lý do:** Đảm bảo toàn bộ layout tuân theo lưới thiết kế 4px/8px nhất quán và dễ dàng responsive.

---

## 4. S3 – Semantic Component Props & CVA Patterns

### 4.1 Hợp Đồng Enum Chung (`lib/variants.ts`)

Mọi component UI primitives và business components tuân theo bộ hợp đồng kiểu dữ liệu thống nhất:

```typescript
// src/lib/variants.ts
export type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'accent'
export type Emphasis = 'solid' | 'subtle' | 'outline'
export type Size = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
```

- **Quy tắc chuyển dịch**:
  - `error` → `danger` (Đồng nhất 100% trong toàn bộ codebase).
  - `primary` (trên Badge/Chip) → `accent` (vai trò nhấn mạnh).
- **Cấm các props mô tả hình thức**: Tuyệt đối không khai báo hoặc nhận các props `color`, `bgColor`, `textColor`, `bg`.

### 4.2 Khuôn Mẫu CVA (`class-variance-authority`) Cho UI Primitives

```typescript
import { cva, type VariantProps } from 'class-variance-authority'

export const badgeVariants = cva(
  'inline-flex items-center gap-1.5 font-medium rounded-full transition-colors',
  {
    variants: {
      tone: {
        success: 'bg-status-success-bg text-status-success-fg border-status-success-border',
        warning: 'bg-status-warning-bg text-status-warning-fg border-status-warning-border',
        danger: 'bg-status-danger-bg text-status-danger-fg border-status-danger-border',
        info: 'bg-status-info-bg text-status-info-fg border-status-info-border',
        neutral: 'bg-status-neutral-bg text-status-neutral-fg border-status-neutral-border',
        accent: 'bg-action-primary-soft text-action-primary border-action-primary-soft-border',
      },
      emphasis: {
        solid: 'border-transparent font-semibold shadow-sm',
        subtle: 'border',
        outline: 'bg-transparent border',
      },
      size: {
        sm: 'text-xs px-2 py-0.5',
        md: 'text-sm px-2.5 py-1',
        lg: 'text-base px-3 py-1.5',
      },
    },
    defaultVariants: {
      tone: 'neutral',
      emphasis: 'subtle',
      size: 'md',
    },
  }
)
```

### 4.3 Danh Mục Quy Chuẩn S3

#### `SEM-PROPS-001` Thống Nhất Hợp Đồng Enum Props Toàn Hệ Thống
- **Trạng thái:** `Planned` (Phase 6) → `Enforced` (Phase 8)
- **Mô tả:** Mọi UI Primitives bắt buộc tái sử dụng các union types `Tone`, `Emphasis`, `Size` từ `src/lib/variants.ts`.

#### `SEM-PROPS-002` Cấm Định Nghĩa & Truyền Props Mô Tả Màu Sắc Thô
- **Trạng thái:** `Planned` (Phase 2) → `Enforced` (Phase 8)
- **Mức độ kiểm toán:** `WARNING` (`PROPS_NO_COLOR_PROP`)
- **Mô tả:** Cấm component nhận các props `color`, `bgColor`, `textColor`, `bg` nhận giá trị màu tùy do.
- **Ví dụ:**
  - ❌ *Vi phạm:* `<Badge color="red">Thất bại</Badge>`
  - ✅ *Chuẩn:* `<Badge tone="danger">Thất bại</Badge>`

#### `SEM-PROPS-003` Chuẩn Hóa Giá Trị Prop `tone`
- **Trạng thái:** `Planned` (Phase 2) → `Enforced` (Phase 8)
- **Mức độ kiểm toán:** `WARNING` (`PROPS_TONE_ENUM`)
- **Mô tả:** Bắt buộc prop `tone` nhận giá trị nằm trong `{success, warning, danger, info, neutral, accent}`. Cấm sử dụng `error`.

#### `SEM-PROPS-004` Đóng Gói Component Nghiệp Vụ Theo Vai Trò
- **Trạng thái:** `Planned` (Phase 6) → `Enforced` (Phase 8)
- **Mô tả:** Các component nghiệp vụ phải được đặt tên theo vai trò ngữ nghĩa (như `MemberStatusBadge`, `SessionCard`), đóng gói toàn bộ logic ánh xạ trạng thái sang `tone`, cấm phụ thuộc class màu raw từ component cha.

#### `SEM-PROPS-010` Bắt Buộc Khai Báo `displayName` Với `React.forwardRef`
- **Trạng thái:** `Enforced`
- **Mức độ kiểm toán:** `ERROR` (`FORWARD_REF_NAME`)
- **Mô tả:** Khi bọc component bằng `React.forwardRef`, bắt buộc gán `Component.displayName = 'Component'`.
- **Lý do:** Hỗ trợ debug trên React DevTools và phục vụ snapshot testing chính xác.

#### `SEM-PROPS-011` Cấm Dùng Index Mảng Làm Key Trong JSX
- **Trạng thái:** `Audited` (Phase 2) → `Enforced` (Phase 8)
- **Mức độ kiểm toán:** `WARNING` (`NO_UNSTABLE_KEY`)
- **Mô tả:** Cấm sử dụng `key={index}` hoặc `key={i}` khi render danh sách. Bắt buộc dùng `item.id` hoặc định danh duy nhất ổn định.
- **Lý do:** Ngăn ngừa lỗi hồi quy trạng thái form và giảm giật khung hình khi render lại.

#### `SEM-PROPS-012` Cấm Rò Rỉ Ký Tự Số `0` Trong Conditional Rendering
- **Trạng thái:** `Enforced`
- **Mức độ kiểm toán:** `ERROR` (`NO_FALSY_LEAKAGE`)
- **Mô tả:** Cấm viết `items.length && <List />`. Bắt buộc dùng `items.length > 0 ? <List /> : null` hoặc `Boolean(items.length) && <List />`.
- **Lý do:** Khi `items.length = 0`, toán tử `&&` trong JSX sẽ trực tiếp render ký tự `"0"` lên giao diện người dùng.

#### `SEM-PROPS-013` Cấm Nhúng Thẻ `<svg>` Raw Trên Các Trang
- **Trạng thái:** `Audited` (Phase 2) → `Enforced` (Phase 8)
- **Mức độ kiểm toán:** `WARNING` (`NO_RAW_SVG_IN_JSX`)
- **Mô tả:** Cấm nhúng trực tiếp thẻ `<svg>` dài hàng chục dòng trong các trang. Bắt buộc dùng icon từ `lucide-react` hoặc primitive `<Icon>`.
- **Lý do:** Giữ cho mã nguồn trang gọn gàng, tăng tính tái sử dụng và kiểm soát kích thước bundle icon.

---

## 5. S4 – Semantic Accessibility (WCAG 2.1 AA)

Tóm tắt các nguyên tắc cốt lõi (chi tiết chuyên sâu tại [Chuyên Đề 09](./09-accessibility.md)):

| Mã DocRef | Tên Tiêu Chuẩn | Tóm Tắt Quy Chuẩn |
|---|---|---|
| `SEM-A11Y-001` | Cấu Trúc Landmark & Skip-link | Mỗi route có duy nhất 1 thẻ `<main id="main-content">` và liên kết ẩn `skip-link`. |
| `SEM-A11Y-002` | Thứ Tự Cấp Bậc Heading | Duy nhất 1 thẻ `<h1>` trên trang, các heading tăng tuần tự không nhảy cóc (`h1` → `h2` → `h3`). |
| `SEM-A11Y-003` | Liên Kết Trợ Năng Biểu Mẫu | Mọi input phải nối với label, hint và error qua `FormField` (`aria-describedby`, `aria-invalid`). |
| `SEM-A11Y-004` | Nhãn Nút Bấm Icon-Only | Nút chỉ chứa icon bắt buộc có `aria-label` hoặc thẻ ẩn trợ năng `sr-only`. |
| `SEM-A11Y-005` | Thuộc Tính Alt Cho Thẻ Ảnh | Mọi thẻ `<img>` bắt buộc có `alt` mô tả (hoặc `alt=""` nếu trang trí). |
| `SEM-A11Y-006` | Bảo Toàn Tiêu Điểm Visible | Cấm xóa viền focus bằng `outline-none` mà không có trạng thái `focus-visible:` thay thế. |
| `SEM-A11Y-007` | Nhãn Bắt Buộc Cho Control Độc Lập | Input/Select độc lập ngoài FormField bắt buộc có `aria-label` hoặc `aria-labelledby`. |
| `SEM-A11Y-008` | Hỗ Trợ Prefers Reduced Motion | Toàn bộ animation phải tôn trọng thiết lập giảm chuyển động của hệ điều hành. |
| `SEM-A11Y-009` | Kích Thước Vùng Chạm $\ge 44\text{px}$ | Nút bấm, tab, icon tương tác trên Mobile và LINE LIFF có kích thước tối thiểu $44 \times 44\text{px}$. |
| `SEM-A11Y-010` | Kỷ Luật Tương Phản WCAG AA | Tương phản màu chữ/nền $\ge 4.5:1$ (chữ thường) và $\ge 3.0:1$ (chữ lớn/UI) trên cả Dark & Light. |
| `SEM-A11Y-011` | Chỉ Báo Không Dựa Duy Nhất Vào Màu | Trạng thái luôn đi kèm icon hoặc chữ diễn giải rõ ràng, hỗ trợ người mù màu. |
| `SEM-A11Y-012` | Bẫy Tiêu Điểm Hộp Thoại (Modal/Sheet) | Focus bị bẫy trong modal, bấm `Escape` đóng ngay, trả lại focus sau khi đóng. |
| `SEM-A11Y-013` | Thuộc Tính Ngôn Ngữ `<html lang>` | Thẻ `<html>` đồng bộ chính xác theo ngôn ngữ lựa chọn của i18n (`vi` hoặc `en`). |

---

## 6. S5 – Quản Trị & Vòng Đời Quy Tắc (Governance)

### 6.1 Vòng Đời Quy Tắc (State Machine)
Mọi quy chuẩn trong tài liệu đều trải qua 4 giai đoạn tiến hóa:
1. **`Planned`**: Đã được định nghĩa trong tài liệu, chờ triển khai mã kiểm toán hoặc mã nguồn tương ứng.
2. **`Audited`**: Đã có mã rule kiểm toán trong `client/scripts/audit/rules/`. Hoạt động ở mức `WARNING`, ghi nhận vi phạm vào baseline snapshot.
3. **`Ratchet`**: Cơ chế van một chiều. Số vi phạm chỉ được phép giảm dần, không được tăng thêm.
4. **`Enforced`**: Toàn bộ vi phạm đã về 0; baseline snapshot rỗng; rule chuyển sang mức `ERROR`, chặn cứng trong CI.

### 6.2 Danh Mục Quy Chuẩn S5

#### `SEM-GOV-001` Quản Trị Ngoại Lệ & Hạn Sử Dụng (`until`)
- **Trạng thái:** `Audited` (Phase 2) → `Enforced` (Phase 8)
- **Mức độ kiểm toán:** `WARNING` (`EXEMPTION_EXPIRED`)
- **Mô tả:** Mọi comment ngoại lệ bắt buộc phải có lý do kỹ thuật và ngày hẹn hết hạn:
  `{/* rogym-convention-exempt: RULE_ID [Lý do kỹ thuật cụ thể | until: YYYY-MM-DD] */}`
  Nếu ngày hiện tại vượt quá ngày hẹn, script kiểm tra sẽ lập tức báo lỗi và chặn build.

#### `SEM-GOV-002` Tính Toàn Vẹn Của Hệ Thống Tài Liệu
- **Trạng thái:** `Enforced`
- **Mức độ kiểm toán:** Script `client/scripts/verify-docs-integrity.mjs`
- **Mô tả:** 100% ID `SEM-*` trong tài liệu phải là duy nhất. Mọi liên kết nội bộ phải hợp lệ và sơ đồ Mermaid phải có cú pháp chuẩn.

#### `SEM-GOV-003` Kỷ Luật Không Hồi Quy Baseline (No Regression)
- **Trạng thái:** `Enforced`
- **Mức độ kiểm toán:** `npm run audit:strict`
- **Mô tả:** Mọi lần chạy kiểm toán không được phép vượt quá số lượng vi phạm đã ghi nhận trong baseline snapshot của phase đó.

---

## 7. Bảng Tổng Hợp Ma Trận Tra Cứu Quy Chuẩn (`SEM-*`)

| Mã Quy Chuẩn | Tên Tiêu Chuẩn | Trụ Cột | Rule Code Audit | Trạng Thái Hiện Tại | Phase Thực Thi |
|---|---|:---:|---|:---:|:---:|
| `SEM-HTML-001` | Cấm thẻ tương tác thô | S1 | `NO_RAW_INTERACTIVE_ELEMENTS` | **Enforced** | Phase 0 |
| `SEM-HTML-002` | Hạn chế thẻ phi ngữ nghĩa | S1 | `NO_NONSEMANTIC_TAGS` | Audited | Phase 2 |
| `SEM-HTML-003` | Role ARIA cho onClick thẻ thô | S1 | `SEMANTIC_CLICK` | Audited | Phase 2 |
| `SEM-TOKEN-001` | 100% HEX ở Primitive | S2 | `HEX_COLOR_ONLY_IN_CSS` | **Enforced** | Phase 0 |
| `SEM-TOKEN-002` | Cấm HEX trong JSX | S2 | `NO_RAW_COLORS_IN_JSX` | **Enforced** | Phase 0 |
| `SEM-TOKEN-003` | Cấm inline styles | S2 | `NO_INLINE_STYLE` | Audited | Phase 2 |
| `SEM-TOKEN-004` | Cấm component tokens | S2 | `NO_COMPONENT_COLOR_TOKEN` | Planned | Phase 2 |
| `SEM-TOKEN-005` | Cấm primitive trong component | S2 | `NO_PRIMITIVE_IN_COMPONENT` | Planned | Phase 2 |
| `SEM-TOKEN-006` | Cấm class palette thô | S2 | `NO_RAW_TAILWIND_PALETTE` | Planned | Phase 2 |
| `SEM-TOKEN-007` | Cấm slash opacity modifier | S2 | `NO_OPACITY_MODIFIER_ON_PRIMITIVE` | Planned | Phase 2 |
| `SEM-TOKEN-008` | Đối xứng dual-theme | S2 | Test `semantic-tokens.test.ts` | Planned | Phase 4 |
| `SEM-TOKEN-009` | Cấm `dark:` thủ công | S2 | `NO_DARK_VARIANT_COLOR` | Planned | Phase 2 |
| `SEM-TOKEN-010` | Thang Z-index 5 tầng | S2 | `NO_MAGIC_Z_INDEX` | Audited | Phase 2 |
| `SEM-TOKEN-011` | Thang spacing bội số 4px | S2 | `NO_MAGIC_DIMENSIONS` | Audited | Phase 2 |
| `SEM-PROPS-001` | Enum chung từ variants.ts | S3 | Type check & tests | Planned | Phase 6 |
| `SEM-PROPS-002` | Cấm props color/bgColor | S3 | `PROPS_NO_COLOR_PROP` | Planned | Phase 2 |
| `SEM-PROPS-003` | Chuẩn hóa enum `tone` | S3 | `PROPS_TONE_ENUM` | Planned | Phase 2 |
| `SEM-PROPS-004` | Component nghiệp vụ theo role | S3 | Snapshot tests | Planned | Phase 6 |
| `SEM-PROPS-010` | DisplayName cho forwardRef | S3 | `FORWARD_REF_NAME` | **Enforced** | Phase 0 |
| `SEM-PROPS-011` | Cấm key={index} | S3 | `NO_UNSTABLE_KEY` | Audited | Phase 2 |
| `SEM-PROPS-012` | Cấm rò rỉ số 0 qua && | S3 | `NO_FALSY_LEAKAGE` | **Enforced** | Phase 0 |
| `SEM-PROPS-013` | Cấm raw SVG trong trang | S3 | `NO_RAW_SVG_IN_JSX` | Audited | Phase 2 |
| `SEM-A11Y-001` | Landmark & skip-link | S4 | `vitest-axe` | Planned | Phase 7 |
| `SEM-A11Y-002` | Thứ tự cấp bậc Heading | S4 | `A11Y_HEADING_ORDER` | Planned | Phase 2 |
| `SEM-A11Y-003` | Nối dây form accessibility | S4 | `vitest-axe` | Planned | Phase 7 |
| `SEM-A11Y-004` | Aria-label cho icon button | S4 | `A11Y_ICON_BUTTON_LABEL` | Planned | Phase 2 |
| `SEM-A11Y-005` | Alt cho thẻ ảnh | S4 | `A11Y_IMG_ALT` | Planned | Phase 2 |
| `SEM-A11Y-006` | Cấm outline-none thiếu focus | S4 | `A11Y_OUTLINE_NONE` | Planned | Phase 2 |
| `SEM-A11Y-007` | Aria-label cho input độc lập | S4 | `FORMS_LABEL_ASSOC` | Planned | Phase 2 |
| `SEM-A11Y-008` | Prefers-reduced-motion | S4 | `A11Y_REDUCED_MOTION` | Planned | Phase 2 |
| `SEM-A11Y-009` | Touch target $\ge 44\text{px}$ | S4 | Mobile Playbook | Planned | Phase 7 |
| `SEM-A11Y-010` | Tương phản WCAG AA | S4 | `npm run audit:contrast` | Planned | Phase 2 |
| `SEM-A11Y-011` | Non-color indicator | S4 | Component tests | Planned | Phase 7 |
| `SEM-A11Y-012` | Dialog focus trap & Escape | S4 | `vitest-axe` | Planned | Phase 7 |
| `SEM-A11Y-013` | Đồng bộ `<html lang>` | S4 | i18n tests | Planned | Phase 7 |
| `SEM-GOV-001` | Ngoại lệ có hạn `until` | S5 | `EXEMPTION_EXPIRED` | Planned | Phase 2 |
| `SEM-GOV-002` | Toàn vẹn hệ tài liệu | S5 | `verify-docs-integrity.mjs` | **Enforced** | Phase 1 |
| `SEM-GOV-003` | Ratchet baseline không tăng | S5 | `audit:strict` | **Enforced** | Phase 0 |
| `SEM-ARCH-001` | Giới hạn file .tsx <= 250 dòng | S5 | `FILE_SIZE_LIMIT` | Audited | Phase 2 |
| `SEM-ARCH-002` | Cấm console.log sót lại | S5 | `NO_CONSOLE_LOG` | Audited | Phase 2 |
| `SEM-ARCH-003` | Cấm TypeScript any | S5 | `NO_TS_ANY` | Audited | Phase 2 |
| `SEM-SEC-001` | Cấm dangerouslySetInnerHTML | S5 | `NO_DANGEROUS_HTML` | **Enforced** | Phase 0 |
| `SEM-SEC-002` | rel="noopener noreferrer" cho _blank | S5 | `NO_UNSAFE_TARGET_BLANK` | **Enforced** | Phase 0 |
| `SEM-SEC-003` | Cấm hardcode API URL trong JSX | S5 | `NO_HARDCODED_API_URL` | Audited | Phase 2 |
| `SEM-STATE-001` | Cấm gọi API trong useEffect | S5 | `NO_EFFECT_FETCH` | Audited | Phase 2 |

---

## 8. Anti-Patterns & Best Practices

| Ngữ Cảnh | ❌ Mã Vi Phạm (Anti-Pattern) | ✅ Mã Chuẩn Mực (Semantic Standard) |
|---|---|---|
| **Nút Bấm Chính (CTA)** | `<button className="bg-[#06c384] text-[#00492f] p-[12px] rounded-[10px]">Đăng Ký</button>` | `<Button tone="accent" emphasis="solid" size="md">Đăng Ký</Button>` |
| **Badge Trạng Thái** | `<span className="bg-red-500 text-white rounded px-2">Hết hạn</span>` | `<Badge tone="danger" emphasis="subtle">Hết hạn</Badge>` |
| **Thẻ Card Bề Mặt** | `<div className="bg-[#0f1c16] border border-white/10 p-[20px] rounded-xl">...</div>` | `<div className="bg-surface-card border-surface-subtle p-5 rounded-xl">...</div>` |
| **Nút Icon Trợ Năng** | `<button onClick={handleClose}><XIcon /></button>` | `<Button variant="ghost" size="sm" aria-label="Đóng hộp thoại" onClick={handleClose}><Icon name="x" /></Button>` |
| **Đổi Màu Sáng/Tối** | `<div className="bg-black text-white dark:bg-white dark:text-black">...</div>` | `<div className="bg-surface-base text-surface-card-fg">...</div>` *(Tự động chuyển đổi theo token)* |
| **Biểu Mẫu Nhập Liệu** | `<input placeholder="Họ tên" className="border-none outline-none" />` | `<FormField label="Họ tên" error={errors.name}><Input id="name" aria-invalid={!!errors.name} /></FormField>` |
| **Render Danh Sách** | `{items.length && items.map((item, idx) => <div key={idx}>{item.name}</div>)}` | `{items.length > 0 ? items.map((item) => <div key={item.id}>{item.name}</div>) : null}` |

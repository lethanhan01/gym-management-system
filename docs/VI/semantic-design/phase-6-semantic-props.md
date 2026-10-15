# Phase 6 — Semantic React Props (Tone / Emphasis / Size) & CVA UI Primitives

> **Mục tiêu:** Chuẩn hóa toàn bộ API props của các UI primitives theo **ý định nghiệp vụ (Intent / Role)** thay vì mô tả hình thức (màu sắc). Thiết lập một bộ enum dùng chung (`Tone`, `Emphasis`, `Size`, `FgRole`) khai báo bằng `class-variance-authority` (cva), ánh xạ 1-1 với Semantic Design Tokens. Đồng thời, **hấp thụ toàn bộ "vỏ non-color" (kích thước, layout, animation)** từ 13 file trong `styles/components/*.css` vào trong CVA variants, làm rỗng các file này để chuẩn bị **xóa sổ vĩnh viễn thư mục `styles/components/`** ở Phase 8.
> **Ràng buộc bất biến:** 100% Spacing & Layout tuân thủ thang đo Tailwind tiêu chuẩn (D16, cấm arbitrary pixels). 100% CVA variants sử dụng Semantic Utility classes, tương thích Dual-Theme tức thì mà không dùng modifier `dark:` (D8).
> **Rủi ro:** Trung bình (thay đổi API nội bộ, ảnh hưởng nhiều component) · Đổi UI: Có kiểm soát (pixel không đổi trừ khi được duyệt hợp nhất) · Phụ thuộc: Phase 5 (UI primitives đã hoàn tất migrate sang Semantic Tokens).

---

## 1. Sơ đồ Kiến trúc CVA Primitives & Luồng Tiêu thụ

```mermaid
flowchart TB
  subgraph L1["Tầng 1 - Tokens & Tailwind Utilities"]
    SEM["Semantic Tokens (tokens/semantic.css)\n--color-surface-*, --color-status-*, --color-action-*"]
    TW["Tailwind v4 Semantic Utilities\nbg-surface-card · text-status-success-fg · bg-action-primary"]
  end

  subgraph L2["Tầng 2 - Nền tảng Variants (CVA Engine)"]
    VAR["src/lib/variants.ts\nTONES · EMPHASES · SIZES · FgRole (Enum hợp đồng duy nhất)"]
    TONE_STYLES["src/lib/tone-styles.ts\nMa trận Tone × Emphasis → Tailwind Semantic Classes"]
  end

  subgraph L3["Tầng 3 - CVA UI Primitives (src/components/ui/*)"]
    UI_PRIM["Badge · Alert · Button · Card · Input · Table...\n(Nhận toàn bộ kích thước, layout & màu sắc qua CVA)"]
  end

  subgraph L4["Tầng 4 - Tiêu biến CSS Cũ (src/styles/components/)"]
    EMPTY_CSS["buttons.css · cards.css · misc.css... trở thành rỗng\n(Vỏ non-color kích thước & layout đã được CVA hấp thụ)"]
  end

  subgraph L5["Tầng 5 - Tầng Nghiệp vụ (Pages & Shared)"]
    BIZ_COMP["Components Nghiệp vụ: SessionStatusBadge, MemberStatusBadge..."]
    PAGES["Pages: Member · Trainer · Staff · Owner · Auth · Home"]
  end

  SEM --> TW
  TW --> TONE_STYLES
  VAR --> UI_PRIM
  TONE_STYLES --> UI_PRIM
  UI_PRIM -.->|Hấp thụ hoàn toàn vỏ non-color| EMPTY_CSS
  UI_PRIM --> BIZ_COMP
  UI_PRIM --> PAGES
  BIZ_COMP --> PAGES
```

---

## 2. Hiện trạng API Props Cũ (Khảo sát Thực tế)

| Component | Prop hiện tại | Giá trị hiện hữu | Vấn đề kiến trúc |
|---|---|---|---|
| `Badge` | `tone` | `success`, `accent`, `warning`, `danger`, **`muted`**, **`primary`**, **`outline`**, `info`, **`purple`** | `muted`≠neutral; `primary`/`purple` mô tả màu; `outline` là emphasis bị lẫn vào tone; tồn tại thêm `badgeSize` thừa thãi |
| `StatusBadge` | `status` + `tone` | `StatusTone` = `success`, `accent`, `warning`, `danger`, **`muted`** | Lẫn lộn 2 hệ tone khác nhau (`StatusTone` vs `BadgeTone`) |
| `Alert` | `tone`, `variant` | tone: **`error`**, `warning`, `info`, `success`, `neutral` · variant: `subtle`, `outline`, **`filled`** | `error`≠`danger`; `variant` thực chất là emphasis |
| `Chip` / `FilterBar` | `tone` | **`default`**, `accent`, `success`, `warning`, `danger`, `info` | `default`≠neutral |
| `ProgressBar` | `tone` | `primary`, **`cyan`**, `success`, `warning`, `danger`, **`purple`** | Tên màu thô, không thể hiện ý định |
| `Icon` | `tone` | **`primary`**, **`muted`**, **`dim`**, **`teal`**, **`error`**, `inherit` | Pha trộn giữa vai trò chữ (`fg-role`) và màu trạng thái |
| `Avatar` | `tone` | `auto`, **`emerald`**, **`teal`**, **`sky`**, **`purple`**, **`amber`**, **`rose`**, `neutral` | Tên màu thuần túy, vi phạm Semantic Design |
| `Card` | `variant`, `tone` | variant: `default`, `compact`, `interactive`, `glass`, `bordered`, `elevated`, **`accent`**, **`warning`**, **`danger`** | Pha trộn giữa bố cục layout và trạng thái tone |
| `Button` | `variant`, `size` | variant: `primary`, `secondary`, `danger`, **`outline-white`**, **`outline-green`**, **`outline-green-light`**, **`dark`**, **`elevated`**, `icon`, `text`, `text-muted`, `text-accent`, `nav-link`, `plain` · size: `xs`…`xl`, `default`, `compact`, `wide`, `hero`, `nav` | 5 variants mô tả màu sắc thô; size bị lẫn với bố cục layout (`nav`, `wide`) |
| `Input` | `size` & `inputSize` | `sm`, `md`, `lg`, `default` | Tồn tại hai prop cùng chức năng |

*Thống kê tần suất sử dụng cũ:* `tone="muted"` (19), `success` (18), `accent` (14), `warning` (14), `error` (13), `primary` (8), `teal` (6), `neutral` (4), `cyan` (2), `danger` (2), `purple` (1). `Button variant=primary` (55), `plain` (46), `outline-white` (34), `secondary` (11), `danger` (6), `dark` (5), `icon` (5), `text-accent` (5), `outline-green` (3).

---

## 3. Hợp đồng Enum Chuẩn Hóa (SEM-PROPS)

Nguồn chân lý duy nhất được định nghĩa tại `client/src/lib/variants.ts`:

```ts
// src/lib/variants.ts (Nguồn Chân lý Duy nhất cho Toàn bộ Props)

export const TONES = ['success', 'warning', 'danger', 'info', 'neutral', 'accent'] as const
export type Tone = typeof TONES[number]            // Vai trò trạng thái / ý nghĩa nghiệp vụ

export const EMPHASES = ['solid', 'subtle', 'outline'] as const
export type Emphasis = typeof EMPHASES[number]     // Mức độ nhấn mạnh thị giác

export const SIZES = ['xs', 'sm', 'md', 'lg', 'xl'] as const
export type Size = typeof SIZES[number]            // Thang đo kích thước chuẩn 100% Tailwind

export type FgRole = 'primary' | 'secondary' | 'muted' | 'dim' | 'faint' | 'inherit' // Cho Icon / Text
```

### 3.1 Nguyên tắc Thiết kế Props Bất biến
1. **Một prop duy nhất cho một vai trò**:
   - `tone` chỉ nhận `Tone` (trạng thái nghiệp vụ: thành công, cảnh báo, nguy hiểm, thông tin, trung tính, điểm nhấn).
   - `emphasis` nhận `Emphasis` (`solid` nền đặc, `subtle` nền nhạt tint, `outline` viền trong suốt).
   - `size` nhận `Size` (`xs`, `sm`, `md`, `lg`, `xl`). Loại bỏ hoàn toàn các prop riêng lẻ: `badgeSize`, `inputSize`, `checkboxSize`.
   - Bố cục mở rộng toàn chiều rộng sử dụng prop boolean riêng biệt: `fullWidth?: boolean`.
2. **Cấm tuyệt đối Props Mô tả Màu sắc (Rule `PROPS_NO_COLOR_PROP`)**:
   - Cấm các prop: `color`, `bgColor`, `textColor`, `colorScheme`.
   - Cấm các giá trị tên màu: `green`, `teal`, `purple`, `emerald`, `cyan`, `red`, `amber`.
3. **Quy chuẩn Kích thước CVA 100% Tailwind (D16)**:
   - Các biến thể kích thước trong CVA bắt buộc dùng thang đo Tailwind bội số 4px tiêu chuẩn:
     - `xs`: `h-7 px-2.5 text-xs gap-1.5`
     - `sm`: `h-8 px-3 text-xs gap-2`
     - `md`: `h-10 px-4 text-sm gap-2.5`
     - `lg`: `h-12 px-5 text-base gap-3`
     - `xl`: `h-14 px-6 text-lg gap-3.5`
   - Cấm dùng arbitrary pixels (`h-[38px]`, `px-[15px]`) trong `cva(...)`.

---

## 4. Bảng Ánh xạ Giá trị Props Cũ → Mới

| Thành phần & Giá trị Cũ | Giá trị Mới Chuẩn Hóa | Hướng dẫn & Ghi chú Chuyển đổi |
|---|---|---|
| `tone="muted"` / `tone="default"` | `tone="neutral"` | Áp dụng cho `Badge`, `Chip`, `FilterBar`, `StatusBadge` |
| `tone="error"` | `tone="danger"` | Áp dụng cho `Alert`, `Icon`, và 13 vị trí trong `pages/` |
| `tone="primary"` (ở Badge/ProgressBar) | `tone="accent"` hoặc `tone="success"` | Phân định theo ngữ cảnh: nếu là điểm nhấn thương hiệu → `accent`; nếu là thành công → `success` |
| `tone="teal"` | `tone="accent"` | Thống nhất màu thương hiệu phụ thành `accent` |
| `tone="cyan"` | `tone="info"` | Áp dụng cho `ProgressBar` |
| `tone="purple"` | `tone="accent"` | Thống nhất tone tím đặc biệt (VIP/Highlight) |
| Badge `tone="outline"` | `tone="neutral"` + `emphasis="outline"` | Tách riêng mức nhấn thị giác khỏi vai trò trạng thái |
| Alert `variant="filled"` | `emphasis="solid"` | Giữ nguyên `subtle` và `outline` |
| Icon `tone="..."` | `fg="primary|muted|dim"` hoặc `tone="accent|danger"` | Tách riêng màu chữ (`fg`) khỏi trạng thái (`tone`) |
| Avatar `tone="emerald|teal|sky..."` | `tone="auto"` hoặc gán theo `Tone` | Thuật toán hash ID tự động map sang màu token `chart-1..5`, không dùng prop màu |
| Button `variant="outline-white|outline-green*"` | `variant="outline"` (hoặc kết hợp `tone="accent"`) | Sắc thái viền do Semantic `line-subtle` hoặc `line-focus` quản lý |
| Button `variant="dark"` / `"elevated"` | `variant="secondary"` | Nền nổi khối surface-elevated |
| Button `variant="text"` / `"text-muted"` | `variant="ghost"` hoặc `variant="link"` | Chuẩn hóa theo quy ước Radix / shadcn UI |
| Button `size="default|compact|wide|hero"` | `size="md"` / `size="sm"` / `fullWidth={true}` / `size="xl"` | Chuẩn hóa theo thang đo `Size` |
| Input `inputSize="..."`, `size="default"` | `size="md"` | Đồng nhất về prop `size` |
| Card `variant="warning|danger|accent"` | `variant="default"` + `tone="warning|danger|accent"` | Tách biến thể bố cục (layout) khỏi trạng thái màu sắc |

---

## 5. Danh sách Task Triển khai Chi tiết

### P6-01 Thiết lập Hạ tầng Variants CVA & Ma trận Tone Styles
- Cài đặt thư viện: `npm install class-variance-authority` (Quyết định D11).
- Kiểm tra tính tương thích hoàn hảo với helper `cn()` hiện hữu (`clsx` + `tailwind-merge`).
- **[NEW] `client/src/lib/variants.ts`:**
  - Khai báo các hằng số và kiểu dữ liệu: `TONES`, `EMPHASES`, `SIZES`, `FgRole`.
  - Cung cấp hàm tiện ích `toneClasses(tone, emphasis)` hỗ trợ tra cứu nhanh.
- **[NEW] `client/src/lib/tone-styles.ts`:**
  - Nơi duy nhất ánh xạ tổ hợp `Tone × Emphasis` ra chuỗi class Tailwind Semantic:
    ```ts
    export const TONE_STYLES: Record<Tone, Record<Emphasis, string>> = {
      success: {
        solid: 'bg-status-success-solid text-status-success-on-solid border-transparent',
        subtle: 'bg-status-success-bg text-status-success-fg border-status-success-border',
        outline: 'bg-transparent text-status-success-fg border-status-success-border',
      },
      warning: {
        solid: 'bg-status-warning-solid text-status-warning-on-solid border-transparent',
        subtle: 'bg-status-warning-bg text-status-warning-fg border-status-warning-border',
        outline: 'bg-transparent text-status-warning-fg border-status-warning-border',
      },
      danger: {
        solid: 'bg-status-danger-solid text-status-danger-on-solid border-transparent',
        subtle: 'bg-status-danger-bg text-status-danger-fg border-status-danger-border',
        outline: 'bg-transparent text-status-danger-fg border-status-danger-border',
      },
      info: {
        solid: 'bg-status-info-solid text-status-info-on-solid border-transparent',
        subtle: 'bg-status-info-bg text-status-info-fg border-status-info-border',
        outline: 'bg-transparent text-status-info-fg border-status-info-border',
      },
      neutral: {
        solid: 'bg-surface-elevated text-fg-primary border-transparent',
        subtle: 'bg-surface-card text-fg-secondary border-line-subtle',
        outline: 'bg-transparent text-fg-muted border-line-subtle',
      },
      accent: {
        solid: 'bg-action-accent text-fg-on-solid border-transparent',
        subtle: 'bg-status-accent-bg text-status-accent-fg border-status-accent-border',
        outline: 'bg-transparent text-status-accent-fg border-status-accent-border',
      },
    }
    ```
- **[NEW] Unit Test `client/src/lib/__tests__/tone-styles.test.ts`:**
  - Kiểm tra 100% tổ hợp (6 tone × 3 emphasis = 18 trường hợp) đều sinh ra chuỗi class hợp lệ, không rỗng và chứa đúng các token có mặt trong `semantic.css`.

---

### P6-02 Chuẩn hóa Từng UI Primitive & Hấp thụ Vỏ Non-Color Từ CSS Cũ

> **Chiến lược Chuyển giao:** Mỗi task dưới đây vừa chuẩn hóa CVA props cho component React, vừa **chuyển toàn bộ các biến non-color (kích thước, padding, border-radius, layout) từ file CSS cũ tương ứng sang CVA variants**, làm rỗng nội dung các file trong `styles/components/`.
> **Cơ chế Tương thích Tạm thời:** Mọi component đều giữ lớp tương thích ngược (nhận prop cũ, ánh xạ ngầm sang prop mới, cảnh báo `console.warn` trong môi trường DEV và gắn thẻ JSDoc `@deprecated`).

#### P6-02a `Badge` + `StatusBadge` + `client/src/lib/status.ts`
- Cấu hình CVA cho `Badge`: `cva({ variants: { tone, emphasis, size } })`.
- Chuyển toàn bộ kích thước và padding từ `misc.css` vào CVA size variants (`sm: "text-xs px-2 py-0.5", md: "text-sm px-2.5 py-1"`).
- Thống nhất `StatusTone` khớp 100% với `Tone`. Hàm `statusTone()` trả về trực tiếp `Tone`.
- **Hấp thụ CSS:** Làm rỗng toàn bộ các class `.rogym-tone-badge*` trong `styles/components/misc.css`.

#### P6-02b `Alert` (`client/src/components/ui/Alert.tsx`)
- Đổi prop `tone="error"` thành `danger`; đổi `variant` thành `emphasis` (`solid | subtle | outline`).
- **Hấp thụ CSS:** Đưa toàn bộ cấu trúc icon, padding, viền từ `styles/components/notification.css` vào CVA của Alert.

#### P6-02c `Chip` & `FilterBar` (`client/src/components/ui/Chip.tsx`)
- Đổi `tone="default"` thành `neutral`. Khai báo CVA với `size` và `emphasis`.

#### P6-02d `ProgressBar` (`client/src/components/ui/ProgressBar.tsx`)
- Đổi các giá trị màu thô (`cyan`, `purple`, `primary`) sang Semantic Tones (`info`, `accent`).
- Thang đo chiều cao: `size: { sm: "h-1.5", md: "h-2.5", lg: "h-4" }` (100% Tailwind spacing).

#### P6-02e `Icon` (`client/src/components/ui/Icon.tsx`)
- Tách bạch rõ 2 props: `fg?: FgRole` (vai trò chữ thông thường) và `tone?: Tone` (chỉ khi Icon thể hiện trạng thái).

#### P6-02f `Avatar` (`client/src/components/ui/Avatar.tsx`)
- Loại bỏ toàn bộ các tone màu thô (`emerald`, `sky`, `purple`...).
- Bổ sung thuật toán tạo màu tự động (`auto`): Băm chuỗi định danh (user ID / name) ánh xạ vào 5 token biểu đồ ngữ nghĩa (`chart-1` đến `chart-5`).

#### P6-02g `Card` & `StatCard` (`client/src/components/ui/Card.tsx`)
- Tách bạch: `variant` đại diện cho bố cục layout (`default | compact | interactive | glass | bordered | elevated`); `tone?: Tone` đại diện cho màu viền hoặc thanh trạng thái.
- **Hấp thụ CSS:** Chuyển toàn bộ box-shadow, padding, border-radius từ `styles/components/cards.css` vào CVA variants.

#### P6-02h `Button`, `BackButton`, `ConfirmDialog` (`client/src/components/ui/Button.tsx`)
- Tái cấu trúc CVA Button:
  - `variant: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'link' | 'plain'`
  - `size: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'icon'`
  - `fullWidth: boolean`
- **Hấp thụ CSS then chốt:** Chuyển toàn bộ các biến kích thước `--btn-*` (`--btn-height`, `--btn-padding`, `--btn-font-size`) từ `styles/components/buttons.css` vào các nấc `size` chuẩn của Tailwind trong CVA. File `buttons.css` sạch bóng các biến kích thước.

#### P6-02i `Input`, `Select`, `Textarea`, `Table` & Bộ Ba Form Primitives ([`Chuyên Đề 05`](../../client/docs/05-forms-and-validation.md))
- **Chuẩn hóa Bộ Ba Form Primitives:**
  - `<Form>`: Wrapper form chuẩn W3C APG, tự động gán `role="form"`, `noValidate`, liên kết `onSubmit` type-safe.
  - `<FormField>`: Tự động quản lý context React `useId()`, sinh mã định danh duy nhất nối nhãn `<label htmlFor>`, `<Input id>`, gợi ý và thông báo lỗi qua `aria-describedby`, trạng thái `aria-invalid`.
  - `<SubmitButton>`: Tích hợp loading spinner xoay, tự động disable khi form đang submit (`isSubmitting`), nhận prop `tone` và `emphasis`.
- Thống nhất duy nhất prop `size: 'sm' | 'md' | 'lg'`. Xóa bỏ `inputSize`.
- Trạng thái lỗi không dùng prop `error={true}` mà sử dụng thuộc tính trợ năng `aria-invalid={true}` kết hợp với style Semantic `border-status-danger-border focus-visible:ring-status-danger-solid`.
- **Hấp thụ CSS:** Chuyển toàn bộ style từ `styles/components/forms.css` và `tables.css` vào CVA.

#### P6-02j `NotificationUI`
- Thống nhất `NotificationTone` với enum `Tone`. Đảm bảo toast thông báo sử dụng đúng token Semantic.

---

### P6-03 Migrate Nơi Dùng (Áp dụng Codemod Bán Tự Động Có Kiểm Duyệt)
- **[NEW] `client/scripts/audit/props-migrate.mjs`:**
  - Quét toàn bộ component TSX, phân tích prop và in đề xuất: `file:line <Component old_prop="old_val"> → <Component new_prop="new_val">`.
  - Cờ `--apply`: Áp dụng tự động cho các ánh xạ 1-1 an toàn (`muted→neutral`, `error→danger`, `default→neutral`, `inputSize→size`, `badgeSize→size`, `variant="outline-white" → variant="outline"`).
  - Các trường hợp cần ngữ cảnh (`primary`, `purple`, `dark`, `text-*`) được rà soát và điều chỉnh thủ công.
- Thực hiện cuốn chiếu theo đúng thứ tự module đã kiểm chứng ở Phase 5:
  1. `src/components/ui/*` & `src/components/shared/*`
  2. `src/pages/member/*` (theo 5 batch P5-09a → P5-09e)
  3. `src/pages/trainer/*`
  4. `src/pages/staff/*`
  5. `src/pages/owner/*`
  6. `src/pages/auth/*`, `home/*`, `liff/*`
  7. `src/pages/dev/*`

---

### P6-04 Xây dựng Semantic Business Components (Đóng gói Ngữ cảnh Nghiệp vụ)
- Trích xuất và chuẩn hóa các component hiển thị trạng thái nghiệp vụ dùng chung tại `src/components/shared/`:
  - `MemberStatusBadge.tsx`: Ánh xạ trạng thái hội viên (`active → success`, `expired → danger`, `pending → warning`, `trial → info`).
  - `SessionStatusBadge.tsx`: Ánh xạ trạng thái buổi tập theo bảng đã chốt ở Task P5-03.
  - `SubscriptionStatusBadge.tsx`: Trạng thái gói cước.
  - `PaymentStatusBadge.tsx`: Trạng thái giao dịch thanh toán.
- **Mục tiêu bất biến:** Các trang nghiệp vụ (`pages/**`) tuyệt đối không tự tính toán hay truyền prop `tone="..."` thủ công; bắt buộc sử dụng các Semantic Business Badges trên.

---

### P6-05 Kích hoạt Audit Rules & Gỡ bỏ Lớp Tương thích Tạm thời
- Chuyển 2 quy tắc audit sang chế độ **Ratchet nghiêm ngặt (Enforced)**:
  - `PROPS_NO_COLOR_PROP`: Bắt lỗi mọi prop mô tả màu sắc (`SEM-PROPS-002`).
  - `PROPS_TONE_ENUM`: Bắt lỗi mọi giá trị tone không thuộc enum `Tone` (`SEM-PROPS-003`).
- Khi số lượng cảnh báo giảm về **0**:
  - Gỡ bỏ lớp tương thích tạm (`console.warn`) khỏi các UI primitives.
  - Xóa bỏ các kiểu dữ liệu legacy đã đánh dấu `@deprecated`.
- Cập nhật tài liệu kỹ thuật: `04-component-patterns.md`, `08-semantic-design-system.md`.

---

### P6-06 Xây dựng 3 Enterprise Layout Archetypes ([`Chuyên Đề 08 §6`](../../client/docs/08-semantic-design-system.md))
- **Archetype 1: Executive Dashboard Grid (`<DashboardLayout>`)**:
  - Dựng layout bảng điều khiển tổng quan với lưới phản hồi đa chiều (1 cột mobile, 2 cột tablet, 4 cột desktop).
  - Tích hợp cụm KPI cards, biểu đồ doanh thu Recharts bọc bằng Semantic Tokens và bảng danh sách hoạt động gần đây.
- **Archetype 2: Master-Detail Split Flow (`<SplitPane>`)**:
  - Bố cục chia 2 vùng độc lập: Vùng danh sách (Master List) có thanh cuộn riêng và vùng chi tiết (Detail Pane).
  - Hỗ trợ responsive chuyển thành chế độ Fullscreen Drawer/Modal trên màn hình hẹp (LINE LIFF viewport 375px).
- **Archetype 3: Data-Dense Analytics Panel (`<AnalyticsPanel>`)**:
  - Bố cục bảng dữ liệu mật độ cao tích hợp thanh công cụ tìm kiếm, bộ lọc lọc nhiều tiêu chí, hành động hàng loạt (Batch actions) và phân trang chuẩn.

---

### P6-07 Cài đặt & Cấu hình Storybook 8 Living Catalog ([`Chuyên Đề 08 §7`](../../client/docs/08-semantic-design-system.md))
- Cài đặt Storybook 8 cho Vite + React + TypeScript:
  ```bash
  cd client
  npx storybook@latest init --type react_vite
  ```
- **Cấu hình `.storybook/main.ts`**:
  - Tích hợp `@storybook/addon-links`, `@storybook/addon-essentials`, `@storybook/addon-interactions`, `@storybook/addon-a11y`.
- **Cấu hình Theme Switcher Decorator (`.storybook/preview.ts`)**:
  - Tạo decorator `withTheme`: Đồng bộ nút bấm chuyển đổi Dark/Light mode trên toolbar Storybook trực tiếp vào `document.documentElement.setAttribute('data-theme', theme)`.
  - Nạp đầy đủ `src/styles/globals.css` để bảo đảm 100% tokens CSS và Tailwind utilities có hiệu lực trong Canvas.

---

### P6-08 Xuất bản CSF 3.0 Stories & Nghiệm thu Living Catalog với `@storybook/addon-a11y`
- Viết story chuẩn Component Story Format 3.0 (`*.stories.tsx`) cho 100% UI Primitives:
  - `Button.stories.tsx`: Biểu diễn ma trận variants $\times$ sizes $\times$ tones $\times$ states (default, hover, loading, disabled).
  - `Badge.stories.tsx`: Biểu diễn 6 Tones $\times$ 3 Emphases.
  - `Card.stories.tsx`: Biểu diễn các bố cục layout, tone và polymorphic `as`.
  - `Form.stories.tsx`: Biểu diễn biểu mẫu hoàn chỉnh với `<Form>`, `<FormField>`, `<SubmitButton>` và Zod validation.
  - `Modal.stories.tsx`, `Table.stories.tsx`, `Alert.stories.tsx`, `Icon.stories.tsx`.
- **Kiểm tra trợ năng tự động trong Storybook:**
  - Bật tab *Accessibility* trong Storybook, bảo đảm 100% stories đạt **0 vi phạm axe-core** (WCAG 2.1 AA).
- Bổ sung lệnh npm script: `"build-storybook": "storybook build"`. Kiểm tra lệnh build hoàn tất không lỗi.

---

## 6. Definition of Done (Điều kiện Hoàn thành Phase 6)
- [ ] `client/src/lib/variants.ts` là nguồn chân lý enum duy nhất; không component nào tự định nghĩa union tone riêng biệt.
- [ ] 10 UI primitives (`Badge`, `StatusBadge`, `Alert`, `Chip`, `ProgressBar`, `Icon`, `Avatar`, `Card`, `Button`, `Input`) đã được chuyển đổi 100% sang CVA.
- [ ] Bộ ba Form Primitives (`<Form>`, `<FormField>`, `<SubmitButton>`) được chuẩn hóa và áp dụng hoàn chỉnh.
- [ ] Toàn bộ "vỏ non-color" (kích thước, layout) từ các file trong `styles/components/*.css` đã được chuyển vào CVA; các file CSS này trở thành rỗng hoặc chỉ còn selector chờ xóa ở Phase 8.
- [ ] Toàn bộ kích thước trong CVA tuân thủ 100% thang đo Tailwind tiêu chuẩn (bội số 4px, không có arbitrary pixels).
- [ ] Không còn bất kỳ prop legacy nào (`muted`, `error`, `badgeSize`, `inputSize`, `outline-white`...) tồn tại trong toàn bộ `src/`.
- [ ] Bộ components nghiệp vụ (`MemberStatusBadge`, `SessionStatusBadge`...) hoạt động đồng nhất, có unit tests bảo đảm.
- [ ] 3 Enterprise Layout Archetypes được xây dựng hoàn chỉnh và trình diễn trực quan.
- [ ] Storybook 8 Living Catalog được cấu hình thành công với Theme Decorator và 100% stories CSF 3.0 đạt 0 lỗi `@storybook/addon-a11y`.
- [ ] Lệnh `npm run build-storybook` thành công 100%.
- [ ] `npm run audit:props` và `npm run audit:strict` đều đạt kết quả PASS xanh.
- [ ] Đạt trọn vẹn 12 Tiêu chí Vàng DoD từ Chuyên đề 07/Quick Reference.
- [ ] Toàn bộ chuỗi lệnh `type-check`, `lint`, `test`, `build` đều thành công 100%.

---

## 7. Quy trình Kiểm thử & Xác minh (Verify)
```bash
cd client

# 1. Kiểm tra audit props (phải về 0 vi phạm)
npm run audit:props

# 2. Kiểm tra test suites variants và primitives
npx vitest run src/lib/__tests__/tone-styles.test.ts
npx vitest run src/components/ui/

# 3. Quét mã nguồn xác minh không còn prop cũ bị bỏ sót
rg -n "tone=\"(muted|error|default|teal|cyan|purple|primary)\"" src/
rg -n "inputSize=|badgeSize=|checkboxSize=" src/
rg -n "variant=\"(outline-(white|green)|dark|elevated|text-(muted|accent))\"" src/

# 4. Kiểm tra build Living Catalog Storybook 8
npm run build-storybook

# 5. Kiểm tra toàn diện hệ thống mã nguồn
npm run type-check
npm run lint
npm test
npm run build
npm run audit:strict
```

---

## 8. Kế hoạch Phục hồi Sự cố (Rollback Plan)
- Nhờ lớp tương thích ngược tạm thời (`console.warn` fallback) được tích hợp trong suốt quá trình triển khai P6-02 và P6-03, mỗi task có thể được hoàn tác độc lập:
  ```bash
  git revert <commit-id-cua-task>
  ```
- Các component và trang chưa migrate vẫn tiếp tục hoạt động bình thường mà không bị crash giao diện.

---

## 9. Bảng Quản trị Rủi ro

| Rủi ro tiềm ẩn | Mức độ | Biện pháp Giảm thiểu & Phòng ngừa |
|---|---|---|
| Gộp các variant Button (`dark`, `elevated`, `outline-*`) gây lệch thị giác | **Trung bình** | Chụp ảnh kiểm chứng trước/sau tại 5 màn hình tiêu biểu; nếu cần độ nổi khối đặc biệt, định nghĩa variant theo vai trò (`secondary-elevated`) thay vì dùng class màu thô. |
| Phạm vi ảnh hưởng lớn dẫn đến bỏ sót nơi gọi component | **Trung bình** | Sử dụng lớp tương thích tạm kết hợp với công cụ `props-migrate.mjs` và lệnh `rg` kiểm tra tự động. |
| Storybook 8 xung đột cấu hình toolchain Vite | **Trung bình** | Sử dụng type react_vite tích hợp tự nhiên với Vite 5.2 hiện có trong `vite.config.ts`. |
| Gãy bài test do thay đổi class DOM sinh ra từ CVA | **Trung bình** | Cập nhật song song các file `*.test.tsx` trong từng task P6-02, tập trung kiểm tra vai trò trợ năng (role, text) thay vì phụ thuộc vào chuỗi class cụ thể. |

---

## 10. Tiêu chuẩn Nghiệm thu Toàn diện Gate Review (Gate 6)
Để vượt qua Gate 6 và chuyển sang Phase 7, dự án phải được tổng nghiệm thu theo **5 Tiêu chí Gate Review chuẩn mở rộng** và các sản phẩm nghiệm thu đặc thù:

1. **Clean Working Tree & Code Quality**: `git status` sạch sẽ 100%, không còn file rác; mã nguồn format chuẩn Prettier, 0 debug log (`STD-CLEAN-001`).
2. **TypeScript & Build Budget**: `npm run type-check` và `npm run build` thành công 100% không có bất kỳ lỗi type nào; Initial JS Bundle $\le 180\text{KB}$ gzip (`PERF-002`).
3. **Test Suites & Oracle**:
   - `npm test` pass 100%.
   - Bài test snapshot Token Oracle giữ nguyên 100% computed values.
   - Toàn bộ test suite của CVA primitives và `tone-styles.test.ts` đều đạt PASS.
4. **Audit Conventions Ratchet**:
   - `npm run audit:props` đạt kết quả 0 vi phạm.
   - Các rule `PROPS_NO_COLOR_PROP`, `PROPS_TONE_ENUM` được chuyển sang chế độ Enforced.
   - `npm run audit:strict` không phát sinh lỗi vi phạm mới.
5. **Visual Smoke, Living Catalog & 12 DoD Verification**:
   - Kiểm tra giao diện các UI primitives trên cả Dark và Light theme.
   - Nghiệm thu thành công Storybook 8 Living Catalog (`npm run storybook`) với 100% stories CSF 3.0 đạt 0 lỗi accessibility addon.
   - 3 Enterprise Layout Archetypes hoạt động trơn tru.
   - Hoàn tất đối soát 12 Tiêu chí Vàng DoD từ Chuyên đề 07.
6. **Nghiệm thu Sản phẩm Đầu ra Đặc thù**:
   - Module [variants.ts](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/lib/variants.ts) và `tone-styles.ts` trở thành nền tảng dùng chung duy nhất.
   - Toàn bộ 10 UI primitives được chuẩn hóa CVA với 100% Spacing Tailwind.
   - Bộ ba Form Primitives (`<Form>`, `<FormField>`, `<SubmitButton>`) được tích hợp chuẩn hóa.
   - Toàn bộ "vỏ non-color" trong `styles/components/*.css` đã được chuyển vào CVA variants; các file CSS này trở thành rỗng hoặc đã sẵn sàng để xóa bỏ hoàn toàn ở Phase 8.
   - Các Semantic Business Badges (`MemberStatusBadge`, `SessionStatusBadge`...) được đưa vào sử dụng rộng rãi trên toàn bộ các trang nghiệp vụ.

> **Chuyển Phase**: Sau khi Gate 6 được người dùng phê duyệt và commit, dự án chính thức bước sang **Phase 7: Tối ưu Độ tương phản & Khả năng Truy cập (Accessibility - WCAG AA)**.

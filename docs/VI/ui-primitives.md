# Kế Hoạch Chuẩn Hóa & Nâng Cấp Hệ Thống UI Primitives (Master Blueprint)

> **Phân hệ áp dụng:** `client/src/components/ui/`  
> **Hình mẫu kiến trúc chuẩn mực:** `Button` (The Gold Standard Blueprint), `Alert`, `Select` (Dual-Engine All-in-One), `Badge`, và `Avatar` (Triple-File Benchmark)  
> **Bộ tiêu chuẩn tích hợp:** 7 Tiêu chí Vàng DoD, 19 Quy tắc Master Frontend [`../../client/FRONTEND_CONVENTIONS.md`](../../client/FRONTEND_CONVENTIONS.md), Kiến Trúc UI Primitives [`../../client/src/components/README.md`](../../client/src/components/README.md), Hệ Thống Semantic Design Tokens [`../../client/src/styles/README.md`](../../client/src/styles/README.md), Vercel Composition Patterns & React 18.3.1 Best Practices.  
> **Phạm vi tổng thể:** Chuẩn hóa toàn bộ **50 UI components còn lại** (loại trừ 15 component chuẩn mực đã hoàn thiện: 5 hình mẫu cốt lõi `Button` - bao gồm `ButtonLink` & `ButtonAnchor`, `Alert`, `Badge`, `Select`, `Combobox`; 1 component đã nâng cấp Triple-File `Avatar`; và 9 primitives bố cục/kiểu chữ mới: `Box`, `Container`, `DescriptionList`, `Flex`, `Grid`, `Heading`, `Image`, `Label`, `Text`).

---

## 1. MỤC TIÊU & TỔNG QUAN CHIẾN LƯỢC

Hệ thống UI RoGym đã xây dựng thành công 15 khuôn mẫu chuẩn mực hàng đầu:

- **`Button`**: Thiết lập kiến trúc Triple-File (`button-utils.ts`, `Button.tsx`, `Button.test.tsx`), CVA đa trục (`variant`, `size`, `tone`, `width`), vùng chạm cảm ứng mobile $\ge 44\text{px}$ qua pseudo-element expander, Dual-API (Shorthand + Compound), tích hợp sẵn `ButtonLink` và `ButtonAnchor`, và giới hạn file size $\le 250$ dòng.
- **`Alert`**: Compound Sub-components (`Alert.Title`, `Alert.Description`, `Alert.Icon`, `Alert.Action`, `Alert.CloseButton`, `Alert.ProgressBar`), tự động suy luận icon theo tone, cơ chế đếm ngược `autoDismiss` kết hợp tạm dừng hover/focus chuẩn WCAG 2.2.1.
- **`Select` / `Combobox`**: Động cơ kép (Radix Select khi không search, Radix Popover khi `searchable={true}`), 8 Compound Sub-components, facade adapter loại bỏ trùng lặp mã nguồn.
- **`Badge`**: Hợp nhất toàn bộ các component phân mảnh từ `shared/`, CVA đa trục kèm Domain Adapter và Status auto-inference.
- **`Avatar`**: Đã đạt chuẩn Triple-File (`avatar-utils.ts`, `Avatar.tsx`, `Avatar.test.tsx`), hashTone tự động theo tên, kích thước đa dạng `xs` - `hero`, tự tính Initials và kiểm soát $\le 250$ dòng (207 dòng).
- **9 Primitives Bố Cục & Kiểu Chữ Mới**: `Box`, `Container`, `DescriptionList`, `Flex`, `Grid`, `Heading`, `Image`, `Label`, `Text` — 100% tuân thủ W3C APG, Web Vitals CLS = 0, CVA và Semantic Tokens 2 lớp.

**Mục tiêu của Kế hoạch này:** Nâng cấp toàn bộ **50 UI components còn lại** đạt cùng đẳng cấp chất lượng kỹ thuật, trợ năng, token và độ tin cậy như `Button`.

```mermaid
graph TD
    subgraph KiếnTrúcChuẩnMực ["Khuôn Mẫu Chuẩn Mực 3 Tệp (Triple-File Architecture)"]
        U["<component>-utils.ts<br/>- CVA Variants (100% Semantic Tokens từ styles/README.md)<br/>- React Context & useComponentContext Hook<br/>- TypeScript Types & Pure Helpers<br/>- Zero Heavy DOM Logic"]
        C["<Component>.tsx<br/>- Root Component (forwardRef + Provider)<br/>- Compound Sub-components (Top-level Module Functions)<br/>- Dual-API: Shorthand Props + Compound Syntax<br/>- Pseudo-element Touch Expander (>= 44px)<br/>- File Size Limit <= 250 dòng vật lý (.tsx)"]
        T["<Component>.test.tsx<br/>- Ma trận Test: Variants x Sizes x Tones x States<br/>- W3C APG Keyboard Navigation & Focus<br/>- ARIA Attributes & Mobile Touch Target<br/>- Code Coverage >= 90%"]
        U -->|"Cung cấp CVA, Context & Types"| C
        C -->|"Kiểm thử hành vi APG & Rendering"| T
    end
```

---

## 2. BẢY TIÊU CHÍ VÀNG NGHIỆM THU (THE 7 GOLDEN DOD RULES)

Mọi component được nâng cấp bắt buộc phải thỏa mãn đầy đủ 7 tiêu chí:

1. **Ranh Giới Tháp Ngữ Nghĩa Semantic (`SEM-HTML-001` - `SEM-HTML-005`):**
   - Tầng primitive là nơi duy nhất được chứa các thẻ tương tác HTML gốc (`<input>`, `<textarea>`, `<button>`, `<select>`).
   - Mọi component đều bọc ngữ nghĩa W3C APG và ARIA attributes đầy đủ (`aria-expanded`, `aria-controls`, `aria-invalid`, `aria-describedby`, `aria-busy`).
2. **100% Semantic Design Tokens Chuẩn Mực (Tuân thủ [`../../client/src/styles/README.md`](../../client/src/styles/README.md)):**
   - **Kỷ luật màu 2 lớp:** Tuyệt đối không dùng mã màu tùy tiện (`bg-white`, `text-black`), không dùng arbitrary Tailwind colors (`bg-[#...]`), không dùng HEX trực tiếp trong JSX/TSX.
   - **Bề mặt (Surfaces):** Chỉ dùng `bg-surface-base`, `bg-surface-card`, `bg-surface-card-hover`, `bg-surface-card-inset`, `bg-surface-sunken`, `bg-surface-elevated`, `bg-surface-overlay`.
   - **Văn bản (Foregrounds):** Chỉ dùng `text-fg-primary`, `text-fg-secondary`, `text-fg-muted`, `text-fg-subtle`, `text-fg-disabled`, `text-fg-on-solid`.
   - **Đường viền & Focus Ring:** Chỉ dùng `border-line-subtle`, `border-line-default`, `border-line-strong`. Tiêu điểm focus **BẮT BUỘC** dùng `ring-focus-ring` hoặc `ring-line-focus` (`var(--color-focus-ring)`); **TUYỆT ĐỐI CẤM** dùng class không thuộc thiết kế như `ring-ring`.
   - **Trạng thái (Statuses 6 vai trò):**
     - Báo lỗi ô nhập liệu: Viền dùng `border-status-danger-border`, chữ/icon dùng `text-status-danger-fg`, focus ring dùng `focus-visible:ring-status-danger-border` (chỉ dùng `border-status-danger-solid` cho solid button/badge).
     - Thành công: `bg-status-success-solid`, `text-status-success-on-solid`, `border-status-success-border`.
     - Cảnh báo: `bg-status-warning-solid`, `border-status-warning-border`.
   - **Thang Z-Index 5 Tầng (`SEM-TOKEN-010`):** `z-base` (0), `z-sticky` (10), `z-dropdown` (20), `z-modal` (50), `z-toast` (100). Cấm magic z-index (`z-[999]`, `z-[9999]`).
   - **Bo góc (Radius Scale):** Đồng bộ `rounded-sm` (6px), `rounded-md` (8px), `rounded-xl` (12px), `rounded-full`.
3. **Kiến Trúc Triple-File, Giới Hạn Tệp $\le 250$ Dòng & Kỷ Luật Import Chống Vòng Lặp:**
   - Mỗi component gồm 3 tệp tách biệt: `<comp>-utils.ts`, `<Comp>.tsx`, `<Comp>.test.tsx`.
   - Với component có nhiều sub-components phức tạp (như `Select`, `FileUpload`, `DatePickerInput`, `Accordion`, `Tabs`), áp dụng mô hình `<comp>-subcomponents.tsx` để bảo đảm **100% tệp component `.tsx` $\le 250$ dòng vật lý** (triệt tiêu cảnh báo `FILE_SIZE_LIMIT`). Các tệp `.ts` helper được module hóa tinh gọn (ngoại trừ barrel file `index.ts`).
   - **Kỷ luật Import nội bộ `ui/` (Chương 2.2 [`../../client/src/components/README.md`](../../client/src/components/README.md)):** Khi một primitive cần tái sử dụng một primitive anh em (ví dụ: `DatePickerInput` dùng `Select`, `SearchToolbar` dùng `SearchInput` và `Button`), **BẮT BUỘC PHẢI import tương đối trực tiếp từ file sibling** (ví dụ: `import { Select } from './Select'`, `import { Button } from './Button'`). **TUYỆT ĐỐI CẤM** import từ barrel `./index` hoặc alias `@/components/ui`, `@/components/ui/Select` trong nội bộ `ui/`.
4. **Dual-API Hoàn Chỉnh & Chuẩn Xác Ref Forwarding:**
   - **Shorthand Props:** Phẳng, trực quan cho các tình huống cơ bản. **BẮT BUỘC `ref` trên root component khi dùng Shorthand phải trỏ thẳng tới phần tử HTML tương tác gốc** (ví dụ: `<Input ref={ref}>` trỏ tới `HTMLInputElement`, `<Textarea ref={ref}>` trỏ tới `HTMLTextAreaElement`). Hỗ trợ thêm prop `containerRef` nếu người tiêu thụ cần truy cập thẻ `<div>` bao bọc.
   - **Compound Sub-components:** Đầy đủ các phần tử con để tùy biến layout tự do. Root component đóng vai trò Provider (hoặc `<Component.Container>`), còn `<Component.Field ref={ref}>` nhận ref của phần tử HTML gốc.
   - **Top-level Definition (`rerender-no-inline-components`):** 100% Compound Sub-components (`Input.Field`, `Input.ClearButton`, `Checkbox.Indicator`, `Switch.Control`, `Switch.Thumb`) phải được định nghĩa ở cấp độ module (top-level functions), tuyệt đối không định nghĩa bên trong hàm render của component cha.
   - **Conditional Rendering Tường Minh (`rendering-conditional-render`):** Luôn dùng `{condition ? <Component /> : null}`, cấm dùng falsy leakage `{count && <Component />}`.
   - **CVA Multi-Axis Variants:** Thay thế các boolean props phân mảnh (`fullWidth`, `mobileFull`, `checkboxSize`, `switchSize`) bằng Explicit CVA Variants (`width="full"`, `size="md"`).
5. **Trợ Năng W3C APG, Tích Hợp `<FormField>` & Dự Phòng Nhãn Độc Lập:**
   - Tự động liên kết ngữ cảnh `useFormField()`: Nhận diện `id`, `name`, `aria-describedby` (`errorId` hoặc `hintId`), `aria-invalid`, `disabled`, `required`.
   - **Triệt tiêu cảnh báo `FORMS_LABEL_ASSOC`:** Khi component nhập liệu (`Input`, `SearchInput`, `Select`, `DatePickerInput`) được sử dụng đứng độc lập ngoài `<FormField>`, nếu không được truyền `id` hoặc `aria-label`, component phải tự động gán nhãn dự phòng hợp lệ (ví dụ: `aria-label={placeholder ?? 'Tìm kiếm'}`).
   - Hỗ trợ điều hướng bàn phím đầy đủ (`Enter`, `Space`, `ArrowUp`/`ArrowDown`, `Home`/`End`, `Escape`).
6. **Mobile Touch Target $\ge 44\text{px}$ Không Biến Dạng (LINE LIFF & WCAG 2.5.8):**
   - Form controls kích thước mặc định (`size="md"`) duy trì độ cao chuẩn `h-11 min-h-[44px]` để đảm bảo vùng chạm tự nhiên trên thiết bị cảm ứng, không gây co giật layout của các form sẵn có.
   - Áp dụng lớp phủ vô hình (Pseudo-element Hit Expander `after:content-[''] after:absolute after:left-1/2 after:top-1/2 after:-translate-x-1/2 after:-translate-y-1/2 after:min-h-[44px] after:min-w-[44px] after:w-full after:h-full sm:after:hidden`) trên toàn bộ các thành phần tương tác nhỏ (nút xóa `ClearButton`, nút hiện mật khẩu `PasswordToggle`, nút stepper tăng/giảm, ô checkbox, cần gạt switch, nút radio, tab trigger, nút xóa chip/tag).
7. **Bộ Kiểm Thử Định Lượng Vitest $\ge 90\%$ Coverage:**
   - Bao phủ 100% ma trận biến thể, trạng thái loading/disabled, tương tác bàn phím APG.
   - Vượt qua `npm run audit:strict` với **0 lỗi ERROR** và không làm tăng bất kỳ cảnh báo WARN nào so với baseline.
   - Vượt qua `npm run verify:docs` với **0 warnings**.
   - Vượt qua `npm run type-check` và `npm run build`.

---

## 3. LỘ TRÌNH 4 TIERS TOÀN DIỆN CHO 50 UI COMPONENTS

```mermaid
graph TD
    subgraph Roadmap4Tiers ["Lộ Trình Phân Kỳ 4 Tiers Theo Tầng Chức Năng (50 Components)"]
        Tier1["Tier 1: Core Form Controls & Inputs (12 Components)<br/>Input, Textarea, Checkbox, Switch, RadioGroup, NumberInput,<br/>OtpInput, TagInput, SearchInput, FileUpload, DatePickerInput, DateTimePickerInput"]
        Tier2["Tier 2: Structural Overlays & Heavy Containers (9 Components)<br/>Modal, Sheet, DropdownMenu, Popover, Tooltip,<br/>Card, Accordion, Tabs, ConfirmDialog"]
        Tier3["Tier 3: Selectors, Navigation & Feedback States (15 Components)<br/>Chip, SegmentedControl, Stepper, Pagination, Breadcrumb,<br/>BackButton, SubmitButton, ProgressBar, Skeleton, EmptyState,<br/>StatCard, ThemeToggle, ThemeSegmentedControl, LanguageSwitcher, StatusBadge"]
        Tier4["Tier 4: Data Tables, Toolbars, Layout & Specialized UI (14 Components)<br/>Table, ResponsiveTable, VirtualDataTable, TimeSlotPicker,<br/>Icon, LineIcon, SanitizedHTML, PageUI, SearchToolbar,<br/>FilterBar, FilterDropdown, Form, FormField, Separator"]
    end
    Tier1 -->|"Xương sống biểu mẫu"| Tier2
    Tier2 -->|"Khung chứa & Hộp thoại"| Tier3
    Tier3 -->|"Điều hướng & Phản hồi"| Tier4
```

### Bảng Kê Khai 50 Components Theo 4 Tiers & Số Dòng Vật Lý Thực Tế:

| Tier | Component | Dòng hiện tại | File Utils | File Test | Trọng tâm chuẩn hóa theo hình mẫu Button |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **Tier 1** | `Input` | 221 | ✅ | ✅ | CVA width `auto`\|`full`\|`mobile-full`, xóa `select-none`, giữ `min-h-[44px]` (h-11), Compound Sub-components (`Field`, `LeadingVisual`, `TrailingAction`, `PasswordToggle`, `ClearButton`), shorthand `ref` trỏ HTMLInputElement, touch expander $\ge 44\text{px}$. |
| **Tier 1** | `Textarea` | 67 | ✅ | ✅ | CVA variants `resize` & `width`, token `ring-focus-ring`, Compound Sub-components (`Field`, `Counter`, `HelperText`), shorthand `ref` trỏ HTMLTextAreaElement, `useFormField` auto-bind. |
| **Tier 1** | `Checkbox` | 97 | ✅ | ❌ **Thiếu test** | Viết `Checkbox.test.tsx` ($\ge 90\%$), CVA `size` (`sm`, `md`, `lg`), token `ring-focus-ring`, thẻ `<label>` bọc native input sr-only, Compound Sub-components (`Indicator`, `Label`, `Description`, `Error`), touch target $\ge 44\text{px}$. |
| **Tier 1** | `Switch` | 114 | ✅ | ❌ **Thiếu test** | Viết `Switch.test.tsx` ($\ge 90\%$), CVA `size`, role="switch", token `ring-focus-ring`, thẻ `<label>` bọc native input sr-only, Compound Sub-components (`Control`, `Thumb`, `Indicator`, `Label`, `Description`), touch target $\ge 44\text{px}$. |
| **Tier 1** | `RadioGroup` | 111 | ❌ | ✅ | Tạo `radio-group-utils.ts`, W3C APG Arrow Navigation, token `ring-focus-ring`, Compound Sub-components (`Item`, `Indicator`, `Label`, `Description`), touch target $\ge 44\text{px}$. |
| **Tier 1** | `NumberInput` | 177 | ❌ | ✅ | Tạo `number-input-utils.ts`, Compound Sub-components (`Field`, `IncrementButton`, `DecrementButton`), touch expander trên nút stepper, điều khiển phím ArrowUp/ArrowDown. |
| **Tier 1** | `OtpInput` | 150 | ❌ | ✅ | Tạo `otp-input-utils.ts`, Compound Sub-components (`Slot`, `Separator`), touch expander cho từng slot, paste handler tự động điền. |
| **Tier 1** | `TagInput` | 132 | ❌ | ✅ | Tạo `tag-input-utils.ts`, Compound Sub-components (`List`, `Tag`, `Field`, `RemoveButton`), touch expander trên nút xóa tag. |
| **Tier 1** | `SearchInput` | 199 | ❌ | ❌ **Thiếu test** | Tạo `search-input-utils.ts` & `SearchInput.test.tsx` ($\ge 90\%$), auto `aria-label` fallback triệt tiêu `FORMS_LABEL_ASSOC`, Compound Sub-components (`Field`, `Icon`, `ClearButton`, `Spinner`), touch expander. |
| **Tier 1** | `FileUpload` | 241 | ❌ | ✅ | Tách `file-upload-utils.ts` và `file-upload-subcomponents.tsx`, duy trì `FileUpload.tsx` $\le 180$ dòng an toàn, Compound Sub-components (`Dropzone`, `Preview`, `ProgressBar`, `RemoveButton`). |
| **Tier 1** | `DatePickerInput` | 289 | ❌ | ❌ **Thiếu test** | **Vượt 250 dòng (289 dòng)**. Tách `date-picker-utils.ts`, sửa alias thành relative `import { Select } from './Select'`, viết `DatePickerInput.test.tsx` ($\ge 90\%$), Compound Sub-components (`Trigger`, `Calendar`, `ClearButton`). |
| **Tier 1** | `DateTimePickerInput` | 254 | ❌ | ❌ **Thiếu test** | **Vượt 250 dòng (254 dòng)**. Tái sử dụng `date-picker-utils.ts`, sửa alias thành relative `import { Select } from './Select'`, viết `DateTimePickerInput.test.tsx`, Compound Sub-components (`DateSection`, `TimeSection`). |
| **Tier 2** | `Modal` | 138 | ❌ | ✅ | Tạo `modal-utils.ts`, Compound (`Overlay`, `Content`, `Header`, `Title`, `Description`, `Body`, `Footer`, `CloseButton`), W3C APG Focus Trap, `z-modal` (50). |
| **Tier 2** | `Sheet` | 141 | ❌ | ✅ | Tạo `sheet-utils.ts`, Compound (`Overlay`, `Content`, `Header`, `Title`, `Body`, `Footer`, `CloseButton`), CVA side variants (`left`, `right`, `top`, `bottom`), `z-modal`. |
| **Tier 2** | `DropdownMenu` | 177 | ❌ | ✅ | Tạo `dropdown-menu-utils.ts`, Compound (`Trigger`, `Content`, `Item`, `Group`, `Label`, `Separator`), Radix APG navigation, `z-dropdown` (20). |
| **Tier 2** | `Popover` | 36 | ❌ | ✅ | Tạo `popover-utils.ts`, Compound (`Trigger`, `Content`, `CloseButton`), CVA align/side, `z-dropdown` (20). |
| **Tier 2** | `Tooltip` | 78 | ❌ | ✅ | Tạo `tooltip-utils.ts`, Compound (`Trigger`, `Content`), delayDuration, CVA animations, `z-dropdown`. |
| **Tier 2** | `Card` | 160 | ✅ | ✅ | Đồng bộ Compound từ `card-subcomponents.tsx` và `card-addons.tsx`, CVA multi-axis (`variant`, `tone`, `padding`). |
| **Tier 2** | `Accordion` | 345 | ❌ | ✅ | **Vượt 250 dòng (345 dòng)**. Tách `accordion-utils.ts` và `accordion-subcomponents.tsx`, đưa `Accordion.tsx` về $\le 220$ dòng, xóa 1 cảnh báo `FILE_SIZE_LIMIT`, Compound (`Item`, `Trigger`, `Content`). |
| **Tier 2** | `Tabs` | 334 | ❌ | ✅ | **Vượt 250 dòng (334 dòng)**. Tách `tabs-utils.ts` và `tabs-subcomponents.tsx`, đưa `Tabs.tsx` về $\le 220$ dòng, xóa 1 cảnh báo `FILE_SIZE_LIMIT`, Compound (`List`, `Trigger`, `Content`), touch expander $\ge 44\text{px}$. |
| **Tier 2** | `ConfirmDialog` | 88 | ❌ | ✅ | Tạo `confirm-dialog-utils.ts`, Compound Sub-components bọc `Modal` và `Button`, APG role="alertdialog". |
| **Tier 3** | `Chip` | 105 | ✅ | ✅ | Compound Sub-components (`Icon`, `Label`, `RemoveButton`), touch expander $\ge 44\text{px}$, CVA variants. |
| **Tier 3** | `SegmentedControl` | 108 | ❌ | ✅ | Tạo `segmented-control-utils.ts`, Compound (`Item`), touch expander $\ge 44\text{px}$. |
| **Tier 3** | `Stepper` | 233 | ❌ | ✅ | Triệt tiêu cảnh báo `NO_UNSTABLE_KEY` (thay `step.id ?? idx` bằng key bền vững), tạo `stepper-utils.ts`, Compound (`Step`, `Indicator`, `Title`, `Description`). |
| **Tier 3** | `Pagination` | 128 | ❌ | ❌ **Thiếu test** | Tạo `pagination-utils.ts` & `Pagination.test.tsx` ($\ge 90\%$), Compound (`Prev`, `Next`, `Page`, `Ellipsis`), touch expander. |
| **Tier 3** | `Breadcrumb` | 124 | ❌ | ✅ | Tạo `breadcrumb-utils.ts`, Compound (`List`, `Item`, `Link`, `Page`, `Separator`). |
| **Tier 3** | `BackButton` | 58 | ❌ | ✅ | Chuẩn hóa Wrapper quanh `Button`, Compound (`BackButton.Icon`, `BackButton.Text`), touch expander. |
| **Tier 3** | `SubmitButton` | 31 | ❌ | ✅ | Tích hợp Context trạng thái Form, tự động disable/spinner khi form submitting. |
| **Tier 3** | `ProgressBar` | 113 | ✅ | ✅ | Compound Sub-components (`Track`, `Indicator`, `Label`, `Value`), GPU-accelerated transition. |
| **Tier 3** | `Skeleton` | 135 | ❌ | ✅ | Tạo `skeleton-utils.ts`, CVA variants (`text`, `circular`, `rectangular`, `card`), GPU pulse. |
| **Tier 3** | `EmptyState` | 123 | ❌ | ✅ | Tạo `empty-state-utils.ts`, Compound (`Icon`, `Title`, `Description`, `Action`). |
| **Tier 3** | `StatCard` | 110 | ❌ | ✅ | Tạo `stat-card-utils.ts`, Compound (`Icon`, `Label`, `Value`, `Trend`, `Description`). |
| **Tier 3** | `ThemeToggle` | 51 | ❌ | ✅ | Tạo `theme-toggle-utils.ts`, touch expander $\ge 44\text{px}$, SVG rotation. |
| **Tier 3** | `ThemeSegmentedControl` | 88 | ❌ | ✅ | Chuẩn hóa CVA và touch expander $\ge 44\text{px}$. |
| **Tier 3** | `LanguageSwitcher` | 31 | ❌ | ❌ **Thiếu test** | Tạo `LanguageSwitcher.test.tsx`, dropdown chọn ngôn ngữ qua `Select`. |
| **Tier 3** | `StatusBadge` | 52 | ❌ | ❌ **Thiếu test** | Viết `StatusBadge.test.tsx`, duy trì vai trò Semantic Facade Adapter an toàn bọc `Badge`. |
| **Tier 4** | `Table` | 157 | ✅ | ✅ | Compound Sub-components (`Header`, `Body`, `Row`, `Head`, `Cell`, `Caption`, `Empty`). |
| **Tier 4** | `ResponsiveTable` | 160 | ❌ | ❌ **Thiếu test** | Viết `ResponsiveTable.test.tsx`, composition bọc `Table` và `Card`. |
| **Tier 4** | `VirtualDataTable` | 139 | ❌ | ✅ | Tạo `virtual-data-table-utils.ts`, tối ưu hóa TanStack Virtual windowing. |
| **Tier 4** | `TimeSlotPicker` | 147 | ❌ | ✅ | Triệt tiêu cảnh báo `NO_UNSTABLE_KEY`, tạo `time-slot-picker-utils.ts`, touch expander $\ge 44\text{px}$. |
| **Tier 4** | `Icon` | 78 | ❌ | ✅ | Tạo `icon-utils.ts`, CVA size/tone mapping cho Lucide SVG. |
| **Tier 4** | `LineIcon` | 94 | ❌ | ✅ | Tạo `line-icon-utils.ts`, CVA size/tone mapping cho LINE SVG. |
| **Tier 4** | `SanitizedHTML` | 49 | ❌ | ✅ | Tạo `sanitized-html-utils.ts`, DOMPurify strict config. |
| **Tier 4** | `PageUI` | 104 | ❌ | ✅ | Compound (`Header`, `Title`, `Description`, `Action`, `Content`). |
| **Tier 4** | `SearchToolbar` | 129 | ❌ | ❌ **Thiếu test** | Viết `SearchToolbar.test.tsx`, composition bọc `SearchInput` và `Button`. |
| **Tier 4** | `FilterBar` | 111 | ❌ | ✅ | Tạo `filter-bar-utils.ts`, composition bọc `Chip` và `Button`. |
| **Tier 4** | `FilterDropdown` | 119 | ❌ | ❌ **Thiếu test** | Viết `FilterDropdown.test.tsx`, composition bọc `DropdownMenu` hoặc `Select`. |
| **Tier 4** | `Form` | 117 | ❌ | ✅ | Tạo `form-utils.ts`, context quản lý trạng thái form. |
| **Tier 4** | `FormField` | 109 | ✅ | ✅ | Hoàn thiện liên kết nhãn bắt buộc theo quy tắc `FORMS_LABEL_ASSOC`. |
| **Tier 4** | `Separator` | 46 | ❌ | ✅ | Tạo `separator-utils.ts`, hỗ trợ `orientation` ngang/dọc, nhãn `label`, CVA tokens. |

---

## 4. ĐẶC TẢ KỸ THUẬT CHI TIẾT 100% CHO TIER 1 (12 FORM INPUTS & CONTROLS)

Tier 1 được chia thành 2 Sub-batches thực thi:

- **Sub-batch 1A (6 Core Text & Selection Inputs):** `Input`, `Textarea`, `Checkbox`, `Switch`, `RadioGroup`, `NumberInput`.
- **Sub-batch 1B (6 Complex, Heavy & Specialized Inputs):** `OtpInput`, `TagInput`, `SearchInput`, `FileUpload`, `DatePickerInput`, `DateTimePickerInput`.

---

### 4.1 `Input` (Sub-batch 1A)

#### Phân Tách Tệp:

- `client/src/components/ui/input-utils.ts` ($\le 150$ dòng)
- `client/src/components/ui/Input.tsx` ($\le 220$ dòng)
- `client/src/components/ui/Input.test.tsx` ($\ge 90\%$ coverage)

#### TypeScript Types & Context (`input-utils.ts`):

```typescript
import { createContext, useContext, type ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";

export type InputSize = "sm" | "md" | "lg";
export type InputTone = "neutral" | "danger";
export type InputWidth = "auto" | "full" | "mobile-full";

// Lưu ý: Tuyệt đối KHÔNG gắn class 'select-none' trên container để đảm bảo người dùng bôi đen văn bản tự nhiên.
// Size 'md' bắt buộc giữ h-11 min-h-[44px] theo chuẩn chạm LINE LIFF WCAG 2.5.8.
export const inputContainerVariants = cva(
  [
    "relative flex items-center transition-all duration-150",
    "bg-surface-card border rounded-xl text-fg-primary",
    "focus-within:ring-2 focus-within:ring-offset-1",
  ],
  {
    variants: {
      tone: {
        neutral:
          "border-line-subtle focus-within:border-action-primary focus-within:ring-focus-ring",
        danger:
          "border-status-danger-border text-status-danger-fg focus-within:ring-status-danger-border",
      },
      size: {
        sm: "h-9 px-2.5 text-xs gap-1.5 min-h-[36px]",
        md: "h-11 px-3.5 text-sm gap-2.5 min-h-[44px]",
        lg: "h-13 px-4 text-base gap-3 min-h-[50px]",
      },
      width: {
        auto: "w-auto inline-flex",
        full: "w-full flex",
        "mobile-full": "w-full sm:w-auto flex sm:inline-flex",
      },
      disabled: {
        true: "opacity-50 pointer-events-none bg-surface-sunken cursor-not-allowed",
        false: "",
      },
    },
    defaultVariants: {
      tone: "neutral",
      size: "md",
      width: "full",
      disabled: false,
    },
  },
);

export const inputFieldVariants = cva(
  "w-full bg-transparent border-0 p-0 text-inherit placeholder:text-fg-muted outline-hidden focus:outline-hidden disabled:cursor-not-allowed",
);

export interface InputContextValue {
  size: InputSize;
  tone: InputTone;
  disabled: boolean;
  id?: string;
  name?: string;
  hasError: boolean;
  ariaDescribedBy?: string;
  ariaInvalid?: boolean;
}

export const InputContext = createContext<InputContextValue | null>(null);
export const useInputContext = () => useContext(InputContext);
```

#### Dual-API Implementation (`Input.tsx`):

- **Shorthand Props Adapter (Bảo tồn tương thích 100%):**
  - **Ref Forwarding:** Khi dùng Shorthand (không có `children`), `ref` được chuyển tiếp thẳng đến thẻ `<input>` gốc (`HTMLInputElement`). Cung cấp prop `containerRef` nếu người dùng muốn tham chiếu đến thẻ `<div>` bao bọc.
  - Hỗ trợ đầy đủ: `value`, `onChange`, `placeholder`, `leftIcon`, `leadingIcon`, `rightIcon`, `trailingIcon`, `clearable`, `onClear`, `showPasswordToggle`, `loading`, `error`, `width` (tương thích `fullWidth`/`mobileFull`), `size` (tương thích `inputSize`).
  - **Dự phòng nhãn độc lập (`FORMS_LABEL_ASSOC`):** Nếu `id` và `aria-label` đều không được truyền khi đứng ngoài `<FormField>`, tự động gán `aria-label={placeholder ?? 'Nhập văn bản'}`.
- **Compound Sub-components (Top-level Module Functions):**
  - `<Input.Field>`: Native input element, forwardRef tới `HTMLInputElement`.
  - `<Input.LeadingVisual>`: Prefix icon hoặc container hiển thị bên trái.
  - `<Input.TrailingAction>`: Action button bên phải (touch target `after:min-h-[44px] after:min-w-[44px]`).
  - `<Input.PasswordToggle>`: Tự động quản lý state hiện/ẩn mật khẩu và icon `Eye`/`EyeOff`.
  - `<Input.ClearButton onClick={onClear}>`: Nút xóa nhanh nội dung có touch target $\ge 44\text{px}$.
  - `<Input.Spinner>`: Loading spinner tự động.
- **Touch Target Expander CSS:**
  - Nút con: `className="relative flex items-center justify-center p-1.5 text-fg-muted hover:text-fg-primary cursor-pointer after:content-[''] after:absolute after:left-1/2 after:top-1/2 after:-translate-x-1/2 after:-translate-y-1/2 after:min-h-[44px] after:min-w-[44px] after:w-full after:h-full sm:after:hidden"`

#### Ma Trận Vitest (`Input.test.tsx`):

- Render đúng cả dạng Shorthand lẫn Compound.
- Shorthand `ref` trỏ chính xác vào `HTMLInputElement` và gọi được `.focus()`.
- Tự động nhận diện props từ `useFormField()`.
- Chuyển đổi password toggle (click chuyển `type="text"`, icon đổi từ `Eye` sang `EyeOff`).
- Nút ClearButton kích hoạt callback `onClear`.
- Kiểm tra `aria-invalid="true"` và `aria-describedby` khi có lỗi.
- Kiểm tra pseudo-element touch expander trên `TrailingAction` và `PasswordToggle`.

---

### 4.2 `Textarea` (Sub-batch 1A)

#### Phân Tách Tệp:

- `client/src/components/ui/textarea-utils.ts` ($\le 100$ dòng)
- `client/src/components/ui/Textarea.tsx` ($\le 150$ dòng)
- `client/src/components/ui/Textarea.test.tsx` ($\ge 90\%$ coverage)

#### TypeScript Types & CVA (`textarea-utils.ts`):

```typescript
import { createContext, useContext, type ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";

export type TextareaSize = "sm" | "md" | "lg";
export type TextareaTone = "neutral" | "danger";
export type TextareaResize = "none" | "vertical" | "horizontal" | "both";
export type TextareaWidth = "auto" | "full";

export const textareaVariants = cva(
  [
    "w-full bg-surface-card border rounded-xl text-fg-primary placeholder:text-fg-muted",
    "transition-all duration-150 outline-hidden",
    "focus-visible:ring-2 focus-visible:ring-offset-1",
    "disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-surface-sunken",
  ],
  {
    variants: {
      tone: {
        neutral:
          "border-line-subtle focus-visible:border-action-primary focus-visible:ring-focus-ring",
        danger:
          "border-status-danger-border text-status-danger-fg focus-visible:ring-status-danger-border",
      },
      size: {
        sm: "p-2.5 text-xs min-h-[64px]",
        md: "p-3.5 text-sm min-h-[88px]",
        lg: "p-4 text-base min-h-[120px]",
      },
      resize: {
        none: "resize-none",
        vertical: "resize-y",
        horizontal: "resize-x",
        both: "resize",
      },
      width: {
        auto: "w-auto",
        full: "w-full",
      },
    },
    defaultVariants: {
      tone: "neutral",
      size: "md",
      resize: "vertical",
      width: "full",
    },
  },
);

export interface TextareaContextValue {
  size: TextareaSize;
  tone: TextareaTone;
  disabled: boolean;
  hasError: boolean;
  id?: string;
  currentLength?: number;
  maxLength?: number;
}

export const TextareaContext = createContext<TextareaContextValue | null>(null);
export const useTextareaContext = () => useContext(TextareaContext);
```

#### Dual-API Implementation (`Textarea.tsx`):

- **Shorthand Props:** Hỗ trợ trực tiếp `ref` trỏ tới `HTMLTextAreaElement`, `rows`, `placeholder`, `error`, `maxLength`, `showCount`, `helperText`, `value`, `onChange`.
- **Compound Sub-components:** `<Textarea.Field>`, `<Textarea.Counter max={number}>` (`45/200`), `<Textarea.HelperText>`.

---

### 4.3 `Checkbox` (Sub-batch 1A)

#### Phân Tách Tệp:

- `client/src/components/ui/checkbox-utils.ts` ($\le 120$ dòng)
- `client/src/components/ui/Checkbox.tsx` ($\le 160$ dòng)
- `client/src/components/ui/Checkbox.test.tsx` (Tạo mới, coverage $\ge 90\%$)

#### TypeScript Types & CVA (`checkbox-utils.ts`):

```typescript
import { createContext, useContext, type ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";

export type CheckboxSize = "sm" | "md" | "lg";
export type CheckboxTone = "accent" | "danger" | "neutral";

export const checkboxBoxVariants = cva(
  [
    "relative flex items-center justify-center shrink-0 rounded-md border transition-all duration-150",
    "peer-focus-visible:ring-2 peer-focus-visible:ring-focus-ring peer-focus-visible:ring-offset-1",
    // Mobile Touch Target Expander >= 44x44px trên mobile
    'after:content-[""] after:absolute after:left-1/2 after:top-1/2 after:-translate-x-1/2 after:-translate-y-1/2',
    "after:min-h-[44px] after:min-w-[44px] after:w-full after:h-full sm:after:hidden",
  ],
  {
    variants: {
      size: {
        sm: "h-4 w-4",
        md: "h-5 w-5",
        lg: "h-6 w-6",
      },
      checked: {
        true: "bg-action-primary border-action-primary text-action-primary-fg",
        false:
          "bg-surface-card border-line-subtle text-transparent hover:border-line-strong",
      },
      tone: {
        accent: "",
        danger:
          "bg-status-danger-solid border-status-danger-solid text-status-danger-on-solid",
        neutral: "bg-fg-primary border-fg-primary text-surface-card",
      },
      disabled: {
        true: "opacity-50 cursor-not-allowed bg-surface-sunken border-line-subtle",
        false: "cursor-pointer",
      },
    },
    defaultVariants: {
      size: "md",
      checked: false,
      tone: "accent",
      disabled: false,
    },
  },
);

export interface CheckboxContextValue {
  size: CheckboxSize;
  tone: CheckboxTone;
  checked: boolean;
  disabled: boolean;
  hasError: boolean;
  id?: string;
}

export const CheckboxContext = createContext<CheckboxContextValue | null>(null);
export const useCheckboxContext = () => useContext(CheckboxContext);
```

#### Dual-API Implementation (`Checkbox.tsx`):

- **Đóng gói nhấp chuột chuẩn Semantic:** Thẻ bọc ngoài là `<label htmlFor={id} className="group inline-flex min-h-[44px] items-start gap-3 select-none py-1.5 touch-manipulation">` chứa thẻ ẩn `<input type="checkbox" ref={ref} className="peer sr-only" />`. Nhờ vậy, người dùng click vào nhãn hay ô check đều tương tác mượt mà và tương thích 100% submit form native.
- **Shorthand Props:** `<Checkbox label="Nhớ mật khẩu" checked={val} onChange={setVal} size="md" error={err} />`.
- **Compound Sub-components:**
  - `<Checkbox.Indicator />`: Render ô check kèm icon Lucide `Check` có touch expander $\ge 44\text{px}$.
  - `<Checkbox.Label />`: Text label tự động nhận diện.
  - `<Checkbox.Description />`: Chú thích text xám nhạt (`text-fg-secondary`) bên dưới.
  - `<Checkbox.Error />`: Thông báo lỗi inline màu đỏ (`text-status-danger-fg`).
- **Tương thích ngược:** Tự động ánh xạ `checkboxSize` sang `size`.

---

### 4.4 `Switch` (Sub-batch 1A)

#### Phân Tách Tệp:

- `client/src/components/ui/switch-utils.ts` ($\le 120$ dòng)
- `client/src/components/ui/Switch.tsx` ($\le 160$ dòng)
- `client/src/components/ui/Switch.test.tsx` (Tạo mới, coverage $\ge 90\%$)

#### TypeScript Types & CVA (`switch-utils.ts`):

```typescript
import { createContext, useContext, type ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";

export type SwitchSize = "sm" | "md" | "lg";
export type SwitchTone = "accent" | "success" | "neutral";

export const switchTrackVariants = cva(
  [
    "relative inline-flex shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-in-out",
    "peer-focus-visible:ring-2 peer-focus-visible:ring-focus-ring peer-focus-visible:ring-offset-1 select-none",
    'after:content-[""] after:absolute after:left-1/2 after:top-1/2 after:-translate-x-1/2 after:-translate-y-1/2',
    "after:min-h-[44px] after:min-w-[44px] after:w-full after:h-full sm:after:hidden",
  ],
  {
    variants: {
      size: {
        sm: "h-5 w-9 p-0.5",
        md: "h-6 w-11 p-0.5",
        lg: "h-7 w-14 p-1",
      },
      checked: {
        true: "bg-action-primary",
        false: "bg-surface-sunken border border-line-subtle",
      },
      disabled: {
        true: "opacity-50 cursor-not-allowed pointer-events-none",
        false: "cursor-pointer",
      },
    },
    defaultVariants: {
      size: "md",
      checked: false,
      disabled: false,
    },
  },
);

export const switchThumbVariants = cva(
  "pointer-events-none inline-block rounded-full bg-fg-on-solid shadow-xs transform ring-0 transition duration-200 ease-in-out",
  {
    variants: {
      size: {
        sm: "h-4 w-4",
        md: "h-5 w-5",
        lg: "h-5 w-5",
      },
      checked: {
        sm: "translate-x-4",
        md: "translate-x-5",
        lg: "translate-x-7",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

export interface SwitchContextValue {
  size: SwitchSize;
  tone: SwitchTone;
  checked: boolean;
  disabled: boolean;
  loading: boolean;
  id?: string;
}

export const SwitchContext = createContext<SwitchContextValue | null>(null);
export const useSwitchContext = () => useContext(SwitchContext);
```

#### Dual-API Implementation (`Switch.tsx`):

- **Đóng gói ngữ nghĩa trực quan:** Thẻ bọc ngoài là `<label htmlFor={id} className="group inline-flex min-h-[44px] items-center gap-3 select-none py-1.5 touch-manipulation">` chứa `<input type="checkbox" role="switch" ref={ref} className="peer sr-only" />`.
- **Shorthand Props:** `<Switch label="Nhận thông báo email" checked={checked} onChange={setChecked} />`
- **Compound Sub-components (Phân cấp tường minh):**
  - `<Switch.Control>` (hoặc `<Switch.Track>`): Render rãnh trượt bọc `<Switch.Thumb />`.
  - `<Switch.Thumb>`: Nút tròn di chuyển (tích hợp mini spinner loading khi `loading={true}`).
  - `<Switch.Indicator>`: Tiện ích gom sẵn Track + Thumb cho trường hợp không cần tùy biến sâu rãnh trượt.
  - `<Switch.Label>`: Nhãn tiêu đề.
  - `<Switch.Description>`: Dòng mô tả hướng dẫn phụ (`text-fg-secondary`).
- **Tương thích ngược:** Tự động ánh xạ `switchSize` sang `size`.

---

### 4.5 `RadioGroup` (Sub-batch 1A)

#### Phân Tách Tệp:

- `client/src/components/ui/radio-group-utils.ts` ($\le 120$ dòng)
- `client/src/components/ui/RadioGroup.tsx` ($\le 180$ dòng)
- `client/src/components/ui/RadioGroup.test.tsx` (Mở rộng, coverage $\ge 90\%$)

#### TypeScript Types & CVA (`radio-group-utils.ts`):

```typescript
import { createContext, useContext, type ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";

export type RadioSize = "sm" | "md" | "lg";
export type RadioOrientation = "vertical" | "horizontal";

export const radioIndicatorVariants = cva(
  [
    "relative flex items-center justify-center shrink-0 rounded-full border transition-all duration-150",
    "peer-focus-visible:ring-2 peer-focus-visible:ring-focus-ring peer-focus-visible:ring-offset-1",
    'after:content-[""] after:absolute after:left-1/2 after:top-1/2 after:-translate-x-1/2 after:-translate-y-1/2',
    "after:min-h-[44px] after:min-w-[44px] after:w-full after:h-full sm:after:hidden",
  ],
  {
    variants: {
      size: {
        sm: "h-4 w-4",
        md: "h-5 w-5",
        lg: "h-6 w-6",
      },
      checked: {
        true: "border-action-primary text-action-primary bg-action-primary/10",
        false: "border-line-subtle bg-surface-card hover:border-line-strong",
      },
      disabled: {
        true: "opacity-50 cursor-not-allowed bg-surface-sunken",
        false: "cursor-pointer",
      },
    },
    defaultVariants: {
      size: "md",
      checked: false,
      disabled: false,
    },
  },
);

export interface RadioGroupContextValue {
  name: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  size: RadioSize;
}

export const RadioGroupContext = createContext<RadioGroupContextValue | null>(
  null,
);
export const useRadioGroupContext = () => useContext(RadioGroupContext);
```

#### Dual-API Implementation (`RadioGroup.tsx`):

- W3C APG Keyboard Navigation: Bấm phím mũi tên `ArrowDown` / `ArrowRight` chuyển lựa chọn kế tiếp, `ArrowUp` / `ArrowLeft` chuyển lùi lựa chọn, tự động gán `tabIndex={0}` trên item đang được chọn và `tabIndex={-1}` trên các item khác.
- Compound Sub-components: `<RadioGroup>`, `<RadioGroup.Item value="...">`, `<RadioGroup.Indicator />`, `<RadioGroup.Label />`, `<RadioGroup.Description />`.

---

### 4.6 `NumberInput` (Sub-batch 1A)

#### Phân Tách Tệp:

- `client/src/components/ui/number-input-utils.ts` ($\le 120$ dòng)
- `client/src/components/ui/NumberInput.tsx` ($\le 180$ dòng)
- `client/src/components/ui/NumberInput.test.tsx` (Mở rộng, coverage $\ge 90\%$)

#### TypeScript Types & CVA (`number-input-utils.ts`):

```typescript
import { createContext, useContext, type ReactNode } from "react";
import { cva } from "class-variance-authority";

export type NumberInputSize = "sm" | "md" | "lg";

export const numberStepperButtonVariants = cva(
  [
    "relative flex items-center justify-center shrink-0 text-fg-secondary hover:text-fg-primary",
    "bg-surface-sunken hover:bg-surface-elevated active:bg-surface-card transition-colors",
    "disabled:opacity-40 disabled:pointer-events-none cursor-pointer",
    'after:content-[""] after:absolute after:left-1/2 after:top-1/2 after:-translate-x-1/2 after:-translate-y-1/2',
    "after:min-h-[44px] after:min-w-[44px] after:w-full after:h-full sm:after:hidden",
  ],
  {
    variants: {
      size: {
        sm: "h-9 w-9 text-xs",
        md: "h-11 w-11 text-sm",
        lg: "h-13 w-13 text-base",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

export interface NumberInputContextValue {
  value: number;
  min?: number;
  max?: number;
  step: number;
  disabled: boolean;
  size: NumberInputSize;
  onIncrement: () => void;
  onDecrement: () => void;
}

export const NumberInputContext =
  createContext<NumberInputContextValue | null>(null);
export const useNumberInputContext = () => useContext(NumberInputContext);
```

#### Dual-API Implementation (`NumberInput.tsx`):

- Shorthand Props: `ref` trỏ tới `HTMLInputElement`, `<NumberInput min={0} max={100} step={5} value={val} onChange={setVal} />`.
- Compound Sub-components: `<NumberInput.DecrementButton />`, `<NumberInput.Field />`, `<NumberInput.IncrementButton />`.
- Điều hướng bàn phím: Bấm phím mũi tên `ArrowUp`/`ArrowDown` trên input tăng/giảm chính xác theo step.

---

### 4.7 `OtpInput` (Sub-batch 1B)

#### Phân Tách Tệp:

- `client/src/components/ui/otp-input-utils.ts` ($\le 100$ dòng)
- `client/src/components/ui/OtpInput.tsx` ($\le 180$ dòng)
- `client/src/components/ui/OtpInput.test.tsx` (Mở rộng, coverage $\ge 90\%$)

#### TypeScript Types & Compound API:

- Compound Sub-components:
  - `<OtpInput length={6} value={otp} onChange={setOtp}>`: Provider gốc.
  - `<OtpInput.Slot index={0} />`: Ô ký tự riêng biệt có pseudo-element expander `after:min-h-[44px]`.
  - `<OtpInput.Separator />`: Dấu gạch ngang giữa các đoạn mã.
- Tự động bắt sự kiện `onPaste` toàn bộ chuỗi 6 ký tự, tự động chuyển focus sang slot tiếp theo khi nhập và lùi lại khi bấm `Backspace`.

---

### 4.8 `TagInput` (Sub-batch 1B)

#### Phân Tách Tệp:

- `client/src/components/ui/tag-input-utils.ts` ($\le 100$ dòng)
- `client/src/components/ui/TagInput.tsx` ($\le 180$ dòng)
- `client/src/components/ui/TagInput.test.tsx` (Mở rộng, coverage $\ge 90\%$)

#### TypeScript Types & Compound API:

- Compound Sub-components:
  - `<TagInput values={tags} onChange={setTags}>`: Provider gốc.
  - `<TagInput.List>`: Container linh hoạt bọc danh sách thẻ tag.
  - `<TagInput.Tag value="...">`: Thẻ hiển thị tag.
  - `<TagInput.RemoveButton />`: Nút xóa tag có touch target $\ge 44\text{px}$.
  - `<TagInput.Field placeholder="Thêm tag..." />`: Ô nhập liệu tạo tag khi nhấn `Enter` hoặc dấu phẩy `,`.

---

### 4.9 `SearchInput` (Sub-batch 1B)

#### Phân Tách Tệp:

- `client/src/components/ui/search-input-utils.ts` ($\le 100$ dòng)
- `client/src/components/ui/SearchInput.tsx` ($\le 180$ dòng)
- `client/src/components/ui/SearchInput.test.tsx` (Tạo mới, coverage $\ge 90\%$)

#### TypeScript Types & Compound API:

- **Triệt tiêu cảnh báo `FORMS_LABEL_ASSOC`:** Tự động gán `aria-label={props['aria-label'] ?? placeholder ?? 'Tìm kiếm'}` khi không có `id` hoặc nhãn bọc ngoài.
- Compound Sub-components:
  - `<SearchInput.Icon />`: Icon kính lúp bên trái.
  - `<SearchInput.Field placeholder="..." />`: Input tìm kiếm native, forwardRef.
  - `<SearchInput.ClearButton />`: Nút xóa nhanh có touch target $\ge 44\text{px}$.
  - `<SearchInput.Spinner />`: Spinner hiển thị khi debounce đang xử lý.
- Tích hợp sẵn cơ chế debounce với thời gian tùy biến `debounceMs={300}`.

---

### 4.10 `FileUpload` (Sub-batch 1B - Modular hóa duy trì $\le 180$ dòng)

#### Phân Tách Tệp:

- `client/src/components/ui/file-upload-utils.ts` ($\le 120$ dòng): Validate MIME type, format kích thước file (KB, MB), CVA dragzone styles.
- `client/src/components/ui/file-upload-subcomponents.tsx` ($\le 150$ dòng): `<FileUpload.Dropzone>`, `<FileUpload.Preview>`, `<FileUpload.ProgressBar>`, `<FileUpload.RemoveButton>`.
- `client/src/components/ui/FileUpload.tsx` ($\le 180$ dòng): Hiện tại 241 dòng, sau khi tách subcomponents sẽ duy trì mức an toàn $\le 180$ dòng.
- `client/src/components/ui/FileUpload.test.tsx` (Coverage $\ge 90\%$).

---

### 4.11 & 4.12 `DatePickerInput` & `DateTimePickerInput` (Sub-batch 1B - Khắc phục vượt quá 250 dòng & Sửa lỗi Import Alias)

#### Phân Tách Tệp:

- `client/src/components/ui/date-picker-utils.ts` ($\le 200$ dòng, DÙNG CHUNG):
  - **Sửa dứt điểm vi phạm Import Alias:** Thay thế `import { Select } from '@/components/ui/Select'` bằng relative import `import { Select } from './Select'` tuân thủ tuyệt đối Chương 2.2 [`../../client/src/components/README.md`](../../client/src/components/README.md).
  - Tái sử dụng `CalendarDropdown` dùng `<Select>`.
  - Hằng số `DEFAULT_FROM_YEAR`, `DEFAULT_FUTURE_YEARS`, mảng format phân tích cú pháp `PARSE_FORMATS`.
  - Hàm tiện ích `parseDateSafely`, `formatDateSafely`, xử lý đa ngôn ngữ `vi` và `ja` từ `date-fns/locale`.
  - CVA variants cho trigger và container popup (`z-dropdown` = 20).
- `client/src/components/ui/DatePickerInput.tsx` ($\le 190$ dòng): Giảm từ 289 dòng xuống $\le 190$ dòng.
- `client/src/components/ui/DateTimePickerInput.tsx` ($\le 190$ dòng): Giảm từ 254 dòng xuống $\le 190$ dòng.
- `client/src/components/ui/DatePickerInput.test.tsx` (Tạo mới, coverage $\ge 90\%$).
- `client/src/components/ui/DateTimePickerInput.test.tsx` (Tạo mới, coverage $\ge 90\%$).

#### Triệt tiêu vi phạm cảnh báo:

- Xóa bỏ **2 cảnh báo `FILE_SIZE_LIMIT`** cấp cảnh báo toàn dự án từ `DatePickerInput.tsx` (289 dòng) và `DateTimePickerInput.tsx` (254 dòng).
- Xóa bỏ triệt để nguy cơ vòng lặp import (Circular Dependencies) trong bundler Vite/Rollup.
- Lấp đầy 2 khoảng trống test lớn nhất trong hệ thống nhập liệu.

---

## 5. KẾ HOẠCH TRIỂN KHAI THEO 2 SUB-BATCHES (TIER 1 EXECUTION PLAN)

```mermaid
graph LR
    subgraph SubBatch1A ["Sub-batch 1A: 6 Core Inputs"]
        A1["1. Input & Textarea"] --> A2["2. Checkbox & Switch"] --> A3["3. RadioGroup & NumberInput"]
    end
    subgraph Gate1A ["Chốt Chặn Kiểm Tra 1A"]
        G1A["Chạy Unit Tests 1A<br/>Strict Audit: 0 Errors<br/>Type-Check: PASS"]
    end
    subgraph SubBatch1B ["Sub-batch 1B: 6 Complex Inputs"]
        B1["4. OtpInput & TagInput"] --> B2["5. SearchInput & FileUpload"] --> B3["6. DatePicker & DateTimePicker"]
    end
    subgraph Gate1B ["Chốt Chặn Kiểm Tra 1B"]
        G1B["Chạy Toàn Bộ Unit Tests Tier 1<br/>Xóa 2 Warnings FILE_SIZE_LIMIT<br/>Build SPA: 100% PASS"]
    end
    SubBatch1A --> Gate1A --> SubBatch1B --> Gate1B
```

### Bước 1: Triển khai Sub-batch 1A (6 Core Inputs)

1. **`Input` & `Textarea`:**
   - Cập nhật `input-utils.ts` và `textarea-utils.ts`: Xóa `select-none`, token `ring-focus-ring`, CVA variants `width` (`auto`, `full`, `mobile-full`), types và context.
   - Nâng cấp `Input.tsx` và `Textarea.tsx` hỗ trợ Shorthand ref trỏ HTMLInputElement/HTMLTextAreaElement, đầy đủ compound sub-components và touch expander $\ge 44\text{px}$.
   - Cập nhật `Input.test.tsx` và `Textarea.test.tsx`.
2. **`Checkbox` & `Switch`:**
   - Hoàn thiện `checkbox-utils.ts` và `switch-utils.ts` với CVA `size` (`sm`, `md`, `lg`), token `ring-focus-ring` và mobile touch expander.
   - Nâng cấp `Checkbox.tsx` và `Switch.tsx`: Thẻ `<label>` bọc native input sr-only, phân cấp `<Switch.Control>` bọc `<Switch.Thumb>`, hỗ trợ Dual-API.
   - Tạo mới `Checkbox.test.tsx` và `Switch.test.tsx` (đảm bảo $\ge 90\%$ coverage).
3. **`RadioGroup` & `NumberInput`:**
   - Tạo mới `radio-group-utils.ts` và `number-input-utils.ts`.
   - Nâng cấp `RadioGroup.tsx` (APG arrow keys, token `ring-focus-ring`) và `NumberInput.tsx` (stepper touch expanders).
   - Bổ sung test cases trong `RadioGroup.test.tsx` và `NumberInput.test.tsx`.
4. **Kiểm tra chốt chặn Sub-batch 1A:**
   - `npm --prefix client test src/components/ui/Input.test.tsx src/components/ui/Textarea.test.tsx src/components/ui/Checkbox.test.tsx src/components/ui/Switch.test.tsx src/components/ui/RadioGroup.test.tsx src/components/ui/NumberInput.test.tsx`
   - `npm --prefix client run audit:strict`

### Bước 2: Triển khai Sub-batch 1B (6 Complex & Heavy Inputs)

1. **`OtpInput` & `TagInput`:**
   - Tạo mới `otp-input-utils.ts` và `tag-input-utils.ts`.
   - Nâng cấp `OtpInput.tsx` (slot touch expander) và `TagInput.tsx`.
   - Mở rộng test cases cho OtpInput và TagInput.
2. **`SearchInput`:**
   - Tạo mới `search-input-utils.ts` và viết mới `SearchInput.test.tsx`.
   - Tự động gán `aria-label` fallback chống `FORMS_LABEL_ASSOC`.
   - Nâng cấp `SearchInput.tsx` với đầy đủ sub-components và touch expander.
3. **`FileUpload` (Duy trì $\le 180$ dòng):**
   - Tách `file-upload-utils.ts` và `file-upload-subcomponents.tsx`.
   - Tái cấu trúc `FileUpload.tsx` về $\le 180$ dòng.
   - Mở rộng `FileUpload.test.tsx`.
4. **`DatePickerInput` & `DateTimePickerInput` (Khắc phục vượt quá 250 dòng):**
   - Tạo mới `date-picker-utils.ts` (chia sẻ logic parse, locale, calendar dropdown dùng relative `import { Select } from './Select'`).
   - Tái cấu trúc `DatePickerInput.tsx` về $\le 190$ dòng.
   - Tái cấu trúc `DateTimePickerInput.tsx` về $\le 190$ dòng.
   - Viết mới `DatePickerInput.test.tsx` và `DateTimePickerInput.test.tsx`.
5. **Cập nhật `client/src/components/ui/index.ts`:**
   - Xuất đầy đủ các named exports và types của cả 12 components.

### Bước 3: Đồng bộ và kiểm thử toàn diện

1. Chạy toàn bộ test suites của 12 components Tier 1.
2. Chạy kiểm toán tĩnh nghiêm ngặt: `npm --prefix client run audit:strict` (xác nhận giảm ít nhất 2 cảnh báo `FILE_SIZE_LIMIT`).
3. Chạy kiểm tra tính toàn vẹn tài liệu: `npm --prefix client run verify:docs`.
4. Chạy kiểm tra kiểu dữ liệu: `npm --prefix client run type-check`.
5. Đóng gói sản phẩm: `npm --prefix client run build`.

---

## 6. DANH MỤC LỆNH KIỂM CHỨNG TỰ ĐỘNG (VERIFICATION COMMANDS)

```bash
# 1. Chạy riêng bộ kiểm thử cho 12 component Tier 1
npm --prefix client test src/components/ui/Input.test.tsx \
  src/components/ui/Textarea.test.tsx \
  src/components/ui/Checkbox.test.tsx \
  src/components/ui/Switch.test.tsx \
  src/components/ui/RadioGroup.test.tsx \
  src/components/ui/NumberInput.test.tsx \
  src/components/ui/OtpInput.test.tsx \
  src/components/ui/TagInput.test.tsx \
  src/components/ui/SearchInput.test.tsx \
  src/components/ui/FileUpload.test.tsx \
  src/components/ui/DatePickerInput.test.tsx \
  src/components/ui/DateTimePickerInput.test.tsx

# 2. Chạy toàn bộ test suites của ứng dụng
npm --prefix client test

# 3. Kiểm tra Static Audit Strict Mode (đối chiếu baseline snapshot)
npm --prefix client run audit:strict

# 4. Kiểm tra tính toàn vẹn tài liệu Markdown & Link Paths
npm --prefix client run verify:docs

# 5. Kiểm tra TypeScript type checking
npm --prefix client run type-check

# 6. Kiểm tra Build SPA Vite
npm --prefix client run build
```

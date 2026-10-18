# Lộ Trình Chuẩn Hóa & Nâng Cấp Hệ Thống UI Primitives (RoGym UI Design System Roadmap)

> **Tài liệu Kế hoạch Kỹ thuật & Lộ trình Triển khai Dài hạn**  
> **Phân hệ áp dụng:** `client/src/components/ui/`  
> **Mục tiêu:** Thiết lập khuôn mẫu kiến trúc chuẩn mực (Gold Standard Architecture) dựa trên `Button`, và lên lộ trình chuẩn hóa toàn diện cho các thành phần nền tảng: `Button`, `Alert`, `Select` (Dropdown).

---

## 1. TỔNG QUAN & BỐI CẢNH

Sau khi hoàn tất việc hợp nhất thành công hệ thống `Badge` (loại bỏ 4 component phân mảnh trong `shared/`, thống nhất về `Badge.tsx` với CVA đa trục, Shorthand + Compound Sub-components, và Domain Adapter), hệ thống UI RoGym cần một **Khuôn Mẫu Chuẩn Mực Bậc Cao (Gold Standard Blueprint)** để tiếp tục nâng cấp các UI primitives cốt lõi khác:
- **`Button` (Actionable Primitive):** Thành phần tương tác phổ biến nhất, cần chuẩn hóa CVA đa trục, Sub-components (`Button.Icon`, `Button.Spinner`, `Button.Text`), W3C APG Button & Keyboard Navigation, và chuẩn Touch-Target $\ge 44\text{px}$ trên mobile LINE LIFF.
- **`Alert` (Feedback/Message Primitive):** Thành phần thông báo trạng thái, cần chuẩn hóa Compound Components (`Alert.Title`, `Alert.Description`, `Alert.Icon`, `Alert.Action`, `Alert.CloseButton`), W3C APG Live Region (`role="alert"` / `role="status"`), và Semantic Tones.
- **`Select` / Dropdown (Form Primitive):** Thành phần lựa chọn dữ liệu phức tạp, cần tích hợp chặt chẽ Radix UI primitives, Compound Sub-components (`Select.Trigger`, `Select.Content`, `Select.Item`), W3C APG Combobox keyboard navigation và floating overlays.

---

## 2. HÌNH MẪU CHUẨN MỰC KIẾN TRÚC: `BUTTON` (THE GOLD STANDARD BLUEPRINT)

`Button` được lựa chọn làm **Hình Mẫu Chuẩn Mực Trung Tâm** của hệ thống vì nó hội tụ đầy đủ các thách thức kỹ thuật: đa dạng variants/sizes, trạng thái loading động (spinner), icons đa vị trí, các trạng thái tương tác (`hover`, `active`, `focus-visible`, `disabled`), và yêu cầu khắt khe về trợ năng (W3C APG Button & LINE LIFF $44\times 44\text{px}$).

### 2.1 Kiến Trúc 3 Tệp Tách Rời (Triple-File Architecture)

Mọi UI primitive chuẩn mực trong RoGym bắt buộc tuân thủ cấu trúc 3 tệp tách rời:

```mermaid
graph TD
    subgraph KiếnTrúc3Tệp ["Cấu Trúc Triple-File Chuẩn Mực"]
        U["button-utils.ts<br/>(CVA Variants, ButtonContext, Types, Pure Helpers)"]
        C["Button.tsx<br/>(Main Component + Compound Sub-components: Icon, Spinner, Text)"]
        T["Button.test.tsx<br/>(100% Ma trận Test: Variants x Sizes x States x APG A11y)"]
        U -->|Cung cấp Styles & Context| C
        C -->|Kiểm thử hành vi| T
    end
```

1. **`<component>-utils.ts` (Pure Logic & CVA Styles):**
   - Chứa CVA `variants`: Định nghĩa trục `variant`, `size`, `tone`, `emphasis`.
   - Chứa `Context` (nếu có Compound Sub-components) và helper pure functions (như `getSpinnerClass`).
   - **Tuyệt đối không phụ thuộc DOM hoặc React Hooks phức tạp** để bảo đảm khả năng kiểm thử unit test tốc độ cao và tái sử dụng tối đa.
2. **`<Component>.tsx` (Component & Compound Sub-components):**
   - Áp dụng `forwardRef` chuẩn mực.
   - Hỗ trợ **Dual-API: Shorthand Props** (tiện lợi, nhanh gọn) + **Compound Sub-components** (linh hoạt, tùy biến sâu).
   - Tự động quản lý W3C APG Accessibility (`role`, `aria-busy`, `aria-disabled`, `tabIndex`).
   - Tích hợp chuẩn Touch-target $\ge 44\text{px}$ trên mobile viewport $< 768\text{px}$.
3. **`<Component>.test.tsx` (100% Behavioral Testing):**
   - Kiểm thử toàn diện ma trận: Variants $\times$ Sizes $\times$ Tones $\times$ States (default, loading, disabled, hover, focus).
   - Kiểm thử bàn phím chuẩn APG (`Enter`, `Space`, `Escape`, `Arrows`).
   - Kiểm thử screen reader attributes (`aria-label`, `aria-live`, `aria-expanded`).

### 2.2 Bộ Quy Chuẩn CVA Đa Trục (Multi-Axis CVA Specification)

```typescript
// button-utils.ts (Quy chuẩn định hình)
import { cva, type VariantProps } from 'class-variance-authority'

export const buttonVariants = cva(
  [
    'inline-flex items-center justify-center font-medium select-none shrink-0 transition-all duration-150',
    'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1',
    'disabled:pointer-events-none disabled:opacity-50',
    // Mobile Touch Target: tối thiểu 44x44px trên mobile, tự động reset theo size trên desktop
    'min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0',
  ],
  {
    variants: {
      variant: {
        primary: 'bg-action-primary text-fg-on-solid hover:bg-action-primary-hover active:scale-98',
        secondary: 'bg-surface-card text-fg-primary border border-line-subtle hover:bg-surface-elevated',
        outline: 'bg-transparent text-fg-primary border border-line-subtle hover:border-line-strong',
        ghost: 'bg-transparent text-fg-secondary hover:bg-surface-elevated hover:text-fg-primary',
        danger: 'bg-status-danger-solid text-status-danger-on-solid hover:bg-status-danger-solid/90 active:scale-98',
        plain: 'p-0 h-auto rounded-none border-0 bg-transparent text-inherit',
      },
      size: {
        sm: 'h-8 px-3 text-xs rounded-lg gap-1.5',
        md: 'h-10 px-4 text-sm rounded-xl gap-2',
        lg: 'h-12 px-5 text-base rounded-xl gap-2.5',
        compact: 'h-7 px-2.5 text-xs rounded-md gap-1',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
)
```

---

## 3. LỘ TRÌNH NÂNG CẤP TỪNG COMPONENT (COMPONENT-BY-COMPONENT SPECIFICATIONS)

### 3.1 Nâng Cấp `Button` (Giai Đoạn A - P1)

#### Thực Trạng Hiện Tại:
- `Button.tsx` hiện có kích thước khá lớn (> 300 dòng), đã có `button-utils.ts` nhưng chưa có Compound Sub-components (`Button.Icon`, `Button.Spinner`, `Button.Text`).
- Cách xử lý `loading` hiện tại dùng hàm nội bộ `ButtonContent`, gây khó khăn khi lập trình viên muốn tùy biến thứ tự icon hoặc bố cục text phức tạp.

#### Mục Tiêu Cải Tiến:
1. **Bổ sung Compound Sub-components:**
   - `<Button.Icon position="left" | "right">{icon}</Button.Icon>`
   - `<Button.Spinner size="..." />`
   - `<Button.Text truncate={boolean}>{text}</Button.Text>`
2. **Duy trì Shorthand Props Tiện Lợi:**
   - Tiếp tục hỗ trợ `loading`, `loadingText`, `leftIcon`, `rightIcon`, `mobileFull`.
3. **Trợ năng W3C APG:**
   - Khi `loading={true}`: Tự động gán `aria-busy="true"` và khóa click không cần thêm code ngoài.
   - Khi render dạng link (`ButtonLink` / `ButtonAnchor`): Tự động quản lý ngữ nghĩa `role="link"` và các thuộc tính bảo mật `rel="noopener noreferrer"`.
4. **Touch-Target LINE LIFF:**
   - Tự động áp dụng lớp bao bọc touch target $44\text{px}$ trên thiết bị di động mà không làm biến dạng tỷ lệ nút trên desktop.

---

### 3.2 Nâng Cấp `Alert` (Giai Đoạn B - P2)

#### Thực Trạng Hiện Tại:
- `Alert.tsx` đã có `alert-utils.ts`, đã hỗ trợ `AlertTitle` và `AlertDescription` độc lập.
- Tuy nhiên chưa hỗ trợ cú pháp Compound chuẩn hoá (`Alert.Title`, `Alert.Description`, `Alert.Icon`, `Alert.Action`, `Alert.CloseButton`) và chưa hỗ trợ auto-dismiss / countdown timer cho các thông báo nổi.

#### Mục Tiêu Cải Tiến:
1. **Chuẩn Hóa Compound API:**
   ```tsx
   // Cú pháp Compound linh hoạt
   <Alert tone="warning" emphasis="subtle">
     <Alert.Icon />
     <Alert.Title>Gói tập sắp hết hạn!</Alert.Title>
     <Alert.Description>Hội viên còn 3 ngày trước khi gói tập hết hiệu lực.</Alert.Description>
     <Alert.Action>
       <Button size="sm" variant="outline">Gia Hạn Ngay</Button>
     </Alert.Action>
     <Alert.CloseButton onClick={handleDismiss} />
   </Alert>
   ```
2. **Duy trì Shorthand Props Phẳng:**
   - `<Alert tone="success" title="..." description="..." onClose={fn} />`.
3. **Trợ năng APG Live Region:**
   - `tone="danger"` hoặc `"warning"`: Tự động gán `role="alert"` và `aria-live="assertive"`.
   - `tone="info"`, `"success"` hoặc `"neutral"`: Tự động gán `role="status"` và `aria-live="polite"`.

---

### 3.3 Nâng Cấp `Select` & Dropdown (Giai Đoạn C - P3)

#### Thực Trạng Hiện Tại:
- `Select.tsx` hiện tại là một wrapper đơn giản trên thẻ `<select>` nguyên bản của HTML, hoặc sử dụng Radix UI chưa đồng bộ với CVA đa trục của hệ thống.
- Thiếu các tính năng nâng cao: tìm kiếm trong dropdown (Combobox), chọn nhiều mục (Multi-select), phân nhóm options (Option groups) và hỗ trợ bàn phím APG đầy đủ.

#### Mục Tiêu Cải Tiến:
1. **Tách Tệp Chuẩn Mực:**
   - `select-utils.ts`: CVA variants cho Trigger, Content popover, Item options, và `SelectContext`.
   - `Select.tsx`: Compound components dựa trên Radix UI Popover / FocusScope:
     - `<Select.Trigger>`
     - `<Select.Value placeholder="..." />`
     - `<Select.Content>`
     - `<Select.Group label="...">`
     - `<Select.Item value="...">`
2. **Shorthand Mode cho Form Đơn Giản:**
   - `<Select options={items} value={val} onChange={fn} label="Chọn huấn luyện viên" />`.
3. **Trợ năng W3C APG Combobox:**
   - Hỗ trợ đầy đủ phím: `ArrowDown`, `ArrowUp`, `Enter`, `Escape`, `Home`, `End`.
   - Tự động liên kết `aria-expanded`, `aria-controls`, `aria-activedescendant`.
   - Khả năng tích hợp trơn tru với bộ Form Primitives (`<Form>`, `<FormField>`).

---

## 4. MA TRẬN PHÂN KỲ TRIỂN KHAI & TIÊU CHÍ ĐÁNH GIÁ (PHASED MATRIX & DOD)

| Giai Đoạn | Component Mục Tiêu | Ưu Tiên | Phụ Thuộc | Phạm Vi Dự Kiến | Tiêu Chí Hoàn Thành (DoD) |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **Giai Đoạn 1** | **`Badge` (Đã xong)** | P0 | Không | `Badge.tsx`, `badge-utils.ts`, dọn `shared/` | 20/20 Vitest PASS, 0 lỗi `verify:docs`, 0 delta `audit:strict`. |
| **Giai Đoạn 2** | **`Button`** | P1 | Giai Đoạn 1 | `Button.tsx`, `button-utils.ts`, `Button.test.tsx` | Tách Compound Sub-components, touch-target 44px, 100% test coverage. |
| **Giai Đoạn 3** | **`Alert`** | P2 | Giai Đoạn 2 | `Alert.tsx`, `alert-utils.ts`, `Alert.test.tsx` | Compound Sub-components, W3C APG live region, 100% test coverage. |
| **Giai Đoạn 4** | **`Select` / Dropdown** | P3 | Giai Đoạn 2 | `Select.tsx`, `select-utils.ts`, `Select.test.tsx` | Radix primitive + APG Combobox keyboard navigation, FormField auto-connect. |

---

## 5. TIÊU CHÍ VÀNG NGHIỆM THU CHO MỌI UI PRIMITIVE (THE 7 GOLDEN DOD RULES)

Mọi component được nâng cấp theo lộ trình này bắt buộc phải đạt đủ 7 Tiêu chí Vàng:

1. **Tuân thủ Tháp Ngữ Nghĩa Semantic:** Tầng primitive là nơi duy nhất chứa thẻ tương tác gốc; các component xuất ra phải hỗ trợ ngữ nghĩa APG rõ ràng.
2. **100% HEX Tokens:** Không chứa bất kỳ inline style, không dùng Tailwind arbitrary colors (`bg-[#...]`), chỉ dùng Semantic Tokens (`bg-action-primary`, `text-fg-primary`, `border-line-subtle`).
3. **Kiến Trúc 3 Tệp Độc Lập:** `<comp>-utils.ts`, `<Comp>.tsx`, `<Comp>.test.tsx`.
4. **Dual-API: Shorthand + Compound:** Cho phép cả gọi nhanh gọn bằng props phẳng lẫn dựng cấu trúc nâng cao qua sub-components.
5. **Trợ Năng W3C APG Đầy Đủ:** Quản lý ARIA attributes, Live Regions và bàn phím tương thích 100% khuyến nghị W3C.
6. **Mobile Touch Target $\ge 44\text{px}$:** Đảm bảo khả năng thao tác ngón tay mượt mà trên môi trường di động và trình duyệt LINE LIFF.
7. **Kiểm Thử Tự Động Toàn Diện:** Bộ test Vitest bao phủ 100% ma trận variants $\times$ sizes $\times$ tones $\times$ states và vượt qua toàn bộ lệnh `audit:strict`, `type-check`, `build`.

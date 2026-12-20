# Lộ Trình Chuẩn Hóa & Nâng Cấp Hệ Thống UI Primitives (RoGym UI Design System Roadmap)

> **Tài liệu Kế hoạch Kỹ thuật & Lộ trình Triển khai Dài hạn**  
> **Phân hệ áp dụng:** `client/src/components/ui/`  
> **Tiêu chuẩn tích hợp:** Vercel Composition Patterns, Vercel React Best Practices, Vercel Client Performance Optimization, và Bộ 19 Quy tắc Master [`client/docs`](../../client/docs/README.md).  
> **Mục tiêu:** Thiết lập khuôn mẫu kiến trúc chuẩn mực (Gold Standard Architecture) dựa trên `Button`, và lên lộ trình chuẩn hóa toàn diện cho các thành phần nền tảng: `Button`, `Alert`, `Select` (All-in-One Dropdown & Combobox).

---

## 1. TỔNG QUAN & BỐI CẢNH

Sau khi hoàn tất việc hợp nhất thành công hệ thống [`Badge`](../../client/src/components/ui/data-display/Badge.tsx) (loại bỏ 4 component phân mảnh trong `shared/`, thống nhất về `Badge.tsx` với CVA đa trục, Shorthand + Compound Sub-components, và Domain Adapter), hệ thống UI RoGym cần một **Khuôn Mẫu Chuẩn Mực Bậc Cao (Gold Standard Blueprint)** để tiếp tục nâng cấp các UI primitives cốt lõi khác:
- **[`Button`](../../client/src/components/ui/actions/Button.tsx) (Actionable Primitive):** Thành phần tương tác phổ biến nhất, cần chuẩn hóa CVA đa trục đầy đủ (variants, sizes, tones, explicit width variants), Sub-components (`Button.Icon`, `Button.Spinner`, `Button.Text`), W3C APG Button & Keyboard Navigation, vùng chạm vô hình (Pseudo-element Touch Target Expander) $\ge 44\text{px}$ trên mobile LINE LIFF, tích hợp đồng bộ [`ButtonLink`](../../client/src/components/ui/actions/Button.tsx#L170-L248) / [`ButtonAnchor`](../../client/src/components/ui/actions/Button.tsx#L250-L330), và tuân thủ ngưỡng độ dài tệp $\le 250$ dòng vật lý.
- **[`Alert`](../../client/src/components/ui/feedback/Alert.tsx) (Feedback/Message Primitive):** Thành phần thông báo trạng thái, chuẩn hóa Compound Components (`Alert.Title`, `Alert.Description`, `Alert.Icon`, `Alert.Action`, `Alert.CloseButton`, `Alert.ProgressBar`), W3C APG Live Region (`role="alert"` / `role="status"`), Semantic Tones, cơ chế đếm ngược tự đóng `autoDismiss={ms}` tích hợp tạm dừng khi hover/focus theo chuẩn WCAG 2.2.1, và duy trì 100% tương thích ngược với các import hiện hành.
- **[`Select`](../../client/src/components/ui/forms/Select.tsx) (Form & Selection Primitive - All-in-One):** Hợp nhất tính năng Dropdown và Tìm kiếm (Combobox) thông qua kiến trúc **Dual-Engine nội bộ**:
  - Khi không tìm kiếm: Vận hành trên động cơ `@radix-ui/react-select` (chuẩn W3C APG Listbox).
  - Khi bật tìm kiếm (`searchable={true}` hoặc chứa `<Select.SearchInput>`): Vận hành trên động cơ `@radix-ui/react-popover` kết hợp bộ lọc autocomplete.
  - Chuyển đổi [`Combobox.tsx`](../../client/src/components/ui/forms/Combobox.tsx) thành Facade Alias trỏ về `<Select searchable>` nhằm triệt tiêu hoàn toàn mã nguồn trùng lặp.

---

## 2. HÌNH MẪU CHUẨN MỰC KIẾN TRÚC: `BUTTON` (THE GOLD STANDARD BLUEPRINT)

`Button` được lựa chọn làm **Hình Mẫu Chuẩn Mực Trung Tâm** của hệ thống vì nó hội tụ đầy đủ các thách thức kỹ thuật: đa dạng variants/sizes/tones, trạng thái loading động (spinner), icons đa vị trí, các trạng thái tương tác (`hover`, `active`, `focus-visible`, `disabled`), cơ chế mở rộng vùng chạm cảm ứng mobile mà không phá vỡ layout, và yêu cầu khắt khe về trợ năng (W3C APG Button & WCAG 2.5.8).

### 2.1 Kiến Trúc 3 Tệp Tách Rời (Triple-File Architecture)

Mọi UI primitive chuẩn mực trong RoGym bắt buộc tuân thủ cấu trúc 3 tệp tách rời, đảm bảo nguyên tắc Đơn nhiệm (SRP) và giới hạn độ dài $\le 250$ dòng vật lý trên mỗi tệp code:

```mermaid
graph TD
    subgraph KienTruc3Tep ["Cấu Trúc Triple-File Chuẩn Mực"]
        U["button-utils.ts<br/>(CVA Variants, ButtonContext, Types, Pure Helpers)"]
        C["Button.tsx<br/>(Main Component + Compound Sub-components + Link Adapters)"]
        T["Button.test.tsx<br/>(Ma trận Test: Variants x Sizes x Tones x States x APG A11y)"]
        U -->|"Cung cấp Styles, Types & Context"| C
        C -->|"Kiểm thử hành vi & Trợ năng"| T
    end
```

1. **`<component>-utils.ts` (Pure Logic & CVA Styles):**
   - Chứa CVA `variants`: Định nghĩa đầy đủ các trục `variant`, `size`, `tone`, và Explicit Variant `width?: 'auto' | 'full' | 'mobile-full'`.
   - Chứa `Context` (truyền state `{ size, variant, tone, loading, disabled }` cho các Sub-components).
   - Chứa Pure Helpers (như `getSpinnerClass`, bộ ánh xạ tương thích ngược cho deprecated props `fullWidth`, `wide`, `mobileFull`).
   - **Tuyệt đối không chứa logic DOM phức tạp** nhằm đảm bảo tốc độ thực thi unit test và tái sử dụng tối đa.
2. **`<Component>.tsx` (Component, Compound Sub-components & Named Exports):**
   - Áp dụng `forwardRef` chuẩn mực trên tất cả các thành phần (bắt buộc cho React 18.3.1 để ref forwarding hoạt động chuẩn xác).
   - Hỗ trợ **Dual-API:** **Shorthand Props** (nhanh gọn, phẳng) + **Compound Sub-components** (tùy biến sâu theo ngữ cảnh).
   - Tự động quản lý W3C APG Accessibility (`role`, `aria-busy`, `aria-disabled`, `tabIndex`, `rel="noopener noreferrer"`).
   - Áp dụng chuẩn Touch-target $\ge 44\text{px}$ qua lớp phủ vô hình (Pseudo-element Hit Expander), không làm biến dạng kích thước thị giác của các nút nhỏ (`xs`, `sm`, `icon`).
   - Giữ độ dài $\le 250$ dòng vật lý (vượt qua rule `FILE_SIZE_LIMIT` của hệ thống kiểm toán `audit:strict`).
3. **`<Component>.test.tsx` (Kiểm Thử Hành Vi Toàn Diện $\ge 90\%$ Coverage):**
   - Kiểm thử toàn diện ma trận: Variants $\times$ Sizes $\times$ Tones $\times$ States (default, loading, disabled, hover, focus).
   - Kiểm thử bàn phím chuẩn APG (`Enter`, `Space`, `Tab`, `Arrows`).
   - Kiểm thử screen reader attributes (`aria-label`, `aria-busy`, `aria-disabled`, `aria-live`).

---

### 2.2 Bộ Quy Chuẩn CVA Đa Trục & Explicit Variants (Vercel-Aligned CVA Specification)

Áp dụng quy tắc `patterns-explicit-variants.md` và `architecture-avoid-boolean-props.md` từ Vercel Engineering, quy chuẩn CVA cho `Button` loại bỏ sự bùng nổ của các boolean layout (`fullWidth`, `wide`, `mobileFull`) bằng trục biến thể tường minh `width`:

```typescript
// button-utils.ts (Đặc tả CVA chuẩn mực tích hợp Vercel Best Practices)
import { createContext, useContext, type ReactNode } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import type { Tone, Size } from '@/lib/variants'

export type ModernButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger'
  | 'link'
  | 'plain'

export type DeprecatedButtonVariant =
  | 'outline-white'
  | 'outline-green'
  | 'outline-green-light'
  | 'dark'
  | 'elevated'
  | 'icon'
  | 'text'
  | 'text-muted'
  | 'text-accent'
  | 'nav-link'

export type ButtonVariant = ModernButtonVariant | DeprecatedButtonVariant
export type ModernButtonSize = Size | 'icon'
export type DeprecatedButtonSize = 'default' | 'compact' | 'wide' | 'hero' | 'nav'
export type ButtonSize = ModernButtonSize | DeprecatedButtonSize

// Vercel Explicit Variant thay cho chuỗi boolean props (fullWidth, wide, mobileFull)
export type ButtonWidth = 'auto' | 'full' | 'mobile-full'

export const buttonVariants = cva(
  [
    // Base styles: tương tác, phông chữ, định vị tương đối
    'relative inline-flex items-center justify-center font-medium select-none shrink-0 transition-all duration-150 cursor-pointer',
    'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1',
    'disabled:pointer-events-none disabled:opacity-50 touch-manipulation',
    // Mobile Touch Target Expander: Đạt chuẩn ngón tay >= 44x44px trên mobile bằng pseudo-element
    // Không làm phình to kích thước thị giác của nút nhỏ (xs, sm) trên màn hình hẹp
    'after:content-[""] after:absolute after:left-1/2 after:top-1/2 after:-translate-x-1/2 after:-translate-y-1/2',
    'after:min-h-[44px] after:min-w-[44px] after:w-full after:h-full sm:after:hidden',
  ],
  {
    variants: {
      variant: {
        primary:
          'bg-action-primary text-action-primary-fg hover:bg-action-primary-hover active:bg-action-primary-active border border-transparent shadow-xs rogym-sweep',
        secondary:
          'bg-surface-card text-fg-primary border border-line-subtle hover:bg-surface-elevated active:bg-surface-sunken shadow-xs rogym-sweep',
        outline:
          'bg-transparent text-fg-primary border border-line-subtle hover:border-line-strong hover:bg-surface-card-hover active:bg-surface-sunken rogym-sweep',
        ghost:
          'bg-transparent text-fg-secondary hover:bg-surface-card-hover hover:text-fg-primary active:bg-surface-sunken border-0',
        danger:
          'bg-status-danger-solid text-status-danger-on-solid hover:opacity-90 active:scale-98 border-transparent shadow-xs rogym-sweep',
        link:
          'bg-transparent text-action-primary underline-offset-4 hover:underline border-0 p-0 h-auto font-medium',
        plain:
          'bg-transparent p-0 border-0 outline-hidden text-inherit',
      },
      tone: {
        neutral: '',
        accent: 'text-action-accent',
        danger: 'text-status-danger-fg',
        warning: 'text-status-warning-fg',
        success: 'text-status-success-fg',
        info: 'text-status-info-fg',
      },
      size: {
        xs: 'h-7 px-2.5 text-xs gap-1.5 rounded-lg min-h-[28px]',
        sm: 'h-8 px-3 text-xs gap-2 rounded-lg min-h-[32px]',
        md: 'h-10 px-4 text-sm gap-2.5 rounded-xl min-h-[40px]',
        lg: 'h-12 px-5 text-base gap-3 rounded-xl min-h-[48px]',
        xl: 'h-14 px-6 text-lg gap-3.5 rounded-2xl min-h-[56px]',
        icon: 'h-10 w-10 p-0 rounded-xl aspect-square shrink-0',
      },
      width: {
        auto: 'w-auto',
        full: 'w-full',
        'mobile-full': 'w-full sm:w-auto',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
      width: 'auto',
    },
  }
)

export interface ButtonContextValue {
  size: ButtonSize
  variant: ButtonVariant
  tone?: Tone
  loading: boolean
  disabled: boolean
}

export const ButtonContext = createContext<ButtonContextValue | null>(null)
export const useButtonContext = () => useContext(ButtonContext)
```

---

## 3. LỘ TRÌNH NÂNG CẤP TỪNG COMPONENT (COMPONENT-BY-COMPONENT SPECIFICATIONS)

### 3.1 Nâng Cấp `Button` & Đồng Bộ Hóa Liên Kết (Giai Đoạn 2 - P1)

#### Thực Trạng Cần Khắc Phục:
1. `Button.tsx` có 331 dòng vật lý, vi phạm quy tắc `FILE_SIZE_LIMIT` ($\le 250$ dòng) của bộ công cụ `audit:strict`.
2. Chưa có Compound Sub-components (`Button.Icon`, `Button.Spinner`, `Button.Text`), gây khó khăn khi lập trình viên cần bố cục phức tạp (icon đa tầng, spinner tùy biến vị trí).
3. Bùng nổ boolean props (`fullWidth`, `wide`, `mobileFull`, `responsiveIconOnly`) vi phạm triết lý `architecture-avoid-boolean-props.md`.
4. Thiếu cơ chế mở rộng vùng chạm cảm ứng mobile chuẩn WCAG 2.5.8 ($\ge 44\text{px}$) bằng pseudo-element.

#### Kế Hoạch Triển Khai Chi Tiết:
1. **Kiến trúc Compound Sub-components (Top-level Module Functions):**
   - `<Button.Icon position="left" | "right">{icon}</Button.Icon>`: Tự động ẩn khi nút đang `loading` và spinner cùng vị trí hiển thị; tự động căn giữa.
   - `<Button.Spinner size="..." />`: Animate CSS border container (`rendering-animate-svg-wrapper`), lấy kích thước tự động từ `ButtonContext.size`, tự động hiển thị khi `loading={true}`.
   - `<Button.Text truncate={boolean}>{text}</Button.Text>`: Quản lý co giãn text an toàn và chống tràn (overflow ellipsis).
2. **Duy Trì 100% Shorthand Props Hiện Hữu qua Adapter Tương Thích:**
   - Tiếp tục hỗ trợ các boolean props cũ `loading`, `loadingText`, `leftIcon`, `rightIcon`, `fullWidth`, `wide`, `mobileFull`, `responsiveIconOnly`, `truncate`.
   - Bộ chuyển đổi nội bộ trong `button-utils.ts` tự động ánh xạ `{ fullWidth, wide, mobileFull }` sang trục `width` tường minh.
3. **Đồng Bộ Hóa Kiến Trúc Nút Liên Kết (`ButtonLink` & `ButtonAnchor`):**
   - Giữ nguyên top-level named export [`ButtonLink`](../../client/src/components/ui/actions/Button.tsx#L170-L248) và [`ButtonAnchor`](../../client/src/components/ui/actions/Button.tsx#L250-L330) để tuân thủ 100% quy chuẩn `AGENTS.md` & `FRONTEND_CONVENTIONS.md`.
   - Gắn đồng thời vào namespace `Button`:
     - `Button.Link = ButtonLink`
     - `Button.Anchor = ButtonAnchor`
   - Cả `ButtonLink` và `ButtonAnchor` đều bọc `ButtonContext.Provider` để hỗ trợ đầy đủ các Sub-components (`Button.Icon`, `Button.Text`).
4. **Trợ năng W3C APG & Tối Ưu Hiệu Năng Vercel:**
   - Trạng thái dẫn xuất `isActuallyDisabled`, `effectiveRole` được tính toán trực tiếp đồng bộ trong render phase, **tuyệt đối không dùng `useEffect`** (`rerender-derived-state-no-effect`).
   - Tự động gán `aria-busy={loading ? "true" : undefined}` và `aria-disabled={disabled || loading ? "true" : undefined}`.
   - Đảm bảo bàn phím `Enter` và `Space` kích hoạt chuẩn mực.
   - Với `ButtonLink` / `ButtonAnchor`: Tự động gán `tabIndex={-1}` và ngăn chặn `onClick` (chặn điều hướng) khi bị disabled/loading.
5. **Đưa tệp về $\le 250$ dòng:**
   - Di chuyển CVA, context, pure helper `getButtonClasses` và types vào `button-utils.ts`.

---

### 3.2 Nâng Cấp `Alert` (Giai Đoạn 3 - P2)

#### Thực Trạng Cần Khắc Phục:
1. `Alert.tsx` hiện tại đã có `AlertTitle` và `AlertDescription` độc lập, nhưng chưa hỗ trợ cú pháp Compound chuẩn hóa (`Alert.Title`, `Alert.Description`, `Alert.Icon`, `Alert.Action`, `Alert.CloseButton`, `Alert.ProgressBar`).
2. Chưa có cơ chế đếm ngược tự đóng (`autoDismiss`) cho các thông báo cảnh báo tạm thời.
3. `<Alert.Icon />` chưa có khả năng tự động suy luận icon theo Tone ngữ nghĩa của Context.

#### Kế Hoạch Triển Khai Chi Tiết:
1. **Chuẩn Hóa Compound API:**
   ```tsx
   // Cú pháp Compound linh hoạt kết hợp đếm ngược
   <Alert tone="warning" emphasis="subtle" autoDismiss={5000} onClose={handleClose}>
     <Alert.Icon /> {/* Tự động render AlertTriangle từ Tone */}
     <Alert.Title>Gói tập sắp hết hạn!</Alert.Title>
     <Alert.Description>Hội viên còn 3 ngày trước khi gói tập hết hiệu lực.</Alert.Description>
     <Alert.Action>
       <Button size="sm" variant="outline">Gia Hạn Ngay</Button>
     </Alert.Action>
     <Alert.ProgressBar /> {/* Thanh tiến trình đếm ngược thời gian */}
     <Alert.CloseButton />
   </Alert>
   ```
2. **Cơ Chế Đếm Ngược & Trợ Năng WCAG 2.2.1:**
   - Prop `autoDismiss?: number` (thời gian tính bằng mili-giây, ví dụ `5000`).
   - **Tối ưu Vercel `rerender-use-ref-transient-values`:** Quản lý timer ID và mốc thời gian còn lại hoàn toàn bằng `useRef`, tránh re-render giật lag khi chuyển trạng thái.
   - Tích hợp **Pause on Hover / Focus:** Khi người dùng di chuột vào hoặc bàn phím focus vào Alert, bộ đếm timer tự động tạm dừng để đảm bảo người dùng có đủ thời gian đọc thông tin (đạt chuẩn WCAG 2.2.1 Timing Adjustable). Khi chuột rời đi / mất focus, timer tiếp tục chạy.
   - `<Alert.ProgressBar />`: Hiển thị thanh tiến trình trực quan thu hẹp dần theo thời gian còn lại thông qua CSS transition mượt mà.
3. **Trợ Năng APG Live Region Tự Động:**
   - `tone="danger"` hoặc `"warning"`: Tự động gán `role="alert"` và `aria-live="assertive"`.
   - `tone="info"`, `"success"`, `"accent"` hoặc `"neutral"`: Tự động gán `role="status"` và `aria-live="polite"`.
4. **Tương Thích Ngược Tuyệt Đối & Hoist Hằng Số:**
   - Hoist đối tượng `DEFAULT_ICONS` ra ngoài phạm vi component (`rerender-memo-with-default-value`).
   - Tiếp tục duy trì top-level named export: `AlertTitle`, `AlertDescription`.
   - Gắn namespace: `Alert.Title = AlertTitle`, `Alert.Description = AlertDescription`, `Alert.Icon = AlertIcon`, `Alert.Action = AlertAction`, `Alert.CloseButton = AlertCloseButton`, `Alert.ProgressBar = AlertProgressBar`.
   - Giữ nguyên cấu trúc Shorthand phẳng: `<Alert tone="success" title="..." description="..." onClose={fn} />`.

#### Kết Quả Nghiệm Thu Thực Tế (Phase 3 Completed):
- ✅ **Kiến trúc Triple-File:** `Alert.tsx` (172 dòng $\le 250$), `alert-utils.ts` (237 dòng), `Alert.test.tsx` (398 dòng).
- ✅ **React Fast Refresh:** `Alert.tsx` chỉ export components và types; Context/hooks nằm trong `alert-utils.ts`.
- ✅ **Compound API & Auto-Inference:** Đầy đủ 6 sub-components; `<Alert.Icon />` tự động map icon từ Tone.
- ✅ **Timer & WCAG 2.2.1:** `autoDismiss` kết hợp Pause on Hover/Focus với `useRef` transient timer (0 re-render per frame).
- ✅ **GPU Animation:** Keyframe `@keyframes alert-progress-shrink` tích hợp trong `styles/globals.css`.
- ✅ **Test & Audit:** 20/20 test cases PASS, Coverage 100% Statements / Lines, 91.56% Branch; 0 lỗi strict audit.

---

### 3.3 Nâng Cấp `Select` & Hợp Nhất Combobox (Giai Đoạn 4 - P3)

#### Thực Trạng Cần Khắc Phục:
1. `Select.tsx` hiện tại dùng `@radix-ui/react-select` nhưng đóng kín toàn bộ trong một component duy nhất, phân tích `children` thông qua `Children.toArray(children)` để tìm `<option>`, gây cứng nhắc và không thể tùy biến giao diện item/nhóm.
2. Chưa có `select-utils.ts`: Toàn bộ CSS classes được hardcode bên trong `Select.tsx`.
3. Phân mảnh với [`Combobox.tsx`](../../client/src/components/ui/forms/Combobox.tsx): Hiện tại hai thành phần chọn dữ liệu (Select không search và Combobox có search) chạy trên hai codebase tách rời, lặp lại logic trigger, error handling và FormField integration.

#### Kế Hoạch Triển Khai Chi Tiết:
1. **Kiến Trúc Động Cơ Kép (Dual-Engine Architecture):**
   - **Engine 1 - Radix Select (Mặc định - Khi không có search):** Sử dụng `@radix-ui/react-select` nguyên bản, đáp ứng 100% chuẩn W3C APG Listbox Pattern (Typeahead bằng phím chữ cái, `ArrowUp`/`ArrowDown`, `Enter`, `Escape`).
   - **Engine 2 - Radix Popover (Khi `searchable={true}` hoặc chứa `<Select.SearchInput>`):** Tự động chuyển đổi sang động cơ Popover kết hợp ô nhập tìm kiếm và bộ lọc autocomplete.
2. **Cấu Trúc Tách Tệp Chuẩn Mực:**
   - `select-utils.ts`: CVA variants cho `Trigger`, `Content`, `Item`, `GroupLabel`, `SearchInput`, và `SelectContext`.
   - `Select.tsx`: Thành phần trung tâm hỗ trợ cả Shorthand lẫn Compound:
     ```tsx
     // Cách 1: Shorthand All-in-One (có hoặc không có search)
     <Select
       label="Huấn luyện viên"
       searchable
       placeholder="Chọn huấn luyện viên..."
       options={trainerOptions}
       value={trainerId}
       onValueChange={setTrainerId}
     />

     // Cách 2: Compound Sub-components chuyên sâu
     <Select value={val} onValueChange={setVal} searchable>
       <Select.Trigger>
         <Select.Value placeholder="Chọn dịch vụ" />
       </Select.Trigger>
       <Select.Content>
         <Select.SearchInput placeholder="Tìm kiếm gói tập..." />
         <Select.Group label="Gói Cá Nhân">
           <Select.Item value="p1">Gói 1 Tháng</Select.Item>
           <Select.Item value="p2">Gói 6 Tháng</Select.Item>
         </Select.Group>
         <Select.Separator />
         <Select.Group label="Gói PT">
           <Select.Item value="pt1">10 Buổi kèm PT</Select.Item>
         </Select.Group>
       </Select.Content>
     </Select>
     ```
3. **Kế Hoạch Hợp Nhất & Chuyển Đổi `Combobox.tsx`:**
   - Sau khi hoàn tất `Select.tsx` All-in-One: Biến [`Combobox.tsx`](../../client/src/components/ui/forms/Combobox.tsx) thành một Facade Adapter bọc `<Select searchable={true} {...props} />`.
   - Đảm bảo toàn bộ 15+ vị trí đang import `Combobox` tiếp tục hoạt động 100% mà không bị lỗi biên dịch, đồng thời loại bỏ mã nguồn trùng lặp.
4. **Tích Hợp Chặt Chẽ với `<FormField>`:**
   - Tự động nhận diện `error`, `id`, `disabled`, `required`, `aria-describedby` từ `useFormField()`.

#### Kết Quả Nghiệm Thu Thực Tế (Phase 4 Completed):
- ✅ **Kiến trúc Tách Tệp Mô-đun Chuẩn Mực:** [`Select.tsx`](../../client/src/components/ui/forms/Select.tsx) (244 dòng $\le 250$), [`select-subcomponents.tsx`](../../client/src/components/ui/forms/select-subcomponents.tsx) (242 dòng $\le 250$), [`select-utils.ts`](../../client/src/components/ui/forms/select-utils.ts) (232 dòng $\le 250$), và [`Combobox.tsx`](../../client/src/components/ui/forms/Combobox.tsx) (27 dòng $\le 250$).
- ✅ **Động Cơ Kép (Dual-Engine Architecture):** Vận hành trên `@radix-ui/react-select` (mặc định - W3C APG Listbox) và tự động chuyển sang `@radix-ui/react-popover` khi `searchable={true}`.
- ✅ **Hợp Nhất Toàn Diện & Facade Adapter:** [`Combobox.tsx`](../../client/src/components/ui/forms/Combobox.tsx) chuyển thành Facade Adapter bọc `<Select searchable {...props} />` giúp loại bỏ hoàn toàn mã nguồn trùng lặp và giảm thêm 3 cảnh báo toàn dự án (Delta: -9).
- ✅ **Đầy Đủ 8 Compound Sub-components:** `Select.Trigger`, `Select.Value`, `Select.Content`, `Select.SearchInput`, `Select.Group`, `Select.Item`, `Select.Separator`, `Select.Empty` kèm gán `displayName` chuẩn DevTools.
- ✅ **Trợ Năng & Tương Thích Biểu Mẫu:** Tích hợp `useFormField()` (id, aria-describedby, aria-invalid), hỗ trợ mobile touch-target $\ge 44\text{px}$ qua lớp phủ vô hình `after:min-h-[44px]`, tương thích 100% với thẻ `<option>` legacy và mảng children text phức tạp.
- ✅ **Kiểm Thử & Audit Xuất Sắc:** 21/21 tests PASS trong [`Select.test.tsx`](../../client/src/components/ui/forms/Select.test.tsx) và [`Combobox.test.tsx`](../../client/src/components/ui/forms/Combobox.test.tsx); Coverage đạt **99.57% Statements**, **100% Functions**, **99.57% Lines**, **88.72% Branches**; 0 lỗi `audit:strict`, 0 lỗi `verify:docs`, 0 lỗi `type-check`, 897/897 tests toàn client PASS, `build` thành công 100%.

---

## 4. MA TRẬN PHÂN KỲ TRIỂN KHAI & TIÊU CHÍ ĐÁNH GIÁ (PHASED MATRIX & DOD)

| Giai Đoạn | Component Mục Tiêu | Mức Ưu Tiên | Phụ Thuộc | Phạm Vi Tệp Tin | Tiêu Chí Hoàn Thành (Definition of Done) |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **Giai Đoạn 1** | **`Badge`** | P0 | Không | `Badge.tsx`, `badge-utils.ts`, `Badge.test.tsx` | **ĐÃ HOÀN TẤT:** 20/20 Vitest PASS, 0 lỗi `verify:docs`, 0 delta `audit:strict`. |
| **Giai Đoạn 2** | **`Button` & Links** | P1 | Giai Đoạn 1 | `Button.tsx`, `button-utils.ts`, `Button.test.tsx` | **ĐÃ HOÀN TẤT:** 24/24 Vitest PASS, Coverage 98.51% (Branches 90.07%), `Button.tsx` (238 dòng) & `button-utils.ts` (242 dòng) $\le 250$ dòng (xóa warning FILE_SIZE_LIMIT, cảnh báo toàn dự án giảm 3), 0 lỗi `type-check`, 0 lỗi `verify:docs`, 869/869 tests client PASS, `build` thành công 100%. |
| **Giai Đoạn 3** | **`Alert`** | P2 | Giai Đoạn 2 | `Alert.tsx`, `alert-utils.ts`, `Alert.test.tsx` | - Compound Sub-components (`Title`, `Description`, `Icon`, `Action`, `CloseButton`, `ProgressBar`).<br/>- Cơ chế `autoDismiss` đếm ngược dùng `useRef` kèm pause on hover/focus (WCAG 2.2.1).<br/>- Duy trì export `AlertTitle`, `AlertDescription`.<br/>- Coverage $\ge 90\%$, tệp $\le 250$ dòng. |
| **Giai Đoạn 4** | **`Select` All-in-One** | P3 | Giai Đoạn 2 | `Select.tsx`, `select-utils.ts`, `select-subcomponents.tsx`, `Select.test.tsx`, `Combobox.tsx` | **ĐÃ HOÀN TẤT:** 21/21 Vitest PASS, Coverage 99.57% Statements / 100% Functions / 88.72% Branches, 100% tệp $\le 250$ dòng, Facade `Combobox.tsx` 27 dòng, cảnh báo toàn dự án giảm 9, 0 lỗi `type-check`, 0 lỗi `audit:strict`, 0 lỗi `verify:docs`, 897/897 tests client PASS, `build` thành công 100%. |

---

## 5. TIÊU CHÍ VÀNG NGHIỆM THU CHO MỌI UI PRIMITIVE (THE 7 GOLDEN DOD RULES)

Mọi component được nâng cấp theo lộ trình này bắt buộc phải đạt đủ 7 Tiêu chí Vàng:

1. **Tuân Thủ Tháp Ngữ Nghĩa Semantic:** Tầng primitive là nơi duy nhất chứa thẻ tương tác gốc (`<button>`, `<a>`, `<select>`, `<input>`); mọi component xuất ra đều bọc ngữ nghĩa APG và ARIA attributes đầy đủ.
2. **100% Semantic HEX Tokens:** Không chứa bất kỳ inline style, không dùng Tailwind arbitrary colors (`bg-[#...]`), chỉ dùng Semantic Tokens (`bg-action-primary`, `text-action-primary-fg`, `border-line-subtle`, `text-fg-primary`).
3. **Kiến Trúc 3 Tệp Độc Lập & Giới Hạn File Size:**
   - Phân tách bắt buộc: `<comp>-utils.ts`, `<Comp>.tsx`, `<Comp>.test.tsx`.
   - Mỗi tệp mã nguồn TSX/TS bắt buộc $\le 250$ dòng vật lý (`FILE_SIZE_LIMIT`), bảo đảm Single Responsibility Principle.
4. **Dual-API Hoàn Chỉnh:** Hỗ trợ song song cả **Shorthand Props** (tiện lợi, phẳng) lẫn **Compound Sub-components** (tùy biến sâu qua React Context).
5. **Trợ Năng W3C APG & WCAG 2.2 AA:** Quản lý ARIA attributes, Live Regions, trạng thái bàn phím (`Enter`, `Space`, `Arrows`, `Escape`, `Tab`) và cơ chế dừng timer khi tương tác.
6. **Mobile Touch Target $\ge 44\text{px}$ Không Biến Dạng:** Áp dụng lớp phủ vô hình (Pseudo-element Hit Expander `after:min-h-[44px] after:min-w-[44px]`), bảo đảm vùng chạm ngón tay đạt chuẩn LINE LIFF mà không làm vỡ kích thước thị giác của các nút nhỏ (`xs`, `sm`, `icon`).
7. **Kiểm Thử Định Lượng Tự Động Toàn Diện:**
   - Bộ test Vitest đạt **Code Coverage $\ge 90\%$** và bao phủ 100% ma trận variants $\times$ sizes $\times$ tones $\times$ states $\times$ keyboard navigation.
   - Vượt qua kiểm toán `npm run audit:strict` với **0 lỗi cấp ERROR và không tăng delta WARN**.
   - Vượt qua kiểm tra tài liệu `npm run verify:docs` với **0 warnings**.
   - Vượt qua kiểm tra kiểu dữ liệu `npm run type-check` và lệnh `npm run build`.

---

## 6. BỘ QUY CHUẨN KỸ THUẬT VERCEL & ĐỒNG BỘ NGUYÊN TẮC CLIENT/DOCS

Nhằm đảm bảo chất lượng kỹ thuật cao cấp, hiệu năng mượt mà và khả năng bảo trì bền vững, mọi mã nguồn phát triển theo lộ trình này bắt buộc phải tuân thủ nghiêm ngặt 4 nhóm quy chuẩn:

### 6.1 Vercel Composition Patterns (`vercel-composition-patterns`)

1. **Tránh Bùng Nổ Boolean Props (`architecture-avoid-boolean-props`):**
   - Không tạo thêm các boolean flags chồng chéo để tùy biến giao diện.
   - Gom các thuộc tính kích thước, bố cục thành các trục **Explicit String Variants** (ví dụ: `width?: 'auto' | 'full' | 'mobile-full'`).
   - Khuyến khích giải quyết các ca hiển thị responsive phức tạp bằng cách ghép Compound Sub-components (ví dụ: `<Button.Icon className="sm:inline" />`) thay vì truyền cờ `responsiveIconOnly={true}`.
2. **Kiến Trúc Compound Components Chuẩn Mực (`architecture-compound-components`):**
   - Chia tách component phức tạp thành các Sub-components độc lập chia sẻ Context chung.
   - Các Sub-components đọc trạng thái từ Context thay vì truyền props lòng vòng (prop drilling).
3. **Phân Định Quy Chuẩn `forwardRef` Giữa React 18 và React 19 (`react19-no-forwardref`):**
   - Do hệ thống RoGym đang hoạt động trên **React 18.3.1**, quy chuẩn bắt buộc là **tiếp tục sử dụng `forwardRef`** cho toàn bộ primitive components nhằm đảm bảo khả năng chuyển tiếp ref an toàn cho Radix UI, Tooltip, và Form autofocus.
   - Quy tắc loại bỏ `forwardRef` của React 19 sẽ chỉ được áp dụng khi toàn bộ dự án nâng cấp `package.json` lên React 19 trong tương lai.

### 6.2 Vercel React Best Practices (`vercel-react-best-practices`)

1. **Trạng Thái Dẫn Xuất Không Dùng Effect (`rerender-derived-state-no-effect`):**
   - Tính toán các giá trị phái sinh (`isActuallyDisabled`, `effectiveRole`, `ariaLive`, `spinnerClass`) đồng bộ ngay trong render phase. Tuyệt đối không lưu trữ state trùng lặp và không dùng `useEffect` để đồng bộ state dẫn xuất.
2. **Sử Dụng `useRef` Cho Các Giá Trị Biến Thiên Thường Xuyên (`rerender-use-ref-transient-values`):**
   - Trong tính năng đếm ngược `autoDismiss` của `Alert`, lưu trữ ID bộ hẹn giờ (`timerRef`) và thời gian bắt đầu trong `useRef` để việc tạm dừng (hover/focus) không gây re-render toàn bộ cây component.
3. **Tối Ưu Hoạt Ảnh Xoay (`rendering-animate-svg-wrapper`):**
   - Đối với spinner loading trong `Button`, áp dụng class hoạt ảnh quay tròn `animate-spin` trên thẻ wrapper hoặc border CSS tinh gọn, không kích hoạt layout thrashing trên các thẻ SVG phức tạp.
4. **Cấm Định Nghĩa Component Lồng Nhau (`rerender-no-inline-components`):**
   - Tuyệt đối không định nghĩa hàm component con bên trong hàm render của component cha. Toàn bộ Sub-components (`Button.Icon`, `Button.Text`, `Alert.Title`...) bắt buộc phải được khai báo ở phạm vi module (top-level scope) để tránh việc React hủy và tạo lại DOM nodes trên mỗi lần render.
5. **Hoist Các Hằng Số Và Cấu Hình Tĩnh (`rerender-memo-with-default-value`):**
   - Đưa toàn bộ icon mặc định (`DEFAULT_ICONS`), map kích cỡ, và style config tĩnh ra ngoài component.

### 6.3 Vercel Client Performance Optimization (`vercel-optimize` for Vite SPA)

1. **Tối Ưu Chỉ Số Tương Tác Kế Tiếp (INP $\le 200\text{ms}$):**
   - Tối ưu các sự kiện nhấn nút bấm và mở dropdown menu, bảo đảm main-thread không bị khóa bởi các tác vụ nặng khi người dùng thao tác.
2. **Tối Ưu Hóa Gói Tải & Tree-Shaking (`bundle-barrel-imports`):**
   - Đảm bảo tệp [`components/ui/index.ts`](../../client/src/components/ui/index.ts) xuất khẩu mã nguồn dạng ES Module sạch, cho phép Vite và Rollup dễ dàng loại bỏ các component không được sử dụng khi đóng gói ứng dụng.
3. **Phân Tách Mã Nguồn Động (Code Splitting):**
   - Đối với các module phức tạp hoặc nặng (như bộ chọn ngày `react-day-picker` hay bộ chọn emoji `emoji-picker-react` khi tích hợp vào dropdowns), áp dụng cơ chế dynamic import / React.lazy để tải theo nhu cầu.

### 6.4 Đồng Bộ Hóa 100% Nguyên Tắc `client/docs` (Master 19 Rules)

1. **Quy Tắc 1 - Ranh Giới Tháp Ngữ Nghĩa ([`08-semantic-design-system.md`](../../client/docs/08-semantic-design-system.md)):**
   - Tầng `src/pages/*` và `src/components/*` không bao giờ chứa thẻ tương tác gốc (`<button>`, `<a>`, `<select>`). Mọi tương tác bắt buộc phải thông qua `Button`, `ButtonLink`, `ButtonAnchor`, `Select`.
2. **Quy Tắc 2 - 100% Semantic HEX Tokens ([`06-styling-and-design-tokens.md`](../../client/docs/06-styling-and-design-tokens.md)):**
   - Nghiêm cấm hoàn toàn mã màu tùy tiện (`bg-white`, `text-black`, `border-gray-300`). Chỉ sử dụng Semantic Tokens (`bg-surface-card`, `text-fg-primary`, `border-line-subtle`).
3. **Quy Tắc 3 - Tương Thích Biểu Mẫu ([`05-forms-and-validation.md`](../../client/docs/05-forms-and-validation.md)):**
   - `Select` và `Button` (thông qua `SubmitButton`) tích hợp tự động với `<FormField>`, liên kết chặt chẽ `id`, `aria-describedby`, `aria-invalid`.
4. **Quy Tắc 4 - Chuẩn Mực Trợ Năng WCAG 2.2 AA ([`09-accessibility.md`](../../client/docs/09-accessibility.md)):**
   - Độ tương phản đạt tối thiểu $4.5:1$, viền `focus-visible:ring-2` rõ nét trên cả Dark và Light theme, và hỗ trợ điều hướng bàn phím chuẩn W3C APG.

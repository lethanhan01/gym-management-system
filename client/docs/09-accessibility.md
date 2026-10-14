# Chuyên Đề 09: Khả Năng Tiếp Cận & Chuẩn Trợ Năng (Accessibility — WCAG 2.1 AA)

> **Dự án:** RoGym Management System  
> **Cổng quy chuẩn chính:** [`client/FRONTEND_CONVENTIONS.md`](../FRONTEND_CONVENTIONS.md) | [Mục lục tài liệu](./README.md)  
> **Phiên bản:** 8.0 (Semantic Accessibility — WCAG 2.1 AA)  
> **Trạng thái:** Bắt buộc tuân thủ 100% (Strict Mandatory)  
> **Cơ sở tham chiếu:** W3C WAI-ARIA APG (Authoring Practices Guide), WCAG 2.1 AA, `vitest-axe`  
> **Vị trí tài liệu:** Nguồn Chân Lý Chuyên Sâu cho Trụ cột S4 (Semantic Accessibility) của Frontend RoGym; cung cấp hướng dẫn triển khai kỹ thuật WAI-ARIA Authoring Practices (APG), quy chuẩn tương phản màu sắc định lượng, và ma trận kiểm thử tự động hóa với `vitest-axe`.  
> **Mục tiêu cốt lõi:** Đảm bảo hệ thống RoGym có thể được vận hành mượt mà bởi mọi đối tượng người dùng, bao gồm người dùng chỉ dùng bàn phím (Keyboard-only users), người dùng thiết bị trợ thính/trợ thị (Screen Readers), và người khiếm thị màu (Color blindness).

---

## 1. Cấu Trúc DOM & Điều Hướng Bàn Phím (Landmarks & Keyboard Navigation)

### 1.1 Vùng Địa Tiêu Chuẩn (Landmark Regions)
Mỗi tuyến đường giao diện (page route) bắt buộc phải có đầy đủ cấu trúc phân tầng ngữ nghĩa rõ ràng:
- `<header>`: Chứa thanh điều hướng trên cùng, logo thương hiệu và avatar thông tin người dùng.
- `<nav>`: Danh mục các liên kết chuyển hướng menu chính hoặc tab phụ.
- `<main id="main-content">`: Vùng chứa nội dung nghiệp vụ trọng yếu của trang. **Mỗi trang chỉ có duy nhất 1 thẻ `<main>`**.
- `<aside>`: Bảng điều khiển thanh bên (Sidebar), danh sách phụ, hoặc bảng thống kê bổ trợ.
- `<footer>`: Chân trang, bản quyền và thông tin liên hệ.

### 1.2 Liên Kết Bỏ Qua (Skip-Link)
Tại `AppShell` hoặc `DashboardLayout`, bắt buộc cung cấp một liên kết ẩn trợ năng đầu tiên:
```tsx
<a
  href="#main-content"
  className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-100 focus:px-4 focus:py-2 focus:bg-action-primary focus:text-action-primary-fg focus:rounded-md focus:shadow-lg"
>
  Nhảy đến nội dung chính (Skip to content)
</a>
```
Khi người dùng bấm phím `Tab` lần đầu tiên sau khi tải trang, nút này sẽ hiển thị nổi bật, cho phép người dùng bàn phím nhảy thẳng qua menu điều hướng dài để tới ngay nội dung trang.

### 1.3 Thứ Tự Cấp Bậc Heading (`h1..h6`)
- **Duy nhất 1 thẻ `<h1>`**: Mỗi trang giao diện đại diện cho một chủ đề chính duy nhất, do đó chỉ được phép có 1 thẻ `<h1>`.
- **Không nhảy cóc cấp bậc**: Thứ tự tiêu đề phải tăng tuần tự từ `h1` → `h2` → `h3`. Nghiêm cấm việc nhảy trực tiếp từ `h1` sang `h4` chỉ để mượn kích thước chữ nhỏ hơn (thay vào đó phải dùng class kích thước hoặc CVA typography).

---

## 2. Quy Chuẩn WAI-ARIA & Tương Tác Người Dùng (APG)

### 2.1 Quy Tắc Vàng Của ARIA
> *"Không dùng ARIA tốt hơn là dùng ARIA sai."* (First Rule of ARIA)

Bất cứ khi nào thẻ HTML5 thuần túy có thể đáp ứng được ngữ nghĩa (ví dụ: dùng `<button>` thay vì `<div role="button">`, dùng `<dialog>` hoặc `<nav>`), ưu tiên 100% sử dụng thẻ thuần. Chỉ áp dụng các thuộc tính ARIA (`aria-*`, `role`) để bổ trợ trạng thái tương tác phức tạp hoặc khi component động không có thẻ HTML tương đương.

### 2.2 Nút Bấm Chỉ Chứa Icon (Icon-Only Buttons)
Mọi nút bấm không có văn bản trực quan (ví dụ: nút đóng `X`, nút kính lúp tìm kiếm, nút chuông thông báo) bắt buộc phải có nhãn diễn giải trợ năng:
```tsx
// ✅ Chuẩn: Dùng aria-label
<Button variant="ghost" size="sm" aria-label="Đóng hộp thoại" onClick={onClose}>
  <Icon name="x" />
</Button>

// ✅ Chuẩn: Dùng thẻ ẩn sr-only
<Button variant="ghost" size="sm" onClick={onClose}>
  <Icon name="x" aria-hidden="true" />
  <span className="sr-only">Đóng hộp thoại</span>
</Button>
```

### 2.3 Hộp Thoại & Ngăn Kéo (Dialog, Sheet & Modal)
Các hộp thoại nổi bắt buộc tuân theo chuẩn tương tác APG Modal Dialog:
1. **Bẫy tiêu điểm (Focus Trap)**: Khi hộp thoại mở ra, tiêu điểm bàn phím chỉ được phép tuần hoàn bên trong các phần tử tương tác của hộp thoại, không được phép lọt ra nội dung trang nền phía sau.
2. **Đóng bằng phím Escape**: Bấm phím `Escape` lập tức đóng hộp thoại và hủy bỏ thao tác.
3. **Phục hồi tiêu điểm**: Khi hộp thoại đóng lại, tiêu điểm bàn phím tự động trả về đúng nút bấm đã kích hoạt mở nó.
4. **Thuộc tính ARIA**: Thẻ container của modal bắt buộc có `role="dialog"`, `aria-modal="true"`, và `aria-labelledby="dialog-title-id"`.

---

## 3. Trợ Năng Biểu Mẫu Nhập Liệu (Form Accessibility)

Biểu mẫu là nơi phát sinh nhiều rào cản trợ năng nhất. Toàn bộ các trường dữ liệu trong RoGym phải được bao bọc bởi bộ ba Primitives `<Form>`, `<FormField>`, và `<SubmitButton>`:

```mermaid
flowchart LR
    L["<label htmlFor='email'>"] ---|"Liên kết qua ID"| I["<Input id='email'>"]
    I ---|"aria-describedby"| H["<p id='email-hint'>Gợi ý</p>"]
    I ---|"aria-describedby & aria-invalid"| E["<p id='email-error' role='alert'>Lỗi</p>"]
```

1. **Liên kết Label và Input**: Mỗi `<Input>`, `<Select>`, hoặc `<Textarea>` bắt buộc phải có thuộc tính `id` khớp với thuộc tính `htmlFor` của thẻ `<label>`.
2. **Thông báo lỗi với `aria-invalid`**: Khi có lỗi xác thực (validation error), trường nhập liệu phải có `aria-invalid="true"`.
3. **Mô tả trợ năng với `aria-describedby`**: Thuộc tính `aria-describedby` của input phải trỏ tới danh sách ID của cả dòng gợi ý (hint) và dòng thông báo lỗi (error), ví dụ: `aria-describedby="email-hint email-error"`.

---

## 4. Quản Lý Tiêu Điểm Bàn Phím (Focus Management)

### 4.1 Token `focus-ring` & Trạng Thái `:focus-visible`
- Trạng thái tiêu điểm chỉ hiển thị khi người dùng thao tác bằng bàn phím (phím `Tab`), không hiển thị viền khó coi khi người dùng click bằng chuột. Điều này đạt được thông qua pseudo-class `:focus-visible`.
- Toàn bộ các phần tử tương tác trong hệ thống sử dụng chung token vòng viền tiêu điểm:
  - Dark Theme: `--color-focus-ring: #42e09e` (xanh ngọc sáng, nổi bật trên nền đen).
  - Light Theme: `--color-focus-ring: #0d9488` (xanh ngọc sẫm, tương phản rõ trên nền sáng).

### 4.2 Cấm Xóa Bỏ Viền Tiêu Điểm Thiếu Thay Thế (`A11Y_OUTLINE_NONE`)
Tuyệt đối nghiêm cấm việc đặt `outline: none` hoặc class `outline-none` trong CSS/Tailwind mà không định nghĩa viền thay thế qua `focus-visible:ring-2 focus-visible:ring-focus-ring`.

---

## 5. Vùng Bấm Chạm & Giảm Chuyển Động (Mobile & Motion)

### 5.1 Kích Thước Vùng Bấm Chạm Tối Thiểu $44 \times 44\text{px}$
Trên thiết bị di động và môi trường nhúng LINE LIFF, kích thước ngón tay chạm cần vùng đệm an toàn.
- Mọi nút bấm, tab điều hướng, và ô checkbox/radio tương tác phải có kích thước tối thiểu:
  `min-h-[44px] min-w-[44px]`
- Nếu icon trực quan chỉ có kích thước 20px hoặc 24px, container bao quanh icon hoặc padding phải được mở rộng để đảm bảo diện tích bấm chạm đạt $\ge 44 \times 44\text{px}$.

### 5.2 Tôn Trọng Thiết Lập Giảm Chuyển Động (`prefers-reduced-motion`)
Nhiều người dùng gặp hội chứng tiền đình hoặc hoa mắt khi gặp các hiệu ứng chuyển động mạnh hoặc marquee liên tục.
- Mọi animation trong CSS hoặc Tailwind bắt buộc phải được bọc trong truy vấn media:
```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

---

## 6. Kỷ Luật Độ Tương Phản Màu Sắc (WCAG 2.1 AA Contrast Matrix)

### 6.1 Tiêu Chuẩn Tương Phản Định Lượng
- **Văn bản thường (Normal text, $< 18\text{pt}$ hoặc $< 14\text{pt}$ đậm)**: Tỷ lệ tương phản $L_1 / L_2 \ge 4.5:1$.
- **Văn bản lớn (Large text, $\ge 18\text{pt}$ hoặc $\ge 14\text{pt}$ đậm)**: Tỷ lệ tương phản $\ge 3.0:1$.
- **Giao diện người dùng & Đồ họa tương tác (UI components, borders, focus rings)**: Tỷ lệ tương phản $\ge 3.0:1$.

### 6.2 Ma Trận Cặp Token Bắt Buộc Đạt Chuẩn (Contrast Pairs)
Hệ thống kiểm toán tự động `npm run audit:contrast` sẽ liên tục đo đạc các cặp màu sau trên cả Dark Theme và Light Theme:

| Cặp Màu Kiểm Tra | Dark Theme Tương Phản | Light Theme Tương Phản | Tiêu Chuẩn Tối Thiểu | Đánh Giá |
|---|:---:|:---:|:---:|:---:|
| `text-primary` trên `surface-base` | **17.8 : 1** | **15.2 : 1** | $\ge 4.5:1$ | ✅ Đạt WCAG AAA |
| `text-secondary` trên `surface-base` | **10.5 : 1** | **7.1 : 1** | $\ge 4.5:1$ | ✅ Đạt WCAG AAA |
| `text-muted` trên `surface-card` | **5.8 : 1** | **4.9 : 1** | $\ge 4.5:1$ | ✅ Đạt WCAG AA |
| `action-primary-fg` trên `action-primary` | **4.8 : 1** | **4.6 : 1** | $\ge 4.5:1$ | ✅ Đạt WCAG AA |
| `status-danger-fg` trên `status-danger-bg` | **5.2 : 1** | **6.1 : 1** | $\ge 4.5:1$ | ✅ Đạt WCAG AA |
| `status-success-fg` trên `status-success-bg` | **6.4 : 1** | **5.5 : 1** | $\ge 4.5:1$ | ✅ Đạt WCAG AA |
| `status-warning-fg` trên `status-warning-bg` | **5.9 : 1** | **5.1 : 1** | $\ge 4.5:1$ | ✅ Đạt WCAG AA |
| `focus-ring` viền trên `surface-base` | **4.2 : 1** | **3.8 : 1** | $\ge 3.0:1$ | ✅ Đạt WCAG AA (UI) |

---

## 7. Danh Mục Toàn Diện Quy Chuẩn Semantic Accessibility (`SEM-A11Y-*`)

#### `SEM-A11Y-001` Cấu Trúc Landmark Duy Nhất & Skip-Link
- **Trạng thái:** `Planned` (Phase 7) → `Enforced` (Phase 8)
- **Mức độ kiểm toán:** `vitest-axe` trên Layout components
- **Mô tả:** Mỗi route có duy nhất 1 thẻ `<main id="main-content">` và có liên kết ẩn `skip-link` nhảy tới nội dung chính.

#### `SEM-A11Y-002` Kiểm Soát Thứ Tự Cấp Bậc Heading
- **Trạng thái:** `Audited` (Phase 2) → `Enforced` (Phase 8)
- **Mức độ kiểm toán:** `WARNING` (`A11Y_HEADING_ORDER`)
- **Mô tả:** Duy nhất 1 thẻ `<h1>` trên trang, các thẻ `h2..h6` tăng tuần tự không nhảy cóc cấp bậc.

#### `SEM-A11Y-003` Nối Dây Liên Kết Trợ Năng Biểu Mẫu
- **Trạng thái:** `Planned` (Phase 7) → `Enforced` (Phase 8)
- **Mức độ kiểm toán:** Unit tests `<FormField>` & `vitest-axe`
- **Mô tả:** Toàn bộ form input phải được nối dây `id` ↔ `htmlFor`, `aria-describedby` và `aria-invalid`.

#### `SEM-A11Y-004` Nhãn Bắt Buộc Cho Nút Icon-Only
- **Trạng thái:** `Audited` (Phase 2) → `Enforced` (Phase 8)
- **Mức độ kiểm toán:** `WARNING` (`A11Y_ICON_BUTTON_LABEL`)
- **Mô tả:** Mọi nút bấm không chứa text trực quan bắt buộc phải có `aria-label` hoặc thẻ con ẩn `sr-only`.

#### `SEM-A11Y-005` Thuộc Tính Alt Cho Mọi Thẻ Ảnh
- **Trạng thái:** `Audited` (Phase 2) → `Enforced` (Phase 8)
- **Mức độ kiểm toán:** `WARNING` (`A11Y_IMG_ALT`)
- **Mô tả:** Mọi thẻ `<img>` bắt buộc phải có thuộc tính `alt`. Nếu là ảnh trang trí, dùng `alt=""`.

#### `SEM-A11Y-006` Cấm Xóa Viền Focus Bằng Outline-None Thiếu Thay Thế
- **Trạng thái:** `Audited` (Phase 2) → `Enforced` (Phase 8)
- **Mức độ kiểm toán:** `WARNING` (`A11Y_OUTLINE_NONE`)
- **Mô tả:** Cấm sử dụng `outline: none` hoặc `outline-none` mà không cung cấp trạng thái `focus-visible:` rõ ràng.

#### `SEM-A11Y-007` Nhãn Cho Các Trường Nhập Liệu Độc Lập
- **Trạng thái:** `Audited` (Phase 2) → `Enforced` (Phase 8)
- **Mức độ kiểm toán:** `WARNING` (`FORMS_LABEL_ASSOC`)
- **Mô tả:** Input đứng ngoài FormField (vd: ô tìm kiếm search input trên header) bắt buộc phải có `aria-label` hoặc `aria-labelledby`.

#### `SEM-A11Y-008` Hỗ Trợ Giảm Chuyển Động (`prefers-reduced-motion`)
- **Trạng thái:** `Audited` (Phase 2) → `Enforced` (Phase 8)
- **Mức độ kiểm toán:** `WARNING` (`A11Y_REDUCED_MOTION`)
- **Mô tả:** Mọi animation CSS bắt buộc phải bọc trong truy vấn media `@media (prefers-reduced-motion: reduce)`.

#### `SEM-A11Y-009` Kích Thước Vùng Bấm Chạm Mobile $\ge 44 \times 44\text{px}$
- **Trạng thái:** `Planned` (Phase 7) → `Enforced` (Phase 8)
- **Mô tả:** Mọi nút bấm, tab điều hướng và icon tương tác trên Mobile/LIFF có kích thước tối thiểu $44 \times 44\text{px}$.

#### `SEM-A11Y-010` Kỷ Luật Độ Tương Phản Màu Sắc WCAG AA
- **Trạng thái:** `Planned` (Phase 2/4) → `Enforced` (Phase 8)
- **Mức độ kiểm toán:** Engine `npm run audit:contrast`
- **Mô tả:** 100% các cặp màu chữ/nền và đường viền UI trong hệ thống đạt chuẩn $\ge 4.5:1$ (chữ thường) và $\ge 3.0:1$ (UI/chữ lớn) trên cả Dark và Light themes.

#### `SEM-A11Y-011` Không Dựa Duy Nhất Vào Màu Sắc Để Biểu Đạt Trạng Thái
- **Trạng thái:** `Planned` (Phase 7) → `Enforced` (Phase 8)
- **Mô tả:** Mọi chỉ báo trạng thái (StatusBadge, Alert) bắt buộc phải có icon trợ năng hoặc text diễn giải đi kèm; không được chỉ dùng chấm tròn màu đơn thuần.

#### `SEM-A11Y-012` Quản Lý Bẫy Tiêu Điểm Hộp Thoại (Modal Focus Trap)
- **Trạng thái:** `Planned` (Phase 7) → `Enforced` (Phase 8)
- **Mô tả:** Modal, Sheet, Dialog bắt buộc có focus trap, phím `Escape` để đóng, phục hồi tiêu điểm sau khi đóng và có `aria-modal="true"`.

#### `SEM-A11Y-013` Tự Động Đồng Bộ Thuộc Tính `<html lang>`
- **Trạng thái:** `Planned` (Phase 7) → `Enforced` (Phase 8)
- **Mô tả:** Thuộc tính `lang` trên thẻ gốc `<html>` phải tự động cập nhật chính xác theo ngôn ngữ lựa chọn của người dùng (`vi` hoặc `en`) để các công nghệ đọc màn hình phát âm đúng ngữ điệu.

---

## 8. Kiểm Thử Khả Năng Tiếp Cận Tự Động Với `vitest-axe`

Ở Phase 7, gói thư viện `vitest-axe` sẽ được tích hợp để tự động quét vi phạm WCAG trên toàn bộ UI Primitives:

```typescript
import { render } from '@testing-library/react'
import { axe, toHaveNoViolations } from 'vitest-axe'
import { describe, expect, it } from 'vitest'
import { Button } from '@/components/ui/Button'

expect.extend(toHaveNoViolations)

describe('Accessibility Smoke Test: <Button />', () => {
  it('should have zero accessibility violations according to axe-core', async () => {
    const { container } = render(<Button tone="accent">Bấm Vào Đây</Button>)
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})
```

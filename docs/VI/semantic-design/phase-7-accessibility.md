# Phase 7 — Semantic Accessibility & Contrast Verification (WCAG 2.1 / 2.2 AA)

> **Mục tiêu:** Nâng tầm khả năng truy cập (Accessibility - A11y) của toàn bộ hệ thống RoGym từ "có ý thức" lên **chuẩn mực kiểm chứng định lượng được** theo tiêu chuẩn **WCAG 2.1 / 2.2 AA**. Đảm bảo: cấu trúc Landmark/Heading/Skip-link chuẩn mực, biểu mẫu trợ năng đầy đủ ARIA, bàn phím điều hướng mượt mà với `focus-visible`, kích thước chạm (touch target) tối thiểu 44×44px cho Mobile & LINE LIFF, **độ tương phản màu sắc đạt 100% trên cả Dark và Light theme**, và tôn trọng tùy chọn giảm chuyển động (`prefers-reduced-motion`).
> **Nguồn chân lý kỹ thuật:** [Chuyên Đề 09: Tiêu Chuẩn Khả Năng Tiếp Cận & W3C WCAG 2.2 AA](../../client/docs/09-accessibility.md) | [Chuyên Đề 05: Biểu Mẫu Nhập Liệu](../../client/docs/05-forms-and-validation.md) | [FRONTEND_CONVENTIONS.md](../../client/FRONTEND_CONVENTIONS.md) | [Appendix B](./appendix-b-audit-rule-map.md) | [Appendix C](./appendix-c-verification-playbook.md)
> **Công cụ kiểm chứng:** `vitest-axe` (kiểm thử DOM tự động) + `audit:a11y` (ratchet tĩnh) + `audit:contrast` (kiểm tra toán học độ tương phản 2 theme).
> **Rủi ro:** Trung bình · Đổi UI: Có kiểm soát (tinh chỉnh nhẹ độ sáng một số token text/border để đạt chuẩn contrast; vòng viền focus hiển thị rõ ràng) · Phụ thuộc: Phase 5 (mã màu đã dọn sạch về Semantic Tokens) và Phase 6 (UI primitives đã chuẩn hóa qua CVA).

---

## 1. Hiện trạng Trợ năng (Khảo sát Thực tế ngày 2026-10-14; Tái đo tại Phase 0)

| Chỉ số Khảo sát | Giá trị Hiện tại | Nhận xét & Điểm cần Khắc phục |
|---|---|---|
| Thuộc tính `aria-label` | 207 | Khá tốt trên các nút biểu tượng chính |
| Thuộc tính `aria-describedby` | **0** | **Lỗ hổng nghiêm trọng:** `FormField` chưa liên kết thông báo lỗi và text gợi ý tới input control |
| Thuộc tính `aria-invalid` | 5 | Quá ít so với tổng số lượng biểu mẫu trên toàn hệ thống |
| Thuộc tính `role=` | 29 | Cần rà soát tính hợp lệ và ngữ nghĩa chuẩn |
| Thẻ `<img` | 33 (23 dòng nghi vấn thiếu `alt`) | Cần kiểm tra thuộc tính xuống dòng và bổ sung `alt=""` cho ảnh trang trí |
| Tiện ích `outline-none` trong TSX | 29 | Xóa viền focus mặc định mà **chưa có** `focus-visible:` thay thế tương xứng |
| Định nghĩa `outline:none/0` trong CSS | 4 | Cần thay thế bằng biến focus chuẩn ngữ nghĩa |
| Cặp thẻ `focus-visible` (TSX / CSS) | 10 / 21 | Hệ thống focus đã có nền tảng CSS nhưng áp dụng không đồng đều trong TSX |
| Cấu trúc Heading `<h1>` / `<h2>` / `<h3>` | 18 / 55 / 43 | 2 trang vi phạm có 2 thẻ `<h1>` (`ForgotPasswordPage`, `NewPasswordPage`); 5 trang thiếu `<h1>` |
| Landmarks (`main`, `nav`, `header`, `aside`) | 28 files | Cần bảo đảm mỗi route có duy nhất 1 thẻ `<main>` và có liên kết nhảy nhanh (`skip-link`) |
| Thuộc tính `tabIndex > 0` | 0 (tổng 22 `tabIndex`) | Tốt (không có `tabIndex` dương phá vỡ luồng bàn phím) |
| Bấm chuột (`onClick`) trên `div` / `span` | 0 | Rất tốt (đã có rule `SEMANTIC_CLICK` bảo vệ) |
| Kích thước chạm (Touch target ≥ 44px) | 22 vị trí | Cần chuẩn hóa toàn diện cho giao diện di động và môi trường LINE LIFF |
| Hỗ trợ `prefers-reduced-motion` | 2 CSS / 2 TSX | **Thiếu hụt lớn:** Có tới 7 `@keyframes` và 66 class `animate-*` chưa hỗ trợ giảm chuyển động |
| Khai báo thuộc tính `html lang` | `vi` (cố định) | Cần tự động đồng bộ khi người dùng chuyển đổi ngôn ngữ (`LanguageSwitcher`) |
| Thư viện kiểm thử tự động `vitest-axe` | Chưa cài đặt | Cần bổ sung vào bộ công cụ kiểm thử chuẩn |

---

## 2. Bảng Đối Chiếu Quy Tắc Trợ Năng Song Song (Canonical A11Y-001..012 ↔ SEM-A11Y)

Hệ thống thiết lập cơ chế ánh xạ song song giữa bộ 12 quy tắc chuẩn doanh nghiệp quốc tế `A11Y-001..012` (quy định tại [Chuyên Đề 09](../../client/docs/09-accessibility.md)) và các mã alias `SEM-A11Y-*` nhằm đảm bảo tính toàn vẹn 100% với kịch bản kiểm tra `verify-docs-integrity.mjs`:

| Mã Canonical (Chuyên đề 09) | Mã RoGym (Alias) | Tên Quy Tắc Doanh Nghiệp (WCAG 2.2 AA) | Mã Rule Static Audit / Test Tool | Mức Độ CI | Cơ Chế Kiểm Chứng Tự Động & Tiêu Chuẩn |
| :---: | :---: | :--- | :---: | :---: | :--- |
| **`A11Y-001`** | `SEM-A11Y-010` | Kỷ Luật Tương Phản Màu Sắc | `audit:contrast` engine | 🔴 **ERROR** | Văn bản thường $\ge 4.5:1$; Văn bản lớn & UI controls $\ge 3.0:1$ trên cả Dark và Light theme (SC 1.4.3 & 1.4.11). |
| **`A11Y-002`** | `SEM-A11Y-009` | Kích Thước Vùng Chạm Mobile & LINE LIFF | Mobile Target Inspector | 🟡 **WARNING** | Vùng bấm cảm ứng $\ge 44 \times 44\text{px}$ (`min-h-[44px] min-w-[44px]`) trên mobile và webview LIFF (SC 2.5.8 mở rộng). |
| **`A11Y-003`** | `SEM-A11Y-001` | Cấu Trúc Landmark HTML5 & Skip-Link | `vitest-axe` (Landmarks) | 🔴 **ERROR** | Mỗi route có duy nhất 1 thẻ `<main id="main-content">`; layout có liên kết ẩn `skip-link` nhảy tới nội dung chính (SC 1.3.1 & 2.4.1). |
| **`A11Y-004`** | `SEM-A11Y-002` | Thứ Tự Cấp Bậc Heading Tuyến Tính | `A11Y_HEADING_ORDER` | 🟡 **WARNING** | Mỗi trang có duy nhất 1 thẻ `<h1>`, cấp bậc heading tăng tuyến tính (`h1` $\rightarrow$ `h2` $\rightarrow$ `h3`), không nhảy cóc (SC 1.3.1 & 2.4.6). |
| **`A11Y-005`** | `SEM-A11Y-005` | Thuộc Tính Alt Cho Thẻ Hình Ảnh | `A11Y_IMG_ALT` | 🟡 **WARNING** | 100% thẻ `<img>` có thuộc tính `alt` (ảnh nghiệp vụ có mô tả chính xác, ảnh trang trí khai báo `alt=""` kèm `aria-hidden="true"`) (SC 1.1.1). |
| **`A11Y-006`** | `SEM-A11Y-003`<br/>`SEM-A11Y-007` | Nối Dây Trợ Năng Form Controls | `FORMS_LABEL_ASSOC` | 🟡 **WARNING** | Biểu mẫu bắt buộc liên kết control với label/hint/error qua `FormField` (`id`, `aria-describedby`, `aria-invalid`, `aria-required`) (SC 1.3.1 & 3.3.2). |
| **`A11Y-007`** | `SEM-A11Y-006` | Bảo Toàn Tiêu Điểm Visible Ring | `A11Y_OUTLINE_NONE` | 🔴 **ERROR** | Nghiêm cấm xóa outline mà không có `focus-visible` thay thế; sử dụng thống nhất token `--color-line-focus` $\ge 2\text{px}$ (SC 2.4.7 & 2.4.11). |
| **`A11Y-008`** | `SEM-A11Y-004`<br/>`SEM-A11Y-012` | Điều Hướng Bàn Phím Không Bẫy | `A11Y_ICON_BUTTON_LABEL` | 🔴 **ERROR** | Mọi nút icon bắt buộc có `aria-label` bản địa hóa (`t()`) hoặc text ẩn `sr-only`; Modal dialog có focus trap và đóng bằng phím `Escape` (SC 2.1.1 & 2.1.2). |
| **`A11Y-009`** | `SEM-A11Y-003` | ARIA Live Regions Cho Trạng Thái Động | RTL Assertions (`findByRole`) | 🟡 **WARNING** | Lỗi từng trường dùng `aria-live="polite"`; thông báo Banner toàn trang dùng `role="alert"` (`aria-live="assertive"`) (SC 4.1.3). |
| **`A11Y-010`** | `SEM-A11Y-008` | Kỷ Luật Giảm Chuyển Động (Reduced Motion) | `A11Y_REDUCED_MOTION` | 🟡 **WARNING** | Toàn bộ animation và hiệu ứng cuộn phải tự động triệt tiêu hoặc giảm thời lượng $\le 0.01\text{ms}$ khi `prefers-reduced-motion: reduce` (SC 2.3.3). |
| **`A11Y-011`** | `SEM-A11Y-011` | Không Dựa Duy Nhất Vào Màu Sắc | UI Primitive Standards | 🟡 **WARNING** | Không truyền đạt trạng thái duy nhất bằng màu sắc; bắt buộc đi kèm icon có nhãn hoặc văn bản giải thích rõ ràng (SC 1.4.1). |
| **`A11Y-012`** | `SEM-A11Y-012`<br/>`SEM-GOV-003` | Kiểm Thử Tự Động Với vitest-axe | `vitest-axe` Test Runner | 🔴 **ERROR** | 100% UI primitives và trang layout cốt lõi bắt buộc pass kiểm thử tự động với `expect(results).toHaveNoViolations()` (SC 4.1.1 & 4.1.2). |
| *(Mở rộng)* | `SEM-A11Y-013` | Tự Động Đồng Bộ `<html lang>` | i18n Verification Suite | 🟡 **WARNING** | Thuộc tính `<html lang="...">` tự động cập nhật chính xác theo ngôn ngữ người dùng lựa chọn (`vi` hoặc `en`) qua i18n store (SC 3.1.1). |

---

## 3. Danh sách Task Triển khai Chi tiết

### P7-01 Thiết lập Hạ tầng Kiểm thử Tự động với `vitest-axe`
- Cài đặt thư viện: `npm install -D vitest-axe`.
- Cấu hình môi trường kiểm thử trong `client/src/test/setup.ts`:
  ```ts
  import * as matchers from 'vitest-axe/matchers'
  import { expect } from 'vitest'
  expect.extend(matchers)
  ```
- **[NEW] `client/src/test/a11y-helper.ts`:**
  - Cung cấp hàm tiện ích `expectNoA11yViolations(container, options?)`.
  - Tạm thời bỏ qua rule `color-contrast` trong môi trường JSDOM (vì JSDOM không tính toán chính xác CSS cascade màu, việc kiểm tra tương phản được giao cho công cụ chuyên biệt `audit:contrast` xử lý bằng toán học tọa độ màu).
- **Viết bài test tự động cho toàn bộ CVA UI Primitives:**
  - Đảm bảo 100% primitives trong `src/components/ui/*` (`Button`, `Badge`, `Alert`, `Card`, `Input`, `Table`...) đều có test case kiểm thử axe ở các trạng thái: mặc định, disabled, active, invalid.

---

### P7-02 Hoàn thiện Trợ năng Biểu mẫu (Form Accessibility)
- **Nâng cấp `client/src/components/ui/FormField.tsx` và context nội bộ:**
  - Sử dụng React `useId()` để sinh mã định danh duy nhất và ổn định cho mỗi trường.
  - Tự động liên kết:
    - Thẻ `<label htmlFor={fieldId}>`.
    - Thuộc tính trên control: `id={fieldId}`, `aria-describedby={error ? errorId : hint ? hintId : undefined}`.
    - Thuộc tính báo lỗi: `aria-invalid={!!error}`.
    - Thuộc tính bắt buộc: `aria-required={!!required}`.
- **Phân định rõ cơ chế Vùng Thông báo Trực tiếp (Live Regions):**
  - **Thông báo lỗi từng trường riêng lẻ**: Sử dụng thuộc tính `aria-live="polite"` tại đoạn text báo lỗi của `FormField` (tránh việc đọc đè ồn ào khi người dùng đang nhập liệu).
  - **Thông báo lỗi tổng thể toàn biểu mẫu**: Sử dụng `role="alert"` (tương đương `aria-live="assertive"`) tại các thông báo Banner / Alert đầu trang để ngắt tiếng và thông báo ngay lập tức cho người khiếm thị.
- Đồng bộ cơ chế trên vào toàn bộ các control: `Input`, `Textarea`, `Select`, `Combobox`, `Checkbox`, `RadioGroup`, `Switch`, `DatePickerInput`.

---

### P7-03 Chuẩn hóa Cấu trúc Trang: Landmarks, Heading Hierarchy & Skip-link
- **Cấu hình Layout (`src/layouts/*`):**
  - Thêm thẻ liên kết nhảy nhanh ngay đầu trang (ẩn với thị giác, tự động hiện khi tab focus):
    ```html
    <a href="#main-content" class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-surface-elevated focus:text-fg-primary focus:ring-2 focus:ring-line-focus focus:rounded-md">
      Chuyển đến nội dung chính (Skip to content)
    </a>
    ```
  - Bao bọc toàn bộ nội dung động trong thẻ ngữ nghĩa `<main id="main-content">`.
- **Khắc phục triệt để vi phạm thẻ `<h1>`:**
  - `ForgotPasswordPage.tsx` và `NewPasswordPage.tsx`: Giữ duy nhất 1 thẻ `<h1>` làm tiêu đề trang; trạng thái gửi thành công chuyển sang dùng `<h2>` hoặc thông báo Alert.
  - Rà soát 5 trang còn thiếu `<h1>` để bổ sung tiêu đề chuẩn hoặc tích hợp qua component `PageHeader`.
- **Đồng bộ hóa Ngôn ngữ (`<html lang>`):**
  - Bổ sung hiệu ứng tự động cập nhật thuộc tính `document.documentElement.lang = currentLang` bên trong `LanguageSwitcher.tsx` và store ngôn ngữ.

---

### P7-04 Chuẩn hóa Tên Truy cập (Accessible Names) cho Icon Buttons & Hình ảnh
- **Nút bấm Biểu tượng (`IconButton` / Icon-only `Button`):**
  - Quét toàn bộ mã nguồn bằng rule `A11Y_ICON_BUTTON_LABEL`.
  - Bắt buộc mọi nút chỉ có icon phải có prop `aria-label={t('common.actions.close')}` hoặc văn bản ẩn `<span class="sr-only">Đóng</span>`.
  - Toàn bộ nội dung `aria-label` phải đi qua hàm bản địa hóa `t(...)`, không được hardcode chuỗi ký tự thô.
- **Thẻ Hình ảnh (`<img>`):**
  - Quét và xử lý toàn bộ 23 vị trí nghi vấn qua rule `A11Y_IMG_ALT`.
  - Ảnh mang thông tin nghiệp vụ (ảnh đại diện thành viên, ảnh huấn luyện viên, sơ đồ phòng tập) bắt buộc có `alt` mô tả súc tích.
  - Ảnh thuần túy trang trí nền gán thuộc tính `alt=""` và `aria-hidden="true"`.

---

### P7-05 Quy chuẩn Vòng Viền Tiêu điểm Bàn phím (`focus-visible`)
- **Triệt tiêu toàn bộ `outline-none` không an toàn:**
  - Khử bỏ 29 vị trí `outline-none` trong TSX và 4 vị trí trong CSS.
- **Thiết lập kiểu dáng Focus chuẩn hóa duy nhất tại `@layer base` (`src/styles/base/reset.css`):**
  ```css
  @layer base {
    :focus-visible {
      outline: 2px solid var(--color-line-focus);
      outline-offset: 2px;
    }
    /* Loại bỏ outline cho thao tác chuột nhưng giữ nguyên cho bàn phím */
    :focus:not(:focus-visible) {
      outline: none;
    }
  }
  ```
- **Tiện ích Tailwind dùng chung cho CVA Primitives:**
  - Sử dụng combo class: `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-line-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface-base`.
- Kiểm thử điều hướng 100% bằng phím Tab qua các luồng chính: Đăng nhập, Điều hướng Sidebar, Mở/Đóng Modal, Chọn gói cước, Bảng dữ liệu.

---

### P7-06 Xử lý Triệt để Độ tương phản Màu sắc (WCAG AA - Dark & Light Theme)

#### 1. Phân tích Nguyên nhân Gốc rễ của `known-failures`
Trong thiết kế gốc của RoGym, có một số vị trí màu sắc chưa đạt ngưỡng tương phản WCAG AA (ghi nhận từ Phase 4):
- **Ở Dark Theme (Mặc định):**
  - Token `--color-fg-faint` (gốc `#ffffff40`, alpha ~25%) và `--color-fg-dim` (gốc `#ffffff66`, alpha ~40%) khi đặt trên nền tối `--color-surface-base` (`#080e0b`) chỉ đạt tỷ lệ tương phản ~2.4:1 đến 3.5:1 (dưới ngưỡng 4.5:1 đối với văn bản thông thường).
  - Viền nhạt `--color-line-subtle` (`#ffffff14`) đôi khi quá mờ để phân định rõ ranh giới các trường nhập liệu khi duyệt bằng mắt.
- **Ở Light Theme:**
  - Token màu xanh lá thương hiệu `--color-action-primary` (`#06c384`) nếu dùng trực tiếp trên nền trắng (`#ffffff`) chỉ đạt tỷ lệ tương phản ~2.1:1. Do đó ở Light mode bắt buộc phải map sang sắc thái xanh đậm hơn (`#059669` hoặc `#047857`) để đạt tỷ lệ ≥ 4.5:1.
  - Các chữ trạng thái nhạt `--color-status-*-fg` trên nền trắng/thẻ nhạt cũng cần được cân chỉnh sắc độ để đạt độ tương phản chuẩn.

#### 2. Kỹ thuật Điều chỉnh Tách biệt (Chỉ can thiệp Tầng Semantic)
- **Tuyệt đối KHÔNG thay đổi Primitive Tokens**: Các mã màu gốc `#06c384`, `#080e0b`... trong `tokens/primitive.css` được giữ nguyên vẹn 100%.
- **Chỉ điều chỉnh ánh xạ trong `client/src/styles/tokens/semantic.css`**:
  - Đối với Dark Theme (`:root, [data-theme='dark']`):
    - Tăng nhẹ độ sáng của `--color-fg-muted` (ví dụ từ `#ffffff99` lên `#cbd5e1` hoặc giá trị tương đương) để đạt tỷ lệ ≥ 4.5:1 trên cả `surface-base` và `surface-card`.
    - Token `--color-fg-dim` chỉ dùng cho text thứ cấp kích thước lớn (large text ≥ 18pt hoặc 14pt bold, yêu cầu 3.0:1) hoặc các chú thích phụ không ảnh hưởng đến khả năng hiểu nội dung.
  - Đối với Light Theme (`[data-theme='light']`):
    - Gán `--color-action-primary: #059669` (đạt tỷ lệ 4.6:1 trên nền trắng).
    - Gán `--color-fg-muted: #475569` (đạt tỷ lệ 5.4:1 trên nền `#ffffff`).
- **Ngoại lệ Chuẩn WCAG 2.1 (Success Criterion 1.4.3)**:
  - Các phần tử vô hiệu hóa (disabled elements, `opacity-50`, `cursor-not-allowed`) và văn bản placeholder không bắt buộc đạt 4.5:1 theo quy định chính thức của W3C. Các trường hợp này được đánh dấu `@wcag-exempt(inactive)` trong `contrast-pairs.json` để tránh báo động giả.

#### 3. Quy trình 4 Bước Phê duyệt Thay đổi Màu sắc (Contrast Approval Workflow)
1. **Bước 1: Chạy Đo lường & Xuất Báo cáo Đề xuất**:
   - Chạy lệnh: `npm run audit:contrast -- --report-diff`.
   - Sinh tự động file báo cáo: `docs/VI/semantic-design/reports/contrast-remediation-proposal.md`.
2. **Bước 2: Lập Bảng So sánh Trước/Sau (Before vs. After HEX Table)**:
   - Minh bạch mọi giá trị thay đổi để người dùng đánh giá:
   | Token Semantic | Theme | Nền Áp dụng (BG) | Giá trị Hiện tại | Tỷ lệ Cũ | Giá trị Đề xuất | Tỷ lệ Mới | Trạng thái WCAG AA |
   |---|---|---|---|---|---|---|---|
   | `--color-fg-muted` | Dark | `surface-base` (`#080e0b`) | `#ffffff99` (60%) | 3.8:1 | `#a1a1aa` | 4.8:1 | **PASS** (Đạt 4.5:1) |
   | `--color-fg-dim` | Dark | `surface-card` (`#0f1c16`) | `#ffffff59` (35%) | 2.5:1 | `#94a3b8` | 3.2:1 | **PASS** (Large text 3.0:1) |
   | `--color-action-primary` | Light | `surface-card` (`#ffffff`) | `#06c384` (gốc) | 2.1:1 | `#059669` | 4.6:1 | **PASS** (Đạt 4.5:1) |
   | `--color-status-success-fg` | Light | `surface-card` (`#ffffff`) | `#06c384` (gốc) | 2.1:1 | `#047857` | 4.9:1 | **PASS** (Đạt 4.5:1) |
3. **Bước 3: Trình duyệt Người Dùng (Gate Approval)**:
   - Người dùng trực tiếp kiểm tra giao diện trên màn hình thực tế (trang Showcase hoặc DevTools).
   - Nếu người dùng phê duyệt: Tiến hành commit các giá trị mới vào `semantic.css`.
   - Nếu người dùng muốn giữ nguyên một sắc thái thương hiệu đặc biệt: Đề xuất giải pháp đổi màu nền (tối hơn hoặc sáng hơn) thay vì đổi màu chữ để vẫn thỏa mãn công thức toán học 4.5:1.
4. **Bước 4: Kiểm chứng Khách quan**:
   - Chạy lại lệnh `npm run audit:contrast` kiểm tra toàn bộ bảng cặp `contrast-pairs.json` đạt **0 lỗi (0 failures)** trên cả Dark và Light theme.

---

### P7-07 Chuẩn hóa Kích thước Chạm (Touch Target) & Giảm Chuyển động (Reduced Motion)
- **Kích thước Chạm (Touch Target) cho Di động & LINE LIFF:**
  - Bổ sung quy định vào CVA của các phần tử tương tác trên thiết bị di động:
    - Chiều cao tối thiểu `min-h-[44px]` và chiều rộng tối thiểu `min-w-[44px]` cho các nút bấm (`Button`, `IconButton`), các thẻ chọn tab (`TabsList`), các mục trong menu dưới (`BottomNav`).
    - Các phần tử nhỏ như `Checkbox` và `Radio` được mở rộng vùng bấm thông qua padding hoặc lớp pseudo-element `after:absolute after:-inset-2`.
- **Tôn trọng Tùy chọn Giảm Chuyển động (`prefers-reduced-motion`):**
  - Tích hợp khối quy tắc toàn cục vào `src/styles/base/reset.css`:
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
  - Rà soát và vô hiệu hóa chuyển động cuộn vô hạn của chữ chạy (`rogym-marquee-left`) khi bật reduced motion; giữ hiệu ứng xoay spinner tải dữ liệu ở tốc độ tĩnh/tối giản.

---

### P7-08 Hoàn thiện Khả năng Tiếp cận cho Hộp thoại & Lớp Phủ (Dialog / Overlays)
- Kiểm tra toàn bộ các components lớp phủ dựa trên Radix UI (`Modal`, `Sheet`, `Drawer`, `Popover`, `DropdownMenu`, `ConfirmDialog`):
  - **Focus Trap:** Tiêu điểm bàn phím bị khóa chặt bên trong modal khi đang mở, không thể tab lọt ra trang nền.
  - **Restoration of Focus:** Khi đóng modal (bằng phím `Esc` hoặc nút đóng), tiêu điểm tự động trả về đúng phần tử đã kích hoạt modal.
  - **Thuộc tính ARIA chuẩn:** Có đủ `aria-modal="true"`, `role="dialog"`, và `aria-labelledby` trỏ chính xác vào tiêu đề modal.
- Bổ sung bài test tự động bằng `user-event` và `vitest-axe` cho các luồng mở/đóng modal chính.

---

### P7-09 Kích hoạt Chế độ Enforced Cho Bộ Quy tắc Audit A11y & Cập nhật Tài liệu
- Chuyển toàn bộ các quy tắc audit liên quan từ chế độ đo sang chế độ **Bắt buộc (Enforced / Ratchet = 0)**:
  - `A11Y_HEADING_ORDER`
  - `A11Y_ICON_BUTTON_LABEL`
  - `A11Y_IMG_ALT`
  - `A11Y_OUTLINE_NONE`
  - `FORMS_LABEL_ASSOC`
  - `A11Y_REDUCED_MOTION`
- Cập nhật tài liệu kỹ thuật: [Chuyên Đề 09: Tiêu Chuẩn Khả Năng Tiếp Cận & W3C WCAG 2.2 AA](../../client/docs/09-accessibility.md) với bảng tỷ lệ tương phản thực tế đo được và hướng dẫn viết code chuẩn A11y.
- Bổ sung Checklist Kiểm thử Thủ công vào [Appendix C](./appendix-c-verification-playbook.md).

---

## 4. Definition of Done (Điều kiện Hoàn thành Phase 7)
Tuân thủ đầy đủ 12 Tiêu chí Vàng DoD từ [Chuyên Đề 07](../../client/docs/07-testing-and-quality-assurance.md) và các chuẩn mực trợ năng WCAG 2.2 AA:
- [ ] Thư viện `vitest-axe` được tích hợp thành công; 100% UI primitives có bài test axe pass không có cảnh báo nghiêm trọng (serious/critical).
- [ ] 100% biểu mẫu được liên kết qua `FormField` (`aria-describedby`, `aria-invalid`, `aria-required`).
- [ ] Mọi trang đều có đúng 1 thẻ `<h1>`; layout có skip-link hoạt động hoàn hảo; `<html lang>` đồng bộ theo i18n store.
- [ ] Toàn bộ các icon buttons đều có `aria-label` bản địa hóa (`t()`); 100% ảnh có thẻ `alt` đúng chuẩn.
- [ ] Vòng viền tiêu điểm `focus-visible` sử dụng token `--color-line-focus` hiển thị rõ ràng trên mọi control khi điều hướng bàn phím.
- [ ] Script `npm run audit:contrast` pass 100% không còn lỗi ở cả **Dark Theme** và **Light Theme**.
- [ ] Bảng so sánh Before/After các token contrast thay đổi được người dùng phê duyệt.
- [ ] Touch target đạt chuẩn $\ge 44 \times 44\text{px}$ trên giao diện di động và môi trường LINE LIFF (`A11Y-002`).
- [ ] Tùy chọn `prefers-reduced-motion` được hỗ trợ toàn diện trên toàn hệ thống (`A11Y-010`).
- [ ] Toàn bộ chuỗi lệnh 7 bước tại [Appendix C](./appendix-c-verification-playbook.md) đều đạt kết quả PASS xanh 100%.

---

## 5. Quy trình Kiểm thử & Xác minh (Verify)
```bash
cd client

# 1. Chạy toàn bộ test suites trợ năng tự động vitest-axe
npm test -- -t "a11y"
npm test -- src/components/ui/

# 2. Kiểm tra độ tương phản màu sắc toán học trên cả 2 theme (WCAG AA 4.5:1)
npm run audit:contrast

# 3. Chạy công cụ audit tĩnh các quy tắc trợ năng
npm run audit:a11y

# 4. Kiểm tra toàn diện hệ thống mã nguồn (7-gate chain)
npm run type-check
npm run lint
npm test
npm run build
npm run audit:strict

# 5. Xác minh không còn class outline-none tùy tiện bị bỏ sót
rg -n "outline-none" src/
```

---

## 6. Kế hoạch Phục hồi Sự cố (Rollback Plan)
- Các thay đổi về màu sắc tương phản được cô lập hoàn toàn trong file `client/src/styles/tokens/semantic.css`. Nếu người dùng không ưng ý với bất kỳ sắc độ màu mới nào, có thể revert commit tương ứng mà không ảnh hưởng tới logic ứng dụng:
  ```bash
  git revert <commit-id-cua-task-contrast>
  ```
- Các thuộc tính ARIA bổ sung mang tính tương thích gia tăng (additive changes), không can thiệp vào luồng dữ liệu hay logic xử lý trạng thái.

---

## 7. Bảng Quản trị Rủi ro

| Rủi ro tiềm ẩn | Mức độ | Biện pháp Giảm thiểu & Phòng ngừa |
|---|---|---|
| Việc tăng độ tương phản làm thay đổi nhận diện thương hiệu | **Trung bình** | Chỉ điều chỉnh các token Semantic vi phạm tỷ lệ 4.5:1; giữ nguyên các mã màu Primitive gốc; lập bảng Before/After để người dùng duyệt trước khi commit. |
| Môi trường JSDOM không phát hiện hết lỗi trợ năng thực tế | **Trung bình** | Kết hợp kiểm thử tự động `vitest-axe` với checklist kiểm tra thủ công bằng bàn phím và trình đọc màn hình thực tế (VoiceOver / TalkBack). |
| Thông báo lỗi đọc quá dồn dập làm rối tai người dùng | **Thấp** | Áp dụng triệt để nguyên tắc: Lỗi từng trường dùng `aria-live="polite"`, chỉ dùng `role="alert"` cho lỗi tổng thể biểu mẫu. |
| Sai sót thứ tự heading do component dùng lại ở nhiều vị trí khác nhau | **Thấp** | Thiết kế component tiêu đề linh hoạt cho phép truyền prop `as="h1" | "h2" | "h3"` để tương thích hoàn hảo với cấu trúc cây heading của trang chứa nó. |

---

## 8. Tiêu chuẩn Nghiệm thu Toàn diện Gate Review (Gate 7)
Để vượt qua Gate 7 và chính thức bước sang Phase 8 (Khóa chặt Toàn diện), dự án bắt buộc phải đạt đủ **5 Tiêu chuẩn Gate Review mở rộng** kết hợp cùng 12 Tiêu chí Vàng DoD từ [Chuyên Đề 07](../../client/docs/07-testing-and-quality-assurance.md) và ngân sách hiệu năng Initial JS Bundle:

1. **Clean Working Tree**: `git status` sạch sẽ 100%, không còn file rác; toàn bộ code được format chuẩn Prettier.
2. **TypeScript & Build**: `npm run type-check` và `npm run build` thành công 100% không lỗi; tuân thủ nghiêm ngặt ngân sách Initial JS Bundle $\le 180\text{KB}$ gzip (`PERF-002`).
3. **Test Suites & Oracle**:
   - `npm test` pass 100%.
   - Bài test snapshot Token Oracle giữ nguyên 100% computed values.
   - Toàn bộ test suite `vitest-axe` đạt PASS không có vi phạm nghiêm trọng (serious/critical) nào (`A11Y-012`).
4. **Audit Conventions Ratchet**:
   - `npm run audit:a11y` đạt kết quả 0 vi phạm.
   - `npm run audit:contrast` pass 100% trên cả Dark và Light theme (`A11Y-001`).
   - `npm run audit:strict` không phát sinh lỗi vi phạm mới.
5. **Visual Smoke & Dual-Theme Verification**:
   - Kiểm tra điều hướng bàn phím qua toàn bộ luồng chính trên cả Dark và Light theme: Vòng viền focus (`--color-line-focus`) hiển thị sắc nét, không bị che khuất (`A11Y-007`).
   - Kiểm tra hiển thị và kích thước chạm ($\ge 44\text{px}$) trên thiết bị di động (màn hình 390px và LINE LIFF) (`A11Y-002`).
6. **Nghiệm thu Sản phẩm Đầu ra Đặc thù**:
   - Bảng so sánh Before/After các token Semantic được điều chỉnh để đạt chuẩn WCAG AA được người dùng phê duyệt.
   - 100% biểu mẫu tích hợp đầy đủ ngữ nghĩa qua `FormField` (`aria-describedby`, `aria-invalid`, `aria-required`).
   - Liên kết nhảy nhanh (`skip-link`) và cấu trúc Landmark duy nhất trên mỗi trang hoạt động chuẩn mực (`A11Y-003`, `A11Y-004`).

> **Chuyển Phase**: Sau khi Gate 7 được người dùng phê duyệt và commit, dự án chính thức bước vào **Phase 8: Khóa Chặt Quy Tắc, Dọn Dẹp Nợ Kỹ Thuật & Hoàn Tất Dự Án**.

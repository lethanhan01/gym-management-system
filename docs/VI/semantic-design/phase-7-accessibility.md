# Phase 7 — Semantic Accessibility

> Mục tiêu: đưa a11y từ "có ý thức" lên **chuẩn kiểm chứng được**: ARIA/label/landmark/heading, focus-visible, touch target, contrast (WCAG AA, dark + light), reduced-motion, với công cụ `vitest-axe` + `audit:a11y` + `audit:contrast`.
> Rủi ro: Trung bình · Đổi UI: Nhẹ (focus ring, một số màu text chữ mờ để đạt contrast) · Phụ thuộc: Phase 5 (token semantic áp dụng), Phase 6 (primitives ổn định). `audit:a11y` ở chế độ đo đã có từ Phase 2.

## 1. Hiện trạng (đo thô 2026-10-14, TSX production; xác minh lại ở Phase 0)

| Chỉ số | Giá trị | Nhận xét |
|---|---|---|
| `aria-label` | 207 | Tốt |
| `aria-describedby` | **0** | `FormField` chưa nối thông báo lỗi/hint tới control |
| `aria-invalid` | 5 | Thiếu so với số lượng input |
| `role=` | 29 | cần rà tính đúng |
| `<img` | 33; **23 dòng không có `alt` cùng dòng** | Có thể do thuộc tính xuống dòng → cần rule đúng (parse tag block) và xác nhận số thật |
| `outline-none` (Tailwind) | 29 | cần `focus-visible:` thay thế |
| `outline:none/0` trong CSS | 4 | kiểm tra có `:focus-visible` thay thế |
| `focus-visible` (TSX) / `:focus-visible` (CSS) | 10 / 21 | CSS đã có hệ focus, TSX thưa |
| `<h1>` / `<h2>` / `<h3>` | 18 / 55 / 43 | 2 page có 2 `<h1>` (ForgotPasswordPage, NewPasswordPage); 5/78 page không thấy `<h1>`/PageHeader |
| Landmark (`main/nav/header/aside/footer`) | 28 file | cần kiểm layout có `<main>` duy nhất + skip-link |
| `tabIndex` | 22 | kiểm `tabIndex>0` (cấm) |
| `onClick` trên `div/span` | 0 | Tốt (đã có rule `SEMANTIC_CLICK`) |
| Touch target class (`min-h-[44…`, `h-11`…) | 22 | cần xác minh bằng rule + kiểm tay |
| `prefers-reduced-motion` | 2 CSS · `motion-reduce/safe` 2 TSX | **7 `@keyframes`, 66 `animate-*`** → thiếu |
| `html lang` | `vi` (cố định) | cần cập nhật khi đổi ngôn ngữ (có `LanguageSwitcher`) |
| `vitest-axe` | chưa cài | |

## 2. Quy tắc (SEM-A11Y — nội dung đầy đủ ở docs 08/09; liệt kê để task bám theo)
| ID | Quy tắc | Rule audit / test |
|---|---|---|
| SEM-A11Y-001 | Mỗi route có đúng 1 `<main>`; layout có skip-link tới `#main-content` | test layout |
| SEM-A11Y-002 | Mỗi page đúng 1 `<h1>`, không nhảy cấp heading | `A11Y_HEADING_ORDER` |
| SEM-A11Y-003 | Control form liên kết label/hint/error qua `FormField` (`id`, `aria-describedby`, `aria-invalid`, `aria-required`) | test `FormField` + axe |
| SEM-A11Y-004 | Nút chỉ có icon phải có tên truy cập (`aria-label`/text ẩn) | `A11Y_ICON_BUTTON_LABEL` |
| SEM-A11Y-005 | Ảnh có `alt` (rỗng `alt=""` nếu trang trí) | `A11Y_IMG_ALT` |
| SEM-A11Y-006 | Không xóa outline mà không có `focus-visible` thay thế; token `focus-ring` | `A11Y_OUTLINE_NONE` |
| SEM-A11Y-007 | Input ngoài `FormField` phải có `aria-label(ledby)` | `FORMS_LABEL_ASSOC` |
| SEM-A11Y-008 | Animation tôn trọng `prefers-reduced-motion` | `A11Y_REDUCED_MOTION` |
| SEM-A11Y-009 | Touch target tối thiểu 44×44 cho phần tử tương tác (mobile/LIFF) | rule + checklist |
| SEM-A11Y-010 | Contrast: text 4.5:1, text lớn & UI 3:1, cả dark + light | `audit:contrast` |
| SEM-A11Y-011 | Không truyền đạt chỉ bằng màu (status luôn kèm text/icon) | review + test status badge |
| SEM-A11Y-012 | Dialog/Sheet/Popover: focus trap, trả focus, `Esc`, `aria-modal`, tên (`aria-labelledby`) | test + axe |
| SEM-A11Y-013 | `<html lang>` đồng bộ với ngôn ngữ UI | test i18n |

## 3. Task chi tiết

### P7-01 Hạ tầng test a11y
- `npm i -D vitest-axe` (hoặc `jest-axe`, chọn bản tương thích Vitest 2 khi cài); thêm `src/test/axe-setup.ts` (`expect.extend(toHaveNoViolations)`) vào `setupFiles` của vitest config.
- Helper `src/test/a11y.ts`: `expectNoA11yViolations(container, opts)` — tắt rule `color-contrast` (jsdom không tính được) vì contrast kiểm bằng `audit:contrast`.
- Viết test axe cho **mọi primitive trong `components/ui`** (49): render ở các trạng thái chính (default/error/disabled/open).

### P7-02 Form accessibility (SEM-A11Y-003, 007)
- `FormField`/`form-field-context`: sinh `id` ổn định (`useId`), nối `htmlFor`, `aria-describedby` = `[hintId, errorId]`, `aria-invalid` khi có lỗi, `aria-required`. Lỗi hiển thị trong vùng `role="alert"` hoặc `aria-live="polite"` (chọn 1, ghi doc).
- Các control (`Input`, `Textarea`, `Select`, `Combobox`, `Checkbox`, `RadioGroup`, `Switch`, `DatePickerInput`, `FileUpload`, `TagInput`) nhận context.
- Test: nhập sai → control có `aria-invalid="true"` và `aria-describedby` trỏ đến đoạn lỗi có text.
- Rà các form trong pages không dùng `FormField` (rule `FORMS_LABEL_ASSOC`).

### P7-03 Landmarks, heading, skip-link, lang (SEM-A11Y-001, 002, 013)
- Layout (`src/layouts/*`): `<header>`, `<nav aria-label>`, `<main id="main-content">`, skip-link ẩn hiển thị khi focus (dùng token `focus-ring`).
- Sửa `ForgotPasswordPage`, `NewPasswordPage` (2 `<h1>` → 1; trạng thái thành công dùng `<h2>` hoặc đổi nội dung `<h1>`); rà 5 page không có `<h1>`/`PageHeader` (liệt kê bằng rule khi làm).
- Rà thứ tự heading ở các page chính theo kết quả `A11Y_HEADING_ORDER`.
- `LanguageSwitcher` cập nhật `document.documentElement.lang` + test.

### P7-04 Tên truy cập cho icon button & ảnh (SEM-A11Y-004, 005)
- Chạy `A11Y_ICON_BUTTON_LABEL`, `A11Y_IMG_ALT`; xử lý toàn bộ hit (alt mô tả cho ảnh nội dung, `alt=""` cho trang trí). Xác nhận con số thật của 23 `<img` nghi ngờ (parse nhiều dòng).
- i18n: `aria-label` đi qua `t()` (không hardcode tiếng Việt/Anh trong TSX) — kiểm bằng rule i18n hiện có của dự án nếu có.

### P7-05 Focus visible (SEM-A11Y-006)
- Token: `--color-focus-ring` (đã có Phase 4) + utility `focus-visible:ring-2 ring-focus-ring ring-offset-surface-base` dùng chung qua base layer cho `button, a, input, select, textarea, [tabindex]`.
- Xử lý 29 `outline-none` + 4 `outline:none` CSS: mỗi nơi có thay thế `focus-visible`. Ưu tiên khai báo **một lần** ở `@layer base` thay vì lặp ở từng component.
- Kiểm tra bằng bàn phím: tab qua form đăng nhập, sidebar, modal, bảng, bottom nav.

### P7-06 Contrast (SEM-A11Y-010, 011)
- Hoàn thiện `contrast-pairs.json` (Phase 4) bao phủ **mọi cặp thực dùng**: `fg-{primary,secondary,muted,subtle,disabled}` × `surface-{base,card,card-hover,elevated,inverse}`; `status-*-fg` trên `status-*-bg` đặt trên `surface-card`; `action-primary-fg` trên `action-primary`; `fg-on-solid` trên `status-*-solid`; `line-focus` ↔ `surface-base` (UI 3:1).
- Dựa kết quả đo, xử lý `known-failures` (dự kiến: `fg-subtle` ≈ `#ffffff73` & `fg-disabled` `#ffffff40` trên nền tối; `action-primary-fg` trên `action-primary`; toàn bộ cặp ở theme light). Quy tắc: chỉnh **giá trị token semantic** (không sửa từng component); `fg-disabled` được miễn 4.5:1 theo WCAG (inactive) nhưng phải ghi trong doc; **mọi thay đổi màu cần người dùng duyệt** (đổi pixel).
- Gate: `npm run audit:contrast` = 0 fail ở cả dark và light (trừ miễn đã ghi rõ).

### P7-07 Touch target & Reduced motion (SEM-A11Y-008, 009)
- Reduced motion: thêm khối chung ở `@layer base`: `@media (prefers-reduced-motion: reduce) { *,*::before,*::after { animation-duration:.01ms!important; animation-iteration-count:1!important; transition-duration:.01ms!important; scroll-behavior:auto!important } }`; xử lý riêng animation trang trí lặp vô hạn (marquee `rogym-marquee-left`, spinner giữ lại ở dạng tối giản). Kiểm 7 `@keyframes` và 66 `animate-*`.
- Touch target: rule đo `min-h/min-w` cho `Button/IconButton/Chip/Tabs/BottomNav/Pagination/Checkbox/Switch/Radio`; sửa vi phạm ở primitive (không ở từng trang); kiểm tay trên LIFF 390px.

### P7-08 Dialog/overlay (SEM-A11Y-012)
- `Modal`, `Sheet`, `Popover`, `DropdownMenu`, `ConfirmDialog`, `Tooltip`: kiểm focus trap/trả focus/`Esc`/`aria-labelledby`/`aria-modal` (Radix cung cấp phần lớn); bổ sung test axe + test bàn phím (`user-event`).

### P7-09 Bật rule & tài liệu
- `A11Y_*`, `FORMS_LABEL_ASSOC` từ đo → ratchet → khi 0 → ERROR (hoàn tất ở Phase 8).
- Cập nhật doc 09 với kết quả thực tế (bảng cặp contrast đạt, quyết định `role=alert` vs `aria-live`), doc 07 (mẫu test axe).
- Thêm vào `docs/VI/semantic-design/appendix-c` checklist a11y thủ công (bàn phím, screen reader VoiceOver/TalkBack cơ bản, zoom 200%, LIFF).

## 4. Definition of Done
- [ ] Test axe pass cho mọi primitive + các form/dialog chính; không còn `serious/critical` violation (ngoại trừ `color-contrast` do jsdom, được bù bằng `audit:contrast`).
- [ ] `aria-describedby` được nối trong `FormField` (test chứng minh).
- [ ] Mỗi page đúng 1 `<h1>`; layout có `<main>` + skip-link; `html lang` đồng bộ.
- [ ] `audit:a11y` ratchet = 0 (hoặc ngoại lệ có lý do); `audit:contrast` = 0 fail (2 theme).
- [ ] Focus rõ ràng ở mọi control (kiểm tay, ghi checklist).
- [ ] Reduced-motion hoạt động (kiểm bằng DevTools emulate).
- [ ] lint/test/build/audit xanh; visual checklist: chênh lệch màu do contrast đã được duyệt.

## 5. Verify
```
cd client
npx vitest run -t "a11y"
npm run audit:a11y
npm run audit:contrast
npm run lint && npm test && npm run build && npm run audit:strict
```
Thủ công: [Appendix C](./appendix-c-verification-playbook.md) §A11y.

## 6. Rollback
Theo task: token contrast là thay đổi giá trị nhỏ nằm trong `semantic.css` (revert 1 commit); các sửa markup độc lập theo file.

## 7. Rủi ro
| Rủi ro | Giảm thiểu |
|---|---|
| Sửa contrast làm đổi diện mạo thương hiệu | Chỉ sửa token semantic khi fail; người dùng duyệt từng thay đổi; giữ nguyên primitive |
| axe trong jsdom bỏ sót vấn đề | Kết hợp checklist thủ công + `audit:contrast` |
| `role="alert"` quá ồn trên form nhiều lỗi | Quyết định ở P7-02 (ưu tiên `aria-live="polite"` cho lỗi từng field, `role="alert"` cho lỗi toàn form) |
| Rule heuristic heading gây false-positive | Cho phép exemption có lý do |

## 8. Gate Review
Người dùng duyệt: danh sách thay đổi màu do contrast (trước/sau), kết quả axe, checklist bàn phím. Commit → Phase 8.

# Kế Hoạch Triển Khai Chi Tiết: Triệt Tiêu Lỗi Highlight Ô Input & Dọn Sạch Vi Phạm UI Khu Vực `pages/member`

## Goal Description

Bản kế hoạch chi tiết đến từng file, từng dòng và từng quy tắc ánh xạ nhằm khắc phục triệt để **2 mảng lỗi đã kiểm toán trực tiếp trên mã nguồn `client/`**, bảo đảm không sửa sót (cả `.tsx` lẫn `.ts`), không vỡ Dark/Light mode, đạt chuẩn tương phản WCAG 2.1 AA, không gãy test hiện có, và khóa chống tái phát tự động:

1. **Mảng 1 — Lỗi Highlight, Control Mặc Định Trình Duyệt & Nền Soft Accent Light Mode (Toàn Ứng Dụng):**
   - **Browser Autofill (`:-webkit-autofill` / `:autofill`):** Trình duyệt ép nền xanh xám cắt vuông lên thẻ `<input>` bên trong khung bo tròn của [`Input.tsx`](../../client/src/components/ui/forms/Input.tsx). Toàn bộ `client/src/styles/` hiện chưa có rule xử lý. Bắt buộc **tách riêng khối `:-webkit-autofill` và khối `:autofill`** để tránh iOS Safari / LINE LIFF WKWebView đời cũ hủy bỏ toàn bộ rule khi gặp selector không nhận diện.
   - **Focus `ring-offset-1` ánh trắng ở Dark mode:** Tailwind v4 khởi tạo `--tw-ring-offset-color: #fff` khiến các UI primitive (`Input`, `Textarea`, `SearchInput`, `OtpInput`, `TagInput`, `Checkbox`, `Switch`, `RadioGroup`, `RadioCard`, `FileUpload`, `Button`, `Badge`) có viền trắng 1px khi focus ở Dark mode.
   - **Nút native trùng lặp:** Edge chèn `::-ms-reveal` / `::-ms-clear` cạnh nút mắt mật khẩu của RoGym; Chrome/Safari chèn `::-webkit-search-cancel-button` cạnh `<SearchClearButton />`.
   - **Token `--color-action-accent-soft` / `--color-accent-soft` ở Light mode:** Hiện [`semantic.css`](../../client/src/styles/tokens/semantic.css#L167-L169) đang gán `var(--primitive-teal-300)` (`#99f6e4` đặc 100%) khiến nền highlight bị gắt và badge `text-action-accent` trên nền này chỉ đạt tương phản `2.97:1` (fail WCAG 2.1 AA). Sửa gốc bằng primitive `--primitive-teal-light-soft: #0d94881a` trong [`primitive.css`](../../client/src/styles/tokens/primitive.css) và gán vào Light theme của [`semantic.css`](../../client/src/styles/tokens/semantic.css).
   - **Màn hình đăng nhập gốc ([`LoginPage.tsx`](../../client/src/pages/auth/LoginPage.tsx)):** Sửa **4 dòng** (`165, 166, 216, 221`) — khắc phục mất chữ khi bật Light mode và thay `fill-white text-white` ở `LineIcon` bằng `fill-current` (kế thừa `text-[var(--brand-line-contrast)]` từ nút cha) để khớp tuyệt đối với test chống tái phát Phase 3.

2. **Mảng 2 — Toàn Bộ Vi Phạm Trên `client/src/pages/member/` (129 file `.tsx` + `.ts`) & Các Component Hiển Thị Bên Trong:**
   - **Phase 2A:** **204 class Semantic Token sai tên / không được `@theme inline` expose** trên **59 file** `pages/member/` (bao gồm cả file `.ts` [`workout-schedule-utils.ts`](../../client/src/pages/member/workout/workout-schedule-utils.ts) và 7 chỗ pseudo-shadcn/overlay `*-primary`, `bg-overlay-*`) + **1 chỗ `bg-card/60`** tại [`PackagePicker.tsx`](../../client/src/components/subscription/PackagePicker.tsx#L25) + **6 class `status-error-*`** trên 4 file `components/chat/` (= **211 class token chết**) + **1 biến CSS không tồn tại** (`--primitive-black-overlay` tại [`check-in-subcomponents.tsx`](../../client/src/pages/member/check-in/check-in-subcomponents.tsx#L45)) + **1 raw `rgba()` shadow** tại [`workout-schedule-cells.tsx`](../../client/src/pages/member/workout/workout-schedule-cells.tsx#L132).
   - **Phase 2B:** **10 cảnh báo `NO_MAGIC_DIMENSIONS` (`SEM-TOKEN-011`)** từ `audit-conventions.mjs` (9 trong `pages/member/` + 1 trong `PackagePicker.tsx`) → đưa về **0 ERROR | 0 WARNING**.
   - **Phase 2C:** **16 component con hardcode Dark-only** (`components/chat/` 12 file, `ProfileInfoRow.tsx`, `components/workout/` 3 file) đang dùng `text-white`, `bg-white/...`, `border-white/...`, `bg-black/...`, `var(--rogym-*)` và hardcode `theme={'dark'}` ở `LazyEmojiPicker` → gây chữ trắng trên nền trắng ở Light mode.

### Phạm vi loại trừ có chủ đích (Out of Scope / Follow-up)

- Không thay đổi UX/props của [`ProfilePasswordField.tsx`](../../client/src/components/profile/ProfilePasswordField.tsx) (giữ nguyên hành vi hiện tại).
- Không sửa các trang của role khác (`pages/trainer/`, `pages/staff/`, `pages/owner/`) và không sửa baseline audit của các thư mục ngoài phạm vi `member`.
- Không sửa `ChatInput` textarea autofill override vì ô nhập tin nhắn không có `name`/`autoComplete` nên trình duyệt không autofill.
- **Ghi chú tách sang đợt riêng (UI primitives chung ngoài phạm vi `member`):** 13 chỗ `text-fg-dim` trong `components/ui/forms/` (`select-subcomponents.tsx`, `FormField.tsx`, `checkbox-subcomponents.tsx`, `FilterBar.tsx`), 1 chỗ `focus-visible:ring-ring` tại `components/ui/data-display/badge-utils.ts:89`, và bổ sung `aria-invalid` cho `SearchInput.tsx` sẽ xử lý ở đợt chuẩn hóa `components/ui/`.

### Sơ đồ trình tự triển khai & thứ tự Cascade CSS

```mermaid
flowchart TD
  P1["Phase 1: Global Input Highlight + Light Accent-Soft Token + LoginPage 4 lines"] --> P2A["Phase 2A: Fix 204 Broken Tokens + 1 Unknown CSS Var + 1 Raw RGBA Shadow in pages/member (59 files)"]
  P2A --> P2B["Phase 2B: Fix 10 NO_MAGIC_DIMENSIONS Warnings + PackagePicker bg-card/60 (10 files)"]
  P2B --> P2C["Phase 2C: Migrate 16 Dark-Only Member Components + LazyEmojiPicker Theme + FloatingChatWidget.test.tsx"]
  P2C --> P3["Phase 3: Regression Contract Tests (PostCSS AST + Member UI Hygiene .ts/.tsx + OtpInput/Select/Input Tests)"]
  P3 --> P4["Phase 4: Gates (verify:docs + audit:strict + 6 scope audits + contrast + type-check + test + build) + Dark/Light Check"]
```

---

## User Review Required

> [!IMPORTANT]
> **Xác nhận toàn bộ các quyết định đã thống nhất qua `/grill-me` (Vòng 1 & Vòng 2):**
>
> 1. **Autofill:** Đồng nhất 100% với nền input bình thường ở cả Dark và Light mode, dùng `--tw-inset-shadow` để tương thích tuyệt đối với focus ring Tailwind v4 và iOS Safari / LINE LIFF WKWebView. **Tách riêng khối `:-webkit-autofill` và `:autofill`**; gắn `[--input-autofill-bg:var(--color-surface-sunken)]` trực tiếp trên `inputContainerVariants.disabled.true` (+ giữ `:disabled:not([aria-busy="true"])` làm fallback cho input thuần).
> 2. **Phạm vi Input Highlight & Login:** Gồm cả 3 (Autofill + focus `ring-offset-1` Dark mode + ẩn `::-ms-reveal`, `::-ms-clear`, `::-webkit-search-cancel-button`) + **4 dòng** trên [`LoginPage.tsx`](../../client/src/pages/auth/LoginPage.tsx) (`165, 166, 216, 221`).
> 3. **Mở rộng phạm vi token chết & `.ts`:** Quét cả file `.ts` trong `pages/member/` (bắt thêm 3 chỗ tại [`workout-schedule-utils.ts`](../../client/src/pages/member/workout/workout-schedule-utils.ts)), bỏ whitelist shadcn sai sự thật (vì `shadcn.css` không được `@theme inline` expose), và dọn trọn 8 chỗ `*-primary` / `bg-card` / `bg-overlay-*` trong khu vực `member` + `PackagePicker.tsx`. Tách riêng 14 chỗ `text-fg-dim`/`ring-ring` ở `components/ui/` sang đợt sau.
> 4. **Lớp phủ trên ảnh & camera (không thêm token mới):** Dùng thống nhất `bg-surface-overlay` (hoặc `bg-surface-overlay/30` cho overlay nhẹ) + `text-fg-primary` cho tất cả 5 vị trí (`check-in-subcomponents.tsx:45`, `ChatMessageBubble.tsx:130`, `ChatImagePreview.tsx:36`, `FeedbackPhotoUpload.tsx:42`, `FeedbackCard.tsx:122`), chấp nhận nền trắng đục `#ffffffeb` ở Light Mode.
> 5. **Sửa gốc `--color-action-accent-soft` ở Light Mode:** Bổ sung `--primitive-teal-light-soft: #0d94881a` trong [`primitive.css`](../../client/src/styles/tokens/primitive.css) và gán cho `--color-action-accent-soft` và `--color-accent-soft` trong `[data-theme='light']` của [`semantic.css`](../../client/src/styles/tokens/semantic.css). Riêng badge `10px` ở [`ExercisePickerPreview.tsx`](../../client/src/components/workout/ExercisePickerPreview.tsx#L52) dùng `bg-action-accent-soft text-status-success-fg` (contrast `6.81:1` ở Light Mode, vượt chuẩn WCAG 2.1 AA `4.5:1`).
> 6. **Phân tầng `bg-bg-surface` (36 chỗ):** 6 card/thanh nổi cấp ngoài → `bg-surface-card`; 30 khung/badge lồng trong `Card`/`Modal`/lịch → `bg-surface-card-inset`.
> 7. **Siết chặt hình học & màu thô:** [`check-in-subcomponents.tsx`](../../client/src/pages/member/check-in/check-in-subcomponents.tsx#L45) dùng `w-[64%] max-w-56` (giữ đúng hình học `min(64%, 224px)` trên màn 320px); [`workout-schedule-cells.tsx`](../../client/src/pages/member/workout/workout-schedule-cells.tsx#L132) thay `shadow-[0_0_12px_rgba(6,195,132,0.25)]` bằng `shadow-[var(--shadow-tone-sm)]`.

> [!WARNING]
> **Rủi ro & điểm nhạy cảm cần kiểm tra kỹ khi thực thi:**
>
> - [`FloatingChatWidget.test.tsx`](../../client/src/components/chat/FloatingChatWidget.test.tsx#L82) đang assert cứng `expect(badge).toHaveClass('bg-status-error-solid')` → bắt buộc cập nhật sang `'bg-status-danger-solid'` ngay trong Phase 2C.
> - [`Input.tsx`](../../client/src/components/ui/forms/Input.tsx#L202) gán `disabled={resolvedDisabled || loading}` lên thẻ `<input>` bên trong nhưng container ngoài chỉ đổi sang `bg-surface-sunken` khi `resolvedDisabled=true`. Đặt `[--input-autofill-bg:var(--color-surface-sunken)]` trên `inputContainerVariants.disabled.true` đảm bảo đúng kể cả khi `disabled={true}` + `loading={true}` cùng lúc, trong khi `:disabled:not([aria-busy='true'])` trong `reset.css` làm fallback cho `<input>`/`<textarea>`/`<select>` thuần.
> - Các component trong `components/chat/`, `ProfileInfoRow.tsx`, `components/workout/Exercise*` và `PackagePicker.tsx` cũng được tái sử dụng ở role Trainer → giữ đúng đối xứng Semantic Token để cả Dark và Light mode đều chuẩn trên mọi role.
> - Lưu ý `postcss` đang là transitive dependency trong `client/node_modules` (tương tự [`semantic-tokens.test.ts`](../../client/src/styles/__tests__/semantic-tokens.test.ts)); giữ nguyên cách import như file test hiện hành.

---

## Proposed Changes

### Phase 1: Global Input Highlight, Native Controls, Light Accent-Soft Token & Login Light Mode

#### [MODIFY] [primitive.css](../../client/src/styles/tokens/primitive.css)

- **Sau dòng 36 (`--primitive-teal-border-hover`):** thêm biến primitive 8-digit HEX cho Light Mode:
  - `--primitive-teal-light-soft: #0d94881a;`

#### [MODIFY] [semantic.css](../../client/src/styles/tokens/semantic.css)

- **Dòng 167 & 169 (trong `[data-theme='light']`):**
  - `--color-action-accent-soft: var(--primitive-teal-light-soft);` *(thay cho `var(--primitive-teal-300)`)*
  - `--color-accent-soft: var(--primitive-teal-light-soft);` *(thay cho `var(--primitive-teal-300)`)*

#### [MODIFY] [reset.css](../../client/src/styles/reset.css)

- **Dòng 2–7 (`*, *::before, *::after` trong `@layer base`):** thêm `--tw-ring-offset-color: var(--color-surface-base);` (Tailwind v4 khai báo `@layer properties` trước `@layer base`, nên ghi đè mặc định `#fff` cho toàn bộ chỗ dùng `ring-offset-1` mà vẫn nhường ưu tiên cho utility `ring-offset-*`).
- **Sau dòng 36 (trong `@layer base`):** thêm các khối rule chuẩn — **tách riêng `:-webkit-autofill` và `:autofill` thành các block độc lập** để bảo đảm an toàn tuyệt đối trên iOS Safari / LINE LIFF WKWebView:

```css
*,
*::before,
*::after {
  box-sizing: border-box;
  border-color: var(--border);
  --tw-ring-offset-color: var(--color-surface-base);
}
```

```css
/* Triệt tiêu highlight autofill mặc định (WebKit/Chromium/Safari/LINE LIFF — tách riêng để WebView cũ không hủy rule) */
input:-webkit-autofill,
input:-webkit-autofill:hover,
input:-webkit-autofill:focus,
input:-webkit-autofill:active,
textarea:-webkit-autofill,
textarea:-webkit-autofill:hover,
textarea:-webkit-autofill:focus,
select:-webkit-autofill,
select:-webkit-autofill:hover,
select:-webkit-autofill:focus {
  --tw-inset-shadow: 0 0 0 1000rem
    var(--input-autofill-bg, var(--color-surface-card)) inset;
  box-shadow:
    var(--tw-inset-shadow), var(--tw-inset-ring-shadow, 0 0 #00000000),
    var(--tw-ring-offset-shadow, 0 0 #00000000),
    var(--tw-ring-shadow, 0 0 #00000000), var(--tw-shadow, 0 0 #00000000);
  -webkit-text-fill-color: var(--color-fg-primary);
  caret-color: var(--color-fg-primary);
  filter: none;
}

/* Triệt tiêu highlight autofill chuẩn W3C (Firefox & trình duyệt hỗ trợ :autofill) */
input:autofill,
textarea:autofill,
select:autofill {
  --tw-inset-shadow: 0 0 0 1000rem
    var(--input-autofill-bg, var(--color-surface-card)) inset;
  box-shadow:
    var(--tw-inset-shadow), var(--tw-inset-ring-shadow, 0 0 #00000000),
    var(--tw-ring-offset-shadow, 0 0 #00000000),
    var(--tw-ring-shadow, 0 0 #00000000), var(--tw-shadow, 0 0 #00000000);
  -webkit-text-fill-color: var(--color-fg-primary);
  caret-color: var(--color-fg-primary);
  filter: none;
}

/* Giữ màu chữ/con trỏ trạng thái lỗi khi ô bị autofill (tách riêng WebKit & chuẩn) */
input[aria-invalid="true"]:-webkit-autofill,
textarea[aria-invalid="true"]:-webkit-autofill,
select[aria-invalid="true"]:-webkit-autofill {
  -webkit-text-fill-color: var(--color-status-danger-fg);
  caret-color: var(--color-status-danger-fg);
}

input[aria-invalid="true"]:autofill,
textarea[aria-invalid="true"]:autofill,
select[aria-invalid="true"]:autofill {
  -webkit-text-fill-color: var(--color-status-danger-fg);
  caret-color: var(--color-status-danger-fg);
}

/* Fallback đồng bộ nền autofill sunken cho control thuần bị disabled (Input.tsx cũng set trực tiếp trên container variant) */
input:disabled:not([aria-busy="true"]):-webkit-autofill,
textarea:disabled:-webkit-autofill,
select:disabled:-webkit-autofill {
  --input-autofill-bg: var(--color-surface-sunken);
}

input:disabled:not([aria-busy="true"]):autofill,
textarea:disabled:autofill,
select:disabled:autofill {
  --input-autofill-bg: var(--color-surface-sunken);
}

/* Ẩn nút hiện mật khẩu / nút xóa mặc định của trình duyệt vì RoGym đã có nút tùy biến chuẩn chạm 44px */
input::-ms-reveal,
input::-ms-clear {
  display: none;
}

input[type="search"]::-webkit-search-cancel-button,
input[type="search"]::-webkit-search-decoration {
  -webkit-appearance: none;
  appearance: none;
}
```

#### [MODIFY] [globals.css](../../client/src/styles/globals.css)

- **Dòng 203–208 (`.rogym-input:focus, .rogym-input:focus-visible`):** giữ `var(--tw-inset-shadow, 0 0 #00000000)` để [`NumberInput.tsx`](../../client/src/components/ui/forms/NumberInput.tsx) không làm mất lớp che autofill khi focus:

```css
.rogym-input:focus,
.rogym-input:focus-visible {
  outline: none;
  border-color: var(--color-line-accent-hover);
  background: var(--color-action-accent-soft);
  box-shadow:
    var(--tw-inset-shadow, 0 0 #00000000),
    0 0 0 3px var(--color-line-accent-subtle);
}
```

#### [MODIFY] [input-utils.ts](../../client/src/components/ui/forms/input-utils.ts)

- **Dòng 76 (`inputContainerVariants.variants.disabled.true`):** bổ sung `[--input-autofill-bg:var(--color-surface-sunken)]` cạnh `bg-surface-sunken` để CSS variable kế thừa xuống `<input>` con một nguồn chân lý duy nhất (kể cả khi `disabled={true}` và `loading={true}` xảy ra đồng thời).

#### [MODIFY] [otp-input-utils.ts](../../client/src/components/ui/forms/otp-input-utils.ts)

- **Dòng 34–37 (`otpSlotVariants.variants.filled`):**
  - `true`: `'border-line-default bg-surface-elevated [--input-autofill-bg:var(--color-surface-elevated)]'`
  - `false`: `'border-line-subtle bg-surface-sunken [--input-autofill-bg:var(--color-surface-sunken)]'`

#### [MODIFY] [select-subcomponents.tsx](../../client/src/components/ui/forms/select-subcomponents.tsx)

- **Dòng 158 (`SelectSearchInput`):** thêm `[--input-autofill-bg:var(--color-surface-sunken)]` cạnh `bg-surface-sunken`.

#### [MODIFY] [LoginPage.tsx](../../client/src/pages/auth/LoginPage.tsx)

- **Dòng 165:** `text-white` → `text-fg-primary`
- **Dòng 166:** `text-white/70` → `text-fg-secondary`
- **Dòng 216:** `className="fill-white text-white"` → `className="fill-current"` *(kế thừa `text-[var(--brand-line-contrast)]` từ `<BtnPrimary>` dòng 211)*
- **Dòng 221:** `text-white/70` → `text-fg-secondary`

---

### Phase 2A: Sửa 204 Class Token Chết, 1 Biến CSS Không Tồn Tại & 1 Raw `rgba()` Shadow Trong `client/src/pages/member/`

#### 1. Bảng ánh xạ 1-1 cho 18 pattern không mơ hồ (168 chỗ + 1 biến CSS + 1 shadow)

| Pattern sai (hiện tại) | Số lần | Thay thế chuẩn (`theme.css`) | Ghi chú |
| :--- | :---: | :--- | :--- |
| `border-border-default` | 52 | `border-line-default` | Giữ nguyên modifier opacity/hover (`hover:border-border-default` → `hover:border-line-default`) |
| `border-border-subtle` | 50 | `border-line-subtle` | Giữ nguyên `/50`, `/30`... |
| `bg-bg-elevated` | 20 | `bg-surface-elevated` | Giữ nguyên `hover:` |
| `bg-status-warning-subtle` | 15 | `bg-status-warning-bg` | Gồm cả `workout/workout-schedule-utils.ts:89`; giữ nguyên `hover:` |
| `border-border-hover` | 6 | `border-line-hover` | Giữ nguyên `hover:` |
| `border-status-warning-subtle` | 4 | `border-status-warning-border` | — |
| `bg-status-success-subtle` | 4 | `bg-status-success-bg` | Gồm cả `workout/workout-schedule-utils.ts:91` |
| `bg-status-danger-subtle` | 3 | `bg-status-danger-bg` | — |
| `text-fg-on-accent` | 3 | `text-action-primary-fg` | Chữ trên `bg-action-accent` (`member-chat-header:153`, `FeedbackTargetSelector:42,85`) — Dark `#00492f`/`#42e09e`, Light `#ffffff`/`#0d9488` |
| `bg-primary` | 2 | `bg-action-primary` | `profile/LineAccountCard.tsx:30` (`bg-primary/15` → `bg-action-primary/15`), `:60` (`bg-primary` → `bg-action-primary`) |
| `text-primary` | 2 | `text-action-primary` | `profile/LineAccountCard.tsx:30, 59` |
| `border-primary` | 1 | `border-action-primary` | `check-in/check-in-subcomponents.tsx:108` (`border-primary/30` → `border-action-primary/30`) |
| `bg-overlay-dark` | 1 | `bg-surface-overlay` | `feedback/FeedbackPhotoUpload.tsx:42` (nút `×` xóa ảnh đã có `text-fg-primary`) |
| `bg-overlay-subtle` | 1 | `bg-surface-overlay/30` | `feedback/FeedbackCard.tsx:122` (lớp phủ nhẹ trên thumbnail, giữ `group-hover:bg-transparent`) |
| `border-status-success-subtle` | 1 | `border-status-success-border` | `feedback/FeedbackCard.tsx:130` |
| `ring-status-success-subtle` | 1 | `ring-status-success-border` | `feedback/FeedbackSuccessCard.tsx:21` |
| `text-action-accent-hover` | 1 | `text-action-primary-hover` | `chat/member-chat-header.tsx:132` |
| `text-fg-dim` | 1 | `text-fg-subtle` | `workout/workout-schedule-calendar.tsx:128` |
| `var(--primitive-black-overlay)` | 1 | `var(--color-surface-overlay)` | `check-in/check-in-subcomponents.tsx:45` (thống nhất với badge dòng 50 `bg-surface-overlay`) |
| `shadow-[0_0_12px_rgba(6,195,132,0.25)]` | 1 | `shadow-[var(--shadow-tone-sm)]` | `workout/workout-schedule-cells.tsx:132` (dùng token có sẵn trong `tokens/non-color.css:31`) |

#### 2. Bảng phân tầng theo ngữ cảnh cho đủ 36 chỗ `bg-bg-surface`

- **Nhóm cấp ngoài (6 chỗ → `bg-surface-card`):**
  1. `workout/create-session/WorkoutDayExerciseList.tsx:68` (section danh sách bài tập)
  2. `workout/plan-builder-days.tsx:40` (card ngày tập cấp trang)
  3. `workout/plan-builder-floating-bar.tsx:39` (thanh nổi cố định đáy màn hình)
  4. `workout/plan-builder-forms.tsx:102` (card form thêm ngày tập cấp trang)
  5. `workout/plan-builder-name-view.tsx:70` (card nhập tên giáo án cấp trang)
  6. `workout/PlanBuilderPage.tsx:141` (thanh tóm tắt cấp trang)
- **Nhóm lồng trong `Card` / `Modal` / ô lịch (30 chỗ → `bg-surface-card-inset`, giữ nguyên modifier `/50`, `/30` nếu có):**
  1. `dashboard/dashboard-widgets.tsx:71, 200` (2 dòng item trong dashboard card)
  2. `workout/booking/BookingPlanDaysSection.tsx:19, 22` (nút chọn ngày tập trong modal)
  3. `workout/booking/BookingSlotsSection.tsx:15, 17, 67` (nút chọn khung giờ & empty box trong modal)
  4. `workout/BookPtSessionModal.tsx:81, 140, 183` (box thông tin & option trong modal)
  5. `workout/CancelPtBookingModal.tsx:103` (box tóm tắt buổi tập trong modal)
  6. `workout/create-session/RestSegmentDisplay.tsx:71` (thanh tiến độ nghỉ bên trong card)
  7. `workout/create-session/SessionConfigModal.tsx:104` (card bài tập bên trong modal)
  8. `workout/create-session/WorkoutSegmentViews.tsx:98, 151` (thanh tiến độ & box mô tả trong card)
  9. `workout/plan/PlanCard.tsx:143` (box ghi chú lồng trong `PlanCard`)
  10. `workout/plan-builder-forms.tsx:40` (form thêm bài tập lồng trong card ngày)
  11. `workout/plan-builder-name-view.tsx:131` (khung empty dashed bên trong card)
  12. `workout/plan-builder-suggested.tsx:103` (khối mở rộng bên dưới card gợi ý)
  13. `workout/workout-schedule-cells.tsx:130` (ô ngày trong lưới lịch bên trong card)
  14. `workout/workout-schedule-modal.tsx:37, 45, 53, 61, 72, 92, 108` (7 ô thông tin bên trong modal lịch)
  15. `workout/workout-schedule-selected-date.tsx:24, 56` (box & item ngày được chọn bên trong card)
  16. `workout/workout-schedule-utils.ts:86` (pill trạng thái `completed` lồng trong ô lịch)

#### 3. Danh sách kiểm đếm đủ 59 file trong `client/src/pages/member/` (Phase 2A)

- `chat/` (4): `member-chat-body.tsx`, `member-chat-header.tsx`, `member-chat-history-drawer.tsx`, `MemberChatPage.tsx`
- `check-in/` (1): `check-in-subcomponents.tsx`
- `choose-trainer/` (2): `choose-trainer-card.tsx`, `choose-trainer-toolbar.tsx`
- `dashboard/` (2): `dashboard-pt-card.tsx`, `dashboard-widgets.tsx`
- `feedback/` (9): `FacilityFeedbackFields.tsx`, `FeedbackCard.tsx`, `FeedbackPhotoUpload.tsx`, `FeedbackSuccessCard.tsx`, `FeedbackTargetSelector.tsx`, `MyFeedbackPage.tsx`, `RatingSelector.tsx`, `SendFeedbackPage.tsx`, `TrainerFeedbackFields.tsx`
- `profile/` (5): `AccountManagementCard.tsx`, `LineAccountCard.tsx`, `PasswordChangeCard.tsx`, `PersonalInfoCard.tsx`, `PersonalInfoEditFields.tsx`
- `subscription/` (7): `ActiveSubscriptionDetails.tsx`, `package-history/PackageHistoryPaymentList.tsx`, `PaymentCheckoutPanel.tsx`, `RenewPackagePage.tsx`, `SavedAccountsAside.tsx`, `SubscriptionCheckoutPage.tsx`, `TrainerPickerStep.tsx`
- `workout/` (29): `booking/BookingPlanDaysSection.tsx`, `booking/BookingSlotsSection.tsx`, `booking/BookingWarnings.tsx`, `BookPtSessionModal.tsx`, `CancelPtBookingModal.tsx`, `create-session/RestSegmentDisplay.tsx`, `create-session/SessionConfigModal.tsx`, `create-session/WorkoutCelebrationModal.tsx`, `create-session/WorkoutDayExerciseList.tsx`, `create-session/WorkoutPlanList.tsx`, `create-session/WorkoutSegmentViews.tsx`, `ExerciseDetailModal.tsx`, `plan/DayDetailModal.tsx`, `plan/PlanCard.tsx`, `plan/SavedPlanCard.tsx`, `plan-builder-days.tsx`, `plan-builder-floating-bar.tsx`, `plan-builder-forms.tsx`, `plan-builder-name-view.tsx`, `plan-builder-suggested.tsx`, `PlanBuilderPage.tsx`, `workout-history-subcomponents.tsx`, `workout-schedule-calendar.tsx`, `workout-schedule-cells.tsx`, `workout-schedule-modal.tsx`, `workout-schedule-selected-date.tsx`, `workout-schedule-sidebar.tsx`, `workout-schedule-utils.ts`, `workout-session-subcomponents.tsx`

---

### Phase 2B: Dọn Sạch 10 Cảnh Báo `NO_MAGIC_DIMENSIONS` (`SEM-TOKEN-011`) → 0 & Sửa `bg-card/60`

| # | File & Dòng | Trước (vi phạm) | Sau (chuẩn Tailwind v4) |
| :-: | :--- | :--- | :--- |
| 1 | [attendance-calendar.tsx](../../client/src/pages/member/attendance/attendance-calendar.tsx#L142) | `rounded-[10px]` | `rounded-lg` |
| 2 | [check-in-subcomponents.tsx](../../client/src/pages/member/check-in/check-in-subcomponents.tsx#L45) | `w-[min(64%,224px)] max-w-[calc(100%-72px)] rounded-[28px]` | `w-[64%] max-w-56 rounded-3xl` *(giữ đúng hình học `min(64%, 224px)` trên 320px)* |
| 3 | [SendFeedbackPage.tsx](../../client/src/pages/member/feedback/SendFeedbackPage.tsx#L208) | `min-h-[48px]` | `min-h-12` |
| 4 | [PersonalInfoCard.tsx](../../client/src/pages/member/profile/PersonalInfoCard.tsx#L168) | `max-w-[160px] sm:max-w-[200px]` | `max-w-40 sm:max-w-50` |
| 5 | [PaymentCheckoutPanel.tsx](../../client/src/pages/member/subscription/PaymentCheckoutPanel.tsx#L40) | `rounded-[32px]` | `rounded-3xl` |
| 6 | [plan-builder-name-view.tsx](../../client/src/pages/member/workout/plan-builder-name-view.tsx#L131) | `rounded-[16px]` | `rounded-2xl` |
| 7 | [workout-schedule-cells.tsx](../../client/src/pages/member/workout/workout-schedule-cells.tsx#L141) | `rounded-[10px]`, `lg:min-h-[76px]` | `rounded-lg`, `lg:min-h-19` |
| 8 | [workout-schedule-sidebar.tsx](../../client/src/pages/member/workout/workout-schedule-sidebar.tsx#L121) | `rounded-[14px]` | `rounded-xl` |
| 9 | [WorkoutHistoryPage.tsx](../../client/src/pages/member/workout/WorkoutHistoryPage.tsx#L121) | `min-w-[160px]` | `min-w-40` |
| 10 | [PackagePicker.tsx](../../client/src/components/subscription/PackagePicker.tsx#L25) | `h-[220px] ... bg-card/60` | `h-56 ... bg-surface-card/60` *(dọn luôn token chết `bg-card/60`)* |

---

### Phase 2C: Di Chuyển Chính Xác Từng Dòng Của 16 Component Con Dark-Only Sang Semantic Tokens (+ Đồng Bộ Test)

#### 1. Profile (1 file)

##### [MODIFY] [ProfileInfoRow.tsx](../../client/src/components/profile/ProfileInfoRow.tsx)

- **Dòng 31:** `border-white/5` → `border-line-divider`
- **Dòng 37:** `text-white/40 italic` → `text-fg-disabled italic`; `text-white` → `text-fg-primary`

#### 2. Workout Picker (3 file)

##### [MODIFY] [ExercisePickerItem.tsx](../../client/src/components/workout/ExercisePickerItem.tsx)

- **Dòng 29:** `border-[var(--rogym-teal)]/60 bg-[var(--rogym-teal)]/15 text-white` → `border-line-accent-hover bg-action-accent-soft text-fg-primary`
- **Dòng 30:** `text-white/90 hover:border-white/10 hover:bg-white/[0.05]` → `text-fg-primary hover:border-line-subtle hover:bg-surface-card-hover`
- **Dòng 36:** `border-white/10 bg-black/40` → `border-line-subtle bg-surface-sunken`
- **Dòng 57:** `isSelected ? 'text-[var(--rogym-teal)]' : 'text-white'` → `isSelected ? 'text-action-accent' : 'text-fg-primary'`
- **Dòng 69:** `text-[var(--rogym-teal)]` → `text-action-accent`

##### [MODIFY] [ExercisePickerPreview.tsx](../../client/src/components/workout/ExercisePickerPreview.tsx)

- **Dòng 21:** `border-[var(--rogym-teal)]/30 bg-[var(--rogym-teal)]/[0.04]` → `border-line-accent-subtle bg-action-accent-soft`
- **Dòng 27:** `border-white/10` → `border-line-subtle`
- **Dòng 43:** `bg-white/5 border border-white/10` → `bg-surface-sunken border border-line-subtle`
- **Dòng 51:** `text-white` → `text-fg-primary`
- **Dòng 52:** `bg-[var(--rogym-teal)]/20 ... text-[var(--rogym-teal)]` → `bg-action-accent-soft ... text-status-success-fg` *(đạt tương phản `6.81:1` ở Light Mode và `> 10:1` ở Dark Mode trên badge `10px`, chuẩn WCAG 2.1 AA)*
- **Dòng 63:** `text-white/70` → `text-fg-secondary`

##### [MODIFY] [ExerciseSearchPicker.tsx](../../client/src/components/workout/ExerciseSearchPicker.tsx)

- **Dòng 73:** `text-[var(--rogym-teal)]` → `text-action-accent`
- **Dòng 200:** `text-[var(--rogym-teal)]` → `text-action-accent`
- **Dòng 209:** `border-white/10 bg-white/[0.02]` → `border-line-subtle bg-surface-card-inset`

#### 3. Chat (12 file + 1 test file)

##### [MODIFY] [ChatEmojiButton.tsx](../../client/src/components/chat/ChatEmojiButton.tsx)

- **Dòng 41:** `text-[var(--rogym-teal)] bg-white/10` → `text-action-accent bg-surface-card-hover`
- **Dòng 42:** `hover:text-white hover:bg-white/10` → `hover:text-fg-primary hover:bg-surface-card-hover`
- **Dòng 60:** `border-white/10 text-white` → `border-line-subtle text-fg-primary`
- **Dòng 62:** `text-[var(--rogym-teal)]` → `text-action-accent`

##### [MODIFY] [ChatImageModal.tsx](../../client/src/components/chat/ChatImageModal.tsx)

- **Dòng 70:** `bg-black/60` → `bg-surface-sunken` (khung nền xem ảnh tách biệt rõ với nền modal ở cả Dark `#030907` và Light `#f1f5f9`)

##### [MODIFY] [ChatImagePreview.tsx](../../client/src/components/chat/ChatImagePreview.tsx)

- **Dòng 22:** `bg-black/40 p-2 border border-white/10` → `bg-surface-sunken p-2 border border-line-subtle`
- **Dòng 23:** `border-white/20` → `border-line-default`
- **Dòng 36:** `bg-black/80 text-white hover:bg-status-error-solid` → `bg-surface-overlay text-fg-primary hover:bg-status-danger-solid hover:text-status-danger-on-solid`
- **Dòng 43:** `text-white` → `text-fg-primary`

##### [MODIFY] [ChatInput.tsx](../../client/src/components/chat/ChatInput.tsx)

- **Dòng 63:** `border-white/10 bg-white/[0.04] ... focus-within:border-[var(--rogym-teal)]/40 focus-within:bg-white/[0.06]` → `border-line-subtle bg-surface-sunken ... focus-within:border-line-accent-hover focus-within:bg-surface-card`
- **Dòng 94:** `hover:text-white hover:bg-white/10` → `hover:text-fg-primary hover:bg-surface-card-hover`
- **Dòng 117:** `text-white` → `text-fg-primary`
- **Dòng 131:** `text-[var(--rogym-teal)] hover:text-action-accent hover:bg-[var(--rogym-teal)]/15` → `text-action-accent hover:text-action-primary-hover hover:bg-action-accent-soft`
- **Dòng 132:** `text-white/25` → `text-fg-disabled`
- **Dòng 136:** `text-[var(--rogym-teal)]` → `text-action-accent`

##### [MODIFY] [ChatMessageBubble.tsx](../../client/src/components/chat/ChatMessageBubble.tsx)

- **Dòng 77:** `hover:text-white hover:bg-white/10` → `hover:text-fg-primary hover:bg-surface-card-hover`
- **Dòng 101:** `bg-[var(--rogym-green)]/15 border border-[var(--rogym-teal)]/30 text-white` → `bg-action-primary-soft border border-action-primary-soft-border text-fg-primary`
- **Dòng 102:** `border-white/5 text-white/95` → `border-line-subtle text-fg-primary`
- **Dòng 106:** `text-[var(--rogym-teal)]` → `text-action-accent`
- **Dòng 116:** `border-white/10` → `border-line-subtle`
- **Dòng 130:** `bg-black/30 ... text-white` → `bg-surface-overlay ... text-fg-primary`
- **Dòng 160:** `text-status-error-fg` → `text-status-danger-fg`
- **Dòng 166:** `text-[var(--rogym-teal)]` → `text-action-accent`
- **Dòng 178:** `text-status-error-fg hover:text-fg-on-solid hover:bg-status-error-bg` → `text-status-danger-fg hover:bg-status-danger-bg`

##### [MODIFY] [ChatTypingIndicator.tsx](../../client/src/components/chat/ChatTypingIndicator.tsx)

- **Dòng 25:** `border-white/5` → `border-line-subtle`
- **Dòng 26:** `text-white/80` → `text-fg-primary`
- **Dòng 29, 30, 31:** `bg-[var(--rogym-teal)]` → `bg-action-accent`

##### [MODIFY] [ChatWidgetHeaderInfo.tsx](../../client/src/components/chat/ChatWidgetHeaderInfo.tsx)

- **Dòng 34, 54, 74:** `text-white` → `text-fg-primary`
- **Dòng 37:** `text-[var(--rogym-teal)]` → `text-action-accent`
- **Dòng 70:** `bg-[var(--rogym-green)]/15 text-[var(--rogym-teal)]` → `bg-action-primary-soft text-action-accent`

##### [MODIFY] [ChatWindow.tsx](../../client/src/components/chat/ChatWindow.tsx)

- **Dòng 143:** `bg-black/20` → `bg-surface-sunken`
- **Dòng 195:** `bg-white/5 border border-white/10` → `bg-surface-card border border-line-subtle`

##### [MODIFY] [FloatingChatBody.tsx](../../client/src/components/chat/FloatingChatBody.tsx)

- **Dòng 80, 144:** `border-white/5` → `border-line-divider`

##### [MODIFY] [FloatingChatWidget.tsx](../../client/src/components/chat/FloatingChatWidget.tsx)

- **Dòng 119:** `bg-status-error-solid` → `bg-status-danger-solid`
- **Dòng 140:** `border-white/10` → `border-line-subtle`
- **Dòng 150, 173, 183:** `hover:text-white` → `hover:text-fg-primary`

##### [MODIFY] [LazyEmojiPicker.tsx](../../client/src/components/chat/LazyEmojiPicker.tsx)

- Import `useResolvedTheme` từ `@/stores/themeStore`.
- **Dòng 23:** `border-white/10 text-white` → `border-line-subtle text-fg-primary`
- **Dòng 25:** `text-[var(--rogym-teal)]` → `text-action-accent`
- **Dòng 31:** `theme={'dark' as unknown as Theme}` → `theme={resolvedTheme as unknown as Theme}`

##### [MODIFY] [TrainerConversationList.tsx](../../client/src/components/chat/TrainerConversationList.tsx)

- **Dòng 84:** `hover:bg-white/[0.06] active:bg-white/10` → `hover:bg-surface-card-hover active:bg-surface-elevated`
- **Dòng 93:** `text-white` → `text-fg-primary`
- **Dòng 110:** `bg-status-error-solid` → `bg-status-danger-solid`

##### [MODIFY] [FloatingChatWidget.test.tsx](../../client/src/components/chat/FloatingChatWidget.test.tsx)

- **Dòng 82:** `expect(badge).toHaveClass('bg-status-error-solid')` → `expect(badge).toHaveClass('bg-status-danger-solid')`

---

### Phase 3: Bộ Test Hợp Đồng Chống Tái Phát (Regression Contract Tests)

#### [NEW] [input-highlight-reset.test.ts](../../client/src/styles/__tests__/input-highlight-reset.test.ts)

Parse AST bằng `postcss` (cùng pattern với [`semantic-tokens.test.ts`](../../client/src/styles/__tests__/semantic-tokens.test.ts)):

1. `reset.css`: `*, *::before, *::after` chứa `--tw-ring-offset-color: var(--color-surface-base)`.
2. `reset.css`: **hai block độc lập** (không trộn `:-webkit-autofill` và `:autofill` trong cùng 1 rule selector!) bao phủ đủ `input`/`textarea`/`select`, mỗi block thiết lập `--tw-inset-shadow` dùng `var(--input-autofill-bg, var(--color-surface-card))`, `box-shadow` ghép `var(--tw-ring-shadow, ...)`, `-webkit-text-fill-color: var(--color-fg-primary)`, `caret-color: var(--color-fg-primary)`, `filter: none`.
3. `reset.css`: hai block độc lập cho `[aria-invalid="true"]` (`:-webkit-autofill` và `:autofill`) dùng `var(--color-status-danger-fg)`, và hai block độc lập cho `:disabled:not([aria-busy="true"])` dùng `--input-autofill-bg: var(--color-surface-sunken)`.
4. `reset.css`: `input::-ms-reveal`, `input::-ms-clear` có `display: none`; `input[type="search"]::-webkit-search-cancel-button` có `appearance: none`.
5. `globals.css`: `.rogym-input:focus` giữ `var(--tw-inset-shadow, ...)`.
6. `tokens/semantic.css`: `[data-theme='light']` gán `--color-action-accent-soft` và `--color-accent-soft` bằng `var(--primitive-teal-light-soft)` (không dùng `--primitive-teal-300`).

#### [NEW] [member-ui-hygiene.test.ts](../../client/src/styles/__tests__/member-ui-hygiene.test.ts)

Quét toàn bộ **`.tsx` và `.ts`** (trừ `*.test.*` và `__tests__/`) trong `client/src/pages/member/` và 5 thư mục component (`components/chat/`, `components/payment/`, `components/profile/`, `components/subscription/`, `components/workout/`) cùng [`LoginPage.tsx`](../../client/src/pages/auth/LoginPage.tsx):

1. **Zero undefined semantic token classes (chỉ lấy nguồn chân lý từ `@theme inline` trong `theme.css`, KHÔNG whitelist shadcn):** parse tất cả `--color-*` từ `@theme inline` của `theme.css`, fail ngay nếu có class sai tên hoặc không được expose (`bg-bg-*`, `border-border-*`, `bg-status-*-subtle`, `status-error-*`, `text-fg-on-accent`, `text-fg-dim`, `bg-primary`, `text-primary`, `border-primary`, `bg-card`, `bg-overlay-*`...).
2. **Zero unknown CSS variables:** parse toàn bộ `--*` trong `client/src/styles/**/*.css` (bỏ qua `--radix-*`, `--tw-*`), fail ngay nếu có `var(--...)` không tồn tại.
3. **Zero Dark-only, raw `rgba()` shadow & legacy `--rogym-` leaks:** fail ngay nếu tái xuất hiện `text-white`, `bg-white`, `border-white`, `fill-white`, `stroke-white`, `text-black`, `bg-black`, `border-black` (kèm mọi opacity/state modifier), `rgba(` trong class, hoặc `--rogym-` trong phạm vi trên.

#### [MODIFY] [Input.test.tsx](../../client/src/components/ui/forms/Input.test.tsx), [OtpInput.test.tsx](../../client/src/components/ui/forms/OtpInput.test.tsx) & [Select.test.tsx](../../client/src/components/ui/forms/Select.test.tsx)

- `Input.test.tsx`: thêm assertion xác nhận container ở trạng thái `disabled` mang `[--input-autofill-bg:var(--color-surface-sunken)]` (kể cả khi đi cùng `loading`).
- `OtpInput.test.tsx`: thêm test case xác nhận slot rỗng có `[--input-autofill-bg:var(--color-surface-sunken)]` và sau khi nhập 1 chữ số chuyển sang `[--input-autofill-bg:var(--color-surface-elevated)]`.
- `Select.test.tsx`: thêm assertion xác nhận `SelectSearchInput` mang class `[--input-autofill-bg:var(--color-surface-sunken)]`.

---

## Verification Plan

### Automated Tests & Static Gates

Chạy nối tiếp toàn bộ các cổng kiểm định theo [`client/AGENTS.md`](../../client/AGENTS.md) ngay sau khi hoàn tất chỉnh sửa:

```bash
npm --prefix client run verify:docs && npm --prefix client run audit:strict && npm --prefix client run audit:contrast && node client/scripts/audit-conventions.mjs --path=src/pages/member --summary && node client/scripts/audit-conventions.mjs --path=src/components/subscription --summary && node client/scripts/audit-conventions.mjs --path=src/components/chat --path=src/components/profile --path=src/components/workout --path=src/pages/auth --summary && npm --prefix client run type-check && npm --prefix client test && npm --prefix client run build
```

**Tiêu chí nghiệm thu (100% bắt buộc đạt):**

- `verify:docs`: **0 lỗi** liên kết nội bộ / đường dẫn tương đối / cú pháp Mermaid.
- `audit:strict`: **0 lỗi mới** toàn repo.
- `audit:contrast`: **100% PASS** ma trận tương phản WCAG 2.1 AA.
- `audit-conventions --path=src/pages/member --summary`: **0 ERRORS | 0 WARNINGS** (giảm từ 9 xuống 0).
- `audit-conventions --path=src/components/subscription --summary`: **0 ERRORS | 0 WARNINGS** (giảm từ 1 xuống 0).
- `audit-conventions` trên `components/chat`, `components/profile`, `components/workout`, `pages/auth`: **0 ERRORS | 0 WARNINGS**.
- `type-check`: **0 lỗi TypeScript**.
- `test`: **100% pass** (bao gồm `semantic-tokens.test.ts`, `token-computed-snapshot.test.ts`, `input-highlight-reset.test.ts`, `member-ui-hygiene.test.ts`, `FloatingChatWidget.test.tsx`, `ChatInput.test.tsx`, `OtpInput.test.tsx`, `Select.test.tsx`, `Input.test.tsx`).
- `build`: Vite + Tailwind v4 biên dịch thành công, không có lỗi/cảnh báo CSS.

### Manual & Browser Verification Matrix (Dark Mode & Light Mode)

| Màn hình / Luồng | Kiểm tra Dark Mode | Kiểm tra Light Mode |
| :--- | :--- | :--- |
| `/login` | Autofill Email & Mật khẩu khớp nền `surface-card`, không khung xanh xám; Edge chỉ có 1 icon mắt; `Tab` không viền trắng; icon LINE sắc nét | Tiêu đề/dòng phụ rõ nét (`text-fg-primary`/`text-fg-secondary`); nút LINE giữ icon trắng qua `fill-current`; autofill nền trắng sạch; đổi theme tức thì |
| `/member/register` & `/member/verify-email` | Autofill họ tên/email/SĐT/mật khẩu sạch; `OtpInput` khi điền mã khớp `surface-elevated` | Đầy đủ độ tương phản chữ & viền ở mọi ô `Field`/`PasswordField`/`OtpInput` |
| `/member/profile` | `ProfileInfoRow` rõ chữ, đường kẻ `line-divider`; `LineAccountCard` hiển thị icon & chấm trạng thái `action-primary` đầy đủ | **Không còn chữ trắng trên nền trắng** ở `ProfileInfoRow`; `LineAccountCard` hiện đúng màu; form đổi mật khẩu & sửa hồ sơ sạch autofill |
| `/member/chat` & `FloatingChatWidget` | `ChatInput`, bong bóng tin nhắn, emoji picker tối, badge đỏ `status-danger-solid`, nút đóng ảnh | `ChatInput`, bong bóng, `LazyEmojiPicker` tự chuyển giao diện sáng, chữ rõ nét, khung xem ảnh `surface-sunken`, hover/nút ảnh dùng `surface-overlay` + `fg-primary` |
| `/member/check-in` | Lớp phủ khung quét QR hiện đúng (`var(--color-surface-overlay)`), viền bo `rounded-3xl`, kích thước `w-[64%] max-w-56` vừa vặn cả 320px; card check-in thành công có viền `border-action-primary/30` | Khung quét & badge trạng thái hài hòa, không mất overlay, giữ nguyên tỷ lệ khung quét trên màn hình nhỏ |
| `/member/feedback` & `/member/feedback/send` | Badge cảnh báo/thành công có nền & viền (`status-*-bg`/`border`); `FeedbackTargetSelector` chữ tương phản cao; nút xóa ảnh `bg-surface-overlay` & lớp phủ ảnh `bg-surface-overlay/30` | Đủ nền/viền & tương phản trên nút chọn mục tiêu (`text-action-primary-fg` trên `bg-action-accent`) |
| `/member/workout/builder` & `/member/workout/sessions` | Phân tầng rõ giữa card ngoài (`surface-card`) và ô lồng (`surface-card-inset`); pill `completed`/`cancelled`/`scheduled` từ `workout-schedule-utils.ts` hiển thị đủ nền; `ExerciseSearchPicker` hiển thị chuẩn | Modal chọn bài tập, lịch tập và card lồng phân tách rõ; `ExercisePickerPreview` dùng nền `--primitive-teal-light-soft` dịu mắt & badge `text-status-success-fg` dễ đọc (`6.81:1`) |
| `/member/choose-trainer` & `/member/subscription/setup` | `SearchInput` chỉ có 1 nút xóa `×` của RoGym; skeleton `PackagePicker` hiển thị rõ (`h-56 bg-surface-card/60`) | Không có viền focus trắng, không nút xóa trùng, skeleton hiển thị chuẩn trên nền sáng |

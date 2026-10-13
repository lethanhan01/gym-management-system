# Phase 6 — Semantic React Props (tone / emphasis / size)

> Mục tiêu: chuẩn hóa API props của UI primitives theo **ý định** (vai trò), một bộ enum dùng chung, khai báo bằng `class-variance-authority` (cva), khớp 1-1 với semantic tokens `status-*`. Loại bỏ prop mô tả hình thức (tên màu).
> Rủi ro: Trung bình (đổi API nội bộ, nhiều nơi dùng) · Đổi UI: Nhẹ (chỉ khi hợp nhất biến thể) · Phụ thuộc: Phase 5 P5-08 (UI primitives đã dùng semantic token). Có thể gộp P6-0x với P5-08 theo từng component.

## 1. Hiện trạng props (đã khảo sát)

| Component | Prop hiện tại | Giá trị | Vấn đề |
|---|---|---|---|
| `Badge` | `tone` | success, accent, warning, danger, **muted**, **primary**, **outline**, info, **purple** | `muted`≠neutral; `primary`/`purple` mô tả màu; `outline` là emphasis lẫn trong tone; thêm `badgeSize` trùng `size` |
| `StatusBadge` | `status` + `tone` | `StatusTone` = success, accent, warning, danger, **muted** | lẫn 2 hệ tone (`StatusTone | BadgeTone`) |
| `Alert` | `tone`, `variant` | tone: **error**, warning, info, success, neutral · variant: subtle, outline, **filled** | `error`≠`danger`; `variant`≈emphasis |
| `Chip` / `FilterBar` | `tone` | **default**, accent, success, warning, danger, info | `default`≠neutral |
| `ProgressBar` | `tone` | primary, **cyan**, success, warning, danger, **purple** | tên màu |
| `Icon` | `tone` | **primary, muted, dim, teal, error**, inherit | pha trộn fg-role & màu |
| `Avatar` | `tone` | auto, **emerald, teal, sky, purple, amber, rose**, neutral | tên màu thuần |
| `Card` | `variant` | default, compact, interactive, glass, bordered, elevated, accent, warning, danger | pha layout/tone/emphasis; + `Card.tsx:469` `tone`: accent, success, warning, danger, **purple**, **primary** |
| `Button` | `variant`, `size` | primary, secondary, danger, **outline-white, outline-green, outline-green-light, dark, elevated**, icon, text, text-muted, text-accent, nav-link, plain · size: xs…xl, default, compact, wide, hero, nav | 5 variant mô tả màu; size lẫn vai trò (`nav`, `wide`) |
| `ConfirmDialog` | `variant` | danger, primary | — |
| `Input` | `size` & `inputSize` | sm, md, lg, default | hai prop cùng nghĩa (`inputSize` dùng 2 nơi) |
| Khác | `NotificationTone` (NotificationUI) | — | thống nhất với bảng dưới |

Thống kê dùng (grep `tone="…"` toàn `src`): muted 19, success 18, accent 14, warning 14, **error 13**, primary 8, info 6, **teal 6**, neutral 4, cyan 2, danger 2, purple 1. `Button variant=`: primary 55, plain 46, outline-white 34, secondary 11, danger 6, dark 5, icon 5, text-accent 5, outline-green 3, text-muted 3, text 2, outline-green-light 1. `badgeSize=` 2, `inputSize=` 2.

## 2. Hợp đồng enum chuẩn (SEM-PROPS)

```ts
// src/lib/variants.ts  (nguồn duy nhất)
export const TONES = ['success','warning','danger','info','neutral','accent'] as const
export type Tone = typeof TONES[number]            // vai trò trạng thái/ý nghĩa
export const EMPHASES = ['solid','subtle','outline'] as const
export type Emphasis = typeof EMPHASES[number]     // mức nhấn thị giác
export const SIZES = ['xs','sm','md','lg','xl'] as const
export type Size = typeof SIZES[number]            // kích thước theo thang chung
export type FgRole = 'primary' | 'secondary' | 'muted' | 'subtle' | 'inherit' // cho Icon/Text
```
- `tone` chỉ nhận `Tone` (+ giá trị riêng được khai báo rõ trong từng component nếu có lý do, vd. `Avatar tone="auto"`).
- Hành động chính của thương hiệu **không phải tone**: dùng `variant="primary"` ở Button; ở Badge/Chip/ProgressBar, "màu thương hiệu" được biểu diễn bằng `tone="accent"` (xem OQ6).
- `size` theo thang chung; prop kích thước thêm (`inputSize`, `badgeSize`, `checkboxSize`) bị loại bỏ, chỉ `size`.
- **Cấm** prop: `color`, `bgColor`, `textColor`, `colorScheme`, hoặc giá trị tên màu (`green`, `teal`, `purple`, `emerald`, `cyan`…) — rule `PROPS_NO_COLOR_PROP`, `PROPS_TONE_ENUM`.
- Component nghiệp vụ đặt tên theo vai trò (`MemberStatusBadge`, `SessionStatusBadge`) thay vì theo màu.

### 2.1 Bảng chuyển đổi giá trị cũ → mới (mặc định; ngoại lệ cần duyệt ở OQ6)
| Cũ | Mới | Ghi chú |
|---|---|---|
| `tone="muted"` / `"default"` | `neutral` | Badge, Chip, StatusTone |
| `tone="error"` | `danger` | Alert, và 13 chỗ `tone="error"` trong pages (kiểm: có thể là Alert/Icon) |
| `tone="primary"` | `accent` hoặc `success` theo ngữ cảnh | Badge 8 chỗ — đọc từng nơi (chọn theo *nghĩa*) |
| `tone="teal"` | `accent` | 6 chỗ |
| `tone="cyan"` | `info` | ProgressBar 2 chỗ |
| `tone="purple"` | `accent` | 1 chỗ Badge, ProgressBar, Card (OQ2: nếu cần phân biệt, thêm tone `highlight`) |
| Badge `tone="outline"` | `emphasis="outline"` (+ tone neutral) | |
| Alert `variant="filled"` | `emphasis="solid"`; `subtle`/`outline` giữ | |
| Icon `tone`: primary/muted/dim/teal/error/inherit | `fg`: primary/muted/subtle/**+ `tone="accent"`**/`tone="danger"`/inherit | tách `fg` (vai trò chữ) khỏi `tone` |
| Avatar `tone` (màu) | `tone="auto"` hoặc một trong `Tone`; palette avatar tạo từ `chart-*` hash | Avatar màu tự động từ id → dùng token `chart-1..n`, không prop màu |
| Button `outline-white/green/green-light` | `variant="outline"` | 38 chỗ; sắc thái do context (mặc định `line-strong`); `outline-green*` → `outline` + `tone="accent"` nếu cần |
| Button `dark` / `elevated` | `variant="secondary"` (surface elevated) | 5 chỗ — kiểm hình ảnh |
| Button `text` / `text-muted` / `text-accent` | `variant="ghost"` (+ `tone="neutral"`/`accent`) hoặc `variant="link"` | |
| Button `nav-link` | xoá nếu 0 usage (`rg`) | |
| Button `size` `default/compact/wide/hero/nav` | `default`→`md`; `compact`→`sm`; `wide`→ prop `fullWidth` ; `hero`→`xl`; `nav` → xem usage (có thể là layout, tách prop) | |
| `Input` `inputSize`, `size="default"` | `size` (`default`→`md`) | |
| `Badge` `badgeSize` | `size` | |
| `Card` variant `warning`/`danger`/`accent` | `variant` (layout: default/compact/interactive/glass/bordered/elevated) + `tone` | tách tone khỏi layout variant |

## 3. Task chi tiết

### P6-01 Hạ tầng variants
- `npm i class-variance-authority` (D11). Kiểm tương thích với `tailwind-merge`/`clsx` đang dùng (`cn()` trong `src/lib/utils`).
- **[NEW]** `src/lib/variants.ts` (`Tone`, `Emphasis`, `Size`, `FgRole`, helper `toneClasses`).
- **[NEW]** `src/lib/tone-styles.ts`: bảng **một nơi** map `Tone × Emphasis` → class Tailwind semantic. Ví dụ `success × subtle` → `bg-status-success-bg text-status-success-fg border-status-success-border`; `success × solid` → `bg-status-success-solid text-status-success-on-solid`; `outline` → `border-status-success-border text-status-success-fg bg-transparent`.
- Test: mỗi tổ hợp 6 tone × 3 emphasis ra class không rỗng; đủ token tồn tại trong `semantic.css` (đọc file kiểm tra).

### P6-02 Chuẩn hóa từng primitive (mỗi component = 1 task nhỏ; thứ tự theo mức dùng)
| Task | Component | Việc |
|---|---|---|
| P6-02a | `Badge` + `StatusBadge` + `lib/status.ts` | Bỏ `muted/primary/outline/purple`, `badgeSize`; `StatusTone` = `Tone`; cva(tone × emphasis × size); `statusTone()` trả `Tone` |
| P6-02b | `Alert` | `error→danger`; `variant→emphasis` |
| P6-02c | `Chip`, `FilterBar` | `default→neutral` |
| P6-02d | `ProgressBar` | `cyan→info`, `purple→accent`, `primary→accent` |
| P6-02e | `Icon` | tách `fg` vs `tone` |
| P6-02f | `Avatar` | bỏ tone màu; `auto` dùng `chart-*` |
| P6-02g | `Card` | tách `variant` (layout) và `tone`; sửa `Card.tsx:469` (stat card tone) |
| P6-02h | `Button`, `BackButton`, `ConfirmDialog` | gom variant theo §2.1; size chuẩn + `fullWidth` |
| P6-02i | `Input`, `SearchInput`, `SearchToolbar`, `Select`, `Textarea`, `Checkbox`, `Switch`, `Combobox`… | chỉ `size`; trạng thái lỗi qua `aria-invalid` + token `status-danger-*` |
| P6-02j | `NotificationUI` (`NotificationTone`) | dùng `Tone` |
- Với mỗi component: (1) cva + types, (2) cập nhật test của component, (3) giữ **lớp tương thích tạm thời** (chấp nhận giá trị cũ và `console.warn` trong dev, map sang giá trị mới) để không phải sửa toàn bộ nơi dùng trong cùng một lần; (4) ghi `@deprecated` JSDoc.

### P6-03 Migrate nơi dùng (codemod có kiểm soát)
- **[NEW]** `scripts/audit/props-migrate.mjs`: tìm `<Badge|StatusBadge|Alert|Chip|ProgressBar|Icon|Card|Button|Input …>` có prop giá trị cũ, in đề xuất `file:line old → new` theo §2.1; `--apply` chỉ cho ánh xạ 1-1 (`muted→neutral`, `error→danger`, `default→neutral`, `inputSize→size`, `badgeSize→size`, `outline-white→outline`).
- Giá trị cần ngữ cảnh (`primary`, `purple`, `dark`, `text-*`…) làm tay có duyệt.
- Thực hiện theo module giống Phase 5 (UI → member → trainer → staff → owner → auth/home/liff → dev) để dùng chung Gate.

### P6-04 Component nghiệp vụ semantic
- Rà `pages/**` tìm cụm lặp (Badge trạng thái hội viên, gói tập, buổi tập, thanh toán, feedback…): trích thành `*StatusBadge` đặt trong `components/shared` hoặc theo domain (`SessionStatusBadge` dùng bảng trạng thái ở P5-03). Cùng một trạng thái phải cùng tone trên mọi trang (thêm test bảng ánh xạ).
- Mục tiêu: tone không còn truyền thủ công ở page cho các trạng thái nghiệp vụ.

### P6-05 Bật rule & gỡ lớp tương thích
- Chuyển `PROPS_NO_COLOR_PROP`, `PROPS_TONE_ENUM` từ đo sang **ratchet**; khi baseline = 0 gỡ lớp tương thích tạm (console.warn) và type cũ.
- Cập nhật doc 04, 08 (`SEM-PROPS-*` → `Enforced`), ví dụ trong showcase `pages/dev/showcase` (nếu còn dùng giá trị cũ).

## 4. Definition of Done
- [ ] `lib/variants.ts` là nguồn enum duy nhất; không component UI nào định nghĩa union tone riêng (trừ ngoại lệ có chú thích).
- [ ] Không còn giá trị cũ (`muted/error/default/primary(badge)/teal/cyan/purple/outline-*…`) trong `src` (grep = 0 hoặc ngoại lệ duyệt).
- [ ] Không còn `inputSize`, `badgeSize`, `checkboxSize`.
- [ ] Test component xanh; test mới cho `tone-styles` & `*StatusBadge`.
- [ ] `audit:props` về 0 (ratchet); `audit:css` không tăng.
- [ ] Visual checklist: badge/alert/button/progress ở các module chính khớp ảnh "trước" (hoặc chênh lệch đã duyệt).

## 5. Verify
```
cd client
npm run audit:props
npm run lint && npm test && npm run build && npm run audit:strict
rg -n "tone=\"(muted|error|default|teal|cyan|purple|primary)\"" src
rg -n "inputSize=|badgeSize=|variant=\"(outline-(white|green)|dark|elevated|text-(muted|accent))\"" src
```

## 6. Rollback
Theo từng component/commit; lớp tương thích tạm cho phép revert từng task độc lập mà không làm vỡ nơi dùng.

## 7. Rủi ro
| Rủi ro | Giảm thiểu |
|---|---|
| Gộp `dark/elevated/outline-*` thay đổi diện mạo | Chụp trước/sau 5 nơi dùng mỗi variant; nếu khác biệt, giữ variant nhưng đặt tên theo vai trò (`secondary-elevated`) thay vì xóa |
| Nhiều nơi dùng → sửa sót | Lớp tương thích + codemod + grep trong Verify |
| `primary`↔`accent`/`success` gán sai nghĩa | Duyệt từng nơi dùng (8 Badge) khi làm P6-02a |
| Test snapshot theo class | Cập nhật cùng component |

## 8. Gate Review
Người dùng duyệt: bảng enum cuối cùng (§2) trước P6-02; sau đó theo từng nhóm component và theo module. Chốt OQ6 (ánh xạ `primary/purple`, Button `dark/elevated`) trước khi bắt đầu.

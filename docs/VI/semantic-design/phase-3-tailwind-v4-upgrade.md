# Phase 3 — Nâng Cấp Tailwind CSS v3 → v4

> Mục tiêu: chuyển sang Tailwind v4 (`@import "tailwindcss"`, `@theme`, `color-mix`) để **opacity modifier hoạt động với token `var()`** (`bg-status-success-solid/10`), làm nền cho Phase 4–5. **Không thay đổi diện mạo UI.**
> Rủi ro: **Cao** · Đổi UI: Không (mục tiêu; cần xác minh) · Phụ thuộc: Phase 0 (snapshot, baseline) + Phase 2 (audit đã tách).

## 1. Hiện trạng đã khảo sát
| Hạng mục | Giá trị |
|---|---|
| Tailwind | `tailwindcss ^3.4.3` + `postcss` + `autoprefixer` (`postcss.config.js`: `tailwindcss`, `autoprefixer`) |
| Cấu hình | `tailwind.config.js` (40 dòng): `content`, `theme.extend.colors.rogym.*` → `var(--rogym-*)`, `fontFamily` (vietnam, anton, body, display) |
| CSS entry | `src/main.tsx` → `src/styles/globals.css`: `@import` Google Fonts, `tw-animate-css`, `tokens.css`, reset, typography, utilities, generated, 13 `components/*.css`; rồi `@tailwind base/components/utilities` (⚠ thứ tự import vs layer cần xem lại) |
| Vite | `@vitejs/plugin-react`, không có plugin Tailwind (đi qua PostCSS) |
| shadcn | `components.json`: `style: radix-vega`, `tailwind.config: tailwind.config.js`, `css: src/styles/globals.css`, `cssVariables: true` |
| Thư viện liên quan | `tailwind-merge ^3.6.0` (đã tương thích v4), `tw-animate-css ^1.4.0` (dành cho v4, đã dùng), `clsx` |
| `@apply`/`theme()`/`@screen` trong CSS | **0** (thuận lợi) |
| Class đổi tên/behaviour ở v4 (đếm thô trong `src`) | `outline-none` 30 · `shadow-sm` 20 · `shadow` 167* · `rounded` (trần) 42 · `blur` (trần) 17 · `ring` (trần) 5 · `flex-shrink-*`, `bg-opacity-*`… 0 (*gồm cả `shadow-rogym-*`, cần lọc khi chạy codemod) |

## 2. Rủi ro đặc thù (đọc trước khi làm)
1. **Trình duyệt hỗ trợ**: Tailwind v4 yêu cầu Safari 16.4+, Chrome 111+, Firefox 128+ (dùng `@property`, `color-mix`, cascade layers). **Ứng dụng chạy trong LINE LIFF (WebView iOS/Android)** → phải xác nhận phiên bản WebView tối thiểu của người dùng thật (analytics/khảo sát). Nếu không thể đảm bảo: dừng phase, quay lại phương án giữ v3 + token tint (OQ khi gate).
2. **Default thay đổi**: border mặc định `currentColor` (v3: `gray-200`); `ring` mặc định 1px (v3: 3px); placeholder dùng màu hiện tại với 50% opacity; `button` cursor default; hover chỉ áp dụng trên thiết bị hỗ trợ hover (ảnh hưởng thao tác chạm trên LIFF!).
3. **Thứ tự cascade**: v4 dùng `@layer theme, base, components, utilities`. CSS ngoài layer (13 file `components/*.css`, `reset.css`, `utilities.css`) sẽ **thắng utility** (v3 ngược lại phụ thuộc thứ tự `@tailwind`). Cần chuyển các file này vào `@layer components` (hoặc `@layer base`) để giữ hành vi.
4. **`@tailwind` directives bị bỏ** → thay bằng `@import "tailwindcss"`.
5. **shadcn** (`components.json`): `tailwind.config` phải để rỗng `""` ở v4; chạy lại `npx shadcn@latest` có thể ghi đè file — chỉ dùng để cập nhật cấu hình, không thêm component trong phase này.

## 3. Task chi tiết

### P3-01 Chuẩn bị & khảo sát tương thích
- Tạo nhánh riêng `feat/tailwind-v4` và **tag** `pre-tailwind-v4` tại commit cuối Phase 2 (người dùng thực hiện).
- Xác nhận phiên bản WebView tối thiểu (rủi ro #1). Ghi quyết định Go/No-Go vào `progress.md`.
- Đọc hướng dẫn chính thức: tailwindcss.com/docs/upgrade-guide (tra bản mới nhất khi thực hiện, **không** dựa trí nhớ).

### P3-02 Chạy upgrade tool trên bản sao
- `npx @tailwindcss/upgrade --force` (thử trước trên nhánh, xem diff). Mục đích: lấy danh sách thay đổi tự động (rename utility, `@import`, chuyển config → CSS).
- **Không** chấp nhận diff mù: duyệt từng nhóm thay đổi; chỉ giữ thay đổi hợp lý, các thay đổi còn lại làm tay ở P3-03…P3-06.

### P3-03 Chuyển toolchain
- Gỡ: `tailwindcss@3`, `autoprefixer` (v4 xử lý prefix qua Lightning CSS), cấu hình PostCSS cũ.
- Thêm: `tailwindcss@^4`, `@tailwindcss/vite`.
- `vite.config.ts`: thêm `tailwindcss()` vào `plugins`; xóa `postcss.config.js` nếu không còn dùng.
- Kiểm tra `manualChunks` `'vendor-ui': ['lucide-react','clsx','tailwind-merge']` vẫn hợp lệ.

### P3-04 Chuyển cấu hình → CSS (`@theme`)
- `globals.css` mới (thứ tự):
```css
@import url('…fonts…');          /* giữ nguyên */
@import "tailwindcss";
@import "tw-animate-css";
@import "./tokens.css";          /* giữ nguyên ở phase này (token chưa đổi) */
@import "./theme.css";           /* [NEW] @theme: ánh xạ rogym.* + font */
@layer base { @import "./reset.css"; @import "./typography.css"; }
@layer components { /* 13 components/*.css */ }
@layer utilities { @import "./utilities.css"; }
```
  (chi tiết cú pháp `@import … layer(x)` kiểm theo docs v4.)
- **[NEW]** `src/styles/theme.css`: `@theme inline { --color-rogym-green: var(--rogym-green); … }` tái tạo **đúng** bộ `rogym.*` hiện có để mọi class `bg-rogym-*`, `text-rogym-*` còn hoạt động (đây là cầu nối; Phase 4 thay bằng semantic). Font: `--font-vietnam`, `--font-anton`, `--font-body`, `--font-display`.
- Xóa `tailwind.config.js`; `components.json` → `"config": ""`.
- Quyết định `@theme` vs `@theme inline`: dùng `inline` cho giá trị là `var()` để biến runtime vẫn đổi được theo theme.

### P3-05 Xử lý thay đổi utility (breaking)
Dùng danh sách của upgrade tool + grep, xử lý từng loại:
| Cũ (v3) | Mới (v4) | Số hit thô |
|---|---|---|
| `outline-none` | `outline-hidden` (nếu muốn ẩn outline mặc định) – kiểm từng chỗ có `focus-visible:` kèm theo | 30 |
| `shadow-sm` / `shadow` | `shadow-xs` / `shadow-sm` | 20 / lọc từ 167 |
| `rounded` | `rounded-sm` | 42 |
| `blur` | `blur-sm` | 17 |
| `ring` | `ring-3` (giữ 3px) | 5 |
| border không chỉ màu | thêm `border-<token>` hoặc đặt `@layer base { *, ::after, ::before { border-color: var(--rogym-border-subtle) } }` để giữ hành vi gần v3 | kiểm bằng grep `border ` thiếu màu |
- `tailwind-merge`: xác nhận `twMerge` nhận các class mới (v3.x hỗ trợ v4); thêm test nhỏ cho `cn()` (`src/lib/utils`).
- Hover: kiểm các `hover:` quan trọng trên mobile (chấp nhận hành vi mới, ghi lại màn hình bị ảnh hưởng nếu có).

### P3-06 Cân chỉnh cascade layer
- Đưa `styles/components/*.css`, `reset.css`, `utilities.css` vào layer như P3-04 (hoặc `@layer components` cho toàn bộ để utility luôn thắng, giữ hành vi v3).
- `generated.css` (`rogym-sx-*`): đưa vào `@layer utilities` hoặc giữ ngoài layer có kiểm tra thủ công vì là override có chủ ý.
- Kiểm `third-party.css`, `date-picker.css` (`dark:` xuất hiện) hoạt động đúng selector `.dark` — v4 mặc định `dark:` theo `prefers-color-scheme`; dùng `@custom-variant dark (&:where(.dark, .dark *));` để giữ hành vi theo class (đồng thời chuẩn bị `[data-theme]`).

### P3-07 Cập nhật audit/tài liệu liên quan
- Rule `NO_OPACITY_MODIFIER_ON_PRIMITIVE`: chuyển trạng thái *chưa áp dụng* (cho phép opacity modifier **trên semantic** sau Phase 4).
- Cập nhật doc 06 §5 "Hybrid Tailwind 3.4" → v4 (đổi nhãn `Planned` → `Active`).
- `verify-docs-integrity`: bỏ kiểm tra chuỗi version cũ nếu có (xem phần `// Version check`).

### P3-08 Kiểm chứng bằng token oracle
- Test snapshot token (P0-02) **phải xanh không đổi**.
- `npm run build`: so sánh kích thước bundle CSS trước/sau (chấp nhận ±20%; ghi vào `progress.md`).
- Duyệt visual checklist Phase 0 (mục "Phase 3 smoke": auth, dashboard mỗi vai trò, modal, table, form, date picker, LIFF flow chính).

## 4. Definition of Done
- [ ] Không còn `tailwindcss@3`, `autoprefixer`, `tailwind.config.js`, `@tailwind` directives; `postcss.config.js` bỏ hoặc không còn plugin Tailwind.
- [ ] `npm run dev`, `build`, `lint`, `test`, `audit:strict`, `audit:contrast` đều xanh.
- [ ] Token snapshot không đổi; test đơn vị component xanh.
- [ ] Visual smoke (checklist) được người dùng xác nhận **không khác biệt đáng kể** trên desktop + mobile + LIFF thật (hoặc DevTools mô phỏng nếu không có thiết bị).
- [ ] Danh sách breaking đã xử lý hết (grep các class cũ = 0 hoặc có lý do).
- [ ] Quyết định Go/No-Go về WebView được ghi lại.

## 5. Verify
```
cd client
npm ls tailwindcss @tailwindcss/vite
npm run lint && npm test && npm run build && npm run audit:strict
npx vitest run src/styles/__tests__
# grep còn sót:
rg -n "@tailwind |outline-none|\bshadow-sm\b|\brounded\b[^-]" src | head
```
Smoke thủ công theo [Appendix C](./appendix-c-verification-playbook.md) §Phase 3.

## 6. Rollback
- Toàn bộ phase nằm trên nhánh riêng; **tag `pre-tailwind-v4`** là điểm quay về. `git reset --hard pre-tailwind-v4` hoặc revert merge.
- Nếu phát hiện lỗi sau merge: `npm i tailwindcss@3 autoprefixer`, khôi phục `postcss.config.js`, `tailwind.config.js` từ tag.

## 7. Rủi ro
| Rủi ro | Mức | Giảm thiểu |
|---|---|---|
| WebView LINE cũ không hỗ trợ `color-mix`/`@property`/layers | Cao | Go/No-Go ở P3-01; không merge nếu fail |
| Cascade thay đổi làm lệch style do CSS ngoài layer | Cao | P3-06; checklist visual; so sánh computed style vài component mẫu |
| Default border/ring/hover đổi | Trung bình | P3-05 base rule + review |
| shadcn CLI ghi đè | Thấp | Không chạy `shadcn add` ở phase này |
| Plugin/thư viện chưa hỗ trợ v4 (`react-day-picker v8` CSS riêng, `sonner`) | Thấp | `date-picker.css`, `third-party.css` kiểm tay |

## 8. Gate Review
Người dùng duyệt: kết quả smoke, Go/No-Go WebView, số liệu bundle. Commit → merge → mới sang Phase 4.

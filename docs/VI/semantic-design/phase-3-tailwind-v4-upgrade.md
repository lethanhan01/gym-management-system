# Phase 3 — Nâng Cấp Tailwind CSS v3 → v4

> Mục tiêu: chuyển sang Tailwind v4 (`@import "tailwindcss"`, `@theme`, `color-mix`) để **opacity modifier hoạt động với token `var()`** (`bg-status-success-solid/10`), làm nền tảng kỹ thuật cho Phase 4–5. **Không thay đổi diện mạo UI.**
> Rủi ro: **Cao** · Đổi UI: Không (mục tiêu; cần xác minh qua visual smoke) · Phụ thuộc: Phase 0 (snapshot oracle, baseline) + Phase 2 (audit refactor hoàn tất).

---

## 1. Hiện trạng đã khảo sát & đối chiếu mã nguồn
| Hạng mục | Giá trị thực tế trong codebase | Ghi chú kỹ thuật |
|---|---|---|
| Tailwind | `tailwindcss ^3.4.3` + `postcss ^8.4.38` + `autoprefixer ^10.4.19` (`postcss.config.js`) | Sẽ gỡ bỏ PostCSS + Autoprefixer; chuyển sang Lightning CSS tích hợp trong `@tailwindcss/vite` |
| Cấu hình | `tailwind.config.js` (40 dòng): `content`, 19 màu `theme.extend.colors.rogym.*` trỏ `var(--rogym-*)`, 4 `fontFamily` (`vietnam`, `anton`, `body`, `display`) | Sẽ chuyển toàn bộ sang `src/styles/theme.css` bằng directive `@theme inline` |
| CSS entry | `src/main.tsx` → `src/styles/globals.css`: `@import` Google Fonts, `tw-animate-css`, `tokens.css`, `reset.css`, `typography.css`, `utilities.css`, `generated.css`, 13 file `components/*.css`; theo sau là `@tailwind base/components/utilities` | Cần bỏ `@tailwind *`, thay bằng `@import "tailwindcss"`; bảo toàn thứ tự import và cascade layers |
| Vite | `@vitejs/plugin-react ^4.2.1` trong `client/vite.config.ts`, build qua PostCSS | Bổ sung plugin `tailwindcss()` từ `@tailwindcss/vite` |
| shadcn UI | `client/components.json`: `style: radix-vega`, `tailwind.config: tailwind.config.js`, `css: src/styles/globals.css`, `cssVariables: true` | Cập nhật `"config": ""` theo chuẩn Tailwind v4 của shadcn |
| Thư viện liên quan | `tailwind-merge ^3.6.0` (đã là v3, tương thích sẵn v4), `tw-animate-css ^1.4.0` (chuẩn v4), `clsx ^2.1.1` | `manualChunks` trong `vite.config.ts` (`vendor-ui`) đã gom cụm an toàn |
| `@apply`/`theme()`/`@screen` | **0** trong toàn bộ `src/**/*.css` | Thuận lợi lớn: không cần codemod cho `@apply` |
| Phân bổ `@layer` hiện tại | - `tokens.css`, `reset.css`: `@layer base`<br>- `typography.css`, 12/13 `components/*.css`: `@layer components`<br>- `utilities.css`, `generated.css`: `@layer utilities`<br>- `date-picker.css`: **chưa bọc layer** | Cần bọc `date-picker.css` vào `@layer components` để tránh trở thành unlayered style đè utility |

---

## 2. Rủi ro đặc thù & nguyên lý chuyển đổi (Bắt buộc đọc trước khi thực hiện)

1. **Môi trường WebView LINE (Hard-blocking Gate)**:
   - Tailwind v4 sử dụng CSS Cascading Layers (`@layer`), `color-mix()`, và `@property`.
   - Yêu cầu trình duyệt tối thiểu: iOS Safari 16.4+ (WebKit 16.4, phát hành 03/2023), Chrome / Android System WebView 111+ (03/2023), Firefox 128+ (07/2024).
   - Ứng dụng RoGym chạy trong LINE LIFF (In-App Browser). Task P3-01 là chốt chặn **Hard-blocking**: phải xác nhận phiên bản WebView của người dùng thật qua telemetry/analytics hoặc kiểm thử thiết bị. Nếu không đạt yêu cầu tối thiểu: dừng nâng cấp, kích hoạt phương án fallback giữ Tailwind v3 + pre-baked tint tokens.
2. **Quy tắc Cascade Layer trong CSS tiêu chuẩn**:
   - Trong chuẩn CSS Cascading & Inheritance Level 5: **Unlayered CSS luôn có độ ưu tiên cao hơn Layered CSS** (ngay cả `@layer utilities`).
   - Cú pháp `@layer base { @import "..."; }` là **HOÀN TOÀN SAI CÚ PHÁP CSS** (lệnh `@import` bắt buộc phải nằm ở top-level, không được lồng trong khối quy tắc).
   - Vì vậy, giữ nguyên các `@import` ở mức root trong `globals.css`. Các file con tự khai báo `@layer base`, `@layer components`, `@layer utilities` bên trong nội dung của chúng. Riêng `date-picker.css` cần được bọc khối `@layer components { ... }`.
3. **Thay đổi giá trị mặc định của Tailwind v4**:
   - `border`: Mặc định v4 là `currentColor` (v3 là `gray-200`). **Mã nguồn RoGym đã được bảo vệ**: `reset.css` dòng 6 đã khai báo `*, ::before, ::after { border-color: var(--border); }` với `--border` = `var(--rogym-border-subtle)` trong `tokens.css:87`. Miễn là `reset.css` nạp sau `@import "tailwindcss"`, viền mặc định giữ nguyên 100%.
   - `ring`: Mặc định v4 là 1px (v3 là 3px).
   - `hover`: v4 chỉ kích hoạt hover trên thiết bị hỗ trợ `@media (hover: hover)`. Cần rà soát trên mobile để đảm bảo không mất phản hồi xúc giác (touch feedback).
4. **shadcn UI CLI**:
   - Đặt `tailwind.config` thành `""` trong `components.json`. Tuyệt đối không chạy lệnh `shadcn add` trong Phase 3 để tránh ghi đè mã nguồn hiện có.

---

## 3. Danh sách Task chi tiết

### P3-01 Chuẩn bị, Tag mốc & Khảo sát tương thích WebView (Hard-blocking)
- **Tạo nhánh & tag mốc:**
  - Nhánh: `feat/tailwind-v4` (tạo từ commit cuối của Phase 2 sau khi Gate 2 đã duyệt).
  - Tag bảo vệ: `git tag pre-tailwind-v4` (người dùng thực hiện để làm điểm rollback).
- **Khảo sát & Ra quyết định Go/No-Go WebView LINE:**
  - Tiêu chí Go: 100% người dùng mục tiêu hoặc telemetry Vercel Analytics ghi nhận iOS ≥ 16.4 và Android WebView ≥ 111.
  - Kiểm tra thực nghiệm trên thiết bị LINE LIFF bằng capability check:
    ```js
    const isSupported =
      window.CSS &&
      CSS.supports('color', 'color-mix(in srgb, red, blue)') &&
      CSS.supports('@property --test { syntax: "*"; inherits: false; }')
    ```
  - **Quyết định Go/No-Go:** Ghi rõ vào [progress.md](./progress.md) tại mục `OQ7`. Nếu **No-Go**, dừng ngay toàn bộ kế hoạch nâng cấp Tailwind v4, giữ Tailwind v3 và thông báo cho người dùng.

### P3-02 Chạy thử công cụ nâng cấp tự động (@tailwindcss/upgrade)
- Chạy lệnh phân tích thử nghiệm trên nhánh:
  ```bash
  cd client
  npx @tailwindcss/upgrade --force
  ```
- **Nguyên tắc rà soát:** Không chấp nhận diff tự động mà không kiểm tra (blind merge).
  - Xem danh sách đổi tên utility class, ghi nhận diff đề xuất.
  - Các thay đổi cấu hình toolchain và CSS entry sẽ được thực hiện có kiểm soát bằng tay tại P3-03 và P3-04.

### P3-03 Chuyển đổi Toolchain (Vite, Package & Config)
- **Gỡ bỏ dependencies cũ:**
  ```bash
  cd client
  npm uninstall tailwindcss autoprefixer postcss
  ```
- **Cài đặt dependencies mới:**
  ```bash
  npm install -D tailwindcss@^4.0.0 @tailwindcss/vite@^4.0.0
  ```
- **Cập nhật `client/vite.config.ts`:**
  - Import plugin: `import tailwindcss from '@tailwindcss/vite'`
  - Đặt `tailwindcss()` trong mảng `plugins` ngay trước `react()`:
    ```ts
    plugins: [
      tailwindcss(),
      react(),
      ...(command === 'serve' && usesDevProxy ? [waitForBackend(proxyTarget)] : []),
    ],
    ```
- **Dọn dẹp file cấu hình thừa:**
  - Xóa `client/postcss.config.js`.
  - Xóa `client/tailwind.config.js`.
- **Cập nhật `client/components.json`:**
  - Đổi `"config": "tailwind.config.js"` thành `"config": ""`.

### P3-04 Chuyển cấu hình sang CSS (`@theme inline` trong `theme.css`)
- **[NEW] Tạo `client/src/styles/theme.css`:** Tái tạo chính xác 19 màu và 4 font hiện tại để toàn bộ class `bg-rogym-*`, `text-rogym-*`, `font-*` hoạt động trơn tru:
  ```css
  @theme inline {
    /* 19 Màu thương hiệu RoGym hiện có */
    --color-rogym-green: var(--rogym-green);
    --color-rogym-green-hover: var(--rogym-green-hover);
    --color-rogym-green-dark: var(--rogym-green-dark);
    --color-rogym-green-deeper: var(--rogym-green-deeper);
    --color-rogym-teal: var(--rogym-teal);
    --color-rogym-error: var(--rogym-error);
    --color-rogym-bg-base: var(--rogym-bg-base);
    --color-rogym-bg-deep: var(--rogym-bg-deep);
    --color-rogym-bg-deep-alt: var(--rogym-bg-deep-alt);
    --color-rogym-bg-card: var(--rogym-bg-card);
    --color-rogym-bg-card-hover: var(--rogym-bg-card-hover);
    --color-rogym-bg-card-darker: var(--rogym-bg-card-darker);
    --color-rogym-bg-elevated: var(--rogym-bg-elevated);
    --color-rogym-bg-elevated-green: var(--rogym-bg-elevated-green);
    --color-rogym-bg-light: var(--rogym-bg-light);
    --color-rogym-text-primary: var(--rogym-text-primary);
    --color-rogym-text-secondary: var(--rogym-text-secondary);
    --color-rogym-text-muted: var(--rogym-text-muted);
    --color-rogym-text-on-light: var(--rogym-text-on-light);

    /* 4 Phông chữ chuẩn RoGym */
    --font-vietnam: "Be Vietnam Pro", sans-serif;
    --font-anton: Anton, sans-serif;
    --font-body: var(--rogym-font-body);
    --font-display: var(--rogym-font-display);
  }

  /* Định nghĩa variant dark theo class & data-theme để tránh phụ thuộc prefers-color-scheme */
  @custom-variant dark (&:where(.dark, [data-theme="dark"], .dark *));
  ```
  *(Dùng từ khóa `inline` để compiler Tailwind đọc giá trị `var(...)` tại runtime thay vì cố resolve tĩnh).*

- **Cấu trúc lại `client/src/styles/globals.css`:**
  - Bỏ `@tailwind base; @tailwind components; @tailwind utilities;`.
  - Giữ toàn bộ `@import` ở cấp root (đúng chuẩn CSS), xếp thứ tự:
  ```css
  @import url('https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400&family=Anton&family=Noto+Sans+JP:wght@900&display=swap');
  @import "tailwindcss";
  @import "tw-animate-css";
  @import "./tokens.css";
  @import "./theme.css";
  @import "./reset.css";
  @import "./typography.css";
  @import "./utilities.css";
  @import "./generated.css";

  /* 13 Component stylesheets */
  @import "./components/layout.css";
  @import "./components/auth.css";
  @import "./components/buttons.css";
  @import "./components/forms.css";
  @import "./components/cards.css";
  @import "./components/sidebar.css";
  @import "./components/sessions.css";
  @import "./components/package-picker.css";
  @import "./components/checkout.css";
  @import "./components/tables.css";
  @import "./components/notification.css";
  @import "./components/misc.css";
  @import "./components/date-picker.css";

  /* Keyframes & Reduced-motion giữ nguyên ở cuối file */
  ```

### P3-05 Xử lý chính xác các thay đổi Utility (Breaking Changes)
Dựa trên đối chiếu mã nguồn thực tế, thực hiện codemod và rà soát thủ công theo bảng số liệu đã xác minh:

| Class v3 | Thay đổi sang v4 | Số lượng thực tế & Vị trí | Hướng xử lý |
|---|---|---|---|
| `outline-none` | `outline-hidden` | **30 vị trí** trong `src/components/ui/` | Chuyển sang `outline-hidden` (duy trì ẩn outline nhưng không phá vỡ chế độ High Contrast của Windows). Đảm bảo tất cả đều có `focus-visible:ring-*` đi kèm. |
| `shadow-sm` | `shadow-xs` | **20 vị trí** trong `src/components/ui/` | Thay thế `shadow-sm` → `shadow-xs` để bảo toàn đúng giá trị độ mờ bóng v3 (`box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05)`). |
| `shadow` (trần) | `shadow-sm` | **3 vị trí**: `LineMockInboxPage.tsx` (dòng 890, 1498, 1509) | Thay bằng `shadow-sm` để giữ độ mờ bóng v3. Các class `shadow-md`, `shadow-lg`, `shadow-xl` giữ nguyên không đổi. |
| `rounded` (trần) | `rounded-sm` | **42 vị trí** trong `src/components/ui/` & `src/pages/` | Thay thế `rounded` (trần) → `rounded-sm` để giữ bán kính 0.25rem (4px). Không chạm vào `rounded-lg`, `rounded-full`, `rounded-md`. |
| `blur` (trần) | *Không đổi* | **0 vị trí** trong JSX | *Lưu ý quan trọng*: Trong TSX **không có** class `blur` trần nào của Tailwind. Các từ khóa "blur" trong repo thuộc về CSS `backdrop-filter: blur(...)` và test event `fireEvent.blur()`. **Không được chạy codemod bừa bãi trên từ khóa blur**. |
| `ring` (trần không kích thước) | `ring-3` | **1 vị trí**: `Avatar.tsx:148` (`ring-[var(--rogym-bg-base)]`) | Thêm rõ kích thước `ring-3 ring-[var(--rogym-bg-base)]` để giữ độ dày 3px của v3. Các vị trí khác đã có sẵn `ring-1`, `ring-2`, `ring-4` giữ nguyên. |
| Border mặc định | *Không đổi* | Toàn bộ ứng dụng | Đã được bảo vệ bởi `reset.css` (`border-color: var(--border)`). Xác minh trực quan các component bảng và card không bị đổi màu viền. |

- **Kiểm thử tiện ích `cn()` & `tailwind-merge`:**
  - Chạy `npx vitest run src/lib/__tests__` hoặc thêm test xác nhận `cn('shadow-xs', 'shadow-md')` trả về đúng `'shadow-md'`.

### P3-06 Cân chỉnh Cascade Layers & Cô lập Style ngoại lai
- **Chuẩn hóa `date-picker.css`:**
  - Bọc toàn bộ nội dung của `client/src/styles/components/date-picker.css` trong khối `@layer components { ... }`.
  - Mục đích: Đảm bảo toàn bộ 13 file `components/*.css` đều nằm trong `@layer components`, giúp các utility class của Tailwind (nằm ở `@layer utilities`) luôn có độ ưu tiên cao hơn, bảo lưu đúng hành vi của v3.
- **Tiêu trừ file thừa `third-party.css` (D15):**
  - Xóa bỏ hoàn toàn file `client/src/styles/third-party.css` (file thừa 238 dòng không hề được import trong `globals.css` hay bất kỳ đâu trong `src/`, toàn bộ style đã được quản lý trong `date-picker.css` và `notification.css`).

- **Rà soát `.dark` variant & Media queries:**
  - Đảm bảo selector trong `@custom-variant dark` khớp với cấu trúc ứng dụng. Kiểm tra chế độ `prefers-reduced-motion` ở cuối `globals.css` vẫn hoạt động tốt trên các animation marquee và card.

### P3-07 Cập nhật Audit Conventions & Đồng bộ Tài liệu
- **Audit Rules:**
  - Chế độ đo của rule `NO_OPACITY_MODIFIER_ON_PRIMITIVE` (`SEM-TOKEN-007`) tiếp tục theo dõi việc sử dụng opacity modifier (`/nn`) trên các primitive tokens (`bg-rogym-*/nn`).
  - Kiểm tra bộ scanner audit không báo lỗi sai cú pháp CSS do xuất hiện `@theme` và `@custom-variant` trong `theme.css`.
- **Đồng bộ tài liệu kiến trúc:**
  - Cập nhật tài liệu [`client/docs/06-styling-and-design-tokens.md`](../../client/docs/06-styling-and-design-tokens.md) §5 và [`client/docs/15-release-engineering-and-devops.md`](../../client/docs/15-release-engineering-and-devops.md): Chuyển trạng thái từ "Hybrid Tailwind 3.4 (Planned v4)" thành "Tailwind CSS v4 (Active)".
  - Chạy script kiểm tra toàn vẹn: `node scripts/verify-docs-integrity.mjs`.

### P3-08 Kiểm chứng Toàn diện bằng Token Oracle, Bundle Budget & Visual Smoke
- **Kiểm chứng Token Oracle (Snapshot computed CSS):**
  - Chạy test suite: `npx vitest run src/styles/__tests__`.
  - Cả hai bài test `token-values.test.ts` và snapshot `token-computed-snapshot.test.ts` (từ P0-02) **bắt buộc phải xanh 100% không đổi một giá trị nào**.
- **Đo lường CSS & Initial JS Bundle Size (Ngân sách `PERF-002`):**
  - Chạy `npm run build`.
  - Ghi nhận kích thước file CSS bundle và Initial JS Bundle trong `dist/assets/` trước và sau nâng cấp.
  - Khẳng định Initial JS Bundle $\le 180\text{KB}$ gzip theo quy chuẩn `PERF-002`. CSS bundle size nằm trong biên độ cho phép $\pm 20\%$. Ghi số liệu vào [progress.md](./progress.md).
- **Visual Smoke Test:**
  - Chạy smoke checklist theo [Appendix C](./appendix-c-verification-playbook.md) §Phase 3 trên 3 môi trường: Desktop Chrome/Safari, Mobile Responsive, và LINE LIFF Sandbox.
  - Xác nhận không có hiện tượng vỡ giao diện ở 5 khu vực trọng yếu: Auth, Dashboard các role, Bảng biểu, Modals, và DatePicker.

---

## 4. Definition of Done (Điều kiện hoàn thành)
- [ ] Gỡ bỏ hoàn toàn `tailwindcss@3`, `autoprefixer`, `postcss`, `postcss.config.js`, và `tailwind.config.js`.
- [ ] `client/package.json` và `vite.config.ts` tích hợp thành công `@tailwindcss/vite` và `tailwindcss@^4.0.0`.
- [ ] File mới `src/styles/theme.css` khai báo đầy đủ 19 màu và 4 font qua `@theme inline`.
- [ ] `globals.css` sạch sẽ, sử dụng `@import "tailwindcss"`, bảo toàn thứ tự cascade layers. File `date-picker.css` được bọc trong `@layer components`. File thừa `third-party.css` bị xóa bỏ vĩnh viễn (Quyết định D15).
- [ ] Toàn bộ breaking utility classes đã được xử lý chính xác (30 `outline-hidden`, 20 `shadow-xs`, 3 `shadow-sm`, 42 `rounded-sm`, 1 `ring-3`).
- [ ] Token oracle tests (`src/styles/__tests__`) xanh 100% không sai lệch.
- [ ] Quyết định Go/No-Go WebView LINE được ghi nhận chính thức vào `progress.md` (OQ7).
- [ ] Initial JS Bundle đạt ngân sách $\le 180\text{KB}$ gzip theo quy chuẩn `PERF-002`.
- [ ] Đạt trọn vẹn 12 Tiêu chí Vàng DoD từ Chuyên đề 07/Quick Reference.
- [ ] Toàn bộ chuỗi lệnh `npm run type-check && npm run lint && npm test && npm run build && npm run audit:strict` đều đạt PASS không có lỗi.

---

## 5. Quy trình Kiểm thử & Xác minh (Verify)
```bash
cd client

# 1. Xác minh toolchain dependencies
npm ls tailwindcss @tailwindcss/vite
# Kỳ vọng: tailwindcss@4.x.x, @tailwindcss/vite@4.x.x; không còn autoprefixer hay postcss trong devDependencies

# 2. Kiểm tra type, lint, unit tests, build và audit
npm run type-check
npm run lint
npm test
npm run build
npm run audit:strict

# 3. Chạy riêng test suite Token Oracle
npx vitest run src/styles/__tests__

# 4. Quét kiểm tra hồi quy các class cũ
# Kiểm tra không còn directive @tailwind cũ
rg -n "@tailwind\s+" src
# Kiểm tra không còn class shadow-sm cũ (phải là shadow-xs)
rg -n "\bshadow-sm\b" src/components/ui
# Kiểm tra không còn outline-none trong UI primitives (phải là outline-hidden)
rg -n "focus-visible:outline-none" src/components/ui
```
Thực hiện smoke test thị giác theo kịch bản chi tiết tại [Appendix C](./appendix-c-verification-playbook.md) §Phase 3.

---

## 6. Kế hoạch Phục hồi Sự cố (Rollback Plan)
Toàn bộ Phase 3 được thực hiện trên nhánh độc lập `feat/tailwind-v4` với tag mốc an toàn `pre-tailwind-v4`:
1. **Nếu phát hiện lỗi trong quá trình thực hiện nhánh:**
   - Hủy bỏ các thay đổi và đưa nhánh về mốc ban đầu:
     ```bash
     git reset --hard pre-tailwind-v4
     git clean -fd
     npm install
     ```
2. **Nếu phát hiện lỗi sau khi merge vào develop/main:**
   - Revert commit merge: `git revert -m 1 <merge-commit-hash>`.
   - Cài đặt lại toolchain Tailwind v3:
     ```bash
     npm install -D tailwindcss@^3.4.3 postcss@^8.4.38 autoprefixer@^10.4.19
     ```
   - Khôi phục `tailwind.config.js` và `postcss.config.js` từ tag `pre-tailwind-v4`:
     ```bash
     git checkout pre-tailwind-v4 -- client/tailwind.config.js client/postcss.config.js client/components.json client/src/styles/globals.css client/vite.config.ts
     ```
   - Xóa file `client/src/styles/theme.css`.

---

## 7. Bảng Quản trị Rủi ro
| Rủi ro | Mức độ | Biện pháp giảm thiểu |
|---|---|---|
| WebView LINE cũ trên thiết bị người dùng không hỗ trợ `color-mix` / `@layer` | **Rất cao** | Chốt chặn Hard-blocking tại P3-01. Kiểm tra telemetry thực tế và chạy capability script trước khi code; No-Go thì dừng ngay lập tức. |
| Xáo trộn thứ tự ưu tiên CSS do style ngoài `@layer` đè utility | **Cao** | Bọc triệt để `date-picker.css` vào `@layer components`. Giữ nguyên quy ước toàn bộ 13 file components đều nằm trong layer components. |
| Thay đổi mặc định của Tailwind v4 (border, ring, hover) làm lệch giao diện | **Trung bình** | Đã có `border-color: var(--border)` trong `reset.css`; bổ sung `ring-3` tại `Avatar.tsx`; thực hiện smoke test kỹ lưỡng trên mobile & LIFF. |
| CLI `shadcn` ghi đè mã nguồn component khi nâng cấp | **Thấp** | Cấu hình `"config": ""` trong `components.json` và nghiêm cấm chạy `shadcn add` trong phase này. |
| Thư viện UI bên thứ ba (`radix-ui`, `sonner`, `react-day-picker`) không tương thích v4 | **Thấp** | `tailwind-merge` và `tw-animate-css` đã sẵn sàng cho v4; các override trong `date-picker.css` và `notification.css` được kiểm thử độc lập. |

---

## 8. Tiêu chuẩn Nghiệm thu Gate Review (Gate 3)
Việc chuyển giao từ Phase 3 sang Phase 4 bắt buộc phải được người dùng phê duyệt theo **5 Tiêu chí Gate Review chuẩn mở rộng** và **Điều kiện Hard-blocking đặc thù**:

1. **Clean Working Tree & Code Quality**: `git status` sạch sẽ, không còn file tạm hoặc file cấu hình cũ (`postcss.config.js`, `tailwind.config.js`, `third-party.css`), code được format Prettier, 0 debug log (`STD-CLEAN-001`).
2. **TypeScript & Build Budget**: `npm run type-check` và `npm run build` thành công 100% không cảnh báo lỗi type; Initial JS Bundle $\le 180\text{KB}$ gzip (`PERF-002`).
3. **Test Suites & Oracle**:
   - `npm test` pass 100%.
   - Token snapshot computed (`token-computed-snapshot.test.ts` & `token-values.test.ts`) khớp 100%, không bị sai lệch giá trị HEX.
   - Test utility `cn()` và `tailwind-merge` hoạt động chính xác với class v4.
4. **Audit Conventions**: `npm run audit:strict` pass, không sinh thêm vi phạm mới so với baseline.
5. **Visual Smoke & 12 DoD Verification**: Đạt toàn bộ danh mục kiểm tra thị giác theo [Appendix C](./appendix-c-verification-playbook.md) §Phase 3 trên cả Desktop, Mobile Responsive và LINE LIFF; rà soát đạt 12 Tiêu chí Vàng DoD từ Chuyên đề 07.
6. **Hard-Blocking Approval**: Quyết định Go WebView LINE đã được xác nhận chính thức và cập nhật vào [progress.md](./progress.md) tại mục `OQ7`.

> **Chuyển Phase**: Sau khi Gate 3 được duyệt, người dùng tự tạo commit merge nhánh `feat/tailwind-v4` và chuyển sang thực hiện **Phase 4: Semantic Tokens & Compat Layer**.


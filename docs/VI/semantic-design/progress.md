# Tiến Độ Triển Khai — Semantic Design

> Cập nhật sau **mỗi Gate Review** (người dùng tự commit + duyệt). Quy ước: `[ ]` chưa làm · `[~]` đang làm · `[x]` xong. Task ID khớp từng `phase-*.md`.
>
> **5 Tiêu chí Gate Review chuẩn (bắt buộc trước khi đánh dấu [x] Gate duyệt):**
> 1. *Clean Working Tree*: `git status` sạch, code được định dạng chuẩn Prettier.
> 2. *TypeScript & Build*: `npm run type-check` và `npm run build` thành công 100% không cảnh báo lỗi type.
> 3. *Test Suites & Oracle*: `npm test` pass toàn bộ; test snapshot token computed giữ nguyên giá trị không sai lệch.
> 4. *Audit Conventions*: `npm run audit:strict` không tăng số lượng vi phạm mới so với baseline của phase.
> 5. *Visual Smoke & Playbook Verification*: Đạt checklist nghiệm thu thị giác theo [Appendix C](./appendix-c-verification-playbook.md) được người dùng xác nhận đạt.

## Trạng thái tổng

| Phase | Tên | Trạng thái | Gate duyệt | Commit | Phụ thuộc trực tiếp |
|---|---|---|---|---|---|
| 0 | Baseline & Đo đạc | Hoàn thành | [x] Đã duyệt | `84dba5c` | Không |
| 1 | Tài liệu Semantic | Hoàn thành (Chờ duyệt) | [ ] Đợi duyệt | – | Phase 0 |
| 2 | Refactor Audit | Chưa bắt đầu | – | – | Phase 0, Phase 1 |
| 3 | Tailwind v4 | Chưa bắt đầu | – | – | Phase 2 (**Hard-blocking** với P4) |
| 4 | Semantic Tokens | Chưa bắt đầu | – | – | Phase 3 (Đã qua Gate 3 Go) |
| 5 | Migrate CSS/Token | Chưa bắt đầu | – | – | Phase 4 |
| 6 | Semantic Props | Chưa bắt đầu | – | – | Phase 5 |
| 7 | A11y | Chưa bắt đầu | – | – | Phase 6 (Kế thừa CVA primitives) |
| 8 | Khóa chặt | Chưa bắt đầu | – | – | Phase 7 |

## Baseline số liệu (điền ở P0-01/P0-03)
| Chỉ số | Giá trị Phase 0 | Hiện tại | Mục tiêu |
|---|---|---|---|
| Test pass (Vitest) | 535 passed (104 files) | 538 passed (105 files) | giữ xanh (100%) |
| TypeScript errors (`type-check`) | 0 | 0 | 0 |
| ESLint errors (`lint`) | 0 | 0 | 0 |
| Vi phạm audit (19 rule cũ) | 0 error / 2.747 warn | 0 error / 2.747 warn | không tăng |
| HEX trong TSX | ~45 (31 tại Recharts) | ~45 | 0 |
| Class palette raw trong TSX | 2.212 | 2.212 | 0 |
| Tham chiếu `rogym-` trong TSX/CSS | 3.415 | 3.415 | 0 |
| Component-level token (HEX) | 78 khai báo | 78 khai báo | 0 |
| HEX phân biệt trong `components/*.css` | 158 | 158 | 0 |
| Alias deprecated còn dùng | n/a | n/a | 0 |
| Contrast fail (dark / light) | _ (đo ở P4-06) | _ | 0 / 0 |
| A11y violations (`vitest-axe` P7) | n/a | n/a | 0 |
| CSS bundle size (kB gzip) | ~100 kB (build 29s) | ~100 kB (build 21s) | kiểm soát (±20%) |

## Nợ có sẵn (lỗi đã tồn tại trước dự án — không sửa trong phase)
- 2.747 cảnh báo WARN trong `audit-conventions.mjs` (được khóa trong `scripts/audit-baseline.json` gồm: NO_NONSEMANTIC_TAGS: 2519, NO_MAGIC_DIMENSIONS: 71, FILE_SIZE_LIMIT: 79, NO_INLINE_STYLE: 33, NO_EFFECT_FETCH: 19, NO_UNSTABLE_KEY: 12, NO_RAW_SVG_IN_JSX: 4, NO_HARDCODED_API_URL: 3, SEMANTIC_CLICK: 3, NO_MAGIC_Z_INDEX: 2, NO_TS_ANY: 2).
- Zero lỗi cấp ERROR (0 errors).

## Câu hỏi mở cần chốt
| ID | Câu hỏi | Chốt trước | Quyết định / Trạng thái |
|---|---|---|---|
| OQ1 | Hai giá trị danger (`#ff6b6b` text / `#ef4444` solid) | Phase 4 | Mặc định: Giữ cả 2 (`danger-fg` = `#ff6b6b`, `danger-solid` = `#ef4444`) |
| OQ2 | Tone `accent` cho tím (`#8b5cf6`)? Hay thêm `highlight` | Phase 4 | Mặc định: Thêm tone `accent` (vai trò: nhấn/đặc biệt) |
| OQ3 | Giữ alias shadcn trỏ semantic | Phase 4 | **Đã chốt (D1)**: Giữ nguyên lớp tương thích `tokens/shadcn.css` trỏ vào semantic |
| OQ4 | `generated.css` (`rogym-sx-*`) và file thừa `third-party.css` | Phase 3–5 | **Đã chốt (D15)**: Xóa ngay `third-party.css` ở Phase 3; lập lộ trình giải thể và xóa sổ hoàn toàn `generated.css` ở Phase 5 chuyển dịch sang Tailwind utilities |
| OQ5 | `pages/dev/*` migrate hay exempt có hạn | Gate P5-13 | Mặc định: Ưu tiên cuối, exempt có thời hạn |
| OQ6 | Ánh xạ `primary/purple/teal` của Badge-ProgressBar; Button `dark/elevated`, `nav` | Phase 6 | Xem bảng §2.1 phase-6 |
| OQ7 | Go/No-Go Tailwind v4 theo phiên bản WebView LINE tối thiểu | Phase 3 (P3-01) | **Đã chốt (Hard-blocking)**: Nếu P3-01 No-Go, dừng toàn bộ kế hoạch để xử lý môi trường, không đi tiếp P4 |
| OQ8 | `success-solid` badge vs toast thống nhất? (P5-U3) | Phase 5 | Giữ cả hai ở Phase 4, hợp nhất ở P5-U3 nếu được duyệt |


---

## Phase 0
- [x] P0-01 Chạy gate nền (ghi baseline số liệu + nợ có sẵn)
- [x] P0-02 Test snapshot token computed
- [x] P0-03 Script `measure-styles` + báo cáo baseline
- [x] P0-04 Inventory token → Appendix A xác minh
- [x] P0-05 Danh sách màn hình visual checklist
- [x] P0-06 Phân loại exemption/baseline hiện có
- [x] **Gate 0** duyệt (`commit 84dba5c`)

## Phase 1
- [x] P1-01 `08-semantic-design-system.md`
- [x] P1-02 `09-accessibility.md`
- [x] P1-03 Viết lại `06-styling-and-design-tokens.md`
- [x] P1-04 Cập nhật 03/04/05/07
- [x] P1-05 Cập nhật docs README + SKILL.md
- [x] P1-06 `verify-docs-integrity.mjs` (ID duy nhất, tham chiếu chéo)
- [ ] **Gate 1** duyệt (Chờ người dùng xác nhận nghiệm thu)

## Phase 2
- [ ] P2-01 Tách `audit/lib`
- [ ] P2-02 Di chuyển 19 rule vào `rules/<domain>`
- [ ] P2-03 Baseline theo domain
- [ ] P2-04 CLI orchestrator + npm scripts
- [ ] P2-05 Rule mới (13 rule, chế độ đo)
- [ ] P2-06 Sửa `HEX_COLOR_ONLY_IN_CSS` (cho phép `color-mix` ở lớp semantic)
- [ ] P2-07 Test cho audit
- [ ] P2-08 Engine `audit:contrast`
- [ ] P2-09 Cập nhật Appendix B + verify-docs-integrity
- [ ] **Gate 2** duyệt (diff `audit:summary` trước/sau = 0 với 19 rule cũ)

## Phase 3
- [ ] P3-01 Chuẩn bị, tag `pre-tailwind-v4`, Go/No-Go WebView
- [ ] P3-02 Chạy upgrade tool, duyệt diff
- [ ] P3-03 Chuyển toolchain (`@tailwindcss/vite`, bỏ autoprefixer/postcss cũ)
- [ ] P3-04 Config → `@theme` (`theme.css`), `globals.css` mới
- [ ] P3-05 Xử lý breaking utility (outline/shadow/rounded/blur/ring/border default)
- [ ] P3-06 Cân chỉnh cascade layer; `@custom-variant dark`
- [ ] P3-07 Cập nhật audit/doc liên quan
- [ ] P3-08 Kiểm chứng token oracle + bundle + smoke
- [ ] **Gate 3** duyệt

## Phase 4
- [ ] P4-01 Chốt tên & giá trị semantic (OQ1–OQ3)
- [ ] P4-02 Tách `tokens.css` → `primitive.css`, `non-color.css`, update test drift
- [ ] P4-03a `tokens/semantic.css` (dual-theme dark/light đối xứng)
- [ ] P4-03b Khởi tạo state runtime theme management (`themeStore.ts`)
- [ ] P4-04 `theme.css` phơi semantic cho Tailwind v4 (@theme inline)
- [ ] P4-05a `tokens/compat.css` alias deprecated (chuẩn bị số liệu ratchet)
- [ ] P4-05b `tokens/shadcn.css` lớp tương thích shadcn trỏ semantic
- [ ] P4-06 `contrast-pairs.json` + `audit:contrast` (dark & light)
- [ ] P4-07 Test suite `semantic-tokens.test.ts`
- [ ] P4-08 Script `audit:deprecated` + báo cáo baseline
- [ ] P4-09 Đồng bộ `token-values.ts`, audit rules & docs
- [ ] **Gate 4** duyệt


## Phase 5
- [ ] P5-00 Công cụ `migrate-suggest`, báo cáo tiến độ
- [ ] P5-01 `misc.css`
- [ ] P5-02 `notification.css`
- [ ] P5-03 `sessions.css` (bảng trạng thái → tone được duyệt)
- [ ] P5-04 `auth.css`
- [ ] P5-05 `buttons.css` + `cards.css` + `sidebar.css`
- [ ] P5-06 `forms/tables/checkout/package-picker/layout.css`
- [ ] P5-07 Chuẩn hóa `date-picker.css`, `utilities.css`, `reset.css`
- [ ] P5-07b Thiết lập lộ trình giải thể `generated.css` (đếm và chuẩn bị thay thế rogym-sx-*)
- [ ] P5-08 `components/ui` + `shared` + `layouts` (ưu tiên gốc nền tảng)
- [ ] P5-09 `pages/member` (chia 5 đợt Batch a→e: components/reg, tiện ích, tương tác/gói, workout, Dashboard)
- [ ] P5-10 `pages/trainer`
- [ ] P5-11 `pages/staff`
- [ ] P5-12 `pages/owner` (xử lý triệt để 31 HEX ở Recharts/reports)
- [ ] P5-13 `pages/auth/home/liff` + business components + **xóa vĩnh viễn `generated.css`**
- [ ] P5-14 `pages/dev` (chốt exemption có thời hạn theo OQ5)
- [ ] P5-U1…U4 Hợp nhất giá trị (có duyệt)
- [ ] **Gate 5** duyệt (mỗi sub-phase có Sub-Gate riêng; tổng duyệt Gate 5)

## Phase 6
- [ ] P6-01 `class-variance-authority`, `lib/variants.ts`, `lib/tone-styles.ts`
- [ ] P6-02a Badge/StatusBadge/status.ts
- [ ] P6-02b Alert
- [ ] P6-02c Chip/FilterBar
- [ ] P6-02d ProgressBar
- [ ] P6-02e Icon
- [ ] P6-02f Avatar
- [ ] P6-02g Card
- [ ] P6-02h Button/BackButton/ConfirmDialog
- [ ] P6-02i Input & form controls (`size`, `aria-invalid`)
- [ ] P6-02j NotificationUI
- [ ] P6-03 Migrate nơi dùng (codemod có kiểm soát)
- [ ] P6-04 Component nghiệp vụ semantic (`*StatusBadge`)
- [ ] P6-05 Bật rule, gỡ lớp tương thích
- [ ] **Gate 6** duyệt

## Phase 7
- [ ] P7-01 `vitest-axe` + test primitives
- [ ] P7-02 Form a11y (`FormField` nối `aria-describedby`…)
- [ ] P7-03 Landmarks/heading/skip-link/`html lang`
- [ ] P7-04 Icon button & ảnh (`aria-label`, `alt`)
- [ ] P7-05 Focus visible (base layer, 29 `outline-none`)
- [ ] P7-06 Contrast (dark + light) = 0 fail
- [ ] P7-07 Touch target & reduced motion
- [ ] P7-08 Dialog/overlay
- [ ] P7-09 Bật rule + tài liệu + checklist thủ công
- [ ] **Gate 7** duyệt

## Phase 8
- [ ] P8-01 Rule → ERROR, `audit:strict` toàn domain
- [ ] P8-02 Xóa alias/token cũ, reset snapshot
- [ ] P8-03 Siết cấu hình Tailwind (`--color-*: initial` nếu khả thi)
- [ ] P8-04 Đồng bộ tài liệu (`Enforced`)
- [ ] P8-05 CI & `verify:semantic`
- [ ] P8-06 Báo cáo cuối & đo hiệu quả
- [ ] **Gate 8** duyệt — đóng chiến lược

---

## Nhật ký quyết định & thay đổi kế hoạch
| Ngày | Nội dung | Ảnh hưởng |
|---|---|---|
| 2026-10-14 | Khởi tạo bộ tài liệu theo quyết định D1–D12 | Thiết lập khung 9 phase & 3 phụ lục |
| 2026-10-14 | Chốt chính sách Hard-blocking Tailwind v4 (OQ7) | Phase 3 chặn cứng Phase 4 nếu khảo sát WebView ra No-Go |
| 2026-10-14 | Chốt thứ tự thực thi tuần tự Phase 6 → Phase 7 (D13) | P6 chuẩn hóa CVA primitives trước, P7 kế thừa bổ sung A11y |
| 2026-10-14 | Bổ sung 5 tiêu chí Gate Review chuẩn & mở rộng chỉ số đo Baseline | Định lượng điều kiện nghiệm thu từng Gate; thêm TS, ESLint, vitest-axe, Bundle size |
| 2026-10-14 | Kiến trúc CSS 4 tầng Doanh nghiệp & Xóa file thừa (D15) | Xóa ngay `third-party.css` ở P3; gom nhóm components/ và lộ trình xóa bỏ `generated.css` ở P5 |
| 2026-10-14 | Thống nhất 100% Spacing & Layout theo chuẩn Tailwind (D16) | Dùng bội số 4px và utility layout chuẩn; cấm arbitrary pixels bằng SEM-TOKEN-011 |
| 2026-10-14 | Nâng cấp kiến trúc Dual-Theme & State Runtime (D8) | Chuẩn bị đầy đủ `tokens/semantic.css` đối xứng dark/light và `themeStore.ts` (Zustand + localStorage) |



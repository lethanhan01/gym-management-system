# Tiến Độ Triển Khai — Semantic Design

> Cập nhật sau **mỗi Gate Review** (người dùng tự commit + duyệt). Quy ước: `[ ]` chưa làm · `[~]` đang làm · `[x]` xong. Task ID khớp từng `phase-*.md`.
>
> **5 Tiêu chí Gate Review chuẩn mở rộng (Bắt buộc trước khi đánh dấu [x] Gate duyệt):**
> 1. *Clean Working Tree & Code Quality*: `git status` sạch, code được định dạng chuẩn Prettier, 0 `console.log`/`debugger` (`STD-CLEAN-001`).
> 2. *TypeScript Strict & Build Budget*: `npm run type-check` (0 `any`, 0 `as unknown as` - `STD-TS-001`); `npm run build` thành công 100% với Initial JS Bundle $\le 180\text{KB}$ gzip (`PERF-002`).
> 3. *Test Suites, Oracle & A11y*: `npm test` pass toàn bộ; test snapshot token computed giữ nguyên giá trị không sai lệch; không phát sinh hồi quy test (`vitest-axe` pass).
> 4. *Audit Conventions (Boy Scout)*: `npm run audit:strict` đạt Exit Code 0, không tăng số lượng vi phạm mới so với baseline của phase (`SEM-GOV-001`).
> 5. *Visual Smoke & 12 DoD Verification*: Đạt trọn vẹn 12 Tiêu chí Vàng DoD theo Chuyên đề 07/Quick Reference và checklist nghiệm thu thị giác theo [Appendix C](./appendix-c-verification-playbook.md) được người dùng xác nhận đạt.

## Trạng thái tổng

| Phase | Tên | Trạng thái | Gate duyệt | Commit | Phụ thuộc trực tiếp |
|---|---|---|---|---|---|
| 0 | Baseline & Đo đạc | Hoàn thành | [x] Đã duyệt | `84dba5c` | Không |
| 1 | Tài liệu Semantic | Hoàn thành (Chờ duyệt) | [ ] Đợi duyệt | – | Phase 0 |
| 2 | Refactor Audit theo 8 domain | Hoàn thành (Chờ duyệt) | [ ] Đợi duyệt | – | Phase 0, Phase 1 |
| 3 | Tailwind v4 | Hoàn thành (Chờ duyệt) | [ ] Đợi duyệt | – | Phase 2 (**Hard-blocking** với P4) |
| 4 | Semantic Tokens + Dual-Theme | Hoàn thành | [x] Đã duyệt | `2ab4069` | Phase 3 (Đã qua Gate 3 Go) |
| 5 | Migrate CSS/Token (Pixel-preserving) | Hoàn thành | [x] Đã duyệt | `2ab4069` | Phase 4 |
| 6 | CVA Props, Archetypes & Storybook 8 | Đang thực hiện | [ ] Đợi duyệt | `b2e67d6` | Phase 5 |
| 7 | Semantic A11y (WCAG 2.2 AA) | Chưa bắt đầu | – | – | Phase 6 (Kế thừa CVA primitives) |
| 8 | Khóa chặt & CI/CD Gatekeeper | Chưa bắt đầu | – | – | Phase 7 |

## Baseline số liệu (điền ở P0-01/P0-03)
| Chỉ số | Giá trị Phase 0 | Hiện tại | Mục tiêu |
|---|---|---|---|
| Test pass (Vitest) | 535 passed (104 files) | 670 passed (120 files) | giữ xanh (100%) |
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
| Initial JS Bundle size (kB gzip) | ~100 kB (build 29s) | 149.24 kB (build 15.98s) | $\le 180\text{KB}$ (PERF-002) |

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
| OQ5 | `pages/dev/*` migrate hay exempt có hạn | Gate P5-13 | Mặc định: Ưu tiên cuối, exempt có thời hạn có `until: YYYY-MM-DD` |
| OQ6 | Ánh xạ `primary/purple/teal` của Badge-ProgressBar; Button `dark/elevated`, `nav` | Phase 6 | Xem bảng §2.1 phase-6 |
| OQ7 | Go/No-Go Tailwind v4 theo phiên bản WebView LINE tối thiểu | Phase 3 (P3-01) | **Đã duyệt GO (P3-01)**: Môi trường người dùng & WebView LINE LIFF (iOS ≥ 16.4, Android WebView ≥ 111) đã được xác nhận bảo đảm 100% |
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
- [x] P2-01 Tách `audit/lib` (args, files, mask, exemptions với until, baseline, report, rule-types)
- [x] P2-02 Di chuyển 19 rule vào `rules/<domain>.mjs` (8 domains)
- [x] P2-03 Baseline theo domain & cơ chế Dual-sync tự động ghi `audit-baseline.json`
- [x] P2-04 CLI orchestrator + npm scripts + cờ `--list-rules` in Canonical ID & DocRef
- [x] P2-05 Thêm 14 Rule mới (chế độ đo lường: severity `WARNING`, sinh baseline ban đầu)
- [x] P2-06 Sửa `HEX_COLOR_ONLY_IN_CSS` (cho phép `color-mix` ở lớp semantic tokens)
- [x] P2-07 Bộ kiểm thử audit test suite (`rules.test.mjs` + `audit-conventions.test.ts`)
- [x] P2-08 Engine `audit:contrast` (kiểm tra WCAG AA luminance trên ma trận cặp màu)
- [x] P2-09 Đồng bộ [Appendix B](./appendix-b-audit-rule-map.md) & [verify-docs-integrity.mjs](../../client/scripts/verify-docs-integrity.mjs)
- [ ] **Gate 2** duyệt (diff `audit:summary` trước/sau = 0 với 19 rule cũ, đạt 12 tiêu chí DoD)

## Phase 3
- [x] P3-01 Chuẩn bị, tag `pre-tailwind-v4`, Go/No-Go WebView LINE LIFF (Hard-blocking) [Đã duyệt GO]
- [x] P3-02 Rà soát diff có kiểm soát, loại bỏ `tailwindcss@3`, `postcss`, `autoprefixer`
- [x] P3-03 Chuyển toolchain (`@tailwindcss/vite`, Lightning CSS, `tailwindcss@^4.0.0`)
- [x] P3-04 Config → `@theme inline` (`src/styles/theme.css`), `globals.css` mới
- [x] P3-05 Xử lý 96 breaking utilities (`outline-hidden`, `shadow-xs`, `shadow-sm`, `rounded-sm`, `ring-3`)
- [x] P3-06 Cân chỉnh cascade layers; bọc `@layer components` cho `date-picker.css`; xóa `third-party.css`
- [x] P3-07 Cập nhật audit/doc liên quan (Chuyên đề 06, Chuyên đề 15, README)
- [x] P3-08 Kiểm chứng token oracle + bundle size 149.24KB gzip (`PERF-002`) + visual smoke playbook
- [ ] **Gate 3** duyệt (Chờ người dùng xác nhận nghiệm thu visual smoke test)

## Phase 4
- [x] P4-01 Chốt tên & giá trị semantic (OQ1–OQ3)
- [x] P4-02 Tách `tokens.css` → `tokens/primitive.css` (100% HEX), `tokens/non-color.css`, update test drift
- [x] P4-03a `tokens/semantic.css` (dual-theme dark/light đối xứng 100%)
- [x] P4-03b Khởi tạo state runtime theme management (`themeStore.ts` bằng Zustand + localStorage)
- [x] P4-04 `theme.css` phơi semantic cho Tailwind v4 (@theme inline)
- [x] P4-05a `tokens/compat.css` alias deprecated (chuẩn bị số liệu ratchet giảm dần)
- [x] P4-05b `tokens/shadcn.css` lớp tương thích shadcn trỏ semantic
- [x] P4-06 `contrast-pairs.json` + `audit:contrast` (đạt chuẩn trên cả Dark & Light: 26/26 PASS)
- [x] P4-07 Test suite `semantic-tokens.test.ts` (12/12 style tests PASS)
- [x] P4-08 Script `audit:deprecated` + báo cáo baseline (805 usages / 109 files)
- [x] P4-09 Đồng bộ `token-values.ts`, audit rules & docs (SEMANTIC_TOKEN_COLORS + SEM-TOKEN-008 Audited)
- [x] **Gate 4** duyệt

## Phase 5
- [x] P5-00 Công cụ `migrate-suggest.mjs`, `measure-styles.mjs` & báo cáo tiến độ ratchet
- [x] P5-01 `misc.css` (giữ vỏ non-color, khử sạch mã màu: 67 HEX eliminated, 0 HEX remaining)
- [x] P5-02 `notification.css` (chuyển sang status tokens: 53 HEX eliminated, 0 HEX remaining)
- [x] P5-03 `sessions.css` (bảng trạng thái → tone được duyệt: 41 HEX eliminated, 0 rogym-session-* remaining)
- [x] P5-04 `auth.css` (41 HEX eliminated, 0 component tokens remaining)
- [x] P5-05 `buttons.css` + `cards.css` + `sidebar.css` (63 HEX eliminated, 0 component color tokens remaining, 100% tests/lint/build passing)
- [x] P5-06 `forms/tables/checkout/package-picker/layout.css` (48 HEX eliminated, 0 HEX remaining, 100% tests/lint/build passing)
- [x] P5-07 Chuẩn hóa `date-picker.css`, `utilities.css`, `reset.css` (khử sạch 100% HEX trong 13/13 file CSS components)
- [x] P5-07b Lộ trình giải thể `generated.css` (khóa trần 240 class rogym-sx-*, sẵn sàng chuyển sang Nhóm 2)
- [x] P5-08 `components/ui` + `shared` + `layouts` (63 files: hoàn tất P5-08a 49 UI Primitives & P5-08b 14 Shared/Layouts, tiêu biến hoàn toàn 14 selector rogym-sx-*, hạ trần ratchet xuống 225 class)
- [~] P5-09 `pages/member` (hoàn tất P5-09a, P5-09b, P5-09c, P5-09d: 31 tệp, sạch 100% raw palette, tiêu biến sạch 133 class rogym-sx-*, khử sạch HEX cứng; chỉ còn P5-09e Member Dashboard)
- [x] P5-10 `pages/trainer`
- [x] P5-11 `pages/staff` (13 tệp: 12 trang staff + `StaffScheduleCalendar.tsx`, tiêu biến triệt để 10 selector `rogym-sx-*`, 0 raw palette classes, 0 primitive tokens còn lại, 100% type-check/lint/test/audit:strict PASS, bundle gzip <= 180KB)
- [ ] P5-12 `pages/owner` (xử lý triệt để 31 HEX ở Recharts/reports)
- [ ] P5-13 `pages/auth/home/liff` + business components + **xóa sổ vĩnh viễn `generated.css`**
- [ ] P5-14 `pages/dev` (chốt exemption có thời hạn theo OQ5 có until: YYYY-MM-DD)
- [ ] P5-U1…U4 Hợp nhất giá trị (có duyệt)
- [ ] **Gate 5** duyệt (mỗi sub-phase có Sub-Gate riêng; tổng duyệt Gate 5 với 12 DoD & bundle $\le 180\text{KB}$)

## Phase 6
- [x] P6-01 `class-variance-authority`, `lib/variants.ts` (Tone, Emphasis, Size), `lib/tone-styles.ts`
- [x] P6-02a Badge/StatusBadge/status.ts
- [x] P6-02b Alert
- [x] P6-02c Chip/FilterBar
- [x] P6-02d ProgressBar
- [x] P6-02e Icon
- [x] P6-02f Avatar
- [x] P6-02g Card (Compound pattern, polymorphic as)
- [x] P6-02h Button/BackButton/ConfirmDialog
- [x] P6-02i Input & Form Controls: Chuẩn hóa Bộ ba Primitives `<Form>`, `<FormField>`, `<SubmitButton>` từ Chuyên đề 05
- [x] P6-02j NotificationUI
- [x] P6-03 Migrate nơi dùng (codemod có kiểm soát, hấp thụ toàn bộ vỏ non-color làm rỗng `styles/components/*.css`)
- [x] P6-04 Component nghiệp vụ semantic (`*StatusBadge`)
- [x] P6-05 Bật rule, gỡ lớp tương thích props cũ
- [x] P6-06 Xây dựng 3 Enterprise Layout Archetypes (Dashboard Grid, Master-Detail Split Flow, Analytics Panel)
- [ ] P6-07 Cài đặt & Cấu hình Storybook 8 Living Catalog (`.storybook/`, CSF 3.0, Dual-theme toolbar decorator)
- [ ] P6-08 Xuất bản CSF 3.0 Stories & tích hợp `@storybook/addon-a11y` cho 100% UI Primitives
- [ ] **Gate 6** duyệt (nghiệm thu Primitives, Archetypes & build Storybook 8 thành công)

## Phase 7
- [ ] P7-01 Thiết lập hạ tầng `vitest-axe` + test suite cho 100% CVA primitives (0 violations)
- [ ] P7-02 Form Accessibility toàn diện (`FormField` tự động nối `aria-describedby`, `aria-invalid`, `aria-required`)
- [ ] P7-03 Landmarks/heading hierarchy tuyến tính/skip-link/đồng bộ `<html lang>`
- [ ] P7-04 Icon button & ảnh (`aria-label`, `alt` đầy đủ)
- [ ] P7-05 Focus visible (base layer, xử lý triệt để 29 `outline-none` bằng `--color-line-focus`)
- [ ] P7-06 Contrast (Dark + Light) = 0 fail qua `npm run audit:contrast`
- [ ] P7-07 Touch target $\ge 44\times 44\text{px}$ cho Mobile/LINE LIFF & hỗ trợ `prefers-reduced-motion`
- [ ] P7-08 Dialog/Sheet/Popover focus trap & Escape handling
- [ ] P7-09 Bật rule a11y + cập nhật tài liệu + checklist nghiệm thu thủ công WCAG 2.2 AA
- [ ] **Gate 7** duyệt

## Phase 8
- [ ] P8-01 Nâng 33 Static Rules sang cấp độ `ERROR` chặn cứng; làm rỗng toàn bộ `audit/baselines/*.json` = `[]`
- [ ] P8-02 Xóa bỏ `tokens/compat.css`; giữ nguyên `tokens/shadcn.css`; xóa sạch thư mục `styles/components/`; reset snapshot Token Oracle
- [ ] P8-03 Siết cấu hình compiler Tailwind v4 (`--color-*: initial` nếu khả thi)
- [ ] P8-04 Đồng bộ tài liệu toàn hệ thống sang trạng thái `Enforced`
- [ ] P8-05 Tích hợp CI/CD Pipeline GitHub Actions (`.github/workflows/ci.yml` kiểm tra audit:strict, type-check, test, bundle budget)
- [ ] P8-06 Báo cáo tổng kết Retrospective, đo hiệu quả & bàn giao hệ thống
- [ ] **Gate 8** duyệt — đóng chiến lược Semantic Design dài hạn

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
| 2026-10-15 | Cơ Chế Ánh Xạ Song Song (D17) | 9 tiền tố mới làm Canonical docRef; duy trì alias SEM-* trong Appendix B & metadata để verify-docs-integrity luôn xanh |
| 2026-10-15 | Tích Hợp Storybook 8 & Layout Archetypes Vào Phase 6 (D18) | Mở rộng Phase 6 với P6-06 (3 Archetypes), P6-07 (Storybook setup & theme decorator), P6-08 (CSF 3.0 stories & addon-a11y) |
| 2026-10-15 | Mở Rộng 5 Tiêu Chuẩn Gate Review Bằng 12 DoD (D19) | Tích hợp trực tiếp 12 Tiêu chí Vàng DoD từ Chuyên đề 07/Quick Reference và bổ sung ngân sách Bundle $\le 180\text{KB}$ gzip (PERF-002) |
| 2026-10-15 | Phân Định Ranh Giới Nghiêm Ngặt Phase 5 vs Phase 6 (D20) | Phase 5 tập trung 100% vào Style & Token Migration (pixel-preserving); nhường toàn bộ tái cấu trúc Primitives, Form Trio và Component Patterns sang Phase 6 |

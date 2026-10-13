# Tiến Độ Triển Khai — Semantic Design

> Cập nhật sau **mỗi Gate Review** (người dùng tự commit + duyệt). Quy ước: `[ ]` chưa làm · `[~]` đang làm · `[x]` xong. Task ID khớp từng `phase-*.md`.

## Trạng thái tổng

| Phase | Tên | Trạng thái | Gate duyệt | Commit |
|---|---|---|---|---|
| 0 | Baseline & Đo đạc | Chưa bắt đầu | – | – |
| 1 | Tài liệu Semantic | Chưa bắt đầu | – | – |
| 2 | Refactor Audit | Chưa bắt đầu | – | – |
| 3 | Tailwind v4 | Chưa bắt đầu | – | – |
| 4 | Semantic Tokens | Chưa bắt đầu | – | – |
| 5 | Migrate CSS/Token | Chưa bắt đầu | – | – |
| 6 | Semantic Props | Chưa bắt đầu | – | – |
| 7 | A11y | Chưa bắt đầu | – | – |
| 8 | Khóa chặt | Chưa bắt đầu | – | – |

## Baseline số liệu (điền ở P0-01/P0-03)
| Chỉ số | Giá trị Phase 0 | Hiện tại | Mục tiêu |
|---|---|---|---|
| Test pass | _ | _ | giữ xanh |
| Vi phạm audit (19 rule cũ) | _ | _ | không tăng |
| HEX trong TSX | ~45 (thô) | _ | 0 |
| Class palette raw trong TSX | ~1.441 (thô) | _ | 0 |
| Tham chiếu `rogym-` trong TSX | ~1.556 (thô) | _ | 0 |
| Component-level token (HEX) | ~75 khai báo (thô) | _ | 0 |
| HEX phân biệt trong `components/*.css` | 158 | _ | 0 |
| Alias deprecated còn dùng | n/a | _ | 0 |
| Contrast fail (dark / light) | _ | _ | 0 / 0 |

## Nợ có sẵn (lỗi đã tồn tại trước dự án — không sửa trong phase)
- _(điền ở P0-01)_

## Câu hỏi mở cần chốt
| ID | Câu hỏi | Chốt trước | Quyết định |
|---|---|---|---|
| OQ1 | Hai giá trị danger (`#ff6b6b` text / `#ef4444` solid) | Phase 4 | _ |
| OQ2 | Tone `accent` cho tím (`#8b5cf6`)? Hay thêm `highlight` | Phase 4 | _ |
| OQ3 | Giữ alias shadcn trỏ semantic | Phase 4 | _ |
| OQ4 | `generated.css` (`rogym-sx-*`) giữ ngoài phạm vi | Phase 5 | _ |
| OQ5 | `pages/dev/*` migrate hay exempt có hạn | Gate P5-13 | _ |
| OQ6 | Ánh xạ `primary/purple/teal` của Badge-ProgressBar; Button `dark/elevated`, `nav` | Phase 6 | _ |
| OQ7 | Go/No-Go Tailwind v4 theo phiên bản WebView LINE tối thiểu | Phase 3 (P3-01) | _ |
| OQ8 | `success-solid` badge vs toast thống nhất? (P5-U3) | Phase 5 | _ |

---

## Phase 0
- [ ] P0-01 Chạy gate nền (ghi baseline số liệu + nợ có sẵn)
- [ ] P0-02 Test snapshot token computed
- [ ] P0-03 Script `measure-styles` + báo cáo baseline
- [ ] P0-04 Inventory token → Appendix A xác minh
- [ ] P0-05 Danh sách màn hình visual checklist
- [ ] P0-06 Phân loại exemption/baseline hiện có
- [ ] **Gate 0** duyệt

## Phase 1
- [ ] P1-01 `08-semantic-design-system.md`
- [ ] P1-02 `09-accessibility.md`
- [ ] P1-03 Viết lại `06-styling-and-design-tokens.md`
- [ ] P1-04 Cập nhật 03/04/05/07
- [ ] P1-05 Cập nhật docs README + SKILL.md
- [ ] P1-06 `verify-docs-integrity.mjs` (ID duy nhất, tham chiếu chéo)
- [ ] **Gate 1** duyệt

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
- [ ] P4-02 Tách `tokens/*`
- [ ] P4-03 `semantic.css` (dark + light)
- [ ] P4-04 `theme.css` phơi semantic cho Tailwind
- [ ] P4-05 `compat.css` alias deprecated
- [ ] P4-06 `contrast-pairs.json` + báo cáo
- [ ] P4-07 Test semantic tokens
- [ ] P4-08 `audit:deprecated`
- [ ] P4-09 Doc + rule path + `token-values.ts`
- [ ] **Gate 4** duyệt

## Phase 5
- [ ] P5-00 Công cụ `migrate-suggest`, báo cáo tiến độ
- [ ] P5-01 `misc.css`
- [ ] P5-02 `notification.css`
- [ ] P5-03 `sessions.css` (bảng trạng thái → tone được duyệt)
- [ ] P5-04 `auth.css`
- [ ] P5-05 `buttons.css` + `cards.css` + `sidebar.css`
- [ ] P5-06 `forms/tables/checkout/package-picker/layout.css`
- [ ] P5-07 `date-picker/third-party/utilities/reset.css`
- [ ] P5-08 `components/ui` + `shared` + `layouts`
- [ ] P5-09 `pages/member` (workout, subscription, feedback, chat, components, progress, check-in, attendance, register)
- [ ] P5-10 `pages/trainer`
- [ ] P5-11 `pages/staff`
- [ ] P5-12 `pages/owner` (31 HEX)
- [ ] P5-13 `pages/auth/home/liff` + `components/{chat,workout,staff,trainer,home,profile}`
- [ ] P5-14 `pages/dev` (hoặc exempt có hạn)
- [ ] P5-U1…U4 Hợp nhất giá trị (có duyệt)
- [ ] **Gate 5** duyệt (mỗi sub-phase có Gate riêng)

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
| 2026-10-14 | Khởi tạo bộ tài liệu theo quyết định D1–D12 | – |

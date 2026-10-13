# Chiến Lược Semantic Design Cho Frontend RoGym

> Bộ tài liệu kế hoạch dài hạn (9 giai đoạn) nâng cấp `client/` theo hướng **semantic-driven design**: ưu tiên *ý nghĩa, vai trò, mục đích* thay vì hình thức triển khai.
> **Phạm vi tác động toàn diện:**
> - Tài liệu & Quy chuẩn: `client/docs/*`, `client/FRONTEND_CONVENTIONS.md`, `.agents/skills/rogym-frontend-conventions/SKILL.md`.
> - Scripts & Tools: `client/scripts/*`.
> - Stylesheets & Tokens: `client/src/styles/*` (`tokens/`, `globals.css`, `theme.css`, `components/*.css`).
> - Components & Pages: `client/src/components/*` (primitives & business UI), `client/src/pages/*`.
> - Thư viện dùng chung & Kiểm thử: `client/src/lib/*` (`variants.ts`, `tone-styles.ts`, `token-values.ts`), `client/src/test/*`, `client/src/**/__tests__/*`.
> - Toolchain & Configs: `client/package.json`, `client/vite.config.ts`, `client/components.json`, `client/tailwind.config.js`.

## 1. Bốn trụ Semantic

| Trụ | Ý nghĩa | Hiện trạng | Đích đến |
|---|---|---|---|
| **S1 – Semantic HTML** | Thẻ đúng vai trò (`button`, `nav`, `main`, `h1..h6`...) | Đã có rule `NO_RAW_INTERACTIVE_ELEMENTS`, `NO_NONSEMANTIC_TAGS`, `SEMANTIC_CLICK` | Giữ, gom vào domain `html-semantic`, gắn ID `SEM-HTML-*` |
| **S2 – Semantic Design Tokens** | Token đặt tên theo vai trò (`surface-card`, `status-success-fg`) thay vì màu (`green`, `#06c384`) | Token primitive `--rogym-*` trộn với alias shadcn; ~75 token component-level chứa HEX | 2 tầng cốt lõi Primitive → Semantic (+ Lớp tương thích Compat/Shadcn), cấm component-level token, có map dark + light |
| **S3 – Semantic React Component & Props** | Props mô tả *ý định* (`tone`, `emphasis`, `size`) | `Badge`/`Alert` đã có `tone` nhưng enum không đồng nhất (`error` vs `danger`); nhiều trang dùng class màu raw | Enum chung 1 chỗ (`lib/variants.ts`) + `class-variance-authority` (CVA) |
| **S4 – Semantic Accessibility** | Role/label/focus/contrast gắn với vai trò | Chưa có audit riêng | Domain `a11y` + `audit:contrast` (WCAG AA, dark & light) + `vitest-axe` |

## 2. Quyết định đã chốt (nguồn: phiên grill-me 2026-10-14)

| # | Quyết định | Hệ quả |
|---|---|---|
| D1 | Token **2 tầng cốt lõi**: Primitive → Semantic. Kèm **Lớp tương thích (Compatibility Layer)**: `compat.css` (chứa alias `--rogym-*` cũ để ratchet giảm dần) và `shadcn.css` (chứa `--primary`, `--card`... trỏ vào semantic). **Cấm component-level token** | Xóa dần `--rogym-tone*`, `--rogym-session-*`, `--rogym-button-sweep`... |
| D2 | Migrate bằng **alias deprecated + baseline ratchet theo từng file CSS**; oracle = test giá trị computed token | Pixel không đổi ở Phase 4–5 |
| D3 | `audit-conventions.mjs` thành **orchestrator**, rules tách theo domain, baseline riêng từng domain | Phase 2 |
| D4 | Props enum chung: `tone` = success/warning/danger/info/neutral (+ accent, xem OQ2), `emphasis` = solid/subtle/outline, `size` = sm/md/lg. Cấm prop màu/hình thức | Phase 6 |
| D5 | Chuẩn CSS duy nhất: **Tailwind-first**; dần xóa `styles/components/*.css` | Phase 5 |
| D6 | **Nâng Tailwind v4** (`@theme`, `color-mix`) *trước* khi migrate token. **Chính sách Hard-blocking**: Nếu khảo sát WebView (P3-01) ra No-Go, dừng toàn bộ kế hoạch để xử lý môi trường trước khi làm Phase 4 | Phase 3 |
| D7 | A11y: ARIA/label/landmark/heading, focus-visible, touch target, contrast token-pair (WCAG AA light+dark), reduced-motion | Phase 7 + Phase 2 (`audit:contrast`) |
| D8 | Light/dark: Chuẩn bị **trọn vẹn kiến trúc dual-theme** gồm CSS tokens đối xứng (`:root, [data-theme=dark]` mặc định, `[data-theme=light]` light mode) và **state runtime** (`themeStore.ts` bằng Zustand + localStorage + sync DOM attribute `data-theme` trên `<html>`), sẵn sàng cắm nút UI switch | Phase 4 |
| D9 | Docs: thêm `08-semantic-design-system.md`, `09-accessibility.md`; viết lại `06`; mọi quy tắc có ID | Phase 1 |
| D10 | Công cụ verify: **không thêm công cụ nặng** — test token computed + audit tĩnh + `vitest-axe` + checklist visual thủ công trước/sau | Mọi phase |
| D11 | Thêm `class-variance-authority` cho variants | Phase 6 |
| D12 | Quy trình: người dùng **tự commit và duyệt sau từng phase** | Mỗi phase kết thúc ở "Gate Review" |
| D13 | **Thứ tự tuần tự Phase 6 → Phase 7**: Hoàn tất chuẩn hóa Semantic Props & CVA primitives ở Phase 6 trước, sau đó Phase 7 bổ sung A11y (aria-*, focus-visible, touch target) trực tiếp trên nền primitives đã chuẩn hóa, tránh xung đột mã và refactor 2 lần | Phase 6, Phase 7 |
| D14 | `token-values.ts` là **hình chiếu TypeScript của Semantic Tokens** phục vụ Canvas/Recharts và gán biến `--rogym-tone` hợp lệ, cấm hardcode HEX tùy tiện trong TS/TSX | Phase 4, Phase 6 |
| D15 | **Kiến trúc CSS 4 tầng Doanh nghiệp & Tiêu trừ file thừa**: Tổ chức chặt chẽ `styles/tokens/`, `styles/base/`, `styles/components/` (gom theo chức năng), `styles/theme.css` + `styles/globals.css`. Xóa ngay `third-party.css` (file thừa không dùng); lập lộ trình xóa sổ hoàn toàn `generated.css` (25KB `rogym-sx-*` hardcode) chuyển sang Tailwind utilities chuẩn | Phase 3, Phase 4, Phase 5 |
| D16 | **Thống nhất 100% Spacing & Layout theo chuẩn Tailwind**: Spacing dùng thang đo chuẩn bội số 4px (`p-1`, `p-2`, `p-3`, `p-4`, `p-6`, `gap-4`...). Layout dùng utility chuẩn (`flex`, `grid`, `container`, `max-w-7xl`, `mx-auto`, `px-4 sm:px-6 lg:px-8`). Cấm tuyệt đối arbitrary pixels (`w-[320px]`, `p-[15px]`) bằng rule `NO_MAGIC_DIMENSIONS` (SEM-TOKEN-011) | Toàn hệ thống |


## 3. Roadmap & phụ thuộc

```mermaid
flowchart LR
  P0["Phase 0\nBaseline & Đo đạc"] --> P1["Phase 1\nTài liệu"]
  P0 --> P2["Phase 2\nRefactor Audit"]
  P1 --> P2
  P2 --> P3["Phase 3\nTailwind v4\n(Hard-blocking)"]
  P3 --> P4["Phase 4\nSemantic Tokens + Alias"]
  P4 --> P5["Phase 5\nMigrate CSS/Token"]
  P5 --> P6["Phase 6\nSemantic Props"]
  P6 --> P7["Phase 7\nA11y Fix"]
  P7 --> P8["Phase 8\nKhóa chặt"]
```


| Phase | Tên | File | Rủi ro | Đổi UI? | Phụ thuộc trực tiếp |
|---|---|---|---|---|---|
| 0 | Baseline & Đo đạc | [phase-0-baseline-and-measurement.md](./phase-0-baseline-and-measurement.md) | Thấp | Không | Không |
| 1 | Hệ tài liệu Semantic | [phase-1-documentation.md](./phase-1-documentation.md) | Thấp | Không | Phase 0 |
| 2 | Refactor hệ Audit theo domain | [phase-2-audit-refactor.md](./phase-2-audit-refactor.md) | Trung bình | Không | Phase 0, Phase 1 |
| 3 | Nâng cấp Tailwind v4 | [phase-3-tailwind-v4-upgrade.md](./phase-3-tailwind-v4-upgrade.md) | **Cao** | Không (mục tiêu) | Phase 2 (Hard-blocking với P4) |
| 4 | Semantic Tokens + Alias | [phase-4-semantic-tokens.md](./phase-4-semantic-tokens.md) | Trung bình | Không | Phase 3 |
| 5 | Migrate CSS & token theo module | [phase-5-css-token-migration.md](./phase-5-css-token-migration.md) | **Cao** (khối lượng) | Có kiểm soát | Phase 4 |
| 6 | Semantic Props (tone/emphasis/size) | [phase-6-semantic-props.md](./phase-6-semantic-props.md) | Trung bình | Nhẹ | Phase 5 |
| 7 | Semantic A11y | [phase-7-accessibility.md](./phase-7-accessibility.md) | Trung bình | Nhẹ | Phase 6 |
| 8 | Khóa chặt & dọn dẹp | [phase-8-lockdown.md](./phase-8-lockdown.md) | Thấp | Không | Phase 7 |

Phụ lục: [A – Inventory & mapping token](./appendix-a-token-inventory.md) · [B – Rule audit ↔ ID tài liệu](./appendix-b-audit-rule-map.md) · [C – Quy trình verify & checklist visual](./appendix-c-verification-playbook.md)
Theo dõi tiến độ: [progress.md](./progress.md)

## 4. Quy ước của bộ tài liệu

- **Task ID**: `P<phase>-<nn>` (vd. `P4-03`). Dùng nhất quán trong `progress.md`.
- **Mỗi phase** có đủ: Mục tiêu · Tiền điều kiện · Phạm vi (In/Out) · Task chi tiết · Definition of Done · Verify (lệnh chính xác) · Rollback · Rủi ro · Gate Review.
- **Rule ID tài liệu**: `SEM-HTML-nnn`, `SEM-TOKEN-nnn`, `SEM-PROPS-nnn`, `SEM-A11Y-nnn`, `SEM-GOV-nnn`. Trạng thái: `Planned` → `Audited` (có rule) → `Enforced` (baseline = 0 và nằm trong `--strict`).
- **Nguyên tắc bất biến**: Một phase chỉ được bắt đầu khi Gate Review phase trước đã được người dùng duyệt; mọi phase kết thúc ở trạng thái `lint` + `test` + `build` + `audit` đều xanh.
- **5 Tiêu chí Gate Review chuẩn (Definition of Gate Review)**:
  1. *Clean Working Tree*: `git status` sạch, code được định dạng chuẩn Prettier.
  2. *TypeScript & Build*: `npm run type-check` và `npm run build` thành công 100% không cảnh báo lỗi type.
  3. *Test Suites & Oracle*: `npm test` pass toàn bộ; test snapshot token computed giữ nguyên giá trị không sai lệch.
  4. *Audit Conventions*: `npm run audit:strict` không tăng số lượng vi phạm mới so với baseline của phase.
  5. *Visual Smoke & Playbook Verification*: Đạt checklist nghiệm thu thị giác theo [Appendix C](./appendix-c-verification-playbook.md) được người dùng xác nhận đạt.

## 5. Mốc dữ liệu hiện trạng (đo ngày 2026-10-14, chi tiết ở Phase 0 & Appendix A)

| Chỉ số | Giá trị |
|---|---|
| File TS/TSX production | 260 (components 82, pages 95: member 33 · trainer 14 · owner 13 · staff 12 · dev 11 · auth 6 · home 5 · liff 1) |
| UI primitives (`components/ui`) | 49 component |
| File CSS | 13 file `styles/components/*.css` + `tokens/globals/utilities/typography/reset/third-party/generated` |
| Class màu raw Tailwind trong TSX (`bg-white`, `text-green-500`...) | ~1.441 lần xuất hiện |
| Tham chiếu `rogym-` trong TSX | ~1.556 |
| HEX trực tiếp trong TSX | ~45 |
| Rule audit hiện có | 19 (`scripts/audit-conventions.mjs`, 1 baseline chung) |
| Tailwind | v3.4.3, `@tailwind base/components/utilities`, `tailwind.config.js` map `rogym.*` → `var()` |

## 6. Open Questions (cần chốt trước/trong phase tương ứng)

| ID | Câu hỏi | Mặc định đề xuất | Chốt trước / Trạng thái |
|---|---|---|---|
| OQ1 | Danger có **hai** giá trị HEX: `--rogym-error #ff6b6b` (text) và `#ef4444` (tone notification/badge). Hợp nhất? | Giữ cả 2: `danger-fg` = `#ff6b6b`, `danger-solid` = `#ef4444` (không đổi pixel) | Phase 4 |
| OQ2 | `misc.css` có tone tím (`#8b5cf6`) — không có ý nghĩa nghiệp vụ. Đặt vai trò gì? | Thêm tone `accent` (vai trò: nhấn/đặc biệt, ví dụ hạng thành viên) | Phase 4 |
| OQ3 | Alias shadcn (`--primary`, `--card`...) giữ hay bỏ? | Giữ như *lớp tương thích* trỏ vào semantic (shadcn dùng), không dùng trong code mới | Phase 4 |
| OQ4 | `generated.css` (inline style → class `rogym-sx-*`) xử lý? | Giữ nguyên ngoài phạm vi; chỉ rule cấm thêm màu HEX mới | Phase 5 |
| OQ5 | Trang `pages/dev/*` (LineMockInbox: 190 hit màu) có migrate? | Ưu tiên cuối, exempt có thời hạn | Phase 5 |
| OQ6 | Ánh xạ `primary/purple/teal` (Badge, ProgressBar, Card); Button `dark/elevated/nav` | Xem bảng §2.1 phase-6 | Phase 6 |
| OQ7 | Go/No-Go Tailwind v4 theo phiên bản WebView LINE tối thiểu (cần `color-mix`, `@property`, layers) | **Đã chốt (Hard-blocking)**: Nếu P3-01 No-Go, dừng toàn bộ kế hoạch để xử lý môi trường, không đi tiếp P4 | Phase 3 (Đã chốt) |
| OQ8 | Thống nhất `success-solid` badge `#06c384` vs toast `#42e09e` (đổi pixel nhẹ) | Giữ cả hai ở Phase 4, hợp nhất ở P5-U3 nếu được duyệt | Phase 5 |

# Chiến Lược Semantic Design Cho Frontend RoGym

> Bộ tài liệu kế hoạch dài hạn (9 giai đoạn) nâng cấp `client/` theo hướng **semantic-driven design**: ưu tiên *ý nghĩa, vai trò, mục đích* thay vì hình thức triển khai, tuân thủ toàn diện **Bộ Quy Chuẩn Frontend Doanh Nghiệp v8.0** ([`client/FRONTEND_CONVENTIONS.md`](../../client/FRONTEND_CONVENTIONS.md) và hệ thống 15 Chuyên đề kỹ thuật [`client/docs/*`](../../client/docs/README.md)).
>
> **Phạm vi tác động toàn diện:**
> - Tài liệu & Quy chuẩn: `client/docs/*` (15 Chuyên đề Doanh nghiệp), Master Hub [`client/FRONTEND_CONVENTIONS.md`](../../client/FRONTEND_CONVENTIONS.md), Sổ tay tra cứu nhanh [`client/docs/QUICK_REFERENCE.md`](../../client/docs/QUICK_REFERENCE.md), `.agents/skills/rogym-frontend-conventions/SKILL.md`.
> - Scripts & Tools: `client/scripts/audit/*` (CLI orchestrator, 8 domains, contrast engine, report).
> - Stylesheets & Tokens: `client/src/styles/*` (`tokens/primitive.css`, `tokens/semantic.css`, `tokens/non-color.css`, `tokens/shadcn.css`, `tokens/compat.css`, `theme.css`, `globals.css`).
> - Components & Living Catalog: `client/src/components/ui/*` (CVA Primitives & Form Trio), 3 Layout Archetypes, Storybook 8 Living Catalog (`.storybook/`, CSF 3.0, `@storybook/addon-a11y`).
> - Thư viện dùng chung & Kiểm thử: `client/src/lib/*` (`variants.ts`, `tone-styles.ts`, `token-values.ts`, `date.ts`), `client/src/test/*` (`vitest-axe`, Token Oracle computed snapshots).
> - Toolchain & DevOps: `client/package.json`, `client/vite.config.ts`, `client/components.json`, `.github/workflows/ci.yml`.

---

## 1. Bốn trụ Semantic Cốt Lõi

| Trụ | Ý nghĩa | Hiện trạng | Đích đến |
|---|---|---|---|
| **S1 – Semantic HTML** | Thẻ đúng vai trò (`button`, `nav`, `main`, `h1..h6`...) | Đã có rule `NO_RAW_INTERACTIVE_ELEMENTS`, `NO_NONSEMANTIC_TAGS`, `SEMANTIC_CLICK` | Giữ, gom vào domain `html-semantic`, gắn mã chuẩn `SEM-HTML-001..003` |
| **S2 – Semantic Design Tokens** | Token đặt tên theo vai trò (`surface-card`, `status-success-fg`) thay vì màu (`green`, `#06c384`) | Token primitive `--rogym-*` trộn với alias shadcn; ~75 token component-level chứa HEX | 2 tầng cốt lõi Primitive (100% HEX) $\rightarrow$ Semantic (Dual-theme), cấm component-level token, chuẩn hóa Spacing & Layout |
| **S3 – Semantic React Component & Props** | Props mô tả *ý định* (`tone`, `emphasis`, `size`) | `Badge`/`Alert` đã có `tone` nhưng enum không đồng nhất; nhiều trang dùng class màu raw | Enum chung tại `lib/variants.ts` + `class-variance-authority` (CVA) + Bộ ba Form Primitives + 3 Layout Archetypes + Storybook 8 |
| **S4 – Semantic Accessibility** | Role/label/focus/contrast gắn với vai trò | Chưa có audit riêng; 0 `aria-describedby` | Domain `a11y` + `audit:contrast` (WCAG 2.2 AA, dark & light) + `vitest-axe` + Touch target $\ge 44\text{px}$ |

---

## 2. Quyết định đã chốt (nguồn: các phiên Grill-Me chính thức)

| # | Quyết định | Hệ quả |
|---|---|---|
| D1 | Token **2 tầng cốt lõi**: Primitive $\rightarrow$ Semantic. Kèm **Lớp tương thích (Compatibility Layer)**: `compat.css` (chứa alias `--rogym-*` cũ để ratchet giảm dần) và `shadcn.css` (chứa `--primary`, `--card`... trỏ vào semantic). **Cấm component-level token** | Xóa dần `--rogym-tone*`, `--rogym-session-*`, `--rogym-button-sweep`... |
| D2 | Migrate bằng **alias deprecated + baseline ratchet theo từng file CSS**; oracle = test giá trị computed token | Pixel không đổi ở Phase 4–5 |
| D3 | `audit-conventions.mjs` thành **orchestrator**, rules tách theo domain, baseline riêng từng domain | Phase 2 |
| D4 | Props enum chung: `tone` = success/warning/danger/info/neutral (+ accent, xem OQ2), `emphasis` = solid/subtle/outline, `size` = sm/md/lg. Cấm prop màu/hình thức | Phase 6 |
| D5 | Chuẩn CSS duy nhất: **Tailwind-first**; dần xóa `styles/components/*.css` | Phase 5 |
| D6 | **Nâng Tailwind v4** (`@theme`, `color-mix`) *trước* khi migrate token. **Chính sách Hard-blocking**: Nếu khảo sát WebView (P3-01) ra No-Go, dừng toàn bộ kế hoạch để xử lý môi trường trước khi làm Phase 4 | Phase 3 |
| D7 | A11y: ARIA/label/landmark/heading, focus-visible, touch target, contrast token-pair (WCAG AA light+dark), reduced-motion | Phase 7 + Phase 2 (`audit:contrast`) |
| D8 | Light/dark: Chuẩn bị **trọn vẹn kiến trúc dual-theme** gồm CSS tokens đối xứng (`:root, [data-theme=dark]` mặc định, `[data-theme=light]` light mode) và **state runtime** (`themeStore.ts` bằng Zustand + localStorage + sync DOM attribute `data-theme` trên `<html>`), sẵn sàng cắm nút UI switch | Phase 4 |
| D9 | Docs: Khung tài liệu 15 chuyên đề v8.0 (`01` đến `15`) và Master Hub `FRONTEND_CONVENTIONS.md`; 106 mã quy chuẩn thuộc 9 nhóm tiền tố chuẩn | Toàn hệ thống |
| D10 | Công cụ verify: **không thêm công cụ nặng** — test token computed + audit tĩnh + `vitest-axe` + checklist visual thủ công trước/sau | Mọi phase |
| D11 | Thêm `class-variance-authority` cho variants | Phase 6 |
| D12 | Quy trình: người dùng **tự commit và duyệt sau từng phase** | Mỗi phase kết thúc ở "Gate Review" |
| D13 | **Thứ tự tuần tự Phase 6 → Phase 7**: Hoàn tất chuẩn hóa Semantic Props & CVA primitives ở Phase 6 trước, sau đó Phase 7 bổ sung A11y (aria-*, focus-visible, touch target) trực tiếp trên nền primitives đã chuẩn hóa, tránh xung đột mã và refactor 2 lần | Phase 6, Phase 7 |
| D14 | `token-values.ts` là **hình chiếu TypeScript của Semantic Tokens** phục vụ Canvas/Recharts và gán biến `--rogym-tone` hợp lệ, cấm hardcode HEX tùy tiện trong TS/TSX | Phase 4, Phase 6 |
| D15 | **Kiến trúc CSS 4 tầng Doanh nghiệp & Tiêu trừ file thừa**: Tổ chức chặt chẽ `styles/tokens/`, `styles/base/`, `styles/components/` (gom theo chức năng), `styles/theme.css` + `styles/globals.css`. Xóa ngay `third-party.css` (file thừa không dùng); lập lộ trình xóa sổ hoàn toàn `generated.css` (25KB `rogym-sx-*` hardcode) chuyển sang Tailwind utilities chuẩn | Phase 3, Phase 4, Phase 5 |
| D16 | **Thống nhất 100% Spacing & Layout theo chuẩn Tailwind**: Spacing dùng thang đo chuẩn bội số 4px (`p-1`, `p-2`, `p-3`, `p-4`, `p-6`, `gap-4`...). Layout dùng utility chuẩn (`flex`, `grid`, `container`, `max-w-7xl`, `mx-auto`, `px-4 sm:px-6 lg:px-8`). Cấm tuyệt đối arbitrary pixels (`w-[320px]`, `p-[15px]`) bằng rule `NO_MAGIC_DIMENSIONS` (SEM-TOKEN-011) | Toàn hệ thống |
| D17 | **Cơ Chế Ánh Xạ Song Song (Canonical 106-Matrix + Legacy SEM-* Alias)**: Dùng mã chuẩn thuộc 9 tiền tố mới (`STD-*`, `SEM-*`, `A11Y-*`, `SEC-*`, `API-*`...) làm Canonical docRef chính thức; duy trì alias `SEM-*` trong Appendix B và metadata để đảm bảo 100% tương thích ngược và giữ script `verify-docs-integrity.mjs` luôn xanh | Appendix B, Phase 2, Phase 8 |
| D18 | **Tích Hợp Storybook 8 Living Catalog & 3 Layout Archetypes Vào Phase 6**: Bổ sung 3 tasks chuyên biệt mới `P6-06` (Layout Archetypes mẫu), `P6-07` (Cài đặt Storybook 8 và theme switcher decorator), `P6-08` (Xuất bản CSF 3.0 Stories & `@storybook/addon-a11y`) | Phase 6 |
| D19 | **Mở Rộng Tiêu Chuẩn Gate Review Chuẩn Kết Hợp 12 Tiêu Chí DoD**: Khung 5 cổng cốt lõi tích hợp trực tiếp 12 Tiêu chí Vàng DoD từ Chuyên đề 07 và bổ sung chỉ số ngân sách hiệu năng Initial JS Bundle $\le 180\text{KB}$ gzip (`PERF-002`) | Mọi Gate (P2..P8), Appendix C, progress.md |
| D20 | **Phân Định Ranh Giới Nghiêm Ngặt Phase 5 vs Phase 6**: Phase 5 tập trung 100% vào Style & Token Migration thuần túy (pixel-preserving, khử mã màu/class cũ sang Tailwind semantic utilities; xóa sổ `generated.css`); Phase 6 đảm nhiệm toàn bộ việc tái cấu trúc component (CVA Primitives, Form Trio `<Form>/<FormField>/<SubmitButton>`, Compound patterns, Storybook 8) | Phase 5, Phase 6 |

---

## 3. Roadmap & Phụ Thuộc

```mermaid
flowchart LR
  P0["Phase 0\nBaseline & Đo đạc"] --> P1["Phase 1\nTài liệu"]
  P0 --> P2["Phase 2\nRefactor Audit"]
  P1 --> P2
  P2 --> P3["Phase 3\nTailwind v4\n(Hard-blocking)"]
  P3 --> P4["Phase 4\nSemantic Tokens + Alias"]
  P4 --> P5["Phase 5\nMigrate CSS/Token\n(Pixel-preserving)"]
  P5 --> P6["Phase 6\nCVA Props & Archetypes\n+ Storybook 8"]
  P6 --> P7["Phase 7\nA11y WCAG 2.2 AA\n+ vitest-axe"]
  P7 --> P8["Phase 8\nKhóa chặt & CI/CD"]
```

| Phase | Tên Giai Đoạn | File Chi Tiết | Rủi Ro | Đổi UI? | Phụ Thuộc Trực Tiếp |
|---|---|---|:---:|:---:|---|
| **0** | Baseline & Đo đạc | [phase-0-baseline-and-measurement.md](./phase-0-baseline-and-measurement.md) | Thấp | Không | Không *(Đã hoàn thành)* |
| **1** | Hệ tài liệu Semantic | [phase-1-documentation.md](./phase-1-documentation.md) | Thấp | Không | Phase 0 *(Đã hoàn thành)* |
| **2** | Refactor hệ Audit theo 8 domain | [phase-2-audit-refactor.md](./phase-2-audit-refactor.md) | Trung bình | Không | Phase 0, Phase 1 |
| **3** | Nâng cấp Tailwind v4 | [phase-3-tailwind-v4-upgrade.md](./phase-3-tailwind-v4-upgrade.md) | **Cao** | Không (mục tiêu) | Phase 2 (Hard-blocking với P4) |
| **4** | Semantic Tokens + Dual-Theme | [phase-4-semantic-tokens.md](./phase-4-semantic-tokens.md) | Trung bình | Không | Phase 3 |
| **5** | Migrate CSS & Token theo module | [phase-5-css-token-migration.md](./phase-5-css-token-migration.md) | **Cao** (khối lượng) | Có kiểm soát | Phase 4 |
| **6** | CVA Primitives, Archetypes & Storybook 8 | [phase-6-semantic-props.md](./phase-6-semantic-props.md) | Trung bình | Nhẹ | Phase 5 |
| **7** | Semantic A11y (WCAG 2.2 AA) | [phase-7-accessibility.md](./phase-7-accessibility.md) | Trung bình | Nhẹ | Phase 6 |
| **8** | Khóa chặt & Đóng Chiến lược | [phase-8-lockdown.md](./phase-8-lockdown.md) | Thấp | Không | Phase 7 |

Phụ lục: [A – Inventory & mapping token](./appendix-a-token-inventory.md) · [B – Rule audit ↔ ID tài liệu](./appendix-b-audit-rule-map.md) · [C – Quy trình verify & checklist visual](./appendix-c-verification-playbook.md)  
Theo dõi tiến độ: [progress.md](./progress.md)

---

## 4. Quy Ước Của Bộ Tài Liệu

- **Task ID**: `P<phase>-<nn>` (vd. `P4-03`, `P6-06`). Dùng nhất quán trong `progress.md`.
- **Mỗi phase** có đủ: Mục tiêu · Tiền điều kiện · Phạm vi (In/Out) · Task chi tiết · Definition of Done · Verify (lệnh chính xác) · Rollback · Rủi ro · Gate Review.
- **Hệ thống Mã Quy chuẩn Kỹ thuật**: 106 quy chuẩn thuộc 9 miền tiền tố chuẩn doanh nghiệp (`STD-*`, `SEM-*`, `A11Y-*`, `SEC-*`, `PERF-*`, `OBS-*`, `API-*`, `I18N-*`, `OPS-*`), kết hợp mã alias `SEM-*` trong kiểm toán tĩnh.
- **Trạng thái quy chuẩn**: `Planned` $\rightarrow$ `Audited` (có rule WARNING) $\rightarrow$ `Ratchet` $\rightarrow$ `Enforced` (severity ERROR, baseline = []).
- **Nguyên tắc bất biến**: Một phase chỉ được bắt đầu khi Gate Review phase trước đã được người dùng duyệt; mọi phase kết thúc ở trạng thái `lint` + `test` + `build` + `audit:strict` đều xanh.
- **5 Tiêu Chí Gate Review Chuẩn Mở Rộng**:
  1. *Clean Working Tree & Code Quality*: `git status` sạch, định dạng Prettier, 0 `console.log`/`debugger` (`STD-CLEAN-001`).
  2. *TypeScript Strict & Build Budget*: `npm run type-check` (0 `any`, 0 `as unknown as` - `STD-TS-001`); `npm run build` thành công với Initial Bundle Size $\le 180\text{KB}$ gzip (`PERF-002`).
  3. *Test Suites, Oracle & A11y*: `npm test` pass 100%; test snapshot token computed giữ nguyên giá trị; không vi phạm hồi quy test.
  4. *Audit Conventions (Boy Scout)*: `npm run audit:strict` đạt Exit Code 0, số lượng vi phạm không vượt quá baseline của phase (`SEM-GOV-001`).
  5. *Visual Smoke & 12 DoD Verification*: Đạt trọn vẹn 12 Tiêu chí Vàng DoD theo Chuyên đề 07/Quick Reference và nghiệm thu visual theo [Appendix C](./appendix-c-verification-playbook.md).

---

## 5. Mốc Dữ Liệu Hiện Trạng (Đo Ngày 2026-10-14, Chi Tiết ở Phase 0 & Appendix A)

| Chỉ số | Giá trị |
|---|---|
| File TS/TSX production | 260 (components 82, pages 95: member 33 · trainer 14 · owner 13 · staff 12 · dev 11 · auth 6 · home 5 · liff 1) |
| UI primitives (`components/ui`) | 49 component |
| File CSS | 13 file `styles/components/*.css` + `tokens/globals/utilities/typography/reset/third-party/generated` |
| Class màu raw Tailwind trong TSX (`bg-white`, `text-green-500`...) | ~1.441 lần xuất hiện |
| Tham chiếu `rogym-` trong TSX | ~1.556 |
| HEX trực tiếp trong TSX | ~45 (31 tại Recharts/Owner) |
| Rule audit hiện có | 19 (`scripts/audit-conventions.mjs`, 1 baseline chung) $\rightarrow$ quy hoạch 33 rules 8 domains ở Phase 2 |
| Tailwind | v4.0.0, `@import "tailwindcss"`, `@theme inline` trong `theme.css` map `rogym.*` $\rightarrow$ `var()`, Lightning CSS qua `@tailwindcss/vite` |

---

## 6. Open Questions (Trạng Thái Chốt)

| ID | Câu hỏi | Quyết định Đã Chốt | Chốt trước / Trạng thái |
|---|---|---|---|
| OQ1 | Danger có **hai** giá trị HEX: `--rogym-error #ff6b6b` (text) và `#ef4444` (tone notification/badge). Hợp nhất? | Giữ cả 2: `danger-fg` = `#ff6b6b`, `danger-solid` = `#ef4444` (không đổi pixel) | Phase 4 |
| OQ2 | `misc.css` có tone tím (`#8b5cf6`) — không có ý nghĩa nghiệp vụ. Đặt vai trò gì? | Thêm tone `accent` (vai trò: nhấn/đặc biệt, ví dụ hạng thành viên) | Phase 4 |
| OQ3 | Alias shadcn (`--primary`, `--card`...) giữ hay bỏ? | **Đã chốt (D1)**: Giữ như *lớp tương thích lâu dài* `tokens/shadcn.css` trỏ vào semantic | Phase 4 |
| OQ4 | `generated.css` (inline style $\rightarrow$ class `rogym-sx-*`) và file thừa `third-party.css`? | **Đã chốt (D15)**: Xóa ngay `third-party.css` ở Phase 3; giải thể và **xóa sổ vĩnh viễn `generated.css`** ở Phase 5 chuyển sang Tailwind utilities | Phase 3, Phase 5 |
| OQ5 | Trang `pages/dev/*` (LineMockInbox: 190 hit màu) có migrate? | Ưu tiên cuối, exempt có thời hạn có `until: YYYY-MM-DD` | Phase 5 |
| OQ6 | Ánh xạ `primary/purple/teal` (Badge, ProgressBar, Card); Button `dark/elevated/nav` | Xem bảng §2.1 phase-6 | Phase 6 |
| OQ7 | Go/No-Go Tailwind v4 theo phiên bản WebView LINE tối thiểu (cần `color-mix`, `@property`, layers) | **Đã chốt (Hard-blocking)**: Nếu P3-01 No-Go, dừng toàn bộ kế hoạch để xử lý môi trường, không đi tiếp P4 | Phase 3 (Đã chốt) |
| OQ8 | Thống nhất `success-solid` badge `#06c384` vs toast `#42e09e` (đổi pixel nhẹ) | Giữ cả hai ở Phase 4, hợp nhất ở P5-U3 nếu được duyệt | Phase 5 |

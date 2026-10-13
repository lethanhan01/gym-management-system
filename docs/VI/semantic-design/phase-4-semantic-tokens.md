# Phase 4 — Semantic Tokens + Alias Tương Thích

> Mục tiêu: dựng **lớp Semantic** (vai trò) trên lớp Primitive, khai báo mapping **dark (hiện tại)** + **light (chuẩn bị)**, biến mọi token cũ thành **alias `@deprecated`** trỏ vào semantic — **giá trị computed của token cũ không đổi** (oracle P0-02). Chưa sửa TSX/CSS component.
> Rủi ro: Trung bình · Đổi UI: Không · Phụ thuộc: Phase 3 (Tailwind v4 `@theme`), Phase 0 (Appendix A), Phase 1 (08 chốt tên).

## 1. Kiến trúc đích (D1: 2 tầng)

```mermaid
flowchart TB
  subgraph L1[Tầng 1 - Primitive]
    PRIM["--rogym-green-500 #06c384 ... (HEX 6/8)"]
  end
  subgraph L2[Tầng 2 - Semantic]
    SEM["--color-surface-card · --color-text-muted · --color-status-success-fg ..."]
  end
  subgraph CONS[Nơi tiêu thụ]
    TW["Tailwind utility: bg-surface-card · text-status-danger-fg"]
    CSS["CSS còn lại: var(--color-*)"]
    ALIAS["Alias deprecated: --rogym-*, --primary, ..."]
  end
  PRIM --> SEM --> TW
  SEM --> CSS
  SEM --> ALIAS
```
- **Tầng Semantic là nơi duy nhất component/utility được tham chiếu.** Primitive chỉ được tham chiếu từ Semantic và từ file mapping theme.
- Không có tầng "component token" (D1).

## 2. Cấu trúc file đích
```
src/styles/
  tokens/
    primitive.css      ← @layer base :root { --rogym-* HEX (nguồn gốc duy nhất của HEX) }
    semantic.css       ← :root (dark) + [data-theme='light'] : --color-* → var(primitive) hoặc color-mix
    compat.css         ← alias deprecated: --rogym-bg-card → var(--color-surface-card) …; shadcn alias
    non-color.css      ← font, motion, spacing, layout, shadow, radius, z-index scale (giữ như hiện tại)
  theme.css            ← @theme inline: --color-* hiển thị cho Tailwind utility (từ Phase 3)
  tokens.css           ← chỉ còn @import 4 file trên (giữ đường dẫn import hiện có)
  contrast-pairs.json  ← cặp (fg, bg, ngưỡng) cho audit:contrast
```

## 3. Quy ước đặt tên (SEM-TOKEN)
`--color-<category>-<role>[-<variant>]` — category: `surface | fg | line | action | status | focus | overlay | chart`.
- Tailwind v4: biến `--color-x-y` trong `@theme` sinh `bg-x-y`, `text-x-y`, `border-x-y`… nên category phải đọc tự nhiên ở mọi tiền tố. **Chốt**: dùng `--color-surface-*` (`bg-surface-card`), `--color-fg-*` (`text-fg-muted`), `--color-line-*` (`border-line-subtle`), `--color-action-*`, `--color-status-*`, `--color-focus-*`. Không dùng category `text-*` (tránh `text-text-muted`) và `border-*` (tránh `border-border-*`).
- Status: `--color-status-<tone>-<role>`; tone ∈ `success|warning|danger|info|neutral|accent`; role ∈ `solid` (nền đặc/biểu tượng), `on-solid` (chữ trên solid), `fg` (chữ/icon trên nền thường), `bg` (nền nhạt), `border`, `surface` (nền thẻ/toast đặc).
- Không dùng tên màu (`green`, `teal`, `amber`) ở tầng semantic. Tên tầng primitive được phép chứa màu.

Danh sách đầy đủ + giá trị: [Appendix A](./appendix-a-token-inventory.md).

## 4. Task chi tiết

### P4-01 Chốt tên & giá trị (Gate nhỏ trước khi code)
- Hoàn thiện [Appendix A](./appendix-a-token-inventory.md) §3–§4 (bảng semantic) và giải quyết OQ1–OQ3 (README).
- Người dùng duyệt bảng tên; từ đây tên là hợp đồng (đổi tên sau phải đổi ở nhiều nơi).

### P4-02 Tách `tokens.css` thành `tokens/*`
- Chuyển nguyên văn HEX hiện tại sang `tokens/primitive.css` (đổi tên khai báo theo thang `--rogym-<hue>-<step>` **chỉ cho token mới**; token cũ giữ **tên cũ** ở compat để không phá import).
- `tokens/non-color.css`: chuyển font/motion/layout/shadow/`@media (max-width:767px)` block y nguyên.
- Giữ `tokens.css` làm file import tổng để `globals.css` không phải sửa.

### P4-03 Viết `tokens/semantic.css` (dark = mặc định)
- Mỗi semantic token = `var(--primitive)` hoặc `color-mix(in srgb, var(--primitive) N%, transparent)` (chỉ ở file này, xem rule P2-06) — **kết quả computed phải bằng đúng HEX cũ** mà token cũ đang trả về. Với alpha: 8-digit HEX cũ (`#06c38414` = 8%) ⇒ `color-mix(in srgb, var(--rogym-green) 8%, transparent)`; sai lệch làm tròn ≤ 1/255 được chấp nhận **chỉ khi** test oracle dùng dung sai khai báo rõ (đề xuất: tolerance 1 đơn vị kênh, ghi trong test).
- Khối light:
```css
[data-theme='light'] { color-scheme: light; --color-surface-base: …; … }
```
  Giá trị light là **đề xuất ban đầu** (xem Appendix A §6 hướng dẫn chọn); chưa bật trong UI. Mọi token semantic **phải có mặt ở cả hai khối** (test P4-07 kiểm).

### P4-04 `theme.css`: phơi semantic cho Tailwind
- `@theme inline { --color-surface-card: var(--color-surface-card); … }` ⇒ tránh vòng lặp: đặt tên biến Tailwind **trùng** tên semantic bằng cách khai báo semantic ngay trong `@theme` (không `inline`) *hoặc* dùng `@theme inline` ánh xạ từ biến runtime. Chọn 1 cách duy nhất theo hướng dẫn v4 hiện hành (kiểm khi làm) và ghi vào doc 08.
- Giữ bộ `rogym.*` từ Phase 3 (tương thích) cho tới Phase 5.
- Thêm `--color-*: initial;`? **Không** (giữ palette mặc định Tailwind để không phá class cũ; rule `NO_RAW_TAILWIND_PALETTE` sẽ chặn ở lớp audit). Sẽ xem xét `--color-*: initial` ở Phase 8.

### P4-05 `tokens/compat.css`: alias deprecated
- Mỗi token cũ (xem Appendix A §2) đổi thành `--rogym-bg-card: var(--color-surface-card); /* @deprecated → surface-card */`.
- Alias shadcn (`--background`, `--primary`, `--card`, `--ring`… 28 biến) trỏ semantic (OQ3).
- Component-level token (`--rogym-tone*`, `--rogym-session-*`, `--rogym-button-sweep`, `--rogym-role-*`, `--rdp-*`, `--line-brand-green*`): **chưa đổi nơi khai báo** (đang nằm trong `components/*.css` ở các selector biến thể) — ở phase này chỉ **thêm semantic tương ứng**; việc sửa các file đó thuộc Phase 5.
- Mỗi dòng alias có comment `@deprecated` + tên thay thế (script P4-08 đọc comment này).

### P4-06 `contrast-pairs.json` (dữ liệu cho `audit:contrast`)
Ví dụ:
```json
[
  { "fg": "fg-primary",   "bg": "surface-base",  "min": 4.5 },
  { "fg": "fg-muted",     "bg": "surface-card",  "min": 4.5 },
  { "fg": "status-success-fg", "bg": "status-success-bg", "over": "surface-card", "min": 4.5 },
  { "fg": "line-focus",   "bg": "surface-base",  "min": 3.0 }
]
```
- `over`: nền alpha được composite lên nền này trước khi tính.
- Chạy `audit:contrast` cho **cả 2 theme**. Cặp hiện tại **không đạt** (đặc biệt `fg-faint`, `fg-dim` — alpha trắng 25–45%) được ghi vào danh sách `known-failures` kèm lý do & Phase sửa (Phase 7); **không sửa màu ở phase này** (giữ pixel).

### P4-07 Test token mới
- `src/styles/__tests__/semantic-tokens.test.ts`:
  1. Mọi `--color-*` có trong cả `:root` và `[data-theme='light']`.
  2. Không HEX ngoài `tokens/primitive.css` (ngoại trừ allowlist).
  3. Mọi alias compat resolve ra **giá trị = snapshot P0-02** (dung sai khai báo).
  4. Mọi semantic token xuất hiện trong `theme.css` (có utility).
  5. Không tham chiếu primitive trực tiếp từ `compat.css` (alias phải qua semantic) — trừ danh sách primitive-only (font/motion).

### P4-08 Script `scripts/audit/deprecated-tokens.mjs`
- Quét `compat.css` lấy danh sách token `@deprecated`, đếm nơi dùng trong `src/**/*.{css,tsx}`. Xuất báo cáo `reports/deprecated-usage.md` (theo file). Đây là số liệu ratchet cho Phase 5 & Phase 8.
- npm script `"audit:deprecated"`.

### P4-09 Cập nhật tài liệu & rule
- Doc 08/06: đổi nhãn quy tắc token `Planned → Audited` khi rule P2-05 phản ánh đúng; cập nhật bảng token.
- Cập nhật `HEX_COLOR_ONLY_IN_CSS` đường dẫn miễn trừ (P2-06): `src/styles/tokens/primitive.css` (HEX), `src/styles/tokens/semantic.css` (`color-mix`).
- `token-values.ts` (cho JS consumers, vd. Recharts): thêm các semantic cần dùng trong biểu đồ; test drift hiện có phải cập nhật để so với `semantic.css`.

## 5. Definition of Done
- [ ] Test oracle P0-02 xanh (mọi token cũ giữ giá trị trong dung sai khai báo).
- [ ] Test P4-07 xanh; token semantic có ở cả dark + light.
- [ ] `npm run audit:contrast` chạy cho 2 theme; kết quả (kể cả known-failures) được lưu trong báo cáo.
- [ ] `audit:deprecated` sinh báo cáo, số liệu lưu vào `progress.md`.
- [ ] Không có file TSX/`components/*.css` bị sửa (diff chỉ trong `styles/tokens*`, `theme.css`, tests, scripts, docs).
- [ ] UI không đổi (smoke visual nhanh 5 màn hình).
- [ ] lint/test/build/audit xanh.

## 6. Verify
```
cd client
npx vitest run src/styles/__tests__
npm run audit:contrast
npm run audit:deprecated
npm run lint && npm test && npm run build && npm run audit:strict
```
Thủ công: DevTools → thêm `data-theme="light"` lên `<html>`: **chấp nhận** UI chưa đẹp (component chưa migrate) nhưng token phải thay đổi giá trị (kiểm vài `getComputedStyle`).

## 7. Rollback
Các file tách mới độc lập; `git revert` commit khôi phục `tokens.css` nguyên bản. Vì alias giữ tên cũ nên không có thay đổi API CSS.

## 8. Rủi ro
| Rủi ro | Giảm thiểu |
|---|---|
| `color-mix` làm tròn khác HEX alpha cũ | Test oracle có dung sai 1 kênh, khai báo trong test; đối chiếu 10 token alpha mẫu |
| Hai giá trị danger (OQ1) bị gộp nhầm | Giữ riêng `danger-fg` và `danger-solid` (mặc định đề xuất) |
| Tên semantic trùng utility Tailwind (`text-muted` vs màu) | Dùng category `fg-*` thay vì `text-*`; kiểm bằng test #4 |
| Vòng tham chiếu `@theme inline` | Chốt 1 cách khai báo ở P4-04 và có test resolve |
| Light palette chọn vội | Chỉ là nền tảng; chất lượng light được xác nhận lại khi làm toggle (ngoài phạm vi) |

## 9. Gate Review
Người dùng duyệt: bảng semantic tokens, báo cáo contrast, báo cáo deprecated usage. Commit → Phase 5.

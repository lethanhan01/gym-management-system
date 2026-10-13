# Phase 5 — Migrate CSS & Token Theo Module (Ratchet)

> Mục tiêu: đưa toàn bộ style về **Tailwind-first + semantic tokens**, xóa dần component-level token và `styles/components/*.css`, **không phá UI**. Đây là phase dài nhất → chia sub-phase, mỗi sub-phase là một đơn vị commit/duyệt độc lập.
> Rủi ro: **Cao (khối lượng)** · Đổi UI: Có kiểm soát (pixel không đổi trừ khi liệt kê) · Phụ thuộc: Phase 4 xong.

## 1. Khối lượng (đo thô ngày 2026-10-14; tái đo ở Phase 0)

### CSS
| File | HEX | Ghi chú |
|---|---|---|
| misc.css | 67 | badge/tone — token `--rogym-tone*` |
| notification.css | 53 | toast/alert tone |
| auth.css | 41 | role color, LINE brand |
| sessions.css | 41 | trạng thái buổi tập |
| sidebar.css | 28 | + `--rogym-button-sweep` |
| cards.css | 23 | |
| package-picker.css | 16 | |
| buttons.css | 12 | + `--btn-*` (kích thước) |
| checkout.css | 12 | |
| forms.css | 11 | |
| tables.css | 7 | |
| date-picker.css | 2 | `--rdp-*` (ngoại lệ thư viện) |
| layout.css | 2 | |
| third-party.css / utilities.css / reset.css | 19 / 2 / 1 | override thư viện |

### TSX (production, loại test) — palette = class màu Tailwind raw (gồm `bg-white`/`text-white`), rogym = tham chiếu `rogym-`
| Module | Files | palette | hex | rogym |
|---|---|---|---|---|
| `components/ui` | 49 | 380 | 0 | 335 |
| `components/shared` | 12 | 25 | 0 | 98 |
| `components/chat` | 5 | 64 | 0 | 49 |
| `components/{workout,staff,trainer,home,profile,payment,charts}` | 15 | 64 | 0 | 68 |
| `layouts` | 2 | 3 | 0 | 3 |
| `pages/member` | 33 | 578 | 2 | 429 |
| `pages/trainer` | 14 | 224 | 0 | 222 |
| `pages/staff` | 12 | 194 | 0 | 203 |
| `pages/owner` | 13 | 145 | **31** | 186 |
| `pages/auth` · `home` · `liff` | 6·5·1 | 7·47·0 | 3·2·0 | 49·99·0 |
| `pages/dev` | 11 | 575 | 12 | 62 |
Điểm nóng: `pages/dev/LineMockInboxPage.tsx` (190), `member/workout/*` (266 palette trên 13 file), `member/feedback/*` (102 trên 2 file).

## 2. Nguyên tắc chuyển đổi (áp dụng mọi sub-phase)
1. **Pixel-preserving trước, hợp nhất sau**: giữ đúng giá trị cũ (token semantic đã map đúng ở Phase 4). Việc hợp nhất giá trị gần nhau (vd. alpha 0x1a vs 0x21) tách thành task riêng có duyệt (§7).
2. **Mỗi lượt làm chỉ 1 sub-phase**, kết thúc bằng Gate: lint + test + build + `audit` ratchet (số vi phạm **chỉ giảm**) + checklist visual của module.
3. Chuyển class thủ công/bán tự động, **không** chạy codemod mù trên toàn repo: tool chỉ *đề xuất* (xuất diff theo file), người/agent xem lại ngữ cảnh.
4. Không dùng `dark:` cho màu; không dùng opacity modifier trên primitive; không thêm HEX/`rgb()` mới.
5. Khi xóa class/CSS: tìm tham chiếu (`rg`) cả trong TSX, test, docs trước khi xóa.
6. CSS chuyển sang utility theo nguyên tắc: biến thể có điều kiện (hover/focus/data-attr) dùng variant của Tailwind; pattern lặp ≥ 3 nơi → component React (Phase 6) thay vì copy class.

## 3. Công cụ hỗ trợ (task P5-00)

### P5-00 Chuẩn bị
- **[NEW]** `scripts/audit/migrate-suggest.mjs`: quét TSX, với mỗi class khớp bảng ánh xạ (§4) in `file:line  old → new`. Chế độ `--apply --path=<dir>` chỉ áp dụng **các ánh xạ 1-1 an toàn** (bảng §4.A); bảng §4.B chỉ gợi ý.
- **[NEW]** `reports/migration-status.md` (sinh bởi `measure-styles`): bảng tiến độ theo module (palette/hex/rogym/componentTokens → mục tiêu 0).
- Chụp ảnh "trước" cho module sắp làm (theo [Appendix C](./appendix-c-verification-playbook.md)).
- Với mỗi sub-phase CSS: đọc file CSS đầy đủ, liệt kê selector, ghi vào `progress.md` bảng "selector → thay bằng" trước khi sửa.

## 4. Bảng ánh xạ class

### 4.A Ánh xạ 1-1 (an toàn, áp dụng được bán tự động)
Cú pháp utility hiện có (`rogym.*` từ `tailwind.config.js`) → semantic. Tiền tố `bg-`, `text-`, `border-`, `ring-`, `from-`… giữ nguyên.
| Cũ | Mới |
|---|---|
| `rogym-green` | `action-primary` (khi là nút/liên kết) · `status-success-solid` (khi biểu thị thành công) — **cần ngữ cảnh → 4.B** |
| `rogym-green-hover` | `action-primary-hover` |
| `rogym-green-dark` | `action-primary-fg` |
| `rogym-teal` | `accent` (hoặc `focus-ring` khi dùng cho ring/outline) |
| `rogym-error` | `status-danger-fg` |
| `rogym-bg-base` | `surface-base` |
| `rogym-bg-deep` | `surface-sunken` |
| `rogym-bg-deep-alt` | `surface-sunken-alt` |
| `rogym-bg-card` | `surface-card` |
| `rogym-bg-card-hover` | `surface-card-hover` |
| `rogym-bg-card-darker` | `surface-card-inset` |
| `rogym-bg-elevated` | `surface-elevated` |
| `rogym-bg-elevated-green` | `surface-elevated-accent` |
| `rogym-bg-light` | `surface-inverse` |
| `rogym-text-primary` | `fg-primary` |
| `rogym-text-secondary` | `fg-secondary` |
| `rogym-text-muted` | `fg-muted` |
| `rogym-text-on-light` | `fg-on-inverse` |

### 4.B Cần ngữ cảnh (chỉ gợi ý; người xem xét)
| Mẫu hiện có | Hướng xử lý |
|---|---|
| `text-white`, `bg-white`, `bg-black`, `text-black` | `text-fg-primary`/`surface-inverse`/`fg-on-inverse` theo vai trò; `bg-black/NN` làm scrim → `overlay-scrim` |
| `text-red-*`, `bg-red-*`, `border-red-*` | `status-danger-{fg,bg,border,solid}` theo vai trò (chữ/nền nhạt/viền/nền đặc) |
| `*-green-*`, `*-emerald-*`, `*-teal-*` | success (trạng thái) hoặc `action-primary` (hành động) hoặc `accent` — **xem nghĩa**, không đoán theo màu |
| `*-amber-*`, `*-yellow-*`, `*-orange-*` | `status-warning-*` |
| `*-blue-*`, `*-sky-*`, `*-indigo-*` | `status-info-*` |
| `*-gray-*`, `*-slate-*`, `*-zinc-*`, `*-neutral-*` | `fg-*` / `surface-*` / `line-*` / `status-neutral-*` theo vai trò |
| `*-purple-*`, `*-violet-*` | `status-accent-*` (OQ2) hoặc `role-*` |
| `bg-white/NN`, `border-white/NN`, `text-white/NN` | Dùng token tint tương ứng (`line-subtle`, `line-default`, `fg-subtle`, `surface-card-hover`…) — chọn gần nhất về **giá trị cũ** |
| HEX trực tiếp trong TSX (45 chỗ: owner 31, dev 12, auth 3, member 2, home 2) | Biểu đồ (Recharts): dùng `token-values.ts`/token `chart-*`; còn lại → class semantic |

## 5. Sub-phase (thứ tự rủi ro tăng dần; mỗi mục = 1 Gate)

> Mỗi sub-phase có DoD chung (§6) cộng DoD riêng bên dưới. `⟂` = có thể làm song song nếu người dùng muốn.

### CSS
#### P5-01 `misc.css` (badge/tone, 67 HEX)
- Thay `--rogym-tone`, `-badge-border`, `-badge-bg` bằng `[data-tone='success|warning|danger|info|neutral|accent']` đặt trực tiếp `color/background/border-color` = `var(--color-status-<tone>-{fg|bg|border})`; hoặc chuyển toàn bộ sang `Badge` (cva, Phase 6) và xóa class `rogym-tone-badge` sau khi hết nơi dùng.
- Tìm nơi dùng: `rg "rogym-tone"` trong `src` (CSS/TSX/test).
- DoD riêng: số `--rogym-tone*` trong `misc.css` = 0; snapshot oracle xanh; `Badge`/`StatusBadge` test xanh.
#### P5-02 `notification.css` (53 HEX)
- Tương tự: dùng `status-<tone>-{solid,fg,surface,border}`; `--rogym-tone-bg` (nền đặc) → `surface`; `--rogym-tone-alert-*` → `bg`/`border`. Giữ khác biệt toast vs alert ở §7 cho tới khi duyệt hợp nhất.
- DoD: 0 `--rogym-tone*` trong file; toast (`sonner`) + `Alert` hiển thị đúng 4 tone.
#### P5-03 `sessions.css` (41 HEX) ⟂
- Trước tiên **lập bảng trạng thái buổi tập → tone** (đọc `sessions.css` + nơi dùng): ví dụ `completed→success`, `scheduled/upcoming→info/accent`, `cancelled→neutral/danger`, `no-show→warning`. Người dùng duyệt bảng ở Gate.
- Thay `--rogym-session-*` bằng class theo `data-status` + token status.
- DoD: 0 `--rogym-session-*`; màn lịch tập (member/trainer) giống trước.
#### P5-04 `auth.css` (41 HEX) ⟂
- `--rogym-role-color/soft` → token `role-*` (nếu thực sự là phân biệt vai trò) hoặc `status-*` khi là tone; `--line-brand-green*` → primitive `--brand-line-*` (màu thương hiệu bên thứ ba, hợp lệ ở tầng primitive).
- DoD: không HEX ngoài primitive; trang đăng nhập/đăng ký giống trước; mobile LIFF đăng nhập kiểm tay.
#### P5-05 `buttons.css` + `cards.css` + `sidebar.css` (12 + 23 + 28 HEX)
- `--rogym-button-sweep` → `--color-overlay-sweep` (3 giá trị theo biến thể: mặc định `#ffffff12`, danger `#ff6b6b1a`, …).
- `--btn-*`: giữ (token kích thước không phải màu) nhưng chuyển vào cva ở Phase 6; **không** xóa ở Phase 5.
- DoD: không HEX trong 3 file; Button/Card/Sidebar (mọi vai trò) giống trước.
#### P5-06 `forms.css` · `tables.css` · `checkout.css` · `package-picker.css` · `layout.css` (11/7/12/16/2 HEX) ⟂
- Chuyển sang utility trên component tương ứng (Input/Select/Table/…); các class chuyên biệt (`checkout`, `package-picker`) chuyển sang utility trong component page hoặc component shared mới.
#### P5-07 `date-picker.css` · `third-party.css` · `utilities.css` · `reset.css`
- Ngoại lệ hợp lệ: biến `--rdp-*` (API thư viện), selector của thư viện ngoài; chỉ đảm bảo giá trị đến từ `var(--color-*)`. `generated.css`: giữ (OQ4), cấm thêm mới.

### TSX theo module
#### P5-08 `components/ui` + `components/shared` + `layouts` (380+25+3 palette; 335+98+3 rogym)
- **Làm đầu tiên vì mọi trang dùng lại**: sửa tại gốc giảm lượng việc ở trang. Kết hợp với Phase 6 (cva) khi sửa Badge/Alert/Button/Card/StatCard/StatusBadge — có thể gộp thành một lượt nếu thuận tiện, nhưng task P5 (màu) và P6 (API props) vẫn ghi nhận riêng trong `progress.md`.
- Test: cập nhật các test dùng `toHaveClass('...')` theo class mới (rà `rg "toHaveClass" src/components/ui`).
#### P5-09 `pages/member` (578 palette / 429 rogym) — chia 9 nhóm con: `workout` (266, 13 file) → `subscription` (54) → `feedback` (102) → `chat` (31) → `components` (29) → `progress` (16) → `check-in` (10) → `attendance` (5) → `register` (1)
#### P5-10 `pages/trainer` (224/222)
#### P5-11 `pages/staff` (194/203)
#### P5-12 `pages/owner` (145/186 + **31 HEX**) — ưu tiên xử lý 31 HEX (rất có thể ở biểu đồ báo cáo: `reports/*`, `RevenuePage`, `EmployeePerformanceReportPage`)
#### P5-13 `pages/auth` · `pages/home` · `pages/liff` · `components/{chat,workout,staff,trainer,home,profile}`
#### P5-14 `pages/dev/*` (575 palette, 12 HEX) — **ưu tiên thấp nhất** (trang dev/mock, OQ5). Cho phép exemption có thời hạn trong baseline thay vì sửa hết; quyết định ở Gate P5-13.

## 6. Definition of Done (mỗi sub-phase)
- [ ] Số liệu mục tiêu của sub-phase = 0 (hoặc còn lại là ngoại lệ có chú thích `@audit-exempt` + lý do).
- [ ] `audit:css` ratchet: **không có số đếm nào tăng**; baseline được cập nhật giảm bằng `--update-baseline --domain=css-tokens`.
- [ ] Token oracle xanh (không alias nào đổi giá trị).
- [ ] lint, test, build xanh; test class assertions đã cập nhật.
- [ ] Visual checklist module: người dùng xác nhận so với ảnh "trước".
- [ ] `progress.md`, `reports/migration-status.md` cập nhật.

## 7. Task hợp nhất giá trị (tách riêng, cần duyệt — thay đổi pixel nhỏ)
| ID | Nội dung | Điều kiện làm |
|---|---|---|
| P5-U1 | Hợp nhất alpha nền nhạt tone (badge `0x21` vs alert `0x1a`) | Sau khi hết nơi dùng component-token |
| P5-U2 | Hợp nhất border alpha (`0x45`/`0x4d`/`0x57`) | Cùng P5-U1 |
| P5-U3 | Hợp nhất `success-solid` badge `#06c384` vs toast `#42e09e` | Người dùng chọn 1 |
| P5-U4 | Gộp `surface-sunken` / `sunken-alt` nếu chênh lệch không thấy được | Sau audit sử dụng |
Mỗi task: chụp ảnh trước/sau, người dùng duyệt chênh lệch trước khi thay.

## 8. Verify
```
cd client
npm run measure:styles && npm run audit:deprecated
npm run audit:css            # ratchet
npx vitest run src/styles/__tests__
npm run lint && npm test && npm run build && npm run audit:strict
rg -n "rogym-tone|rogym-session|rogym-button-sweep" src   # phải về 0 dần
```

## 9. Rollback
Mỗi sub-phase = 1 commit người dùng tự tạo ⇒ `git revert <commit>` hoàn tác độc lập (alias vẫn còn nên module khác không bị ảnh hưởng — **lý do chỉ xóa alias ở Phase 8**).

## 10. Rủi ro
| Rủi ro | Giảm thiểu |
|---|---|
| Specificity/cascade lệch khi chuyển CSS → utility | Sau Phase 3 CSS nằm trong `@layer components`, utility luôn thắng; kiểm tay các state hover/focus/disabled |
| Gán sai vai trò khi thay class theo màu | Quy tắc 4.B: quyết định theo nghĩa; Gate review theo module; sai thì sửa ở commit riêng |
| Test gãy do class đổi | Rà `toHaveClass`/snapshot trong sub-phase |
| Quá nhiều file → sót | `reports/migration-status.md` + `rg` các pattern cũ + audit ratchet |
| Sub-phase quá lớn (member/workout 266) | Chia nhỏ theo thư mục con/file; không gộp nhiều module vào một Gate |

## 11. Gate Review
Sau **mỗi** sub-phase người dùng commit + duyệt. Phase 5 hoàn tất khi `NO_COMPONENT_COLOR_TOKEN`, `NO_PRIMITIVE_IN_COMPONENT`, `NO_RAW_TAILWIND_PALETTE`, `HEX_COLOR_ONLY_IN_CSS` (ngoài primitive/semantic) đều về 0 (trừ exemption đã duyệt), và `styles/components/*.css` rỗng hoặc chỉ còn ngoại lệ thư viện.

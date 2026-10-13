# Phase 8 — Khóa Chặt & Dọn Dẹp

> Mục tiêu: biến mọi quy tắc semantic từ "đo/ratchet" thành **chặn cứng**, xóa alias deprecated, xóa CSS cũ, đồng bộ tài liệu với hiện thực. Kết thúc chiến lược.
> Rủi ro: Thấp (nếu Phase 5–7 sạch) · Đổi UI: Không · Phụ thuộc: Phase 5, 6, 7 đều xong Gate.

## 1. Tiền điều kiện (kiểm trước khi bắt đầu)
- `audit:deprecated` báo cáo: **0 nơi dùng** mọi token `@deprecated` trong `src/**/*.{css,tsx}` (trừ chính `compat.css`).
- `rg -n "rogym-tone|rogym-session|rogym-button-sweep|rogym-role"` = 0.
- `styles/components/*.css` rỗng hoặc chỉ còn ngoại lệ thư viện đã duyệt.
- Mọi baseline domain `css-tokens`, `react-props`, `a11y` = 0 (hoặc ngoại lệ có chú thích & lý do).

## 2. Task chi tiết

### P8-01 Chuyển rule sang chặn cứng
- Đổi severity `WARNING → ERROR` cho: `NO_COMPONENT_COLOR_TOKEN`, `NO_PRIMITIVE_IN_COMPONENT`, `NO_RAW_TAILWIND_PALETTE`, `NO_OPACITY_MODIFIER_ON_PRIMITIVE`, `NO_DARK_VARIANT_COLOR`, `PROPS_NO_COLOR_PROP`, `PROPS_TONE_ENUM`, `A11Y_*`, `FORMS_LABEL_ASSOC`.
- `audit:strict` chạy **tất cả domain**; baseline các domain trên bị xóa (rỗng) hoặc giữ file `[]` với chú thích.
- Exemption còn lại: yêu cầu cú pháp có lý do + ngày hết hạn (mở rộng `parseExemptions`); rule `EXEMPTION_EXPIRED` cảnh báo khi quá hạn (dành cho `pages/dev` nếu được miễn ở Phase 5).

### P8-02 Xóa alias & token cũ
- Xóa `tokens/compat.css` các alias `--rogym-*` (giữ **primitive** cùng tên nếu vẫn là primitive; tránh nhầm: primitive mới nằm ở `primitive.css`). Giữ alias shadcn (OQ3) trỏ semantic, **không** dùng trong code mới.
- Xóa `rogym.*` trong `theme.css` (cầu Phase 3) — mọi class `*-rogym-*` đã hết (xác nhận bằng `rg`).
- **Cập nhật có chủ đích** snapshot token oracle (P0-02): chỉ còn token primitive + semantic; commit riêng "snapshot reset" kèm giải thích trong `progress.md`.
- Xóa `styles/components/*.css` đã rỗng và dòng `@import`/`@layer components` tương ứng.

### P8-03 Siết cấu hình Tailwind
- Cân nhắc `--color-*: initial;` trong `@theme` để **vô hiệu palette mặc định** (`bg-red-500` không còn sinh class) — khóa ở tầng build thay vì chỉ audit. Thực hiện nếu `NO_RAW_TAILWIND_PALETTE` = 0 và không còn class palette hợp lệ nào (gồm cả `bg-white/black`: thêm token `surface-inverse`/`fg-on-inverse` hoặc `--color-white/black` cố ý nếu còn dùng).
- Khóa `generated.css`: không thêm mới (OQ4); nếu có thể, chuyển các class `rogym-sx-*` còn lại sang utility.

### P8-04 Đồng bộ tài liệu
- Docs 03/04/05/06/07/08/09: mọi quy tắc `Planned/Audited → Enforced`; gỡ nhãn `Deprecated`/phần BEM lỗi thời; cập nhật bảng token cuối (Appendix A → bảng chính thức trong 08/06).
- `docs/VI/semantic-design/*`: đánh dấu hoàn tất trong README + progress; chuyển bộ tài liệu plan vào trạng thái "Hoàn thành" (không xóa; làm lịch sử).
- `.agents/skills/rogym-frontend-conventions/SKILL.md`: danh sách rule, domain, lệnh audit cuối cùng.
- `verify-docs-integrity.mjs`: bắt buộc mọi `SEM-*` ở trạng thái `Enforced` có rule `ERROR` tương ứng.

### P8-05 CI & lệnh gộp
- npm script tổng: `"verify:semantic": "npm run audit:strict && npm run audit:contrast && node scripts/verify-docs-integrity.mjs && vitest run src/styles scripts/audit"`.
- Nếu repo có CI (`.github/workflows` — kiểm tra khi thực hiện; nếu chưa có, ghi vào `progress.md` làm đề xuất tách): chạy `lint`, `test`, `build`, `verify:semantic`.
- Hook tùy chọn (pre-commit) chạy `audit:strict --path` trên file staged (không bắt buộc).

### P8-06 Retrospective & đo hiệu quả
- Chạy `measure:styles` lần cuối → so với baseline Phase 0 (`style-baseline.md`): hex, palette, rogym, component tokens, deprecated.
- Báo cáo `reports/semantic-final-report.md`: số liệu trước/sau, kích thước CSS bundle, số rule/domain, bài học, việc còn lại (toggle dark/light là bước kế tiếp: store + nút + persist, chỉ còn cần bật `data-theme` và rà soát thị giác bản light).

## 3. Definition of Done
- [ ] `npm run verify:semantic` xanh; `lint/test/build` xanh.
- [ ] `rg` các pattern cũ (`rogym-tone`, `rogym-session`, `rogym-button-sweep`, class palette, `rogym.*` utility, `inputSize`…) = 0.
- [ ] Không còn alias deprecated; snapshot token đã reset có chủ đích.
- [ ] Tài liệu khớp hiện thực (mọi `SEM-*` `Enforced`); `verify-docs-integrity` xanh.
- [ ] Báo cáo cuối được lưu; `progress.md` toàn bộ task ✔.
- [ ] Smoke test visual cuối cùng đối chiếu ảnh "trước" Phase 0 (các màn hình trọng yếu) — người dùng xác nhận.
- [ ] Thử `data-theme="light"` trong DevTools: toàn bộ UI đọc được (không cần hoàn hảo; ghi nhận danh sách lỗi cho dự án toggle).

## 4. Verify
```
cd client
npm run verify:semantic
npm run lint && npm test && npm run build
npm run measure:styles   # so với baseline Phase 0
rg -n "rogym-tone|rogym-session|rogym-button-sweep|rogym-role" src docs
```

## 5. Rollback
Từng task commit riêng. Xóa alias (P8-02) là bước không dễ hoàn nguyên khi đã có code mới dùng → thực hiện **sau** khi toàn bộ gate trước xanh; có thể revert commit và khôi phục `compat.css` từ git history.

## 6. Rủi ro
| Rủi ro | Giảm thiểu |
|---|---|
| Còn nơi dùng alias ẩn (chuỗi động, template string) | `rg` cả chuỗi `rogym-` + `getComputedStyle`/`token-values.ts`; chạy toàn bộ test + smoke |
| `--color-*: initial` làm mất class hợp lệ (vd. shadcn dùng palette) | Thử ở nhánh riêng; chạy build + test + grep class sinh ra; không bắt buộc, bỏ qua nếu rủi ro |
| ERROR hóa làm chặn dev đang làm dở | Thông báo trước; exemption có hạn dùng |

## 7. Gate Review
Người dùng duyệt báo cáo cuối và xác nhận đóng chiến lược. Việc tiếp theo (ngoài phạm vi): xây tính năng toggle light/dark.

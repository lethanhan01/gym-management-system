# Phase 0 — Baseline & Đo Đạc

> Mục tiêu: tạo **điểm tựa đo được** trước khi đổi bất cứ thứ gì, để mọi phase sau chứng minh "không phá UI" bằng số liệu.
> Rủi ro: Thấp · Đổi UI: Không · Phụ thuộc: không.

## 1. Mục tiêu
1. Khóa lại giá trị computed của toàn bộ token hiện tại (oracle chống hồi quy cho Phase 3–5).
2. Đo hiện trạng sử dụng màu/token theo từng file (số liệu để ratchet).
3. Chụp checklist visual "trước" cho các màn hình trọng yếu.
4. Chạy toàn bộ gate hiện có để xác nhận **repo đang xanh** trước khi bắt đầu.

## 2. Tiền điều kiện
- `npm run lint`, `npm test`, `npm run build`, `npm run audit:strict` đều pass trên nhánh hiện tại (nếu có lỗi sẵn, ghi vào `progress.md` mục "Nợ có sẵn", **không** sửa trong phase này).
- Working tree sạch (người dùng đã commit).

## 3. Phạm vi
| Trong phạm vi | Ngoài phạm vi |
|---|---|
| Thêm script đo, test snapshot token, thư mục báo cáo | Sửa CSS/TSX, đổi rule audit |

## 4. Task chi tiết

### P0-01 Chạy gate nền (baseline xanh)
- Lệnh: `npm run lint && npm test && npm run build && npm run audit:strict` (cwd `client/`).
- Ghi kết quả (số test pass, số vi phạm baseline hiện tại) vào `progress.md` → mục "Baseline số liệu".

### P0-02 Test snapshot giá trị token (oracle)
- **[NEW]** `client/src/styles/__tests__/token-computed-snapshot.test.ts`.
- Phân tích `tokens.css` (+ `styles/components/*.css` cho các token component-level) bằng parser đơn giản (regex theo khối `:root`/selector), resolve `var(--x)` đệ quy → map `{ selector → { tokenName → HEX cuối } }`.
- Lưu snapshot vào `client/src/styles/__tests__/__snapshots__/token-computed.snap` (dùng `toMatchSnapshot`/`toMatchFileSnapshot`).
- Quy tắc: snapshot **chỉ được thay đổi có chủ đích** ở Phase 8 (khi xóa alias); ở Phase 3–7 test phải xanh với snapshot cũ cho *mọi token cũ* (token mới chỉ thêm, không làm đổi giá trị token cũ).
- Lưu ý: đã tồn tại `token-values.ts` + test drift (`__tests__`). Task này **bổ sung** chứ không thay thế; xem nội dung hiện có trước khi viết để tránh trùng.

### P0-03 Script đo hiện trạng style
- **[NEW]** `client/scripts/audit/measure-styles.mjs` (Node thuần, không dependency).
- Output JSON + Markdown vào `docs/VI/semantic-design/reports/style-baseline.{json,md}` gồm, **theo từng file**:
  - `hexCount` (HEX trong TSX và trong CSS ngoài `tokens.css`)
  - `rawPaletteCount` (regex `\b(bg|text|border|ring|from|to|via|fill|stroke)-(red|green|blue|amber|yellow|gray|slate|zinc|emerald|teal|white|black|orange|purple|violet|neutral|rose|sky|indigo|pink)(-\d{2,3})?(/\d+)?\b`)
  - `rogymTokenRefs` (số lần `var(--rogym-*)` và class `*-rogym-*`)
  - `componentTokenDecls` (khai báo `--rogym-<tone|session|button-sweep|...>` trong `styles/components/*.css`)
  - `inlineStyleCount`, `darkVariantCount` (`dark:`)
- Thêm npm script `"measure:styles": "node scripts/audit/measure-styles.mjs"`.
- Chạy 1 lần, commit báo cáo làm **baseline gốc** (không sửa tay).

### P0-04 Inventory component CSS & token (đưa vào Appendix A)
- Dùng output P0-03 + đọc `tokens.css`, 13 file `components/*.css` để điền **Appendix A**: bảng token cũ → tên semantic dự kiến → giá trị.
- Ghi rõ 5 điểm bất nhất cần quyết định (OQ1, OQ2 trong README).

### P0-05 Checklist visual "Trước"
- Dựa theo [Appendix C](./appendix-c-verification-playbook.md): lập danh sách màn hình theo vai trò (member/trainer/staff/owner/auth/liff/home) × trạng thái (default, empty, error, modal).
- Người dùng chụp ảnh "trước" (desktop 1280 + mobile 390) lưu ngoài repo hoặc `docs/VI/semantic-design/reports/visual/before/` (đặt `.gitignore` nếu nặng). Phase 0 chỉ **lập danh sách**; ảnh thật thu thập trước khi vào Phase 5.

### P0-06 Phân loại exemption hiện có
- Quét comment exemption của hệ audit (xem `parseExemptions` trong `audit-conventions.mjs`) và `audit-baseline.json`; liệt kê theo rule → để Phase 2 chuyển đúng sang baseline từng domain.

## 5. Definition of Done
- [ ] Snapshot token computed tồn tại và test xanh.
- [ ] `style-baseline.json/md` được tạo, số liệu khớp scan thủ công mẫu (kiểm 3 file bất kỳ).
- [ ] Appendix A có bảng token cũ đầy đủ (không bỏ sót file nào trong `styles/components/`).
- [ ] Danh sách màn hình visual checklist được người dùng duyệt.
- [ ] `progress.md` có mục "Baseline số liệu" + "Nợ có sẵn".

## 6. Verify
```
cd client
npm run measure:styles
npx vitest run src/styles/__tests__
npm run lint && npm test && npm run build && npm run audit:strict
```

## 7. Rollback
Chỉ thêm file mới → xóa các file `[NEW]` ở trên là hoàn tác hoàn toàn.

## 8. Rủi ro
| Rủi ro | Giảm thiểu |
|---|---|
| Parser CSS tự viết bỏ sót token (khối `@media`, `@layer`) | Test parser bằng 3 fixture: `@layer base`, `@media (max-width)`, selector `.theme,.dark` (đều có trong `tokens.css`) |
| Regex palette đếm nhầm (`bg-white` hợp lệ trong vài trường hợp) | Báo cáo chỉ là số liệu; phân loại hợp lệ/không do rule ở Phase 2 |

## 9. Gate Review (người dùng)
Duyệt: số liệu baseline · bảng Appendix A · danh sách màn hình visual. Sau đó commit và chuyển Phase 1 (Phase 1 và Phase 2 có thể làm song song nếu muốn).

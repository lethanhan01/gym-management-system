# Phase 0 — Baseline & Đo Đạc

> Mục tiêu: tạo **điểm tựa đo được** trước khi đổi bất cứ thứ gì, để mọi phase sau chứng minh "không phá UI" bằng số liệu.
> Rủi ro: Thấp · Đổi UI: Không · Phụ thuộc: không.

## 1. Mục tiêu
1. Khóa lại giá trị computed của toàn bộ token hiện tại bằng snapshot oracle (chống hồi quy cho Phase 3–5).
2. Đo hiện trạng sử dụng màu/token theo từng file (số liệu để ratchet và đánh giá tiến độ).
3. Lập danh sách và chụp checklist visual "trước" cho các màn hình trọng yếu.
4. Chạy toàn bộ gate hiện có (`type-check`, `lint`, `test`, `build`, `audit:strict`) để xác nhận **toàn bộ repo đang xanh 100%** trước khi bắt đầu.

## 2. Tiền điều kiện
- `npm run type-check`, `npm run lint`, `npm test`, `npm run build`, `npm run audit:strict` đều pass trên nhánh hiện tại (nếu có lỗi sẵn, ghi vào [progress.md](./progress.md) mục "Nợ có sẵn", **không** sửa trong phase này).
- Working tree sạch (người dùng đã commit và kiểm tra trạng thái Git).

## 3. Phạm vi
| Trong phạm vi | Ngoài phạm vi |
|---|---|
| Tạo thư mục `client/scripts/audit/` và thêm script `measure-styles.mjs` | Sửa mã nguồn CSS/TSX nghiệp vụ |
| Thêm npm script `"measure:styles"` vào `client/package.json` | Thay đổi quy tắc kiểm tra audit hiện có |
| Thêm test snapshot token computed vào `client/src/styles/__tests__/` | Sửa đổi giao diện người dùng |
| Tạo thư mục `docs/VI/semantic-design/reports/` lưu trữ toàn bộ artifacts đo đạc | |

## 4. Task chi tiết

### P0-01 Chạy gate nền (baseline xanh)
- Lệnh: `npm run type-check && npm run lint && npm test && npm run build && npm run audit:strict` (cwd `client/`).
- Ghi kết quả (số test pass, trạng thái type-check/lint/build, số vi phạm baseline hiện tại) vào [progress.md](./progress.md) → mục "Baseline số liệu" và "Nợ có sẵn".

### P0-02 Test snapshot giá trị token (oracle)
- **[NEW]** `client/src/styles/__tests__/token-computed-snapshot.test.ts`.
- Phân tích `tokens.css` (+ `styles/components/*.css` cho các token component-level) bằng parser nhẹ:
  - Phân tích khối `:root`, `@layer base`, `@media (max-width: 767px)`, và các selectors `.theme, .dark`.
  - Resolve `var(--x, fallback)` đệ quy kèm cơ chế chống vòng lặp vô hạn (circular reference guard) → map cấu trúc `{ selector → { tokenName → HEX cuối } }`.
- Lưu snapshot vào `client/src/styles/__tests__/__snapshots__/token-computed.snap` (dùng `toMatchSnapshot` hoặc `toMatchFileSnapshot`).
- Quy tắc: snapshot **chỉ được thay đổi có chủ đích** ở Phase 8 (khi xóa hẳn alias cũ); ở Phase 3–7 test phải xanh với snapshot cũ cho *mọi token cũ* (token mới chỉ thêm vào, không làm đổi giá trị token cũ).
- Lưu ý: Trong thư mục đã có [token-values.test.ts](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/styles/__tests__/token-values.test.ts) kiểm tra đồng bộ với `token-values.ts`. Task này **bổ sung snapshot cấp CSS** chứ không thay thế test hiện có.

### P0-03 Script đo hiện trạng style
- Tạo thư mục `client/scripts/audit/` và `docs/VI/semantic-design/reports/` (nếu chưa có).
- **[NEW]** `client/scripts/audit/measure-styles.mjs` (Node thuần, không thêm dependency bên ngoài).
- Thêm npm script `"measure:styles": "node scripts/audit/measure-styles.mjs"` vào `client/package.json`.
- Output JSON + Markdown vào `docs/VI/semantic-design/reports/style-baseline.{json,md}` gồm, **theo từng file**:
  - `hexCount` (HEX trong TSX và trong CSS ngoài `tokens.css`)
  - `rawPaletteCount` (regex `\b(bg|text|border|ring|from|to|via|fill|stroke)-(red|green|blue|amber|yellow|gray|slate|zinc|emerald|teal|white|black|orange|purple|violet|neutral|rose|sky|indigo|pink)(-\d{2,3})?(/\d+)?\b`)
  - `rogymTokenRefs` (số lần `var(--rogym-*)` và class `*-rogym-*`)
  - `componentTokenDecls` (khai báo `--rogym-<tone|session|button-sweep|...>` trong `styles/components/*.css`)
  - `inlineStyleCount`, `darkVariantCount` (`dark:`)
- Chạy 1 lần: `npm run measure:styles`, commit báo cáo làm **baseline gốc** (lưu vết lâu dài trong Git, không sửa tay).

### P0-04 Inventory component CSS & token (đưa vào Appendix A)
- Dùng output P0-03 + đối soát `tokens.css` và 13 file `components/*.css` để cập nhật [Appendix A](./appendix-a-token-inventory.md): bảng token cũ → tên semantic dự kiến → giá trị HEX.
- Ghi chú rõ các điểm bất nhất cần quyết định (OQ1 danger text vs solid, OQ2 tone tím).

### P0-05 Checklist visual "Trước"
- Dựa theo [Appendix C](./appendix-c-verification-playbook.md): lập ma trận màn hình theo vai trò (member / trainer / staff / owner / auth / liff / home) × trạng thái (default, empty, error, modal).
- Xuất file tài liệu checklist: **[NEW]** `docs/VI/semantic-design/reports/visual-checklist.md`.
- Người dùng thực hiện chụp ảnh đối chứng "trước" (desktop 1280 + mobile 390) lưu ngoài repo hoặc vào `docs/VI/semantic-design/reports/visual/before/` (cấu hình `.gitignore` nếu dung lượng lớn). Phase 0 hoàn thành ở việc **lập danh sách chi tiết**; bộ ảnh đầy đủ sẽ được hoàn thiện trước khi thực hiện Phase 5.

### P0-06 Phân loại exemption hiện có
- Quét comment exemption của hệ audit (hàm `parseExemptions` trong `audit-conventions.mjs`) và `client/scripts/audit-baseline.json`.
- Xuất file: **[NEW]** `docs/VI/semantic-design/reports/exemption-inventory.json` phân loại theo từng rule và từng file → cung cấp đầu vào chuẩn xác để Phase 2 tách baseline theo từng domain tự động.

## 5. Definition of Done
- [ ] Working tree sạch, không có thay đổi mã nguồn nghiệp vụ ngoài phạm vi.
- [ ] `npm run type-check`, `npm run lint`, `npm run build`, `npm run audit:strict` đều xanh.
- [ ] Snapshot token computed tồn tại tại `src/styles/__tests__/__snapshots__/token-computed.snap` và Vitest pass 100%.
- [ ] Thư mục `docs/VI/semantic-design/reports/` được khởi tạo đầy đủ:
  - `style-baseline.json` & `style-baseline.md`
  - `exemption-inventory.json`
  - `visual-checklist.md`
- [ ] Số liệu của `style-baseline` khớp kiểm tra scan thủ công mẫu (kiểm chứng tối thiểu 3 file).
- [ ] [Appendix A](./appendix-a-token-inventory.md) được cập nhật đầy đủ bảng mapping token cũ.
- [ ] [progress.md](./progress.md) được cập nhật đầy đủ các chỉ số Baseline số liệu ban đầu.

## 6. Verify
```bash
cd client
npm run measure:styles
npx vitest run src/styles/__tests__
npm run type-check && npm run lint && npm test && npm run build && npm run audit:strict
```

## 7. Rollback
Giai đoạn này chỉ tạo thêm file mới trong `reports/`, `scripts/audit/`, `styles/__tests__/` và thêm 1 dòng npm script.
Nếu cần rollback:
1. Xóa các file mới tạo: `git clean -fd client/scripts/audit docs/VI/semantic-design/reports client/src/styles/__tests__/token-computed-snapshot.test.ts`.
2. Khôi phục `client/package.json`: `git checkout client/package.json`.

## 8. Rủi ro
| Rủi ro | Giảm thiểu |
|---|---|
| Parser CSS bỏ sót token (khối `@media`, `@layer`, selector ghép) | Viết fixture test cho parser kiểm tra đủ 4 trường hợp: `@layer base`, `@media (max-width: 767px)`, selector ghép `.theme, .dark`, và token component-level |
| Tham chiếu biến `var()` lồng nhau hoặc fallback | Parser giải quyết đệ quy tối đa 5 cấp, hỗ trợ cú pháp `var(--name, #fallback)`, có guard ngắt nếu circular |
| Regex palette đếm nhầm class hợp lệ | Báo cáo đóng vai trò thống kê số lượng ban đầu; việc phân loại hợp lệ hay vi phạm do các rule chuyên biệt ở Phase 2 đảm nhiệm |

## 9. Gate Review (người dùng)
Duyệt theo 5 Tiêu chí Gate Review chuẩn:
1. Working tree sạch sẽ.
2. `type-check` & `build` pass 100%.
3. `test` pass 100% (gồm snapshot oracle mới).
4. `audit:strict` pass.
5. Số liệu baseline, bảng Appendix A và danh sách visual checklist được duyệt.
Sau khi Gate 0 được duyệt: Người dùng tự commit và chuyển sang Phase 1. Khuyến nghị hoàn tất Phase 1 (hệ tài liệu và ID `SEM-*`) trước khi bắt đầu Phase 2 để các rule audit có sẵn `docRef` chính xác.


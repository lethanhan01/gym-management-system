# Phase 1 — Hệ Tài Liệu Semantic

> Mục tiêu: viết **nguồn chân lý** cho 4 trụ semantic, mọi quy tắc có ID để audit và review trỏ ngược. Chỉ sửa tài liệu — không đụng code.
> Rủi ro: Thấp · Đổi UI: Không · Phụ thuộc: Phase 0 (số liệu, Appendix A). Có thể làm song song Phase 2.

## 1. Nguyên tắc viết
- Mỗi quy tắc: `ID` · Mô tả · Ví dụ ✅/❌ · Lý do (vai trò/ý nghĩa) · Trạng thái (`Planned/Audited/Enforced`) · Rule audit liên quan.
- Tài liệu mô tả **đích đến**. Phần chưa thực thi ghi rõ `Planned` kèm Phase sẽ thực thi — tránh tài liệu nói dối so với code.
- Giữ tiếng Việt, cùng phong cách các doc 01–07; mọi code block có ngôn ngữ; mermaid hợp lệ (`verify-docs-integrity.mjs` kiểm tra).
- Không xóa nội dung cũ còn đúng; nội dung lỗi thời (3 lớp CSS/BEM, Tailwind 3.4) được đánh dấu `Deprecated – xem 08` và dọn ở Phase 8.

## 2. Task chi tiết

### P1-01 [NEW] `client/docs/08-semantic-design-system.md`
Cấu trúc bắt buộc:
1. Triết lý & định nghĩa Semantic (so sánh *presentational* vs *semantic*, ví dụ thực tế RoGym).
2. **S1 Semantic HTML** (`SEM-HTML-001…`): nhận từ doc 03 các quy tắc thẻ/landmark/heading hiện có; dẫn chiếu thay vì copy lại.
3. **S2 Semantic Tokens** (`SEM-TOKEN-001…`):
   - Kiến trúc 2 tầng, sơ đồ mermaid Primitive → Semantic → (Tailwind utility / CSS).
   - Quy ước đặt tên: `--color-<category>-<role>[-<state>]` với category ∈ `surface|text|border|action|status|focus|overlay`; status role ∈ `fg|bg|border|solid|on-solid|surface`.
   - Quy tắc: không HEX ngoài lớp primitive; không component-level token; không dùng primitive trong component; alpha qua `color-mix`/token tint; cấm opacity modifier trên primitive.
   - Bảng semantic tokens đầy đủ (lấy từ Appendix A).
   - Light/dark: `:root` = dark, `[data-theme=light]`; quy tắc "không dùng `dark:` variant cho màu" (màu tự đổi theo token).
4. **S3 Semantic Props** (`SEM-PROPS-001…`): enum chung, bảng chuẩn hóa tên (`error`→`danger`), cấm `color/bgColor/className` chứa màu, quy tắc đặt tên component theo nghiệp vụ (`MemberStatusBadge` > `GreenBadge`), mẫu `cva`.
5. **S4 Semantic A11y** (`SEM-A11Y-001…`): tóm tắt + trỏ doc 09.
6. Bảng tổng hợp: ID ↔ trạng thái ↔ rule audit ↔ phase.
7. Anti-patterns vs chuẩn (bảng ❌/✅ có ví dụ code TSX/CSS).

### P1-02 [NEW] `client/docs/09-accessibility.md`
- Landmarks & heading hierarchy; ARIA (chỉ khi HTML native không đủ); form label/error (`aria-describedby`, `aria-invalid`); dialog/sheet focus trap & `aria-modal`; icon-only button cần `aria-label`.
- Focus: token `focus-ring`, quy tắc `:focus-visible`, cấm `outline: none` không thay thế.
- Touch target ≥ 44×44 (đã có ở doc 06 §6 → chuyển sang 09, 06 chỉ link).
- Contrast: bảng cặp token bắt buộc đạt WCAG AA (text 4.5:1, large/UI 3:1) cho dark & light; công thức tính; cách chạy `npm run audit:contrast`.
- Motion: `prefers-reduced-motion`; không chỉ dựa vào màu để truyền đạt trạng thái (kèm icon/text).
- Testing: `vitest-axe` mẫu, checklist thủ công (bàn phím, screen reader cơ bản, zoom 200%).
- ID `SEM-A11Y-001…`.

### P1-03 [MODIFY] `client/docs/06-styling-and-design-tokens.md`
- Viết lại các mục: kiến trúc (3 lớp → Tailwind-first + tokens 2 tầng), §2 (HEX-only chỉ ở primitive), §3 từ điển token (chuyển sang semantic, giữ bảng primitive), §4 BEM (đánh dấu *Legacy – chỉ cho CSS còn tồn tại, đang bị xóa dần*), §5 (Tailwind v4 `@theme`, thay "Hybrid 3.4"), §9 ánh xạ tooling (domain audit mới).
- Thêm mục "Lộ trình migrate" trỏ về thư mục này; đánh dấu rõ phần nào là `Planned` (chưa áp dụng cho tới Phase 3/5).

### P1-04 [MODIFY] `03-coding-standards.md`, `04-component-patterns.md`, `05-forms-and-validation.md`, `07-testing-and-quality-assurance.md`
- 03: ở các mục Semantic HTML/màu/inline style → thêm khối "Xem 08 §…" và gắn ID; không xóa nội dung.
- 04: thêm mục API props semantic (`tone/emphasis/size`), mẫu `cva`.
- 05: ghi chú trạng thái lỗi dùng token `status-danger-*`, `aria-invalid`.
- 07: thêm kiểm thử a11y (`vitest-axe`), test contrast, test token snapshot.

### P1-05 [MODIFY] `client/docs/README.md` và `.agents/skills/rogym-frontend-conventions/SKILL.md`
- Thêm 08, 09 vào mục lục, sơ đồ, bảng "đọc gì khi làm gì". SKILL.md: cập nhật mô tả (semantic tokens, audit domain), danh sách rule.

### P1-06 [MODIFY] `client/scripts/verify-docs-integrity.mjs`
- Cho phép file 08, 09 trong danh sách bắt buộc; thêm kiểm tra: mọi `SEM-*` ID trong docs **duy nhất**; mọi ID được tham chiếu trong `docs/VI/semantic-design/appendix-b-audit-rule-map.md` tồn tại trong 08/09 (kiểm tra ngược sẽ bật hoàn toàn ở Phase 2).

## 3. Definition of Done
- [ ] 08 và 09 đầy đủ các mục ở trên; mọi quy tắc có ID duy nhất và trạng thái.
- [ ] 06 không còn câu mâu thuẫn với D1–D8 (hoặc câu cũ được gắn `Deprecated`).
- [ ] `node scripts/verify-docs-integrity.mjs` xanh (link nội bộ, mermaid, keyword, version).
- [ ] README docs + SKILL.md cập nhật.
- [ ] Không có thay đổi trong `src/` hoặc audit logic.

## 4. Verify
```
cd client
node scripts/verify-docs-integrity.mjs
```
Review thủ công: đọc 08 từ đầu đến cuối với Appendix A để chắc mọi token trong bảng đều có trong Appendix.

## 5. Rollback
`git revert` commit doc của phase này; không có side effect runtime.

## 6. Rủi ro
| Rủi ro | Giảm thiểu |
|---|---|
| Doc mô tả hệ chưa tồn tại → dev làm theo sớm gây lỗi | Nhãn `Planned` + Phase thực thi ở mỗi quy tắc |
| Trùng/lệch nội dung giữa 03/06/08 | 08 là nguồn duy nhất cho semantic; 03/06 chỉ link |
| Doc 03 dài 141KB, khó sửa | Chỉ thêm khối tham chiếu, không tái cấu trúc ở phase này |

## 7. Gate Review
Người dùng duyệt 08, 09 (đặc biệt bảng semantic tokens và enum props), commit, chuyển Phase 2.

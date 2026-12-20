# Phase 1 — Hệ Tài Liệu Semantic

> Mục tiêu: viết **nguồn chân lý** cho 4 trụ semantic, mọi quy tắc có ID chuẩn hóa để audit và review trỏ ngược. Chỉ sửa tài liệu — không thay đổi mã nguồn logic ứng dụng.
> Rủi ro: Thấp · Đổi UI: Không · Phụ thuộc: Phase 0 (số liệu baseline, Appendix A). Khuyến nghị hoàn tất Phase 1 trước Phase 2 để cung cấp hệ quy chuẩn `docRef` (`SEM-*`) cho các rule audit.

## 1. Nguyên tắc viết & Hệ thống Định Danh Quy Chuẩn
- Mỗi quy tắc bắt buộc có đủ: `ID` · Tên quy chuẩn · Mô tả · Ví dụ ✅ Chuẩn / ❌ Vi phạm · Lý do kỹ thuật & ý nghĩa nghiệp vụ · Trạng thái vòng đời (`Planned` → `Audited` → `Enforced`) · Rule audit liên quan (nếu có).
- **Hệ thống 5 tiền tố định danh quy tắc chuẩn (`SEM-*`)**:
  1. `SEM-HTML-nnn`: Semantic HTML & Primitives Boundary.
  2. `SEM-TOKEN-nnn`: Semantic Design Tokens & Theme.
  3. `SEM-PROPS-nnn`: Semantic React Component Props (tone/emphasis/size).
  4. `SEM-A11Y-nnn`: Semantic Accessibility (WCAG AA, focus, touch targets, contrast).
  5. `SEM-GOV-nnn`: Governance, vòng đời quy tắc & quản lý ngoại lệ (`EXEMPTION_EXPIRED`).
- **Mô hình Hub-and-Spoke giữa Doc 06 và Doc 08**:
  - `08-semantic-design-system.md` là **nguồn chân lý cao nhất** cho kiến trúc Semantic Design (4 trụ S1–S4, token roles, CVA props variants).
  - `06-styling-and-design-tokens.md` giữ vai trò **chuyên sâu về kỹ thuật CSS & Token Primitives** (`styles/`, kỷ luật 100% HEX ở Primitive layer, thang Spacing 8pt, thang Z-index 5 tầng, Tailwind tooling) và dẫn chiếu chéo sang Doc 08 cho các quy chuẩn ngữ nghĩa.
- Tài liệu mô tả **đích đến**. Phần chưa thực thi ghi rõ `Planned` kèm Phase sẽ thực thi — tránh tài liệu mô tả sai lệch so với trạng thái code hiện hành.
- Giữ ngôn ngữ Tiếng Việt, cùng văn phong nhất quán với các chuyên đề 01–07; mọi code block có định danh ngôn ngữ; mermaid diagram hợp lệ (được `verify-docs-integrity.mjs` kiểm tra tự động).
- Không xóa nội dung cũ còn giá trị; nội dung lỗi thời (3 lớp CSS/BEM, Tailwind 3.4) được đánh dấu `[Deprecated – xem 08]` và sẽ dọn sạch ở Phase 8.

## 2. Task chi tiết

### P1-01 [NEW] `client/docs/08-semantic-design-system.md`
Cấu trúc bắt buộc gồm 8 phần:
1. **Triết lý & Khái niệm**: So sánh *presentational design* (hình thức màu sắc) vs *semantic-driven design* (ý nghĩa, vai trò), phân tích bài toán thực tế của RoGym.
2. **S1 Semantic HTML (`SEM-HTML-001…`)**: Tiếp nhận các quy tắc từ doc 03 (Primitive Boundary, cấm thẻ thô ngoài UI primitives); dẫn chiếu thay vì sao chép toàn văn.
3. **S2 Semantic Design Tokens (`SEM-TOKEN-001…`)**:
   - Sơ đồ Mermaid thể hiện 2 tầng cốt lõi: Primitive Tokens → Semantic Tokens → (Tailwind Utility / CSS).
   - Làm rõ vị trí của **Lớp tương thích (Compatibility Layer)**: `compat.css` (chứa các alias `--rogym-*` cũ để ratchet giảm dần) và `shadcn.css` (chứa `--primary`, `--card`... trỏ vào semantic).
   - Quy ước đặt tên: `--color-<category>-<role>[-<state>]` với category ∈ `surface|text|border|action|status|focus|overlay`; status role ∈ `fg|bg|border|solid|on-solid|surface`.
   - Quy tắc kỷ luật: Không HEX ngoài lớp primitive; không component-level token; không dùng primitive trong component; xử lý alpha qua `color-mix()` hoặc token tint; cấm opacity modifier trên primitive.
   - Bảng ánh xạ Semantic Tokens đầy đủ (đồng bộ từ [Appendix A](./appendix-a-token-inventory.md)).
   - Hạ tầng Light / Dark: `:root` = dark, `[data-theme=light]` = light; quy tắc "không dùng `dark:` variant cho màu sắc" (màu tự động chuyển biến theo token).
4. **S3 Semantic Component Props (`SEM-PROPS-001…`)**:
   - Bộ hợp đồng enum chung (`src/lib/variants.ts`): `Tone` (`success|warning|danger|info|neutral|accent`), `Emphasis` (`solid|subtle|outline`), `Size` (`xs|sm|md|lg|xl`), `FgRole`.
   - Bảng chuẩn hóa tên prop (`error` → `danger`, `primary` (badge) → `accent`), cấm các props mô tả hình thức (`color`, `bgColor`, `textColor`).
   - Mẫu thiết kế CVA (`class-variance-authority`) cho UI Primitives.
   - Quy tắc đặt tên component nghiệp vụ theo vai trò (`MemberStatusBadge` thay vì `GreenBadge`).
5. **S4 Semantic Accessibility (`SEM-A11Y-001…`)**: Tóm tắt các nguyên tắc cốt lõi và dẫn chiếu chuyên sâu sang `09-accessibility.md`.
6. **S5 Quản Trị & Vòng Đời Quy Tắc (`SEM-GOV-001…`)**:
   - Vòng đời: `Planned` → `Audited` (chế độ đo lường) → `Enforced` (chặn nghiêm ngặt trong `--strict`).
   - Quy chuẩn quản lý ngoại lệ và tự động hết hạn (`EXEMPTION_EXPIRED`).
7. **Bảng tổng hợp Quy chuẩn**: Ma trận tra cứu ID ↔ Trạng thái ↔ Rule audit liên quan ↔ Phase thực thi.
8. **Anti-patterns & Best Practices**: Bảng so sánh trực quan ❌ Mã vi phạm vs ✅ Mã chuẩn mực cho cả TSX và CSS.

### P1-02 [NEW] `client/docs/09-accessibility.md`
Chuyên đề chiều sâu về Accessibility (APG & WCAG 2.1 AA):
- **Cấu trúc & Điều hướng**: Landmark regions (`<header>`, `<main>`, `<nav>`, `<aside>`, `<footer>`), cấu trúc cấp bậc thẻ Heading (`h1..h6`), skip-link, thuộc tính `html lang`.
- **APG ARIA & Tương tác**: Chỉ dùng ARIA khi HTML5 semantic không đáp ứng được; icon-only button bắt buộc có `aria-label`; Dialog/Sheet trap focus và `aria-modal="true"`.
- **Form Accessibility**: Liên kết bắt buộc giữa `<label>`, input và error message (`aria-describedby`, `aria-invalid`).
- **Focus Management**: Token `focus-ring`, quy chuẩn `:focus-visible`, cấm triệt để `outline: none` khi chưa có kiểu dáng focus thay thế.
- **Touch Target & Motion**: Kích thước vùng chạm tối thiểu **$44 \times 44\text{px}$** (`min-h-[44px]`); hỗ trợ `prefers-reduced-motion`.
- **Kỷ luật Tương phản (Contrast Matrix)**: Bảng cặp token bắt buộc đạt chuẩn WCAG AA (chữ thường 4.5:1, chữ lớn/UI 3:1) trên cả Dark mode và Light mode; hướng dẫn sử dụng công cụ `npm run audit:contrast`.
- **Kiểm thử Tiếp cận**: Mẫu kiểm thử với `vitest-axe` và checklist kiểm tra thủ công bằng bàn phím/trình đọc màn hình.
- Danh mục quy chuẩn gắn mã `SEM-A11Y-001…`.

### P1-03 [MODIFY] `client/docs/06-styling-and-design-tokens.md`
- Tái cấu trúc theo mô hình Hub-and-Spoke:
  - Cập nhật kiến trúc: Chuyển dịch từ 3 lớp truyền thống sang **Tailwind-first + Semantic Tokens 2 tầng (+ Lớp tương thích)**.
  - §2: Làm rõ quy tắc 100% HEX chỉ áp dụng cho lớp Primitive Tokens (`tokens/primitive.css`); lớp Semantic được phép dùng `color-mix()` và `var()`.
  - §3: Chuyển từ điển token sang tham chiếu Doc 08; giữ lại bảng Primitive Tokens làm tài liệu tra cứu cấp cơ sở.
  - §4 BEM: Đánh dấu `[Legacy – Chỉ áp dụng cho các file CSS cũ đang trong lộ trình dọn dẹp, cấm viết mới]`.
  - §5: Cập nhật hướng dẫn Tailwind v4 (`@theme`, `@theme inline`), thay thế hoàn toàn phần "Hybrid 3.4".
  - Thêm mục "Lộ trình chuyển đổi" dẫn chiếu về `docs/VI/semantic-design/` và đánh dấu rõ trạng thái `[Planned]`.

### P1-04 [MODIFY] Các chuyên đề liên quan: 03, 04, 05, 07
- `03-coding-standards.md`: Tại các mục Semantic HTML, mã màu, inline style, thêm khối ghi chú dẫn chiếu "Xem chi tiết tại 08 §…" và gắn mã `SEM-*`; bảo toàn nội dung quy tắc hiện tại.
- `04-component-patterns.md`: Bổ sung hướng dẫn xây dựng component với CVA variants (`tone`, `emphasis`, `size`), phân tách rõ `variant` (hình thức/layout) và `tone` (trạng thái/ý nghĩa).
- `05-forms-and-validation.md`: Bổ sung ghi chú trạng thái lỗi bằng token ngữ nghĩa `status-danger-*`, thuộc tính tiếp cận `aria-invalid` và `aria-describedby`.
- `07-testing-and-quality-assurance.md`: Bổ sung phương pháp kiểm thử Accessibility với `vitest-axe`, kiểm tra tương phản `audit:contrast`, và kiểm thử snapshot token computed.

### P1-05 [MODIFY] Master Portals: `FRONTEND_CONVENTIONS.md`, `client/docs/README.md`, và `SKILL.md`
- Cập nhật đồng bộ cả 3 cổng tài liệu chủ chốt:
  1. [FRONTEND_CONVENTIONS.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/FRONTEND_CONVENTIONS.md): Bổ sung chuyên đề 08 và 09 vào mục lục chính, cập nhật ma trận tra cứu nhanh và sơ đồ cấu trúc.
  2. `client/docs/README.md`: Bổ sung mô tả tóm tắt cho 08, 09 và cập nhật sơ đồ điều hướng tài liệu.
  3. [SKILL.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/.agents/skills/rogym-frontend-conventions/SKILL.md): Cập nhật mô tả kỹ năng Agent cho Antigravity (hướng dẫn tra cứu 08, 09, các domain audit mới và nguyên tắc Semantic Props).

### P1-06 [MODIFY] `client/scripts/verify-docs-integrity.mjs`
- Bổ sung `08-semantic-design-system.md` và `09-accessibility.md` vào mảng `TARGET_FILES` và từ điển `REQUIRED_KEYWORDS_BY_FILE`.
- Bổ sung hàm kiểm tra tự động:
  1. Mọi ID `SEM-*` trong tài liệu phải là **duy nhất** trên toàn bộ hệ thống docs.
  2. Mọi ID được tham chiếu trong [Appendix B](./appendix-b-audit-rule-map.md) phải tồn tại chính xác trong docs 08 và 09.
  3. Kiểm tra tính toàn vẹn của các biểu đồ Mermaid và liên kết Markdown nội bộ.

## 3. Definition of Done
- [ ] Hai tài liệu mới `08-semantic-design-system.md` và `09-accessibility.md` được tạo đầy đủ nội dung theo cấu trúc chuẩn.
- [ ] Mọi quy tắc trong 08 và 09 đều có mã định danh `SEM-*` duy nhất và trạng thái vòng đời xác định.
- [ ] Chuyên đề 06 được cập nhật, đánh dấu Legacy rõ ràng cho BEM và không mâu thuẫn với các quyết định D1–D14.
- [ ] [FRONTEND_CONVENTIONS.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/FRONTEND_CONVENTIONS.md), `client/docs/README.md` và [SKILL.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/.agents/skills/rogym-frontend-conventions/SKILL.md) được cập nhật đồng bộ.
- [ ] Script kiểm tra tài liệu: `node scripts/verify-docs-integrity.mjs` chạy pass 100% không cảnh báo lỗi.
- [ ] `npm run type-check && npm run lint && npm test && npm run build && npm run audit:strict` đều xanh.
- [ ] Tuyệt đối không thay đổi mã nguồn logic trong `client/src/` (trừ test/docs nếu có).

## 4. Verify
```bash
cd client
node scripts/verify-docs-integrity.mjs
npm run type-check && npm run lint && npm test && npm run build && npm run audit:strict
```
*Review thủ công*: Đọc đối chiếu [08-semantic-design-system.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/docs/08-semantic-design-system.md) với [Appendix A](./appendix-a-token-inventory.md) để đảm bảo 100% token đề xuất đều khớp nhau.

## 5. Rollback
Giai đoạn này thuần túy là tài liệu và script kiểm tra tính toàn vẹn:
1. Xóa hai file doc mới: `git rm client/docs/08-semantic-design-system.md client/docs/09-accessibility.md`.
2. Khôi phục các file sửa đổi: `git checkout client/docs/ client/FRONTEND_CONVENTIONS.md client/scripts/verify-docs-integrity.mjs .agents/skills/rogym-frontend-conventions/SKILL.md`.

## 6. Rủi ro
| Rủi ro | Giảm thiểu |
|---|---|
| Tài liệu mô tả hệ semantic chưa được implement khiến dev áp dụng sớm vào code | Gắn nhãn `[Planned – Sẽ áp dụng ở Phase X]` tại từng quy tắc chưa có hiệu lực trong code |
| Chồng chéo hoặc mâu thuẫn nội dung giữa Doc 06 và Doc 08 | Tuân thủ mô hình Hub-and-Spoke: Doc 08 là nguồn chân lý duy nhất cho Semantic; Doc 06 chỉ đóng vai trò quy chuẩn CSS Primitives và link chéo sang Doc 08 |
| Doc 03 có kích thước rất lớn (~141KB) dễ gây conflict khi sửa | Chỉ chèn các khối tham chiếu ngắn gọn có trích dẫn `SEM-*`, không tái cấu trúc khối văn bản cũ của 03 |

## 7. Gate Review (người dùng)
Duyệt theo 5 Tiêu chí Gate Review chuẩn:
1. Working tree sạch sẽ.
2. `type-check` & `build` pass 100%.
3. `test` pass 100%.
4. `audit:strict` pass.
5. Kiểm tra tài liệu: `node scripts/verify-docs-integrity.mjs` pass 100%, nội dung 08 và 09 được người dùng duyệt.
Sau khi Gate 1 được duyệt: Người dùng tự commit và bắt đầu chuyển sang Phase 2.


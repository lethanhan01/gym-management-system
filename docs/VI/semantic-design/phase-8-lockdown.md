# Phase 8 — Khóa Chặt, Dọn Dẹp & Đóng Chiến Lược

> **Mục tiêu:** Chuyển hóa toàn bộ hệ thống quy tắc Semantic Design từ chế độ "đo đạc/ratchet" sang **chặn cứng (Hard Lockdown - Severity ERROR)**; xóa bỏ vĩnh viễn các alias deprecated, lớp tương thích tạm thời và stylesheets cũ; cập nhật snapshot oracle token; đồng bộ toàn diện tài liệu sang trạng thái **Enforced**; tích hợp gate chặn cứng vào CI/CD pipeline (`.github/workflows/ci.yml`); và hoàn tất báo cáo tổng kết chuyển giao hệ thống. Kết thúc chiến lược dài hạn.
> **Nguồn chân lý kỹ thuật:** [FRONTEND_CONVENTIONS.md](../../client/FRONTEND_CONVENTIONS.md) | [Chuyên Đề 15: CI/CD & Operations](../../client/docs/15-cicd-and-operations.md) | [Chuyên Đề 07: Kiểm Thử & Đảm Bảo Chất Lượng](../../client/docs/07-testing-and-quality-assurance.md) | [Appendix B](./appendix-b-audit-rule-map.md) | [Appendix C](./appendix-c-verification-playbook.md)
> **Rủi ro:** Thấp (nếu Phase 5–7 đã qua Gate Review nghiêm ngặt) · **Đổi UI:** Không · **Phụ thuộc:** Toàn bộ Phase 0 đến Phase 7 đã hoàn tất và được người dùng duyệt Gate.

---

## 1. Tiền điều kiện (Bắt buộc kiểm tra trước khi thực hiện)

Trước khi kích hoạt Phase 8, toàn bộ các tiêu chí sau phải đạt 100%:
1. **Gate Review 0 → 7 Đã Hoàn Tất**: Toàn bộ các mốc Gate 0, Gate 1, Gate 2, Gate 3, Gate 4, Gate 5, Gate 6, Gate 7 trong [progress.md](./progress.md) đều đã được đánh dấu `[x]` và commit tương ứng đã được ghi nhận.
2. **Không Còn Token Deprecated Được Sử Dụng**:
   ```powershell
   cd client
   npm run audit:deprecated
   ```
   Kết quả trả về: **0 nơi sử dụng** đối với toàn bộ các biến CSS `@deprecated` trong `src/**/*.{css,tsx}` (ngoại trừ chính file khai báo tạm thời `tokens/compat.css`).
3. **Quét Sạch Chuỗi Pattern Cũ Bằng Ripgrep**:
   ```powershell
   rg -n "rogym-tone|rogym-session|rogym-button-sweep|rogym-role" src/
   ```
   Kết quả trả về: **0 dòng khớp** (không còn bất kỳ chuỗi class hoặc biến cũ nào sót lại trong mã nguồn `src/`).
4. **Trạng Thái Stylesheets Cũ**:
   - Toàn bộ 13 file `client/src/styles/components/*.css` đã được chuyển đổi sang Tailwind utilities ở Phase 5.
   - File `client/src/styles/generated.css` (25KB `rogym-sx-*`) đã bị xóa sổ hoàn toàn ở Task P5-13 theo Quyết định D15 (`test ! -f src/styles/generated.css`).
   - File `client/src/styles/third-party.css` đã được xóa sạch từ Phase 3 (`P3-01`).
5. **Hệ Thống Baseline Rỗng (Zero Debt)**:
   - File baseline `client/scripts/audit-baseline.json` đã về 0 vi phạm (hoặc chỉ chứa các exemption hợp lệ có thời hạn được người dùng duyệt).
6. **Dual-Theme & A11y Xanh 100%**:
   - Bộ test `npm test -- src/styles` và `vitest-axe` pass 100%.
   - `npm run audit:contrast` trả về 0 lỗi contrast trên cả Dark theme và Light theme.

---

## 2. Danh Sách Task Triển Khai Chi Tiết

```mermaid
flowchart TD
  subgraph P8["Phase 8: Khóa Chặt & Đóng Chiến Lược"]
    P8_01["P8-01: Chuyển toàn bộ 33 Rules sang ERROR\n(Baselines = [] rỗng)"]
    P8_02["P8-02: Xóa Compat Layer, dọn CSS cũ\n& Reset Token Snapshot Oracle"]
    P8_03["P8-03: Siết chặt Tailwind v4 Compiler\n(Thử nghiệm --color-*: initial)"]
    P8_04["P8-04: Đồng bộ Tài liệu toàn hệ thống\n(Chuyển 100% SEM-* sang Enforced)"]
    P8_05["P8-05: Tích hợp CI/CD Pipeline\n(Cập nhật ci.yml & verify:semantic)"]
    P8_06["P8-06: Báo cáo Tổng kết Retrospective\n& Bàn giao Sẵn sàng Dual-Theme"]
  end

  P8_01 --> P8_02
  P8_02 --> P8_03
  P8_03 --> P8_04
  P8_04 --> P8_05
  P8_05 --> P8_06
```

---

### P8-01 Chuyển Toàn Bộ Hệ Thống 33 Static Rules Sang Chặn Cứng (Severity ERROR)
- **Mục tiêu**: Loại bỏ hoàn toàn cơ chế dung thứ nợ kỹ thuật (warning/ratchet), biến toàn bộ 33 quy tắc kiểm toán tĩnh chuẩn hóa thành rào chắn cứng (hard-blocking errors) với baseline rỗng (`[]`).
- **Phạm vi tác động**: `client/scripts/audit-conventions.mjs`, `client/scripts/audit-baseline.json`.
- **Nội dung thực hiện**:
  1. Nâng severity lên `ERROR` đối với toàn bộ 33 static rules thuộc 8 domain (chi tiết ánh xạ song song tại [Appendix B](./appendix-b-audit-rule-map.md) và [Phase 2](./phase-2-audit-refactor.md)):
     - **Domain `html-semantic` (2 rules)**:
       - `SEMANTIC_ELEMENTS` (Canonical: `SEM-HTML-001`, `HTML-001`) — *Duy trì ERROR*.
       - `SEMANTIC_CLICK` (Canonical: `SEM-HTML-003`, `HTML-003`) — *Duy trì ERROR*.
     - **Domain `css-tokens` (10 rules)**:
       - 5 rules nguyên bản: `NO_MAGIC_HEX` (`SEM-TOKEN-001`, `TOK-001`), `HEX_COLOR_ONLY_IN_CSS` (`SEM-TOKEN-002`, `TOK-002`), `NO_IMPORTANT_COLOR` (`SEM-TOKEN-003`, `TOK-003`), `HEX_LENGTH_CASE` (`SEM-TOKEN-004`, `TOK-004`), `NO_MAGIC_DIMENSIONS` (`SEM-TOKEN-011`, `TOK-011`) — *Duy trì/Nâng lên ERROR*.
       - 5 rules mới: `NO_COMPONENT_COLOR_TOKEN` (`SEM-TOKEN-005`, `TOK-005`), `NO_PRIMITIVE_IN_COMPONENT` (`SEM-TOKEN-006`, `TOK-006`), `NO_RAW_TAILWIND_PALETTE` (`SEM-TOKEN-007`, `TOK-007`), `NO_OPACITY_MODIFIER_ON_PRIMITIVE` (`SEM-TOKEN-008`, `TOK-008`), `NO_DARK_VARIANT_COLOR` (`SEM-TOKEN-009`, `TOK-009`) — *Chuyển WARNING → ERROR*.
     - **Domain `a11y` (5 rules)**:
       - `A11Y_HEADING_ORDER` (`SEM-A11Y-002`, `A11Y-004`), `A11Y_ICON_BUTTON_LABEL` (`SEM-A11Y-004`, `A11Y-008`), `A11Y_IMG_ALT` (`SEM-A11Y-005`, `A11Y-005`), `A11Y_OUTLINE_NONE` (`SEM-A11Y-006`, `A11Y-007`), `A11Y_REDUCED_MOTION` (`SEM-A11Y-008`, `A11Y-010`) — *Chuyển WARNING → ERROR*.
     - **Domain `forms` (1 rule)**:
       - `FORMS_LABEL_ASSOC` (`SEM-A11Y-007`, `A11Y-006`) — *Chuyển WARNING → ERROR*.
     - **Domain `governance` (1 rule)**:
       - `EXEMPTION_EXPIRED` (`SEM-GOV-001`, `GOV-001`) — *Duy trì ERROR*.
     - **Domain `coding-standards` (7 rules - bổ sung từ Phase 2)**:
       - `STD_FILE_NAMING` (`STD-NAME-001`), `STD_FILE_STRUCTURE` (`STD-SIZE-001`), `STD_SINGLE_EXPORT` (`STD-ARCH-001`), `STD_IMPORT_GROUPING` (`STD-ARCH-002`), `STD_STRICT_BOOLEAN_PROP` (`STD-CODE-002`), `STD_NO_SPREAD_PROPS` (`STD-CODE-003`), `STD_HOOK_DEPS` (`STD-HOOK-001`) — *Khóa cứng ERROR*.
     - **Domain `testing` (2 rules - bổ sung từ Phase 2)**:
       - `STD_TEST_CO_LOCATION` (`TST-001`), `STD_TEST_NAMING` (`TST-003`) — *Khóa cứng ERROR*.
     - **Domain `security` (2 rules - bổ sung từ Phase 2)**:
       - `SEC_NO_EVAL` (`SEC-004`), `SEC_XSS_ATTRS` (`SEC-001`) — *Khóa cứng ERROR*.
     - **Domain `architecture` (3 rules - bổ sung từ Phase 2)**:
       - `ARCH_NO_CROSS_FEATURE_IMPORT` (`ARCH-003`), `ARCH_LAYER_DEPENDENCY` (`ARCH-004`), `ARCH_CIRCULAR_IMPORTS` (`ARCH-006`) — *Khóa cứng ERROR*.
  2. Thiết lập cấu hình chạy `audit:strict`: Mặc định quét **toàn bộ 8 domain / 33 static rules**. Bất kỳ vi phạm nào đều thoát với exit code `1`.
  3. Làm rỗng baseline: Ghi đè toàn bộ baseline trong `client/scripts/audit-baseline.json` về trạng thái mảng rỗng `[]` (zero debt).
  4. Quản trị ngoại lệ nghiêm ngặt theo chuẩn `STD-EXEMPT-001`:
     - Mọi ngoại lệ (nếu có lý do bất khả kháng, ví dụ `pages/dev` theo OQ5) bắt buộc phải có cú pháp:
       `// audit-exempt: <RULE_NAME> reason="<LÝ_DO>" expires="YYYY-MM-DD" author="<TÊN>"`
     - Rule `EXEMPTION_EXPIRED` (`SEM-GOV-001`) ở mức `ERROR` sẽ tự động chặn build và báo lỗi nếu ngày hiện tại vượt quá `expires`.

---

### P8-02 Xóa Bỏ Lớp Tương Thích, Dọn Dẹp File Cũ & Reset Token Oracle Snapshot
- **Mục tiêu**: Xóa sạch mã cầu nối tạm thời (bridge code), giải phóng hoàn toàn dung lượng stylesheets cũ, và thiết lập mốc snapshot chuẩn cuối cùng cho các token CSS.
- **Phạm vi tác động**: `client/src/styles/tokens/compat.css`, `client/src/styles/theme.css`, `client/src/styles/globals.css`, `client/src/styles/components/`, `client/src/test/semantic-tokens-oracle.test.ts`.
- **Nội dung thực hiện**:
  1. **Xử lý `tokens/compat.css` & `tokens/shadcn.css` (Theo Quyết định D1 & OQ3)**:
     - Xóa bỏ file `client/src/styles/tokens/compat.css` (chứa các alias `--rogym-*` cũ đã bị deprecated).
     - Gỡ bỏ dòng `@import './tokens/compat.css';` khỏi `client/src/styles/globals.css`.
     - **Giữ lại nguyên vẹn file `client/src/styles/tokens/shadcn.css`**: File này đóng vai trò lớp tương thích cho các thư viện/component của Shadcn (ánh xạ `--primary`, `--card`, `--muted`... trỏ trực tiếp vào Semantic Tokens), phục vụ cho hệ thống component hiện có mà không sinh thêm nợ kỹ thuật.
  2. **Dọn sạch mapping tạm trong `theme.css`**:
     - Gỡ bỏ namespace tạm thời `rogym.*` đã cấu hình ở Phase 3 trong `client/src/styles/theme.css` (vì không còn bất kỳ class `*-rogym-*` nào trong toàn bộ dự án).
  3. **Tiêu trừ hoàn toàn stylesheets cũ & thư mục `styles/components/` (Theo Quyết định D15)**:
     - Xác nhận và xóa triệt để các file `components/*.css` đã được làm rỗng ở Phase 5:
       `buttons.css`, `cards.css`, `sidebar.css`, `notification.css`, `sessions.css`, `auth.css`, `forms.css`, `tables.css`, `checkout.css`, `package-picker.css`, `layout.css`, `date-picker.css`, `misc.css`.
     - Gỡ bỏ toàn bộ các dòng `@import './components/...';` khỏi `client/src/styles/globals.css`.
     - Xác nhận thư mục `client/src/styles/components/` chỉ còn các file styles nền tảng (nếu có) được thiết kế theo kiến trúc 4 tầng chuẩn, không chứa bất kỳ component color token nào.
     - Xác nhận file `client/src/styles/generated.css` không còn tồn tại trong working tree.
  4. **Reset Snapshot Token Oracle (P0-02 Update)**:
     - Cập nhật test snapshot computed token:
       ```powershell
       cd client
       npx vitest run -u src/test/semantic-tokens-oracle.test.ts
       ```
     - Cập nhật các assertions trong test suite:
       - Khẳng định 100% token Semantic và Primitive được tính toán chính xác trên `:root`.
       - Thêm test case khẳng định `:root` **hoàn toàn không tồn tại** bất kỳ biến CSS nào có tiền tố `--rogym-tone-`, `--rogym-session-`, `--rogym-button-sweep`, `--rogym-role-`.
     - Thực hiện commit riêng cho việc reset snapshot kèm chú thích rõ ràng trong lịch sử Git.

---

### P8-03 Siết Chặt Cấu Hình Trình Biên Dịch Tailwind v4 & Theme Guardrails
- **Mục tiêu**: Tối ưu hóa tối đa cấu hình `@theme` của Tailwind v4, vô hiệu hóa việc sinh mã cho các bảng màu raw nếu khả thi, và ngăn chặn tuyệt đối arbitrary values.
- **Phạm vi tác động**: `client/src/styles/theme.css`, `client/src/styles/tokens/semantic.css`.
- **Nội dung thực hiện**:
  1. **Thử nghiệm Compiler-level Palette Lockdown (`--color-*: initial;`)**:
     - *Bản chất kỹ thuật*: Trong Tailwind v4, khai báo `--color-*: initial;` bên trong khối `@theme` sẽ hủy toàn bộ bảng màu mặc định của Tailwind (như `red-500`, `blue-600`, `slate-200`...), khiến compiler không sinh ra CSS cho các class màu raw này ngay từ gốc.
     - *Quy trình thử nghiệm an toàn*:
       1. Khởi tạo nhánh/commit thử nghiệm độc lập.
       2. Bổ sung cấu hình vào `client/src/styles/theme.css`:
          ```css
          @theme {
            /* Vô hiệu hóa toàn bộ bảng màu mặc định của Tailwind */
            --color-*: initial;

            /* Giữ lại các giá trị đặc biệt nền tảng bắt buộc */
            --color-transparent: transparent;
            --color-current: currentColor;
            --color-white: #ffffff;
            --color-black: #000000;

            /* Nạp toàn bộ Semantic Tokens đã khai báo */
            @import './tokens/semantic.css';
          }
          ```
       3. Chạy chuỗi kiểm thử toàn diện: `npm run build && npm test && npm run audit:strict`.
       4. Kiểm tra trực quan các component bên thứ ba (Radix UI, Lucide icons, Sonner, Recharts) xem có bị mất màu nền/viền mặc định không.
     - *Phương án dự phòng (Fallback)*: Nếu việc đặt `--color-*: initial;` gây xung đột không thể xử lý nhanh với các class nội bộ của thư viện bên thứ 3, giữ nguyên bảng màu Tailwind ở tầng compiler nhưng **duy trì rule `NO_RAW_TAILWIND_PALETTE` ở mức `ERROR`** trong hệ thống audit. Điều này vẫn đảm bảo 100% mã nguồn dự án bị chặn cứng nếu dev sử dụng class màu raw.
  2. **Khóa Chặt Spacing & Layout Arbitrary Values (Theo Quyết định D16)**:
     - Đảm bảo rule `NO_MAGIC_DIMENSIONS` (`SEM-TOKEN-011`) ở mức `ERROR`, quét và chặn mọi cú pháp arbitrary pixel như `w-[350px]`, `p-[18px]`, `top-[13px]`.
     - Bắt buộc 100% dev sử dụng hệ thống spacing bội số 4px chuẩn của Tailwind (`p-2`, `p-4`, `p-6`...).

---

### P8-04 Đồng Bộ Toàn Diện Hệ Thống Tài Liệu Sang Trạng Thái "Enforced"
- **Mục tiêu**: Cập nhật toàn bộ các chuyên đề tài liệu trong hệ sinh thái `client/docs/*`, quy chuẩn frontend `client/FRONTEND_CONVENTIONS.md` và kỹ năng Agent để phản ánh chính xác kiến trúc hiện thực, xóa sạch tàn dư BEM/legacy class.
- **Phạm vi tác động**: `client/docs/*` (15 chuyên đề v8.0), `client/FRONTEND_CONVENTIONS.md`, `.agents/skills/rogym-frontend-conventions/SKILL.md`, `docs/VI/semantic-design/*`.
- **Nội dung thực hiện**:
  1. **Cập nhật trạng thái Quy tắc trên Hệ Sinh Thái Tài Liệu**:
     - Đồng bộ trạng thái toàn bộ 106 quy tắc doanh nghiệp từ trạng thái `Planned`/`Audited` sang **`Enforced`** trong [Chuyên Đề 15: CI/CD & Operations](../../client/docs/15-cicd-and-operations.md) (`OPS-010`), bao gồm các chuyên đề nền tảng:
       - [Chuyên Đề 01: Kiến Trúc Phân Tầng](../../client/docs/01-architecture-and-structure.md)
       - [Chuyên Đề 03: Chuẩn Mực Codebase](../../client/docs/03-coding-standards.md)
       - [Chuyên Đề 04: Component Patterns](../../client/docs/04-component-patterns.md)
       - [Chuyên Đề 05: Biểu Mẫu Nhập Liệu](../../client/docs/05-forms-and-validation.md)
       - [Chuyên Đề 06: Styling & Design Tokens](../../client/docs/06-styling-and-design-tokens.md)
       - [Chuyên Đề 07: Kiểm Thử & Đảm Bảo Chất Lượng](../../client/docs/07-testing-and-quality-assurance.md)
       - [Chuyên Đề 08: Semantic Design System](../../client/docs/08-semantic-design-system.md)
       - [Chuyên Đề 09: Tiêu Chuẩn Trợ Năng WCAG 2.2 AA](../../client/docs/09-accessibility.md)
       - [Chuyên Đề 12: Quản Lý Trạng Thái & Routing](../../client/docs/12-state-management-and-routing.md)
       - [Chuyên Đề 14: Bảo Mật & Hiệu Năng Bundle](../../client/docs/14-security-and-performance.md)
  2. **Gỡ bỏ nội dung lỗi thời**:
     - Xóa bỏ toàn bộ nhãn `@deprecated`, các đoạn code ví dụ dùng class BEM cũ (`.rogym-btn`, `.rogym-card`), các tham chiếu tới `rogym-tone-*`.
     - Chuyển bảng ánh xạ token từ [Appendix A](./appendix-a-token-inventory.md) thành bảng tra cứu chính thức trong Doc 06 và Doc 08.
  3. **Đồng bộ File Quy chuẩn & Skill Agent**:
     - Cập nhật `client/FRONTEND_CONVENTIONS.md` và `.agents/skills/rogym-frontend-conventions/SKILL.md`: Cập nhật cấu trúc 8 domains mới, danh sách 33 static rules ở mức `ERROR`, bảng token semantic chuẩn, và các lệnh audit tương ứng.
  4. **Cập nhật Hồ sơ Kế hoạch (`docs/VI/semantic-design/`)**:
     - Cập nhật `docs/VI/semantic-design/README.md` và `docs/VI/semantic-design/progress.md`: Đánh dấu toàn bộ 100% các task từ Phase 0 đến Phase 8 là `[x]`. Chuyển trạng thái tổng của kế hoạch sang "Hoàn thành (Completed)".
  5. **Xác minh Tính Toàn vẹn Tài liệu**:
     - Chạy script kiểm toán tài liệu tự động:
       ```powershell
       cd client
       node scripts/verify-docs-integrity.mjs
       ```
     - Xác nhận: 100% mã `SEM-*` là duy nhất, khớp 2 chiều giữa code audit và docs, không có liên kết Markdown bị hỏng, và 100% quy tắc hiển thị nhãn `Enforced`.

---

### P8-05 Tích Hợp CI/CD Pipeline & Toolchain Chặn Cứng Toàn Diện
- **Mục tiêu**: Biến quy chuẩn Semantic Design và 15 chuyên đề thành một chốt chặn tự động trong luồng tích hợp liên tục (CI) theo quy tắc `OPS-010` từ [Chuyên Đề 15](../../client/docs/15-cicd-and-operations.md), ngăn ngừa tuyệt đối tình trạng tái sinh nợ kỹ thuật khi có commit hoặc Pull Request mới.
- **Phạm vi tác động**: `client/package.json`, `.github/workflows/ci.yml`.
- **Nội dung thực hiện**:
  1. **Bổ sung npm script tổng hợp `verify:semantic` vào `client/package.json`**:
     ```json
     "scripts": {
       "verify:semantic": "npm run audit:strict && npm run audit:contrast && node scripts/verify-docs-integrity.mjs && vitest run src/styles"
     }
     ```
  2. **Tích hợp vào GitHub Actions Workflow (`.github/workflows/ci.yml`)**:
     - Trong job `client` của `.github/workflows/ci.yml`, bổ sung bước chạy kiểm tra Semantic ngay sau bước `Lint` & `Test` và trước khi `Build`:
       ```yaml
       - name: Verify Semantic Design & Conventions
         run: npm run verify:semantic
         env:
           CI: true
       ```
     - Dọn dẹp cấu hình job `codebase-metrics`: Loại bỏ cờ loại trừ `--not-match-f='^generated\.css$'` tại bước chạy `cloc` vì `generated.css` đã được loại bỏ vĩnh viễn khỏi repository.
  3. **Pre-push Hook (Git Ops - `OPS-010`)**:
     - Cấu hình hook pre-push chạy chuỗi kiểm tra bắt buộc: `type-check`, `audit:strict`, `test` trước khi push code lên remote repository.

---

### P8-06 Báo Cáo Tổng Kết Cuối Kỳ (Final Retrospective) & Chuyển Giao
- **Mục tiêu**: Định lượng chính xác thành quả của toàn bộ chiến dịch Semantic Design, đối chiếu với các chỉ số đo đạc ban đầu tại Phase 0, và lập tài liệu chuyển giao kỹ thuật.
- **Phạm vi tác động**: `client/reports/semantic-final-report.md`, `docs/VI/semantic-design/progress.md`.
- **Nội dung thực hiện**:
  1. **Chạy Đo đạc Cuối kỳ với `measure-styles`**:
     ```powershell
     cd client
     npm run measure:styles
     ```
  2. **Lập Bảng Đối Chiếu Số Liệu Toàn Diện (Before vs After)**:
     | Chỉ số Đo đạc | Hiện trạng Ban đầu (P0) | Kết quả Đạt được (P8) | Mức độ Cải thiện / Mục tiêu |
     |---|---|---|---|
     | Test Suites (`npm test`) | Pass 100% | Pass 100% | Duy trì độ tin cậy tuyệt đối |
     | Lỗi TypeScript (`type-check`) | 0 | 0 | Giữ vững 0 lỗi |
     | Lỗi ESLint (`lint`) | 0 | 0 | Giữ vững 0 lỗi |
     | Mã màu HEX hardcode trong TSX | ~45 | **0** | **Giảm 100% (Triệt tiêu hoàn toàn)** |
     | Class màu raw Tailwind trong TSX | ~1.441 | **0** | **Giảm 100% (Triệt tiêu hoàn toàn)** |
     | Tham chiếu biến `rogym-` trong TSX | ~1.556 | **0** | **Giảm 100% (Triệt tiêu hoàn toàn)** |
     | Token component-level chứa HEX | ~75 | **0** | **Giảm 100% (Triệt tiêu hoàn toàn)** |
     | HEX phân biệt trong `components/*.css`| 158 | **0** | **Đã xóa bỏ toàn bộ stylesheets cũ** |
     | File CSS rác (`generated.css`, `third-party.css`) | 2 files (~25KB) | **0** | **Xóa sạch 100%** |
     | Alias deprecated còn tồn tại | n/a | **0** | **Xóa sạch khỏi hệ thống** |
     | Số lỗi Contrast (Dark / Light) | Đo tại P0 | **0 / 0** | **Đạt chuẩn 100% WCAG 2.2 AA** |
     | Vi phạm A11y (`vitest-axe`) | Đo tại P7 | **0** | **Đạt chuẩn 100% WCAG 2.2 AA** |
     | Vi phạm Audit Conventions | Baseline ban đầu | **0** | **Chặn cứng ở mức ERROR** |
     | Kích thước CSS Bundle (kB gzip) | Đo tại P0 | Tối ưu hóa | Giảm thiểu nhờ loại bỏ CSS trùng lặp |
  3. **Xuất bản Báo cáo Tổng kết**:
     - Lưu báo cáo hoàn chỉnh tại `client/reports/semantic-final-report.md`.
  4. **Tài liệu Chuyển giao Sẵn sàng cho Tính năng Dual-Theme (Light/Dark Switch UI)**:
     - Ghi nhận trạng thái sẵn sàng:
       - Hệ thống CSS tokens đối xứng đã hoàn thiện (`:root, [data-theme=dark]` mặc định và `[data-theme=light]` light mode).
       - State runtime quản lý theme đã sẵn sàng tại `client/src/lib/themeStore.ts` (Zustand + `localStorage` + tự động đồng bộ thuộc tính `data-theme` trên thẻ `<html>`).
       - *Bước tiếp theo (nằm ngoài phạm vi refactor này)*: Nhóm phát triển sản phẩm chỉ việc bổ sung component giao diện nút chuyển đổi (`ThemeToggle.tsx`) tại Header hoặc Settings để người dùng cuối bấm chọn đổi theme.

---

## 3. Definition of Done (DoD) & 5 Tiêu Chuẩn Gate Review Mở Rộng

Phase 8 chỉ được công nhận hoàn thành khi đáp ứng đầy đủ **5 Tiêu chuẩn Gate Review Mở Rộng** kết hợp cùng 12 Tiêu chí Vàng DoD từ [Chuyên Đề 07](../../client/docs/07-testing-and-quality-assurance.md):

1. **Clean Working Tree**:
   - `git status` hoàn toàn sạch, không có file untracked hay thay đổi chưa commit.
   - 100% mã nguồn và tài liệu mới được format chuẩn Prettier (`npm run format`).
2. **TypeScript & Build**:
   - `npm run type-check` vượt qua 100% với 0 lỗi.
   - `npm run build` thành công, tạo ra production bundle hoàn chỉnh; tuân thủ nghiêm ngặt ngân sách Initial JS Bundle $\le 180\text{KB}$ gzip (`PERF-002`).
3. **Test Suites & Oracle Verification**:
   - `npm test` vượt qua 100% toàn bộ test suites của repo.
   - Snapshot token oracle đã được reset thành công, phản ánh đúng 100% token Semantic và xác nhận không còn bất kỳ biến deprecated `--rogym-*` nào.
   - Toàn bộ test suite `vitest-axe` pass 100% (0 vi phạm nghiêm trọng) (`A11Y-012`).
4. **Audit Conventions Chặn Cứng (Zero Debt)**:
   - `npm run verify:semantic` (bao gồm `audit:strict` trên toàn bộ 8 domains / 33 static rules và `audit:contrast`) đạt trạng thái XANH TUYỆT ĐỐI.
   - Toàn bộ baseline rỗng `[]`, không có bất kỳ vi phạm nào ở mức ERROR, 0 exemption quá hạn (`SEM-GOV-001`).
   - `node scripts/verify-docs-integrity.mjs` xác nhận 100% quy tắc hiển thị nhãn `Enforced` và đồng bộ hoàn hảo với code.
5. **Visual Smoke & Playbook Verification**:
   - Thực hiện kiểm chứng thị giác theo [Appendix C](./appendix-c-verification-playbook.md) trên các màn hình trọng yếu đối chiếu với ảnh chụp màn hình ban đầu ở Phase 0: Giao diện hiển thị chuẩn xác, không bị vỡ layout, không sai lệch màu sắc.
   - Kiểm tra thử nghiệm bật `data-theme="light"` trong DevTools trên trình duyệt: Toàn bộ văn bản, bề mặt card, badge, buttons đều hiển thị rõ ràng, độ tương phản đạt chuẩn WCAG AA, không bị hiện tượng chữ trắng trên nền trắng.

---

## 4. Chuỗi Lệnh Kiểm Chứng 7 Bước (Verification Commands)

Thực thi tuần tự toàn bộ chuỗi 7 lệnh gate tiêu chuẩn từ [Appendix C](./appendix-c-verification-playbook.md) để nghiệm thu Phase 8:

```powershell
# Di chuyển vào thư mục client
cd client

# Gate 1: TypeScript type checking (0 errors)
npm run type-check

# Gate 2: ESLint verification (0 errors, 0 warnings)
npm run lint

# Gate 3: Vitest automated testing suite
npm test

# Gate 4: Production build & bundle budget check (Initial JS <= 180KB gzip)
npm run build

# Gate 5: Strict audit conventions checking (8 domains / 33 static rules)
npm run audit:strict

# Gate 6: Color contrast verification (WCAG AA across Dark and Light themes)
npm run audit:contrast

# Gate 7: Technical documentation integrity verification (0 broken links)
node scripts/verify-docs-integrity.mjs

# Bổ sung: Quét sạch tàn dư mã cũ và đo đạc số liệu cuối kỳ
rg -n "rogym-tone|rogym-session|rogym-button-sweep|rogym-role" src/
rg -n "tokens/compat\.css" src/
test ! -f src/styles/generated.css
test ! -f src/styles/third-party.css
npm run measure:styles
```

---

## 5. Quy Trình Rollback (Hoàn Nguyên An Toàn)

Do Phase 8 bao gồm việc xóa bỏ file vật lý (`compat.css`, các file stylesheets cũ) và reset snapshot kiểm thử:
1. **Nguyên tắc Commit Nhỏ & Độc Lập**:
   - Commit 1: `feat(audit): lockdown all 33 rules to error and empty baselines` (Task P8-01).
   - Commit 2: `refactor(styles): remove compat layer, legacy components css and reset oracle snapshot` (Task P8-02).
   - Commit 3: `chore(tailwind): enforce compiler palette lockdown and theme guardrails` (Task P8-03).
   - Commit 4: `docs(semantic): synchronize all rules to enforced status` (Task P8-04).
   - Commit 5: `ci: integrate semantic verification into github actions workflow` (Task P8-05).
   - Commit 6: `docs(report): finalize semantic retrospective report and handoff` (Task P8-06).
2. **Quy trình Khôi phục Khi Có Sự Cố**:
   - Nếu phát hiện code bị vỡ do xóa `compat.css`:
     ```powershell
     git checkout HEAD~1 -- src/styles/tokens/compat.css src/styles/globals.css
     ```
   - Nếu `--color-*: initial;` gây lỗi hiển thị thư viện bên thứ 3:
     ```powershell
     git revert <commit-p8-03>
     ```
     Giữ nguyên việc bảo vệ bằng rule `NO_RAW_TAILWIND_PALETTE` ở tầng audit.

---

## 6. Ma Trận Rủi Ro & Kế Hoạch Giảm Thiểu

| Mã Rủi Ro | Nguy Cơ Tiềm Ẩn | Kế Hoạch Phòng Ngừa & Xử Lý Triệt Để |
|---|---|---|
| **R8-01** | Còn sót chuỗi alias động (template literals, chuỗi ghép) không bị `rg` thông thường phát hiện | Chạy toàn bộ test suites hiện hữu và thực hiện smoke test visual qua [Appendix C](./appendix-c-verification-playbook.md). Rà soát lại qua `token-values.ts` để đảm bảo không có dynamic access tới token cũ. |
| **R8-02** | Khóa compiler `--color-*: initial;` làm biến mất class màu nội bộ của thư viện (Radix, Sonner, Recharts) | Thử nghiệm trên commit độc lập; kiểm tra kỹ production build (`npm run build`). Nếu phát hiện rủi ro, rollback cấu hình compiler và dựa hoàn toàn vào rule audit `NO_RAW_TAILWIND_PALETTE` (mức ERROR) để chặn dev. |
| **R8-03** | Khóa cứng mức ERROR làm nghẽn tiến độ của các lập trình viên khác đang làm dở tính năng mới | Áp dụng cơ chế ngoại lệ tạm thời có ngày hết hạn (`SEM-GOV-001`), thông báo kế hoạch khóa trước toàn đội ngũ. |
| **R8-04** | Reset token oracle snapshot vô tình che giấu sự sai lệch màu sắc thực tế | Chỉ reset snapshot sau khi `audit:contrast` và visual smoke test đã xác nhận màu sắc đạt chuẩn 100%. Mọi thay đổi trong snapshot diff phải được người dùng duyệt dòng-theo-dòng. |
| **R8-05** | Pipeline CI bị fail trên GitHub Actions do khác biệt môi trường Linux (Ubuntu runner) vs Windows dev | Chuẩn hóa đường dẫn tập tin bằng dấu gạch chéo xuôi (`/`), kiểm tra script trên bash, và chạy `verify:semantic` trên container thử nghiệm nếu cần. |

---

## 7. Kế Hoạch Nghiệm Thu Gate Review 8 (Người Dùng Duyệt & Đóng Chiến Lược)

Để đóng toàn bộ chiến lược Semantic Design, người dùng thực hiện kiểm tra và duyệt theo các bước:
1. **Kiểm tra Báo cáo Đo đạc**: Xem xét file `client/reports/semantic-final-report.md`, đối chiếu các chỉ số với baseline Phase 0.
2. **Kiểm tra Kết quả Lệnh Tự Động**: Toàn bộ chuỗi lệnh tại Mục 4 trả về kết quả XANH.
3. **Nghiệm thu Thị giác**: Kiểm tra giao diện thực tế của hệ thống đối chiếu với [Appendix C](./appendix-c-verification-playbook.md).
4. **Xác nhận Đóng Kế Hoạch**: Người dùng tự tạo commit cuối cùng, đánh dấu toàn bộ các Gate trong [progress.md](./progress.md) là hoàn tất, và chính thức đóng chiến dịch Semantic Design cho RoGym Frontend.

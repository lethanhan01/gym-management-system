# Phase 2 — Refactor Hệ Audit Theo 8 Domain

> **Mục tiêu:** Tách `scripts/audit-conventions.mjs` (≈38KB, 19 rule, 1 baseline chung) thành **orchestrator + module theo 8 domain**, bổ sung 14 rule semantic mới ở chế độ *đo lường* (mức WARNING, chưa chặn cứng), xây dựng engine `audit:contrast` toán học, thiết lập cơ chế **Ánh Xạ Song Song (Canonical 106-Matrix + Legacy SEM-* Alias)** theo Quyết định D17, và bảo đảm tương thích ngược 100%.
> **Rủi ro:** Trung bình (tái cấu trúc công cụ gate) · **Đổi UI:** Không · **Phụ thuộc:** Phase 0 (P0-06 - phân loại exemption), Phase 1 (hệ thống `docRef` `SEM-*`).

---

## 1. Hiện trạng cần bảo toàn (đã khảo sát)
- Cấu trúc rule: `RULES[ID] = { severity: 'ERROR'|'WARNING', description, filter(relPath), checkLine(line, idx, maskedLines, isExempt) | checkFile(masked, rel, rawLines, isExempt), message }`.
- 19 rule hiện có: 6 ERROR (`HEX_COLOR_ONLY_IN_CSS`, `NO_RAW_INTERACTIVE_ELEMENTS`, `NO_DANGEROUS_HTML`, `NO_UNSAFE_TARGET_BLANK`, `FORWARD_REF_NAME`, `NO_RAW_COLORS_IN_JSX`) + 13 WARNING.
- Baseline hiện có: `client/scripts/audit-baseline.json`: `{ "<file>": { "<RULE>": <count> } }`.
- Test tự động hiện có: [audit-conventions.test.ts](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/test/audit-conventions.test.ts) kiểm tra trực tiếp file `scripts/audit-baseline.json`, chuỗi output của `--help` và `--strict`. **Bắt buộc phải giữ tương thích hoặc cập nhật test đồng bộ**.
- CLI hiện có (**phải giữ tương thích 100%**): `--help --strict --summary --errors-only --generate-baseline --update-baseline --format=json --path= --rule=`; npm: `audit`, `audit:summary`, `audit:strict`, `audit:baseline`, `audit:update-baseline`.
- Hạ tầng dùng chung: `maskFileContent` (che comment/string/JSX text), `parseExemptions`/`isExempt`, `isTestFile`, `getTagBlock`, `isInsideUseEffect`.
- ⚠️ **Xung đột kiến trúc với D1/D6**: rule `HEX_COLOR_ONLY_IN_CSS` hiện **cấm `color-mix(`**, `rgb/rgba/hsl`. Kiến trúc mới cần `color-mix` ở lớp semantic tokens. Rule phải được sửa ở task P2-06.

---

## 2. Cấu trúc Đích Sau Khi Refactor

```
client/scripts/
  audit-conventions.mjs              ← shim mỏng: import ./audit/cli.mjs (giữ nguyên lệnh CLI cũ)
  audit-baseline.json                ← file tổng hợp tự động đồng bộ (bảo đảm tương thích test cũ)
  audit/
    cli.mjs                          ← orchestrator: parse args, chọn domain, in báo cáo
    lib/
      args.mjs                       ← CLI parser & flag normalization
      files.mjs                      ← File discovery & line-preserving reader
      mask.mjs                       ← Code masking (comments, strings, JSX literals)
      exemptions.mjs                 ← Exemption parsing (hỗ trợ cú pháp until: YYYY-MM-DD - STD-EXEMPT-001)
      baseline.mjs                   ← Đọc/ghi domain baselines & đồng bộ file tổng hợp
      report.mjs                     ← Formatter (text, json, summary, errors-only)
      rule-types.mjs                 ← JSDoc Rule typedef & contract song song
    rules/
      html-semantic.mjs              ← Domain: html-semantic (3 rules: SEM-HTML-001..003)
      css-tokens.mjs                 ← Domain: css-tokens (5 rules cũ + 5 rules mới: SEM-TOKEN-001..011)
      react-props.mjs                ← Domain: react-props (4 rules cũ + 2 rules mới: STD-REF-001, SEM-PROPS-*)
      a11y.mjs                       ← Domain: a11y (5 rules mới: A11Y-004, 008, 005, 007, 010)
      forms.mjs                      ← Domain: forms (1 rule mới: A11Y-006 / SEM-A11Y-007)
      state.mjs                      ← Domain: state (1 rule cũ: STD-ASYNC-001 / SEM-STATE-001)
      testing.mjs                    ← Domain: testing (dự trữ cho P7)
      architecture.mjs               ← Domain: architecture (3 rules cũ STD-SIZE/CLEAN/TS + 1 rule EXEMPTION_EXPIRED)
      security.mjs                   ← Domain: security (3 rules cũ: SEC-001, SEC-007, API-007)
    contrast-check.mjs               ← WCAG AA trên cặp semantic token (A11Y-001 / SEM-A11Y-010)
    measure-styles.mjs               ← Đo đạc styles (từ Phase 0)
    baselines/                       ← Thư mục baseline snapshot chia theo 8 domain
      html-semantic.json
      css-tokens.json
      react-props.json
      a11y.json
      forms.json
      state.json
      architecture.json
      security.json
```

### Ánh xạ 19 rule hiện có $\rightarrow$ 8 domain
| Domain | Rule Hiện Có Trong Code | Mã Canonical (106-Matrix) | Mã Alias (SEM-*) |
|---|---|:---:|:---:|
| `html-semantic` | `NO_RAW_INTERACTIVE_ELEMENTS`, `NO_NONSEMANTIC_TAGS`, `SEMANTIC_CLICK` | `SEM-HTML-001..003` | `SEM-HTML-001..003` |
| `css-tokens` | `HEX_COLOR_ONLY_IN_CSS`, `NO_RAW_COLORS_IN_JSX`, `NO_INLINE_STYLE`, `NO_MAGIC_Z_INDEX`, `NO_MAGIC_DIMENSIONS` | `SEM-TOKEN-001..003, 010, 011` | `SEM-TOKEN-001..003, 010, 011` |
| `react-props` | `FORWARD_REF_NAME`, `NO_UNSTABLE_KEY`, `NO_FALSY_LEAKAGE`, `NO_RAW_SVG_IN_JSX` | `STD-REF-001`, `SEM-PROPS-011..013` | `SEM-PROPS-010..013` |
| `security` | `NO_DANGEROUS_HTML`, `NO_UNSAFE_TARGET_BLANK`, `NO_HARDCODED_API_URL` | `SEC-001`, `SEC-007`, `API-007` | `SEM-SEC-001..003` |
| `state` | `NO_EFFECT_FETCH` | `STD-ASYNC-001` | `SEM-STATE-001` |
| `architecture` | `FILE_SIZE_LIMIT`, `NO_CONSOLE_LOG`, `NO_TS_ANY` | `STD-SIZE-001`, `STD-CLEAN-001`, `STD-TS-001` | `SEM-ARCH-001..003` |
| `a11y`, `forms`, `testing` | *(thêm mới ở Task P2-05)* | `A11Y-*` | `SEM-A11Y-*` |

> Mỗi rule giữ **nguyên ID và logic kiểm tra**; chỉ phân tách file theo domain. Trường `canonicalId` phản ánh đúng mã định danh trong 106-Matrix mới, trong khi `docRef` lưu mã `SEM-*` tương thích.

---

## 3. Danh Sách Task Chi Tiết

### P2-01 Tách thư viện dùng chung (`audit/lib`)
- Di chuyển nguyên văn hàm hạ tầng sang `client/scripts/audit/lib/*`; **không đổi logic**.
- Mở rộng parser `exemptions.mjs`: Hỗ trợ chuẩn cú pháp chú thích ngoại lệ doanh nghiệp theo `STD-EXEMPT-001`:
  `{/* rogym-convention-exempt: RULE_ID [until: YYYY-MM-DD] [Lý do kỹ thuật cụ thể] */}`.
- Rule-types: JSDoc:
  ```js
  /**
   * @typedef {Object} Rule
   * @property {string} id
   * @property {string} domain
   * @property {'ERROR'|'WARNING'} severity
   * @property {string} canonicalId - Mã chuẩn 106-Matrix (STD-*, SEM-*, A11Y-*, SEC-*, API-*)
   * @property {string} docRef - Mã alias tương thích ngược (SEM-*)
   * @property {string} description
   * @property {Function} filter
   * @property {Function} [checkLine]
   * @property {Function} [checkFile]
   * @property {string} message
   */
  ```
- Thêm trường `domain`, `canonicalId`, và `docRef` cho **mọi** rule.
- DoD nhỏ: chạy `npm run audit:summary` trước/sau — tổng số vi phạm theo từng rule **giống hệt 100%**.

### P2-02 Di chuyển 19 rule vào `rules/<domain>.mjs`
- Mỗi file export `export const rules = { RULE_ID: {...} }`.
- Orchestrator `cli.mjs` gộp lại và kiểm tra xác thực **không có ID trùng lặp**.

### P2-03 Baseline theo domain & Tự động đồng bộ file tổng hợp
- Tách `client/scripts/audit-baseline.json` $\rightarrow$ `client/scripts/audit/baselines/<domain>.json` theo dữ liệu phân loại từ Task P0-06.
- `--generate-baseline` và `--update-baseline` mặc định áp dụng cho mọi domain; hỗ trợ cờ `--domain=<x>` để cập nhật riêng từng domain.
- **Cơ chế Dual-sync**: Bất cứ khi nào orchestrator đọc hoặc cập nhật baselines, tự động hợp nhất và ghi file `client/scripts/audit-baseline.json` tổng hợp dạng read-only để [audit-conventions.test.ts](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/test/audit-conventions.test.ts) luôn kiểm tra hợp lệ.

### P2-04 CLI orchestrator & Cập nhật `package.json`
- Bổ sung CLI flags:
  - `--domain=a,b`: Quét theo 1 hoặc nhiều domain chỉ định.
  - `--list-rules`: In bảng tra cứu đầy đủ: `Rule ID` · `Domain` · `Canonical ID` · `DocRef` · `Severity`.
  - `--ratchet`: Chế độ Boy Scout rà soát chặt chẽ (chặn lỗi mới, cho phép giảm).
- Giữ nguyên cấu trúc JSON output hiện có, bổ sung thêm thuộc tính `domain`, `canonicalId` và `docRef`.
- Cập nhật `client/package.json` bổ sung các npm scripts chuyên biệt theo domain:
```json
"audit:html": "node scripts/audit-conventions.mjs --domain=html-semantic",
"audit:css": "node scripts/audit-conventions.mjs --domain=css-tokens",
"audit:props": "node scripts/audit-conventions.mjs --domain=react-props",
"audit:a11y": "node scripts/audit-conventions.mjs --domain=a11y",
"audit:forms": "node scripts/audit-conventions.mjs --domain=forms",
"audit:state": "node scripts/audit-conventions.mjs --domain=state",
"audit:testing": "node scripts/audit-conventions.mjs --domain=testing",
"audit:arch": "node scripts/audit-conventions.mjs --domain=architecture",
"audit:security": "node scripts/audit-conventions.mjs --domain=security",
"audit:contrast": "node scripts/audit/contrast-check.mjs",
"audit:rules": "node scripts/audit-conventions.mjs --list-rules"
```

### P2-05 Thêm 14 Rule mới (chế độ **Đo lường**: severity `WARNING`, sinh baseline ban đầu)

| Rule ID | Domain | Mã Canonical (106-Matrix) | Mã DocRef (Alias SEM-*) | Mô Tả Kiểm Tra |
|---|---|:---:|:---:|---|
| `NO_COMPONENT_COLOR_TOKEN` | `css-tokens` | `SEM-TOKEN-004` | `SEM-TOKEN-004` | Khai báo `--rogym-<tone\|session\|…>: #HEX` hoặc bất kỳ `--xxx: #HEX` ngoài `tokens/primitive` |
| `NO_PRIMITIVE_IN_COMPONENT` | `css-tokens` | `SEM-TOKEN-005` | `SEM-TOKEN-005` | `var(--rogym-*)` (primitive) trong `styles/components/*.css` hoặc class `*-rogym-*` primitive trong TSX |
| `NO_RAW_TAILWIND_PALETTE` | `css-tokens` | `SEM-TOKEN-006` | `SEM-TOKEN-006` | `bg/text/border/ring/fill/stroke-(red\|green\|…)(-nnn)?` và `bg-white/black` trong TSX |
| `NO_OPACITY_MODIFIER_ON_PRIMITIVE` | `css-tokens` | `SEM-TOKEN-007` | `SEM-TOKEN-007` | `bg-rogym-*/nn` trên primitive token |
| `NO_DARK_VARIANT_COLOR` | `css-tokens` | `SEM-TOKEN-009` | `SEM-TOKEN-009` | Tiện ích màu đi kèm variant `dark:` |
| `PROPS_NO_COLOR_PROP` | `react-props` | `SEM-PROPS-002` | `SEM-PROPS-002` | Prop tên `color\|bgColor\|textColor\|bg` kiểu string-màu trên component trong `components/ui` |
| `PROPS_TONE_ENUM` | `react-props` | `SEM-PROPS-003` | `SEM-PROPS-003` | Union `tone` chứa giá trị ngoài chuẩn {success,warning,danger,info,neutral,accent} (bắt `error`) |
| `A11Y_ICON_BUTTON_LABEL` | `a11y` | `A11Y-008` | `SEM-A11Y-004` | `<Button>` chỉ chứa `<Icon/>` mà thiếu `aria-label` |
| `A11Y_IMG_ALT` | `a11y` | `A11Y-005` | `SEM-A11Y-005` | Thẻ `<img>` thiếu thuộc tính `alt` |
| `A11Y_OUTLINE_NONE` | `a11y` | `A11Y-007` | `SEM-A11Y-006` | `outline: none` hoặc `outline-none` không kèm `focus-visible:` |
| `A11Y_REDUCED_MOTION` | `a11y` | `A11Y-010` | `SEM-A11Y-008` | `animation:` hoặc `@keyframes` trong CSS mà thiếu `@media (prefers-reduced-motion)` |
| `A11Y_HEADING_ORDER` | `a11y` | `A11Y-004` | `SEM-A11Y-002` | Nhiều thẻ `<h1>` hoặc nhảy cấp thẻ heading trong một trang (checkFile) |
| `FORMS_LABEL_ASSOC` | `forms` | `A11Y-006` | `SEM-A11Y-007` | `<Input/Select/Textarea>` ngoài `<FormField>` mà không có `aria-label`/`aria-labelledby` |
| `EXEMPTION_EXPIRED` | `architecture` | `SEM-GOV-001` | `SEM-GOV-001` | Comment exemption có `until: YYYY-MM-DD` đã quá hạn so với ngày quét hiện tại |

> Ghi chú: Toàn bộ 14 rule mới hoạt động ở cấp độ `WARNING`. Sau khi kích hoạt, chạy `--update-baseline` để ghi nhận số liệu đo đạc ban đầu vào `audit/baselines/<domain>.json`. Không làm fail `--strict`.

### P2-06 Sửa `HEX_COLOR_ONLY_IN_CSS` cho hợp D1/D6
- Mới: HEX 6/8 chữ số **bắt buộc** trong lớp primitive (`tokens/primitive.css`).
- Tại lớp semantic (`tokens/semantic*.css`): **Cho phép** `color-mix(in srgb, var(--primitive) N%, transparent)` và `var()`.
- Ngoài hai file trên: Vẫn cấm tuyệt đối `rgb/rgba/hsl/hsla/color-mix` và mã màu 3-digit shorthand.
- Chuẩn bị sẵn cấu hình bộ lọc đường dẫn (paths filter); khi thư mục `tokens/` chưa tồn tại thì áp dụng kiểm tra nghiêm ngặt như cũ.

### P2-07 Bộ Kiểm Thử Audit Test Suite
1. **[NEW]** `client/scripts/audit/__tests__/rules.test.mjs` (Vitest):
   - Kiểm thử từng rule: tối thiểu 2 fixture PASS, 2 fixture FAIL và 1 trường hợp exemption hợp lệ.
   - Kiểm thử orchestrator: Đảm bảo 100% rule có `domain`, `canonicalId`, và `docRef` hợp lệ; không có ID trùng lặp; `--list-rules` xuất đủ 33 rules (19 cũ + 14 mới).
2. **[MODIFY]** [client/src/test/audit-conventions.test.ts](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/test/audit-conventions.test.ts):
   - Cập nhật test để kiểm tra cả tính toàn vẹn của thư mục `audit/baselines/` và tính tương thích của shim `scripts/audit-conventions.mjs`.

### P2-08 Engine `audit:contrast` (Khung tính toán WCAG AA)
- Tạo file: **[NEW]** `client/scripts/audit/contrast-check.mjs`.
- Đọc danh sách cặp (fg, bg) từ `client/src/styles/contrast-pairs.json` (sẽ tạo ở Phase 4), tính tỉ lệ tương phản theo công thức WCAG 2.1 (Relative Luminance sRGB), xử lý màu alpha bằng phương pháp alpha composite lên màu nền.
- Ngưỡng đạt: Tối thiểu 4.5:1 cho text thường, 3.0:1 cho text lớn / UI components (`A11Y-001` / `SEM-A11Y-010`).
- Viết unit test trong `rules.test.mjs` với các cặp mẫu chuẩn (trắng/đen = 21:1, xám `#777` trên trắng ≈ 4.48:1 $\rightarrow$ fail).

### P2-09 Đồng bộ hóa [Appendix B](./appendix-b-audit-rule-map.md) & [verify-docs-integrity.mjs](../../client/scripts/verify-docs-integrity.mjs)
- Cập nhật Appendix B phản ánh chính xác 33 static rules (gồm `canonicalId` và `docRef`).
- Xác nhận lệnh `node client/scripts/verify-docs-integrity.mjs` đạt exit code 0 không có warning nào.

---

## 4. Definition of Done
- [ ] Chạy `npm run audit:summary` trước và sau refactor cho **kết quả 19 rule cũ trùng khớp 100%**.
- [ ] Toàn bộ các lệnh CLI cũ (`audit`, `audit:strict`, `audit:baseline`, `--format=json`) hoạt động hoàn toàn bình thường.
- [ ] 14 rule mới hoạt động ở chế độ đo, đã sinh baseline theo domain và **không làm fail** `audit:strict`.
- [ ] File tổng hợp `client/scripts/audit-baseline.json` được tự động đồng bộ hóa.
- [ ] Bộ test [audit-conventions.test.ts](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/test/audit-conventions.test.ts) và `rules.test.mjs` pass 100%.
- [ ] Engine `audit:contrast` có unit test độc lập kiểm tra thuật toán luminance.
- [ ] Đạt 12 Tiêu chí Vàng DoD từ Chuyên đề 07/Quick Reference.
- [ ] `npm run type-check && npm run lint && npm test && npm run build && npm run audit:strict` đều xanh.

---

## 5. Verify
```bash
cd client
# 1. So sánh đối chứng 19 rule cũ
npm run audit:summary > before.txt
npm run audit:summary > after.txt
# (Xác nhận diff của 19 rule cũ = 0)

# 2. Kiểm tra danh sách rules và unit test audit
npm run audit:rules
npx vitest run scripts/audit
npx vitest run src/test/audit-conventions.test.ts

# 3. Kiểm tra toàn diện hệ thống
node scripts/verify-docs-integrity.mjs
npm run type-check && npm run lint && npm test && npm run build && npm run audit:strict
```

---

## 6. Rollback
`audit-conventions.mjs` đóng vai trò shim tương thích. Nếu có sự cố:
1. Revert commit của Phase 2: `git revert HEAD`.
2. Khôi phục lại file gốc: `git checkout HEAD~1 -- client/scripts/audit-conventions.mjs client/scripts/audit-baseline.json client/package.json`.
3. Xóa thư mục mới: `git clean -fd client/scripts/audit/`.

---

## 7. Rủi ro & Biện Pháp Giảm Thiểu
| Rủi ro | Giảm thiểu |
|---|---|
| Làm lệch kết quả quét của 19 rule cũ trong quá trình tách module | Bắt buộc đối chiếu `audit:summary` trước và sau tách file; diff phải bằng 0 |
| 14 rule mới sinh ra false-positive làm nhiễu tiến độ | Giữ rule mới ở cấp độ WARNING và sinh baseline riêng theo domain; rà soát mẫu tối thiểu 20 vi phạm trước khi khóa |
| Xung đột ký tự phân cách đường dẫn Windows (`\`) và POSIX (`/`) | Chuẩn hóa toàn bộ đường dẫn qua `rel.replaceAll('\\', '/')` tại `files.mjs` |
| Gãy các test suite hiện hữu đang đọc `audit-baseline.json` | Duy trì cơ chế Dual-sync tự động ghi file tổng hợp `audit-baseline.json` |

---

## 8. Gate Review (người dùng)
Duyệt theo **5 Tiêu chí Gate Review chuẩn mở rộng**:
1. *Clean tree*: `git status` sạch, 0 debug log (`STD-CLEAN-001`).
2. *Type & Build*: `type-check` & `build` pass 100%, Initial JS Bundle $\le 180\text{KB}$ (`PERF-002`).
3. *Test & Oracle*: `test` pass 100% (gồm test audit mới).
4. *Audit*: `audit:strict` pass (0 hồi quy so với baseline).
5. *12 DoD & Visual Smoke*: Kiểm tra đối chứng kết quả `audit:summary` và danh sách 14 rule mới được người dùng duyệt.
Sau khi Gate 2 được duyệt: Người dùng tự commit và bắt đầu chuyển sang Phase 3.

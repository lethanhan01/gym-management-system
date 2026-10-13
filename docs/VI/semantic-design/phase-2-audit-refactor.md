# Phase 2 — Refactor Hệ Audit Theo Domain

> Mục tiêu: tách `scripts/audit-conventions.mjs` (≈38KB, 19 rule, 1 baseline chung) thành **orchestrator + module theo domain**, bổ sung 14 rule semantic mới ở chế độ *đo* (mức WARNING, chưa chặn cứng), xây dựng engine `audit:contrast`, và bảo đảm tương thích ngược 100%.
> Rủi ro: Trung bình (tái cấu trúc công cụ gate) · Đổi UI: Không · Phụ thuộc: Phase 0 (P0-06 - phân loại exemption), Phase 1 (hệ thống `docRef` `SEM-*`).

## 1. Hiện trạng cần bảo toàn (đã khảo sát)
- Cấu trúc rule: `RULES[ID] = { severity: 'ERROR'|'WARNING', description, filter(relPath), checkLine(line, idx, maskedLines, isExempt) | checkFile(masked, rel, rawLines, isExempt), message }`.
- 19 rule hiện có: 6 ERROR (`HEX_COLOR_ONLY_IN_CSS`, `NO_RAW_INTERACTIVE_ELEMENTS`, `NO_DANGEROUS_HTML`, `NO_UNSAFE_TARGET_BLANK`, `FORWARD_REF_NAME`, `NO_RAW_COLORS_IN_JSX`) + 13 WARNING.
- Baseline hiện có: `client/scripts/audit-baseline.json`: `{ "<file>": { "<RULE>": <count> } }`.
- Test tự động hiện có: [audit-conventions.test.ts](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/test/audit-conventions.test.ts) kiểm tra trực tiếp file `scripts/audit-baseline.json`, chuỗi output của `--help` và `--strict`. **Bắt buộc phải giữ tương thích hoặc cập nhật test đồng bộ**.
- CLI hiện có (**phải giữ tương thích 100%**): `--help --strict --summary --errors-only --generate-baseline --update-baseline --format=json --path= --rule=`; npm: `audit`, `audit:summary`, `audit:strict`, `audit:baseline`, `audit:update-baseline`.
- Hạ tầng dùng chung: `maskFileContent` (che comment/string/JSX text), `parseExemptions`/`isExempt`, `isTestFile`, `getTagBlock`, `isInsideUseEffect`.
- ⚠️ **Xung đột kiến trúc với D1/D6**: rule `HEX_COLOR_ONLY_IN_CSS` hiện **cấm `color-mix(`**, `rgb/rgba/hsl`. Kiến trúc mới cần `color-mix` ở lớp semantic tokens. Rule phải được sửa ở task P2-06.

## 2. Cấu trúc đích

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
      exemptions.mjs                 ← Exemption parsing (hỗ trợ cú pháp until: YYYY-MM-DD)
      baseline.mjs                   ← Đọc/ghi domain baselines & đồng bộ file tổng hợp
      report.mjs                     ← Formatter (text, json, summary, errors-only)
      rule-types.mjs                 ← JSDoc Rule typedef & contract
    rules/
      html-semantic.mjs              ← Domain: html-semantic (3 rules cũ)
      css-tokens.mjs                 ← Domain: css-tokens (5 rules cũ + 5 rules mới)
      react-props.mjs                ← Domain: react-props (4 rules cũ + 2 rules mới)
      a11y.mjs                       ← Domain: a11y (5 rules mới)
      forms.mjs                      ← Domain: forms (1 rule mới)
      state.mjs                      ← Domain: state (1 rule cũ)
      testing.mjs                    ← Domain: testing (dự trữ cho P7)
      architecture.mjs               ← Domain: architecture (3 rules cũ + 1 rule mới EXEMPTION_EXPIRED)
      security.mjs                   ← Domain: security (3 rules cũ)
    contrast-check.mjs               ← WCAG AA trên cặp semantic token
    measure-styles.mjs               ← Đo đạc styles (từ Phase 0)
    baselines/                       ← Thư mục baseline snapshot chia theo từng domain
      html-semantic.json
      css-tokens.json
      react-props.json
      a11y.json
      forms.json
      state.json
      architecture.json
      security.json
```

### Ánh xạ 19 rule hiện có → domain
| Domain | Rule hiện có |
|---|---|
| `html-semantic` | `NO_RAW_INTERACTIVE_ELEMENTS`, `NO_NONSEMANTIC_TAGS`, `SEMANTIC_CLICK` |
| `css-tokens` | `HEX_COLOR_ONLY_IN_CSS`, `NO_RAW_COLORS_IN_JSX`, `NO_INLINE_STYLE`, `NO_MAGIC_Z_INDEX`, `NO_MAGIC_DIMENSIONS` |
| `react-props` | `FORWARD_REF_NAME`, `NO_UNSTABLE_KEY`, `NO_FALSY_LEAKAGE`, `NO_RAW_SVG_IN_JSX` |
| `security` | `NO_DANGEROUS_HTML`, `NO_UNSAFE_TARGET_BLANK`, `NO_HARDCODED_API_URL` |
| `state` | `NO_EFFECT_FETCH` |
| `architecture` | `FILE_SIZE_LIMIT`, `NO_CONSOLE_LOG`, `NO_TS_ANY` |
| `a11y`, `forms`, `testing` | (thêm mới ở Task P2-05) |

> Mỗi rule giữ **nguyên ID và hành vi logic**; chỉ phân tách file theo domain. ID gốc tiếp tục xuất hiện trong baseline để không làm gián đoạn số liệu.

## 3. Task chi tiết

### P2-01 Tách thư viện dùng chung (`audit/lib`)
- Di chuyển nguyên văn hàm hạ tầng sang `client/scripts/audit/lib/*`; **không đổi logic**.
- Mở rộng parser `exemptions.mjs`: Hỗ trợ cú pháp ghi chú ngày hết hạn tùy chọn:
  `{/* rogym-convention-exempt: RULE_ID [until: YYYY-MM-DD] [Lý do kỹ thuật cụ thể] */}`.
- Rule-types: JSDoc `@typedef Rule { id, domain, severity, docRef, description, filter, checkLine?, checkFile?, message }`.
- Thêm trường `domain` và `docRef` (ID `SEM-*` từ Phase 1) cho **mọi** rule.
- DoD nhỏ: chạy `npm run audit:summary` trước/sau — tổng số vi phạm theo từng rule **giống hệt 100%**.

### P2-02 Di chuyển 19 rule vào `rules/<domain>.mjs`
- Mỗi file export `export const rules = { RULE_ID: {...} }`.
- Orchestrator `cli.mjs` gộp lại và kiểm tra xác thực **không có ID trùng lặp**.

### P2-03 Baseline theo domain & Tự động đồng bộ file tổng hợp
- Tách `client/scripts/audit-baseline.json` → `client/scripts/audit/baselines/<domain>.json` theo dữ liệu phân loại từ Task P0-06.
- `--generate-baseline` và `--update-baseline` mặc định áp dụng cho mọi domain; hỗ trợ cờ `--domain=<x>` để cập nhật riêng từng domain.
- **Cơ chế Dual-sync**: Bất cứ khi nào orchestrator đọc hoặc cập nhật baselines, tự động hợp nhất và ghi file `client/scripts/audit-baseline.json` tổng hợp dạng read-only để [audit-conventions.test.ts](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/test/audit-conventions.test.ts) luôn kiểm tra hợp lệ.

### P2-04 CLI orchestrator & Cập nhật `package.json`
- Bổ sung CLI flags:
  - `--domain=a,b`: Quét theo 1 hoặc nhiều domain chỉ định.
  - `--list-rules`: In bảng tra cứu ID · Domain · Severity · docRef.
  - `--ratchet`: Chế độ Boy Scout rà soát chặt chẽ (chặn lỗi mới, cho phép giảm).
- Giữ nguyên cấu trúc JSON output hiện có, bổ sung thêm thuộc tính `domain` và `docRef`.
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
| Rule ID | Domain | Mô tả kiểm tra | `docRef` |
|---|---|---|---|
| `NO_COMPONENT_COLOR_TOKEN` | css-tokens | Khai báo `--rogym-<tone\|session\|…>: #HEX` hoặc bất kỳ `--xxx: #HEX` ngoài `tokens/primitive` | SEM-TOKEN-004 |
| `NO_PRIMITIVE_IN_COMPONENT` | css-tokens | `var(--rogym-*)` (primitive) trong `styles/components/*.css` hoặc class `*-rogym-*` primitive trong TSX | SEM-TOKEN-005 |
| `NO_RAW_TAILWIND_PALETTE` | css-tokens | `bg/text/border/ring/fill/stroke-(red\|green\|…)(-nnn)?` và `bg-white/black` trong TSX | SEM-TOKEN-006 |
| `NO_OPACITY_MODIFIER_ON_PRIMITIVE` | css-tokens | `bg-rogym-*/nn` trên primitive token | SEM-TOKEN-007 |
| `NO_DARK_VARIANT_COLOR` | css-tokens | Tiện ích màu đi kèm variant `dark:` | SEM-TOKEN-009 |
| `PROPS_NO_COLOR_PROP` | react-props | Prop tên `color\|bgColor\|textColor\|bg` kiểu string-màu trên component trong `components/ui` | SEM-PROPS-002 |
| `PROPS_TONE_ENUM` | react-props | Union `tone` chứa giá trị ngoài chuẩn {success,warning,danger,info,neutral,accent,muted} (bắt `error`) | SEM-PROPS-003 |
| `A11Y_ICON_BUTTON_LABEL` | a11y | `<Button>` chỉ chứa `<Icon/>` mà thiếu `aria-label` | SEM-A11Y-004 |
| `A11Y_IMG_ALT` | a11y | Thẻ `<img>` thiếu thuộc tính `alt` | SEM-A11Y-005 |
| `A11Y_OUTLINE_NONE` | a11y | `outline: none` hoặc `outline-none` không kèm `focus-visible:` | SEM-A11Y-006 |
| `A11Y_REDUCED_MOTION` | a11y | `animation:` hoặc `@keyframes` trong CSS mà thiếu `@media (prefers-reduced-motion)` | SEM-A11Y-008 |
| `A11Y_HEADING_ORDER` | a11y | Nhiều thẻ `<h1>` hoặc nhảy cấp thẻ heading trong một trang (checkFile) | SEM-A11Y-002 |
| `FORMS_LABEL_ASSOC` | forms | `<Input/Select/Textarea>` ngoài `<FormField>` mà không có `aria-label`/`aria-labelledby` | SEM-A11Y-007 |
| `EXEMPTION_EXPIRED` | architecture | Comment exemption có `until: YYYY-MM-DD` đã quá hạn so với ngày quét hiện tại | SEM-GOV-001 |

> Ghi chú: Toàn bộ 14 rule mới hoạt động ở cấp độ `WARNING`. Sau khi kích hoạt, chạy `--update-baseline` để ghi nhận số liệu đo đạc ban đầu vào `audit/baselines/<domain>.json`. Không làm fail `--strict`.

### P2-06 Sửa `HEX_COLOR_ONLY_IN_CSS` cho hợp D1/D6
- Mới: HEX 6/8 chữ số **bắt buộc** trong lớp primitive (`tokens/primitive.css`).
- Tại lớp semantic (`tokens/semantic*.css`): **Cho phép** `color-mix(in srgb, var(--primitive) N%, transparent)` và `var()`.
- Ngoài hai file trên: Vẫn cấm tuyệt đối `rgb/rgba/hsl/hsla/color-mix` và mã màu 3-digit shorthand.
- Chuẩn bị sẵn cấu hình bộ lọc đường dẫn (paths filter); khi thư mục `tokens/` chưa tồn tại thì áp dụng kiểm tra nghiêm ngặt như cũ.

### P2-07 Bộ Kiểm Thử Audit Test Suite
1. **[NEW]** `client/scripts/audit/__tests__/rules.test.mjs` (Vitest):
   - Kiểm thử từng rule: tối thiểu 2 fixture PASS, 2 fixture FAIL và 1 trường hợp exemption hợp lệ.
   - Kiểm thử orchestrator: Đảm bảo 100% rule có `domain` và `docRef` hợp lệ; không có ID trùng lặp; `--list-rules` xuất đủ 33 rules (19 cũ + 14 mới).
2. **[MODIFY]** [client/src/test/audit-conventions.test.ts](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/test/audit-conventions.test.ts):
   - Cập nhật test để kiểm tra cả tính toàn vẹn của thư mục `audit/baselines/` và tính tương thích của shim `scripts/audit-conventions.mjs`.

### P2-08 Engine `audit:contrast` (Khung tính toán WCAG AA)
- Tạo file: **[NEW]** `client/scripts/audit/contrast-check.mjs`.
- Đọc danh sách cặp (fg, bg) từ `client/src/styles/contrast-pairs.json` (sẽ tạo ở Phase 4), tính tỉ lệ tương phản theo công thức WCAG 2.1 (Relative Luminance sRGB), xử lý màu alpha bằng phương pháp alpha composite lên màu nền.
- Ngưỡng đạt: Tối thiểu 4.5:1 cho text thường, 3.0:1 cho text lớn / UI components.
- Viết unit test trong `rules.test.mjs` với các cặp mẫu chuẩn (trắng/đen = 21:1, xám `#777` trên trắng ≈ 4.48:1 → fail).

### P2-09 Đồng bộ hóa [Appendix B](./appendix-b-audit-rule-map.md) & [verify-docs-integrity.mjs](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/scripts/verify-docs-integrity.mjs)
- Cập nhật Appendix B phản ánh chính xác 14 rule mới (bao gồm `EXEMPTION_EXPIRED`).
- Cập nhật `verify-docs-integrity.mjs`: Xác thực rằng mọi `docRef` trong các rule audit đều tồn tại trong docs 08/09.

## 4. Definition of Done
- [ ] Chạy `npm run audit:summary` trước và sau refactor cho **kết quả 19 rule cũ trùng khớp 100%**.
- [ ] Toàn bộ các lệnh CLI cũ (`audit`, `audit:strict`, `audit:baseline`, `--format=json`) hoạt động hoàn toàn bình thường.
- [ ] 14 rule mới hoạt động ở chế độ đo, đã sinh baseline theo domain và **không làm fail** `audit:strict`.
- [ ] File tổng hợp `client/scripts/audit-baseline.json` được tự động đồng bộ hóa.
- [ ] Bộ test [audit-conventions.test.ts](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/test/audit-conventions.test.ts) và `rules.test.mjs` pass 100%.
- [ ] Engine `audit:contrast` có unit test độc lập kiểm tra thuật toán luminance.
- [ ] `npm run type-check && npm run lint && npm test && npm run build && npm run audit:strict` đều xanh.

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

## 6. Rollback
`audit-conventions.mjs` đóng vai trò shim tương thích. Nếu có sự cố:
1. Revert commit của Phase 2: `git revert HEAD`.
2. Khôi phục lại file gốc: `git checkout HEAD~1 -- client/scripts/audit-conventions.mjs client/scripts/audit-baseline.json client/package.json`.
3. Xóa thư mục mới: `git clean -fd client/scripts/audit/`.

## 7. Rủi ro
| Rủi ro | Giảm thiểu |
|---|---|
| Làm lệch kết quả quét của 19 rule cũ trong quá trình tách module | Bắt buộc đối chiếu `audit:summary` trước và sau tách file; diff phải bằng 0 |
| 14 rule mới sinh ra false-positive làm nhiễu tiến độ | Giữ rule mới ở cấp độ WARNING và sinh baseline riêng theo domain; rà soát mẫu tối thiểu 20 vi phạm trước khi khóa |
| Xung đột ký tự phân cách đường dẫn Windows (`\`) và POSIX (`/`) | Chuẩn hóa toàn bộ đường dẫn qua `rel.replaceAll('\\', '/')` tại `files.mjs` |
| Gãy các test suite hiện hữu đang đọc `audit-baseline.json` | Duy trì cơ chế Dual-sync tự động ghi file tổng hợp `audit-baseline.json` |

## 8. Gate Review (người dùng)
Duyệt theo 5 Tiêu chí Gate Review chuẩn:
1. Working tree sạch sẽ.
2. `type-check` & `build` pass 100%.
3. `test` pass 100% (gồm test audit mới).
4. `audit:strict` pass (0 hồi quy so với baseline).
5. Kiểm tra đối chứng kết quả `audit:summary` và danh sách 14 rule mới được người dùng duyệt.
Sau khi Gate 2 được duyệt: Người dùng tự commit và bắt đầu chuyển sang Phase 3.


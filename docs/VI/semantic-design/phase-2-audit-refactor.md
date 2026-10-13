# Phase 2 — Refactor Hệ Audit Theo Domain

> Mục tiêu: tách `scripts/audit-conventions.mjs` (≈38KB, 19 rule, 1 baseline chung) thành **orchestrator + module theo domain**, bổ sung rule semantic mới ở chế độ *đo* (chưa chặn), thêm `audit:contrast`.
> Rủi ro: Trung bình (đổi công cụ gate) · Đổi UI: Không · Phụ thuộc: Phase 0 (P0-06), nên sau Phase 1 để có `docRef`.

## 1. Hiện trạng cần bảo toàn (đã khảo sát)
- Cấu trúc rule: `RULES[ID] = { severity: 'ERROR'|'WARNING', description, filter(relPath), checkLine(line, idx, maskedLines, isExempt) | checkFile(masked, rel, rawLines, isExempt), message }`.
- 19 rule: 6 ERROR (`HEX_COLOR_ONLY_IN_CSS`, `NO_RAW_INTERACTIVE_ELEMENTS`, `NO_DANGEROUS_HTML`, `NO_UNSAFE_TARGET_BLANK`, `FORWARD_REF_NAME`, `NO_RAW_COLORS_IN_JSX`) + 13 WARNING.
- Baseline `scripts/audit-baseline.json`: `{ "<file>": { "<RULE>": <count> } }`.
- CLI hiện có (**phải giữ tương thích**): `--help --strict --summary --errors-only --generate-baseline --update-baseline --format=json --path= --rule=`; npm: `audit`, `audit:summary`, `audit:strict`, `audit:baseline`, `audit:update-baseline`.
- Hạ tầng dùng chung: `maskFileContent` (che comment/string), `parseExemptions`/`isExempt`, `isTestFile`, `getTagBlock`, `isInsideUseEffect`.
- ⚠️ **Xung đột với D1/D6**: rule `HEX_COLOR_ONLY_IN_CSS` hiện **cấm `color-mix(`**, `rgb/rgba/hsl`. Kiến trúc mới cần `color-mix` ở lớp semantic. Rule phải được sửa ở task P2-06.

## 2. Cấu trúc đích

```
client/scripts/
  audit-conventions.mjs              ← shim mỏng: import ./audit/cli.mjs (giữ lệnh cũ)
  audit/
    cli.mjs                          ← orchestrator: parse args, chọn domain, in báo cáo
    lib/
      args.mjs  files.mjs  mask.mjs  exemptions.mjs
      baseline.mjs  report.mjs  rule-types.mjs
    rules/
      html-semantic.mjs  css-tokens.mjs  react-props.mjs  a11y.mjs
      forms.mjs  state.mjs  testing.mjs  architecture.mjs  security.mjs
    contrast-check.mjs               ← WCAG AA trên cặp semantic token
    measure-styles.mjs               ← (từ Phase 0)
    baselines/<domain>.json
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
| `a11y`, `forms`, `testing` | (chưa có rule — thêm mới ở dưới) |

> Mỗi rule giữ **nguyên ID và hành vi**; chỉ di chuyển file. ID gốc tiếp tục xuất hiện trong baseline để không phải generate lại số liệu.

## 3. Task chi tiết

### P2-01 Tách thư viện dùng chung (`audit/lib`)
- Di chuyển nguyên văn hàm hạ tầng sang `lib/*`; **không đổi logic**. Rule-types: JSDoc `@typedef Rule { id, domain, severity, docRef, description, filter, checkLine?, checkFile?, message }`.
- Thêm trường `domain` và `docRef` (ID `SEM-*` hoặc mục doc cũ, vd. `03 §Semantic HTML`) cho **mọi** rule.
- DoD nhỏ: chạy `npm run audit:summary` trước/sau — tổng số vi phạm theo từng rule **giống hệt**.

### P2-02 Di chuyển 19 rule vào `rules/<domain>.mjs`
- Mỗi file export `export const rules = { RULE_ID: {...} }`. Orchestrator gộp lại và kiểm tra **ID không trùng**.

### P2-03 Baseline theo domain
- Tách `audit-baseline.json` → `audit/baselines/<domain>.json` theo bảng ánh xạ (script tách một lần, giữ nguyên số đếm).
- `--generate-baseline`/`--update-baseline` mặc định áp dụng mọi domain; `--domain=<x>` chỉ domain đó.
- Giữ `scripts/audit-baseline.json` dưới dạng *file tổng hợp tạm thời read-only* nếu có tool khác đọc (kiểm `grep audit-baseline` trước; nếu không ai đọc, xóa).

### P2-04 CLI orchestrator
- Thêm: `--domain=a, b` (nhiều giá trị), `--list-rules` (in bảng ID · domain · severity · docRef), `--ratchet` (fail nếu **bất kỳ** số đếm tăng so với baseline, cho phép giảm; hành vi `--strict` hiện tại giữ nguyên).
- Giữ nguyên format JSON hiện có, **thêm** trường `domain`, `docRef` (không đổi/đổi tên trường cũ).
- npm scripts (thêm, không bỏ cái cũ):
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

### P2-05 Rule mới (chế độ **đo**: severity `WARNING`, baseline = số hiện tại; chuyển ERROR ở Phase 8)
| Rule ID | Domain | Phát hiện | `docRef` |
|---|---|---|---|
| `NO_COMPONENT_COLOR_TOKEN` | css-tokens | Khai báo `--rogym-<tone\|session\|…>: #HEX` hoặc bất kỳ `--xxx: #HEX` ngoài `tokens/primitive` | SEM-TOKEN-004 |
| `NO_PRIMITIVE_IN_COMPONENT` | css-tokens | `var(--rogym-*)` (primitive) trong `styles/components/*.css` hoặc class `*-rogym-*` primitive trong TSX | SEM-TOKEN-005 |
| `NO_RAW_TAILWIND_PALETTE` | css-tokens | `bg/text/border/ring/fill/stroke-(red\|green\|…)(-nnn)?` và `bg-white/black` trong TSX (ngoại lệ có danh sách trắng) | SEM-TOKEN-006 |
| `NO_OPACITY_MODIFIER_ON_PRIMITIVE` | css-tokens | `bg-rogym-*/nn` | SEM-TOKEN-007 |
| `NO_DARK_VARIANT_COLOR` | css-tokens | `dark:` đi với tiện ích màu | SEM-TOKEN-009 |
| `PROPS_NO_COLOR_PROP` | react-props | Prop tên `color\|bgColor\|textColor\|bg` kiểu string-màu trên component trong `components/ui` | SEM-PROPS-002 |
| `PROPS_TONE_ENUM` | react-props | Union `tone` chứa giá trị ngoài {success,warning,danger,info,neutral,accent,muted} (bắt `error`) | SEM-PROPS-003 |
| `A11Y_ICON_BUTTON_LABEL` | a11y | `<Button>` chỉ chứa `<Icon/>` mà thiếu `aria-label` | SEM-A11Y-004 |
| `A11Y_IMG_ALT` | a11y | `<img>` thiếu `alt` | SEM-A11Y-005 |
| `A11Y_OUTLINE_NONE` | a11y | `outline: none`/`outline-none` không kèm `focus-visible:` | SEM-A11Y-006 |
| `A11Y_REDUCED_MOTION` | a11y | `animation:`/`@keyframes` trong CSS mà file chưa có `prefers-reduced-motion` | SEM-A11Y-008 |
| `A11Y_HEADING_ORDER` | a11y | Nhiều `<h1>`/nhảy cấp trong một page (checkFile, heuristic) | SEM-A11Y-002 |
| `FORMS_LABEL_ASSOC` | forms | `<Input/Select/Textarea>` ngoài `<FormField>` mà không có `aria-label`/`aria-labelledby` | SEM-A11Y-007 |

> Ghi chú: số rule/regex là **đề xuất ban đầu**; mỗi rule cần fixture test (P2-07). Rule heuristic (heading order) được phép có `known-false-positive` exemption.

### P2-06 Sửa `HEX_COLOR_ONLY_IN_CSS` cho hợp D1/D6
- Mới: HEX 6/8 chữ số **bắt buộc** trong lớp primitive. Tại lớp semantic (`tokens/semantic*.css`) **cho phép** `color-mix(in srgb, var(--primitive) N%, transparent)` và `var()`; ngoài hai file đó vẫn cấm `rgb/rgba/hsl/color-mix` và shorthand 3 chữ số.
- Triển khai bằng `filter`/`checkLine` đọc đường dẫn: `src/styles/tokens/primitive.css` và `semantic*.css` được miễn từng mệnh đề tương ứng.
- Lưu ý: thư mục `tokens/` chỉ tồn tại sau Phase 4 → ở Phase 2 chỉ **chuẩn bị** cấu hình (danh sách đường dẫn miễn trừ rỗng), đảm bảo hành vi hiện tại không đổi.

### P2-07 Test cho audit
- **[NEW]** `client/scripts/audit/__tests__/rules.test.mjs` (Vitest, chạy bằng `vitest run scripts/audit`; cập nhật `vitest.config` include nếu cần).
- Mỗi rule: ≥ 2 fixture **pass** + ≥ 2 **fail** (chuỗi nguồn), 1 trường hợp exemption.
- Test orchestrator: ID không trùng; mọi rule có `domain` + `docRef`; `--list-rules` ra đủ 19 + mới.

### P2-08 `audit:contrast` (khung)
- `contrast-check.mjs`: đọc danh sách cặp (fg, bg) từ `client/src/styles/contrast-pairs.json` (tạo ở Phase 4), tính tỉ lệ WCAG 2.x (luminance sRGB), xử lý alpha bằng composite lên nền; exit ≠ 0 nếu < ngưỡng (text 4.5, UI/large 3.0).
- Phase 2 chỉ làm engine + unit test với cặp mẫu (trắng/đen = 21, #777 trên trắng ≈ 4.48 → fail 4.5); chưa có dữ liệu thật.

### P2-09 Cập nhật `docs/VI/semantic-design/appendix-b-audit-rule-map.md` và `verify-docs-integrity.mjs`
- `verify-docs-integrity` thêm: mọi `docRef` dạng `SEM-*` trong rules phải tồn tại ở `docs/08|09`; mọi `SEM-*` có trạng thái `Audited/Enforced` phải có ít nhất một rule.

## 4. Definition of Done
- [ ] `npm run audit:summary` (trước/sau tách) cho **số liệu 19 rule trùng khớp** từng file.
- [ ] Lệnh cũ (`audit`, `audit:strict`, `audit:baseline`, `--format=json`) chạy như cũ.
- [ ] `audit:rules` liệt kê rule + domain + docRef; không rule nào thiếu docRef.
- [ ] Rule mới chạy, baseline mới sinh, **không làm fail** `audit:strict`.
- [ ] Test audit xanh; `audit:contrast` engine có unit test.
- [ ] lint/test/build xanh.

## 5. Verify
```
cd client
npm run audit:summary > before.txt   # chạy TRƯỚC khi refactor (lưu tạm ngoài repo)
npm run audit:summary > after.txt    # sau refactor, diff phần 19 rule cũ
npm run audit:rules
npx vitest run scripts/audit
npm run audit:strict
node scripts/verify-docs-integrity.mjs
npm run lint && npm test && npm run build
```

## 6. Rollback
Giữ bản gốc ở nhánh trước commit; vì `audit-conventions.mjs` chỉ thành shim nên `git revert` khôi phục toàn bộ. Không ảnh hưởng runtime app.

## 7. Rủi ro
| Rủi ro | Giảm thiểu |
|---|---|
| Làm lệch kết quả rule cũ khi di chuyển | Diff `audit:summary` trước/sau là điều kiện DoD |
| Rule mới false-positive làm nhiễu | Mới ở mức WARNING + baseline; kiểm mẫu 20 hit thủ công/rule trước khi chốt |
| Windows path (`\`) trong `filter` | Dùng chuẩn hóa `rel.replaceAll('\\','/')` (hiện đã dùng `startsWith('src/…')`, giữ nguyên cách chuẩn hóa) |
| CI/skill khác gọi trực tiếp `audit-conventions.mjs` | Giữ shim cùng đường dẫn; `grep -r "audit-conventions"` trước khi merge |

## 8. Gate Review
Người dùng xem `audit:rules`, so khớp `audit:summary`, duyệt danh sách rule mới (có thể bỏ/sửa rule), commit, chuyển Phase 3.

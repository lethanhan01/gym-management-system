# Appendix B — Rule Audit ↔ ID Tài Liệu

> Trạng thái: `Existing` (rule đã có, Phase 2 chỉ di chuyển) · `New` (thêm ở Phase 2 chế độ đo) · severity đích sau Phase 8. `docRef` mới sẽ có hiệu lực khi doc 08/09 được viết (Phase 1). Rule hiện có chưa có ID `SEM-*` dùng `03 §…` cho tới khi người viết doc gán.

## 1. Rule hiện có (19) → domain

| Rule | Domain | Severity hiện tại | docRef đề xuất |
|---|---|---|---|
| `NO_RAW_INTERACTIVE_ELEMENTS` | html-semantic | ERROR | SEM-HTML-001 |
| `NO_NONSEMANTIC_TAGS` | html-semantic | WARNING | SEM-HTML-002 |
| `SEMANTIC_CLICK` | html-semantic | WARNING | SEM-HTML-003 |
| `HEX_COLOR_ONLY_IN_CSS` | css-tokens | ERROR | SEM-TOKEN-001 (**sửa theo P2-06**) |
| `NO_RAW_COLORS_IN_JSX` | css-tokens | ERROR | SEM-TOKEN-002 |
| `NO_INLINE_STYLE` | css-tokens | WARNING | SEM-TOKEN-003 |
| `NO_MAGIC_Z_INDEX` | css-tokens | WARNING | SEM-TOKEN-010 |
| `NO_MAGIC_DIMENSIONS` | css-tokens | WARNING | SEM-TOKEN-011 |
| `FORWARD_REF_NAME` | react-props | ERROR | SEM-PROPS-010 |
| `NO_UNSTABLE_KEY` | react-props | WARNING | SEM-PROPS-011 |
| `NO_FALSY_LEAKAGE` | react-props | WARNING | SEM-PROPS-012 |
| `NO_RAW_SVG_IN_JSX` | react-props | WARNING | SEM-PROPS-013 |
| `NO_DANGEROUS_HTML` | security | ERROR | 03 §Security |
| `NO_UNSAFE_TARGET_BLANK` | security | ERROR | 03 §Security |
| `NO_HARDCODED_API_URL` | security | WARNING | 03 §Security |
| `NO_EFFECT_FETCH` | state | WARNING | 02 §Server State |
| `FILE_SIZE_LIMIT` | architecture | WARNING | 01 §Structure |
| `NO_CONSOLE_LOG` | architecture | WARNING | 03 §Logging |
| `NO_TS_ANY` | architecture | WARNING | 03 §TypeScript |

## 2. Rule mới (Phase 2, mặc định WARNING/đo; sau Phase 8 → ERROR)

| Rule | Domain | docRef | Phase fix | Severity đích |
|---|---|---|---|---|
| `NO_COMPONENT_COLOR_TOKEN` | css-tokens | SEM-TOKEN-004 | 5 | ERROR |
| `NO_PRIMITIVE_IN_COMPONENT` | css-tokens | SEM-TOKEN-005 | 5 | ERROR |
| `NO_RAW_TAILWIND_PALETTE` | css-tokens | SEM-TOKEN-006 | 5 | ERROR |
| `NO_OPACITY_MODIFIER_ON_PRIMITIVE` | css-tokens | SEM-TOKEN-007 | 5 | ERROR |
| `NO_DARK_VARIANT_COLOR` | css-tokens | SEM-TOKEN-009 | 5 | ERROR |
| `PROPS_NO_COLOR_PROP` | react-props | SEM-PROPS-002 | 6 | ERROR |
| `PROPS_TONE_ENUM` | react-props | SEM-PROPS-003 | 6 | ERROR |
| `A11Y_HEADING_ORDER` | a11y | SEM-A11Y-002 | 7 | ERROR |
| `A11Y_ICON_BUTTON_LABEL` | a11y | SEM-A11Y-004 | 7 | ERROR |
| `A11Y_IMG_ALT` | a11y | SEM-A11Y-005 | 7 | ERROR |
| `A11Y_OUTLINE_NONE` | a11y | SEM-A11Y-006 | 7 | ERROR |
| `FORMS_LABEL_ASSOC` | forms | SEM-A11Y-007 | 7 | ERROR |
| `A11Y_REDUCED_MOTION` | a11y | SEM-A11Y-008 | 7 | ERROR |
| `EXEMPTION_EXPIRED` | architecture | SEM-GOV-001 | 8 | ERROR |
| (script) `audit:contrast` | a11y | SEM-A11Y-010 | 7 | fail ≠ 0 |

## 3. ID tài liệu chưa gắn rule (kiểm bằng review/test, không phải audit tĩnh)
| ID | Nội dung | Kiểm bằng |
|---|---|---|
| SEM-TOKEN-008 | Semantic token có cả mapping dark + light | test `semantic-tokens.test.ts` (P4-07) |
| SEM-PROPS-001 | Enum chung `Tone/Emphasis/Size` từ `lib/variants.ts` | review + test `tone-styles` |
| SEM-PROPS-004 | Component nghiệp vụ đặt tên theo vai trò | review |
| SEM-A11Y-001/003/009/011/012/013 | Landmark, form wiring, touch target, không chỉ bằng màu, dialog, lang | test + checklist |

## 4. Quy tắc đồng bộ doc ↔ rule (do `verify-docs-integrity.mjs` kiểm)
1. Mọi ID `SEM-*` trong docs 08/09 là duy nhất.
2. Mọi `docRef` kiểu `SEM-*` của rule phải tồn tại trong docs.
3. ID trạng thái `Audited/Enforced` phải có ≥ 1 rule (hoặc test được liệt kê ở §3).
4. ID `Enforced` ⇒ rule tương ứng severity `ERROR` (bật ở P8-04).

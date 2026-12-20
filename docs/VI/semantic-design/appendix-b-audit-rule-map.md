# Appendix B — Audit Rule Map & Specification Matrix

> **Mục đích:** Bản đồ ánh xạ toàn diện và chính thức giữa **Mã Định Danh Rule Trong Code Audit** (`client/scripts/audit/rules/*`), **Mã Quy Chuẩn Canonical (106-Matrix)** và **Mã Alias Tương Thích (`SEM-*`)**.
> **Vai trò kiểm chứng:** Đóng vai trò là bảng tham chiếu chuẩn (Ground Truth Contract) cho công cụ tự động `client/scripts/verify-docs-integrity.mjs` kiểm tra chéo tính toàn vẹn giữa code và tài liệu.
> **Quy mô hệ thống:** Quản lý tập trung **33 Rules Kiểm toán Tĩnh (Static Audit Rules)** phân bổ trên **8 Domain Kiến trúc**, **1 Engine Toán học kiểm tra Contrast**, và **9 Quy chuẩn Kiểm thử Tự động (Vitest & vitest-axe)** theo hệ quy chuẩn Frontend Doanh nghiệp v8.0.

---

## 1. Vòng Đời Quy Tắc (Rule Lifecycle & State Machine)

Mọi tiêu chuẩn trong hệ thống Semantic Design đều tuân theo chu trình chuyển trạng thái 4 bước nghiêm ngặt:

```mermaid
stateDiagram-v2
    [*] --> Planned: Phase 1 (Định nghĩa tài liệu docs/*)
    Planned --> Audited: Phase 2 (Tạo rule audit WARNING + Baseline ban đầu)
    Audited --> Ratchet: Phase 4-7 (Chế độ Boy Scout: Lỗi chỉ giảm, cấm tăng)
    Ratchet --> Enforced: Phase 8 (Nâng severity ERROR + Baseline = [] rỗng)
    Enforced --> [*]: CI/CD Chặn Cứng Tuyệt Đối
```

1. **`Planned`**: Quy tắc đã được mô tả chi tiết trong tài liệu nghiệp vụ (`client/docs/*`) nhưng chưa có mã kiểm toán tương ứng.
2. **`Audited`**: Đã có mã rule kiểm toán trong `client/scripts/audit/rules/<domain>.mjs`; hoạt động ở mức `WARNING` để đo đạc và lưu snapshot vi phạm vào `audit/baselines/<domain>.json`.
3. **`Ratchet`**: Cơ chế siết van một chiều (Boy Scout Rule); số lượng vi phạm chỉ được phép giảm dần qua các phase migrate, bất kỳ vi phạm mới nào phát sinh đều làm fail lệnh kiểm tra.
4. **`Enforced`**: Toàn bộ vi phạm đã được giải quyết triệt để về 0; baseline rỗng `[]`; rule chuyển thành `severity: 'error'`; chặn đứng 100% lỗi trong `audit:strict` và GitHub Actions CI.

---

## 2. Bảng Ánh Xạ Toàn Diện 33 Rules Kiểm Toán Tĩnh (Phân Bổ Theo 8 Domain)

Cơ chế **Ánh Xạ Song Song (Canonical 106-Matrix + Legacy SEM-* Alias)** theo Quyết định D17:
- **Mã Canonical (106-Matrix):** Thuộc 9 nhóm tiền tố chuẩn doanh nghiệp (`STD-*`, `SEM-*`, `A11Y-*`, `SEC-*`, `API-*`...) làm mã định danh chính thức trong báo cáo và tài liệu mới.
- **Mã Alias (SEM-*):** Duy trì mã tương thích ngược để đảm bảo an toàn tuyệt đối cho công cụ `verify-docs-integrity.mjs` và các mã kiểm tra hiện hữu.

### 2.1 Domain `html-semantic` (3 Rules — Chuẩn Hóa Thẻ HTML Ngữ Nghĩa)
*Tập tin quản lý:* `client/scripts/audit/rules/html-semantic.mjs` · *Mục tiêu:* Đảm bảo tính ngữ nghĩa của DOM theo Trụ cột S1.

| Rule ID trong Code | Mã Canonical (106-Matrix) | Mã Alias (SEM-*) | Mô Tả Kiểm Tra | Severity Ban Đầu (P0/P2) | Severity Đích (P8) | File SSOT Tham Chiếu |
|---|:---:|:---:|---|:---:|:---:|---|
| `NO_RAW_INTERACTIVE_ELEMENTS` | `SEM-HTML-001` | `SEM-HTML-001` | Cấm sử dụng trực tiếp các thẻ `<button>`, `<a>`, `<form>` thô ngoài thư mục `components/ui` và `shared/`. | `ERROR` | `ERROR` | [`client/docs/08-semantic-design-system.md`](../../client/docs/08-semantic-design-system.md) |
| `NO_NONSEMANTIC_TAGS` | `SEM-HTML-002` | `SEM-HTML-002` | Cấm các thẻ phi ngữ nghĩa `<div>`, `<span>`, `<b>`, `<i>`, `<u>` thiếu comment giải trình lý do kiến trúc. | `WARNING` | `ERROR` | [`client/docs/08-semantic-design-system.md`](../../client/docs/08-semantic-design-system.md) |
| `SEMANTIC_CLICK` | `SEM-HTML-003` | `SEM-HTML-003` | Phần tử non-interactive (`div`, `span`) có sự kiện `onClick` bắt buộc phải có thuộc tính ARIA role tương ứng. | `WARNING` | `ERROR` | [`client/docs/08-semantic-design-system.md`](../../client/docs/08-semantic-design-system.md) |

---

### 2.2 Domain `css-tokens` (10 Rules — Khóa Chặt Token & Bảng Màu)
*Tập tin quản lý:* `client/scripts/audit/rules/css-tokens.mjs` · *Mục tiêu:* Tiêu trừ toàn bộ mã màu thô, component tokens và khóa chặt hệ thống token 2 tầng theo Trụ cột S2.

| Rule ID trong Code | Mã Canonical (106-Matrix) | Mã Alias (SEM-*) | Mô Tả Kiểm Tra | Severity Ban Đầu (P0/P2) | Severity Đích (P8) | File SSOT Tham Chiếu |
|---|:---:|:---:|---|:---:|:---:|---|
| `HEX_COLOR_ONLY_IN_CSS` | `SEM-TOKEN-001` | `SEM-TOKEN-001` | Yêu cầu 100% mã màu trong `primitive.css` là HEX 6/8-digit; cho phép `color-mix` tại `semantic.css`; cấm toàn bộ `rgb/rgba/hsl/hsla/#fff` ngoài vị trí cho phép. *(Cập nhật theo P2-06)* | `ERROR` | `ERROR` | [`client/docs/06-styling-and-design-tokens.md`](../../client/docs/06-styling-and-design-tokens.md) |
| `NO_RAW_COLORS_IN_JSX` | `SEM-TOKEN-002` | `SEM-TOKEN-002` | Cấm hardcode chuỗi mã màu thô (HEX, RGB, RGBA, HSL) trong các thuộc tính hoặc chuỗi của JSX/TSX. | `ERROR` | `ERROR` | [`client/docs/08-semantic-design-system.md`](../../client/docs/08-semantic-design-system.md) |
| `NO_INLINE_STYLE` | `SEM-TOKEN-003` | `SEM-TOKEN-003` | Cấm sử dụng `style={{...}}` inline trong JSX/TSX (ngoại trừ trường hợp gán biến CSS dynamic tone đã được duyệt). | `WARNING` | `ERROR` | [`client/docs/08-semantic-design-system.md`](../../client/docs/08-semantic-design-system.md) |
| `NO_COMPONENT_COLOR_TOKEN` | `SEM-TOKEN-004` | `SEM-TOKEN-004` | Cấm khai báo token màu cục bộ `--rogym-<tone\|session\|...>: #HEX` hoặc bất kỳ biến CSS màu nào ngoài `tokens/primitive.css`. | `WARNING` | `ERROR` | [`client/docs/08-semantic-design-system.md`](../../client/docs/08-semantic-design-system.md) |
| `NO_PRIMITIVE_IN_COMPONENT` | `SEM-TOKEN-005` | `SEM-TOKEN-005` | Cấm sử dụng trực tiếp `var(--rogym-*)` primitive trong stylesheets hoặc class tiện ích primitive `*-rogym-*` trong TSX. | `WARNING` | `ERROR` | [`client/docs/08-semantic-design-system.md`](../../client/docs/08-semantic-design-system.md) |
| `NO_RAW_TAILWIND_PALETTE` | `SEM-TOKEN-006` | `SEM-TOKEN-006` | Cấm sử dụng class màu mặc định của Tailwind (`bg-red-500`, `text-green-600`...) và `bg-white/black` tùy tiện trong TSX. | `WARNING` | `ERROR` | [`client/docs/08-semantic-design-system.md`](../../client/docs/08-semantic-design-system.md) |
| `NO_OPACITY_MODIFIER_ON_PRIMITIVE` | `SEM-TOKEN-007` | `SEM-TOKEN-007` | Cấm áp dụng opacity modifier của Tailwind (`bg-rogym-*/20`) trên các biến primitive tokens. | `WARNING` | `ERROR` | [`client/docs/06-styling-and-design-tokens.md`](../../client/docs/06-styling-and-design-tokens.md) |
| `NO_DARK_VARIANT_COLOR` | `SEM-TOKEN-009` | `SEM-TOKEN-009` | Cấm gắn tiện ích màu thủ công đi kèm biến thể `dark:` (vd: `dark:text-white`), bắt buộc để theme tự chuyển đổi qua CSS variables. | `WARNING` | `ERROR` | [`client/docs/08-semantic-design-system.md`](../../client/docs/08-semantic-design-system.md) |
| `NO_MAGIC_Z_INDEX` | `SEM-TOKEN-010` | `SEM-TOKEN-010` | Cấm sử dụng z-index tùy tiện (`z-[9999]`, `z-[100]`); bắt buộc tuân thủ thang 5 tầng z-index chuẩn của hệ thống. | `WARNING` | `ERROR` | [`client/docs/06-styling-and-design-tokens.md`](../../client/docs/06-styling-and-design-tokens.md) |
| `NO_MAGIC_DIMENSIONS` | `SEM-TOKEN-011` | `SEM-TOKEN-011` | Cấm các class kích thước arbitrary pixel (`w-[320px]`, `p-[15px]`, `h-[45px]`); bắt buộc tuân theo thang đo bội số 4px của Tailwind (Quyết định D16). | `WARNING` | `ERROR` | [`client/docs/06-styling-and-design-tokens.md`](../../client/docs/06-styling-and-design-tokens.md) |
| `NO_RAW_FONT_UTILITIES` | `SEM-TOKEN-015` | `SEM-TOKEN-015` | Cấm dùng raw/legacy/arbitrary font utilities (`font-anton`, `font-vietnam`, `font-brand`, `font-sans`, `font-serif`, `font-[...]`) trong JSX/TSX; bắt buộc dùng semantic font tokens (`font-body`, `font-heading`, `font-display`, `font-mono`). | `ERROR` | `ERROR` | [`client/docs/08-semantic-design-system.md`](../../client/docs/08-semantic-design-system.md) |

---

### 2.3 Domain `react-props` (6 Rules — Chuẩn Hóa Props Ngữ Nghĩa & Biến Thể CVA)
*Tập tin quản lý:* `client/scripts/audit/rules/react-props.mjs` · *Mục tiêu:* Chuẩn hóa props thành phần giao diện theo Trụ cột S3.

| Rule ID trong Code | Mã Canonical (106-Matrix) | Mã Alias (SEM-*) | Mô Tả Kiểm Tra | Severity Ban Đầu (P0/P2) | Severity Đích (P8) | File SSOT Tham Chiếu |
|---|:---:|:---:|---|:---:|:---:|---|
| `FORWARD_REF_NAME` | `STD-REF-001` | `SEM-PROPS-010` | Bắt buộc gán thuộc tính `displayName` rõ ràng khi sử dụng `React.forwardRef`. | `ERROR` | `ERROR` | [`client/docs/03-coding-standards.md`](../../client/docs/03-coding-standards.md) |
| `NO_UNSTABLE_KEY` | `SEM-PROPS-011` | `SEM-PROPS-011` | Cấm sử dụng `key={index}` hoặc `key={i}` khi duyệt mảng trong JSX render list. | `WARNING` | `ERROR` | [`client/docs/08-semantic-design-system.md`](../../client/docs/08-semantic-design-system.md) |
| `NO_FALSY_LEAKAGE` | `SEM-PROPS-012` | `SEM-PROPS-012` | Cấm conditional rendering dạng `array.length && <Component />` gây rò rỉ ký tự số `0` ra giao diện. | `WARNING` | `ERROR` | [`client/docs/08-semantic-design-system.md`](../../client/docs/08-semantic-design-system.md) |
| `NO_RAW_SVG_IN_JSX` | `SEM-PROPS-013` | `SEM-PROPS-013` | Cấm nhúng trực tiếp thẻ `<svg>` thô trong các trang; bắt buộc dùng `<Icon>` primitive hoặc icon từ `lucide-react`. | `WARNING` | `ERROR` | [`client/docs/08-semantic-design-system.md`](../../client/docs/08-semantic-design-system.md) |
| `PROPS_NO_COLOR_PROP` | `SEM-PROPS-002` | `SEM-PROPS-002` | Cấm định nghĩa hoặc truyền prop tên `color`, `bgColor`, `textColor`, `bg` nhận giá trị màu tự do vào các UI components. | `WARNING` | `ERROR` | [`client/docs/08-semantic-design-system.md`](../../client/docs/08-semantic-design-system.md) |
| `PROPS_TONE_ENUM` | `SEM-PROPS-003` | `SEM-PROPS-003` | Bắt buộc prop `tone` phải tuân theo tập hợp union chuẩn `{success, warning, danger, info, neutral, accent}`; cấm dùng `error`. | `WARNING` | `ERROR` | [`client/docs/08-semantic-design-system.md`](../../client/docs/08-semantic-design-system.md) |

---

### 2.4 Domain `a11y` (5 Rules — Trợ Năng Giao Diện WCAG 2.2 AA)
*Tập tin quản lý:* `client/scripts/audit/rules/a11y.mjs` · *Mục tiêu:* Bảo đảm tiêu chuẩn khả năng truy cập theo Trụ cột S4.

| Rule ID trong Code | Mã Canonical (106-Matrix) | Mã Alias (SEM-*) | Mô Tả Kiểm Tra | Severity Ban Đầu (P0/P2) | Severity Đích (P8) | File SSOT Tham Chiếu |
|---|:---:|:---:|---|:---:|:---:|---|
| `A11Y_HEADING_ORDER` | `A11Y-004` | `SEM-A11Y-002` | Kiểm tra thứ tự cấp bậc heading trên mỗi trang: duy nhất 1 thẻ `<h1>`, các thẻ sau tăng tuần tự không nhảy cóc (vd: `h1` → `h3`). | `WARNING` | `ERROR` | [`client/docs/09-accessibility.md`](../../client/docs/09-accessibility.md) |
| `A11Y_ICON_BUTTON_LABEL` | `A11Y-008` | `SEM-A11Y-004` | Mọi nút bấm chỉ chứa icon (`IconButton`) bắt buộc phải có thuộc tính `aria-label` hợp lệ hoặc text ẩn trợ năng `sr-only`. | `WARNING` | `ERROR` | [`client/docs/09-accessibility.md`](../../client/docs/09-accessibility.md) |
| `A11Y_IMG_ALT` | `A11Y-005` | `SEM-A11Y-005` | Mọi thẻ `<img>` bắt buộc phải có thuộc tính `alt` (văn bản mô tả, hoặc `alt=""` nếu là ảnh nền trang trí thuần túy). | `WARNING` | `ERROR` | [`client/docs/09-accessibility.md`](../../client/docs/09-accessibility.md) |
| `A11Y_OUTLINE_NONE` | `A11Y-007` | `SEM-A11Y-006` | Cấm xóa bỏ đường viền focus bằng `outline: none` hoặc `outline-none` mà không có trạng thái `focus-visible:` tương xứng. | `WARNING` | `ERROR` | [`client/docs/09-accessibility.md`](../../client/docs/09-accessibility.md) |
| `A11Y_REDUCED_MOTION` | `A11Y-010` | `SEM-A11Y-008` | Mọi hiệu ứng chuyển động `@keyframes` hoặc thuộc tính `animation:` trong CSS bắt buộc phải bọc trong `@media (prefers-reduced-motion)`. | `WARNING` | `ERROR` | [`client/docs/09-accessibility.md`](../../client/docs/09-accessibility.md) |

---

### 2.5 Domain `forms` (1 Rule — Liên Kết Trợ Năng Biểu Mẫu)
*Tập tin quản lý:* `client/scripts/audit/rules/forms.mjs` · *Mục tiêu:* Đảm bảo trợ năng cho người dùng sử dụng trình đọc màn hình khi nhập liệu.

| Rule ID trong Code | Mã Canonical (106-Matrix) | Mã Alias (SEM-*) | Mô Tả Kiểm Tra | Severity Ban Đầu (P0/P2) | Severity Đích (P8) | File SSOT Tham Chiếu |
|---|:---:|:---:|---|:---:|:---:|---|
| `FORMS_LABEL_ASSOC` | `A11Y-006` | `SEM-A11Y-007` | Các trường nhập liệu (`Input`, `Select`, `Textarea`) đứng độc lập ngoài `FormField` bắt buộc phải có `aria-label` hoặc `aria-labelledby`. | `WARNING` | `ERROR` | [`client/docs/05-forms-and-validation.md`](../../client/docs/05-forms-and-validation.md) |

---

### 2.6 Domain `architecture` (4 Rules — Quản Trị Cấu Trúc Mã Nguồn & Ngoại Lệ)
*Tập tin quản lý:* `client/scripts/audit/rules/architecture.mjs` · *Mục tiêu:* Giữ gìn kiến trúc sạch và kiểm soát chặt chẽ ngoại lệ kỹ thuật.

| Rule ID trong Code | Mã Canonical (106-Matrix) | Mã Alias (SEM-*) | Mô Tả Kiểm Tra | Severity Ban Đầu (P0/P2) | Severity Đích (P8) | File SSOT Tham Chiếu |
|---|:---:|:---:|---|:---:|:---:|---|
| `FILE_SIZE_LIMIT` | `STD-SIZE-001` | `SEM-ARCH-001` | Cảnh báo các tệp `.tsx` vượt quá giới hạn 250 dòng vật lý, khuyến khích phân tách component con. | `WARNING` | `ERROR` | [`client/docs/03-coding-standards.md`](../../client/docs/03-coding-standards.md) |
| `NO_CONSOLE_LOG` | `STD-CLEAN-001` | `SEM-ARCH-002` | Cấm sử dụng các lệnh `console.log` còn sót lại trong mã nguồn phát triển. | `WARNING` | `ERROR` | [`client/docs/03-coding-standards.md`](../../client/docs/03-coding-standards.md) |
| `NO_TS_ANY` | `STD-TS-001` | `SEM-ARCH-003` | Cấm lạm dụng kiểu dữ liệu `: any`, `as any`, `<any>` làm mất tính an toàn của TypeScript. | `WARNING` | `ERROR` | [`client/docs/03-coding-standards.md`](../../client/docs/03-coding-standards.md) |
| `EXEMPTION_EXPIRED` | `SEM-GOV-001` | `SEM-GOV-001` | Bắt buộc comment ngoại lệ có cú pháp `until: YYYY-MM-DD` phải chưa quá hạn; tự động chặn build nếu ngày hiện tại vượt quá ngày hẹn. | `WARNING` | `ERROR` | [`client/docs/08-semantic-design-system.md`](../../client/docs/08-semantic-design-system.md) |

---

### 2.7 Domain `security` (3 Rules — An Ninh Giao Diện Frontend)
*Tập tin quản lý:* `client/scripts/audit/rules/security.mjs` · *Mục tiêu:* Chống tấn công XSS và rò rỉ dữ liệu qua giao diện.

| Rule ID trong Code | Mã Canonical (106-Matrix) | Mã Alias (SEM-*) | Mô Tả Kiểm Tra | Severity Ban Đầu (P0/P2) | Severity Đích (P8) | File SSOT Tham Chiếu |
|---|:---:|:---:|---|:---:|:---:|---|
| `NO_DANGEROUS_HTML` | `SEC-001` | `SEM-SEC-001` | Cấm sử dụng thuộc tính nguy hiểm `dangerouslySetInnerHTML` khi chưa có giải trình và cơ chế làm sạch mã độc. | `ERROR` | `ERROR` | [`client/docs/10-frontend-security-and-auth.md`](../../client/docs/10-frontend-security-and-auth.md) |
| `NO_UNSAFE_TARGET_BLANK` | `SEC-007` | `SEM-SEC-002` | Mọi thẻ liên kết mở tab mới `target="_blank"` bắt buộc phải đi kèm thuộc tính an toàn `rel="noopener noreferrer"`. | `ERROR` | `ERROR` | [`client/docs/10-frontend-security-and-auth.md`](../../client/docs/10-frontend-security-and-auth.md) |
| `NO_HARDCODED_API_URL` | `API-007` | `SEM-SEC-003` | Cấm hardcode trực tiếp đường dẫn URL `/api/v1/...` trong component UI; bắt buộc gọi thông qua lớp `services/`. | `WARNING` | `ERROR` | [`client/docs/13-api-contracts-and-resilience.md`](../../client/docs/13-api-contracts-and-resilience.md) |

---

### 2.8 Domain `state` (1 Rule — Quản Trị Luồng Dữ Liệu Phản Ứng)
*Tập tin quản lý:* `client/scripts/audit/rules/state.mjs` · *Mục tiêu:* Đảm bảo hiệu năng kết xuất và tuân thủ TanStack Query v5.

| Rule ID trong Code | Mã Canonical (106-Matrix) | Mã Alias (SEM-*) | Mô Tả Kiểm Tra | Severity Ban Đầu (P0/P2) | Severity Đích (P8) | File SSOT Tham Chiếu |
|---|:---:|:---:|---|:---:|:---:|---|
| `NO_EFFECT_FETCH` | `STD-ASYNC-001` | `SEM-STATE-001` | Cấm gọi API bất đồng bộ (`fetch`, `axios`, `Service`) trực tiếp trong hook `useEffect`; bắt buộc sử dụng TanStack Query hooks. | `WARNING` | `ERROR` | [`client/docs/02-state-management.md`](../../client/docs/02-state-management.md) |

---

## 3. Quy Chuẩn Kiểm Chứng Chuyên Biệt (Toán Học & Tự Động Hóa Vitest)

Những quy tắc phức tạp không thể quét bằng AST/Regex tĩnh đơn thuần được kiểm chứng độc lập bằng engine toán học và test runner:

| Mã Canonical | Mã Alias (SEM-*) | Nội Dung Tiêu Chuẩn | Phương Pháp & Công Cụ Kiểm Chứng | Pha Triển Khai | Trạng Thái Cuối Cùng |
|:---:|:---:|---|---|:---:|:---:|
| `A11Y-001` | `SEM-A11Y-010` | Độ tương phản màu sắc đạt chuẩn WCAG 2.1 AA (≥ 4.5:1 với text thường, ≥ 3.0:1 với text lớn/UI) trên cả Dark và Light theme. | **Engine `audit:contrast`**: Thuật toán tính Relative Luminance dựa trên ma trận `contrast-pairs.json`. | Phase 4 & Phase 7 | Chặn đứng nếu `violationCount > 0` |
| `SEM-TOKEN-008` | `SEM-TOKEN-008` | Mọi Semantic Token bắt buộc phải có giá trị đối xứng cho cả Dark theme (`:root`) và Light theme (`[data-theme=light]`). | **Unit Test `semantic-tokens.test.ts`**: Kiểm tra tính hiện diện và tính toán giá trị computed style của token. | Phase 4 | Pass 100% test suites |
| `SEM-PROPS-001` | `SEM-PROPS-001` | Hợp đồng Enum chung cho toàn bộ UI: `tone` (6 giá trị), `emphasis` (solid/subtle/outline), `size` (sm/md/lg) kế thừa từ `lib/variants.ts`. | **TypeScript Compilation & Test `variants.test.ts`**: Đảm bảo Type-safety và test snapshot CVA. | Phase 6 | `npm run type-check` = 0 lỗi |
| `SEM-PROPS-004` | `SEM-PROPS-004` | Các component nghiệp vụ đặt tên theo vai trò (`MemberStatusBadge`, `SessionCard`), cấm phụ thuộc class màu raw bên ngoài. | **Code Review & Snapshot Tests**: Đảm bảo component nghiệp vụ đóng gói hoàn chỉnh ngữ nghĩa. | Phase 6 | Đạt tiêu chuẩn nghiệm thu |
| `A11Y-003` | `SEM-A11Y-001` | Mỗi route có duy nhất 1 thẻ `<main id="main-content">` và có liên kết ẩn `skip-link` nhảy tới nội dung chính. | **DOM Testing `vitest-axe` & Layout Tests**: Kiểm tra cây cấu trúc DOM tự động. | Phase 7 | 0 vi phạm axe-core |
| `A11Y-006` | `SEM-A11Y-003` | Biểu mẫu bắt buộc nối dây liên kết control với label/hint/error qua `FormField` (`id`, `aria-describedby`, `aria-invalid`). | **Unit Test `FormField.test.tsx` + `vitest-axe`**: Khẳng định các thuộc tính ARIA được sinh ra chuẩn xác. | Phase 7 | 0 vi phạm axe-core |
| `A11Y-002` | `SEM-A11Y-009` | Kích thước vùng bấm chạm (Touch target) tối thiểu 44×44px trên thiết bị di động và môi trường LINE LIFF. | **Checklist Nghiệm thu Mobile & LIFF Playbook**: Kiểm thử trực quan và tự động trên viewport hẹp. | Phase 7 | Đạt 100% checklist |
| `A11Y-011` | `SEM-A11Y-011` | Không truyền đạt trạng thái chỉ bằng màu sắc đơn thuần (trạng thái luôn đi kèm icon hoặc văn bản diễn giải rõ ràng). | **Component Test `StatusBadge.test.tsx`**: Khẳng định sự hiện diện đồng thời của icon/text trợ năng. | Phase 7 | Pass 100% test suites |
| `A11Y-008` | `SEM-A11Y-012` | Hộp thoại (Dialog / Sheet / Popover): Bẫy tiêu điểm (focus trap), phím `Esc` để đóng, trả lại focus sau khi đóng, có `aria-modal="true"`. | **Interactive Test `Dialog.test.tsx` + `vitest-axe`**: Giả lập tương tác phím Tab và phím Escape. | Phase 7 | 0 vi phạm axe-core |
| `A11Y-013` | `SEM-A11Y-013` | Thuộc tính `<html lang="...">` tự động cập nhật chính xác theo ngôn ngữ người dùng lựa chọn (`vi` hoặc `en`). | **Integration Test `i18n.test.ts`**: Giả lập sự kiện thay đổi ngôn ngữ trên giao diện. | Phase 7 | Pass 100% test suites |

---

## 4. Quy Chuẩn Đồng Bộ Chữ Ký Tài Liệu (`verify-docs-integrity.mjs`)

Script tự động `client/scripts/verify-docs-integrity.mjs` thực hiện 5 bài kiểm tra toàn vẹn trước khi cho phép commit:

```powershell
# Chạy kiểm tra tính toàn vẹn hệ thống tài liệu
node client/scripts/verify-docs-integrity.mjs
```

1. **Tính Duy Nhất Của Mã Quy Tắc**: 100% mã `SEM-*` trong tài liệu kế hoạch và tài liệu nghiệp vụ là duy nhất; không được phép trùng lặp mã định danh.
2. **Tính Hợp Lệ Của Thuộc Tính `docRef`**: 100% thuộc tính `docRef` được khai báo trong 33 file rules kiểm toán (`client/scripts/audit/rules/*`) bắt buộc phải tồn tại trong bảng ánh xạ này và có tiêu đề tương ứng trong `client/docs/*`.
3. **Độ Bao Phủ Của Trạng Thái `Enforced`**: Bất kỳ quy tắc nào mang nhãn `Enforced` trong tài liệu bắt buộc phải có rule kiểm toán tương ứng hoạt động ở cấp độ `ERROR` với baseline bằng rỗng `[]` (hoặc có bài test Vitest chuyên biệt xác nhận đạt).
4. **Kiểm Tra Broken Links**: 100% các liên kết Markdown nội bộ (`./phase-*.md`, `./appendix-*.md`, `../../client/docs/*`) phải trỏ tới các tập tin vật lý có thực trong kho lưu trữ.
5. **Kiểm Tra Cú Pháp Biểu Đồ Mermaid**: Toàn bộ các khối biểu đồ `mermaid` phải có cú pháp chuẩn xác, không chứa ký tự đặc biệt chưa được escape trong nhãn node.

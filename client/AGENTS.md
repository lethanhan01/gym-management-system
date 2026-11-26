# RoGym Frontend Mandatory AI Agent Rules (`client/`)

> Các quy tắc bắt buộc (Hard Constraints), Verified Stack và bản đồ định tuyến tài liệu/skills áp dụng cho mọi thao tác tạo mới, sửa đổi hoặc kiểm thử bên trong `client/`.

---

## 1. Verified Project Stack (`client/package.json`) & Anti-Hallucination

Luôn kiểm tra `client/package.json` trước khi import bất kỳ thư viện nào.

- **Active Installed Stack (`[Active]`)**:
  - **Core & Routing**: `react` `^19.0.0`, `react-dom` `^19.0.0`, `typescript` `^5.4.5`, `vite` `^5.2.10`, `react-router-dom` `^6.23.1`
  - **UI & Styling**: `tailwindcss` `^4.3.3` (`@tailwindcss/vite`), `radix-ui` `^1.4.3`, `class-variance-authority` `^0.7.1`, `clsx`, `tailwind-merge`, `lucide-react` `^0.378.0`, `sonner` `^2.0.7`, `recharts` `^2.12.4`
  - **Data, State & Validation**: `@tanstack/react-query` `^5.35.1`, `@tanstack/react-virtual` `^3.14.20`, `zustand` `^4.5.2`, `zod` `^4.6.7`, `axios` `^1.6.8`, `socket.io-client` `^4.8.3`
  - **i18n, Date, Security & LINE LIFF**: `i18next` `^23.16.8`, `react-i18next` `^14.1.3`, `date-fns` `^3.6.0`, `dompurify` `^3.4.17`, `@line/liff` `^2.29.0`, `@vercel/analytics` `^2.0.1`
  - **Testing**: `vitest` `^2.1.9`, `@testing-library/react` `^16.1.0`, `@testing-library/user-event` `^14.5.2`, `@line/liff-mock` `^1.0.4`
- **Not pre-installed (`[Target]` roadmap — CẤM AI tự ý import)**:
  - `react-hook-form`, `@hookform/resolvers`, `msw`, `@playwright/test`, `@sentry/react`, `vitest-axe`, `jest-axe`, `storybook`.
  - Chỉ sử dụng các thư viện `[Target]` sau khi được cài đặt rõ ràng trong `client/package.json`.

---

## 2. Tháp Ngữ Nghĩa & UI Primitives (Semantic Boundary)

- **TUYỆT ĐỐI CẤM** dùng trực tiếp các thẻ HTML tương tác nguyên bản trên Pages và High-level Components (`client/src/pages/`, `components/` ngoài `ui/` & `shared/`):
  - ❌ CẤM `<button>` ➔ ✅ BẮT BUỘC dùng `<Button>`, `<SubmitButton>`, hoặc `<BackButton>`.
  - ❌ CẤM `<a href="...">` ➔ ✅ BẮT BUỘC dùng `<ButtonLink to="...">` (nội bộ SPA) hoặc `<ButtonAnchor href="..." target="_blank" rel="noopener noreferrer">` (liên kết ngoài).
  - ❌ CẤM `<form>` ➔ ✅ BẮT BUỘC dùng `<Form onSubmit={handleSubmit} noValidate>`.
- **TUYỆT ĐỐI CẤM** dùng thẻ non-semantic (`<div>`, `<span>`, `<b>`, `<i>`, `<u>`) thiếu chú thích ngoại lệ có cấu trúc:
  - Thay thế bằng thẻ ngữ nghĩa: `<header>`, `<main>`, `<nav>`, `<aside>`, `<section>`, `<article>`, `<footer>`, `<p>`, `<strong>`, `<em>`...
  - Hoặc UI Primitives: `<Page>`, `<Card as="article">`, `<Card as="section">`, `<Badge>`, `<Separator>`, `<Icon>`...
  - **Cú pháp ngoại lệ bắt buộc** (khuyến nghị kèm hạn `until: YYYY-MM-DD`): `{/* rogym-convention-exempt: NO_NONSEMANTIC_TAGS [Lý do kỹ thuật cụ thể] until: 2026-12-31 */}`.

---

## 3. Kỷ Luật Màu Sắc & Cấm Tuyệt Đối Mã Màu Thô Trong JSX/TSX

- **CSS Stylesheets (`src/styles/`)**: Mọi thuộc tính màu bắt buộc dùng mã **HEX**:
  - **6-digit HEX** cho màu đặc (`#06c384`, `#ffffff`, `#080e0b`).
  - **8-digit HEX** cho màu có độ trong suốt (`#0c1611d1`, `#ffffff12`, `#42e09e1a`).
  - **CẤM TRIỆT ĐỂ**: `rgba()`, `rgb()`, `hsla()`, `hsl()`, `color-mix()`, và mã 3-digit shorthand `#fff`.
- **JSX / TSX Components**: **TUYỆT ĐỐI CẤM MÃ MÀU THÔ (HEX, RGB, RGBA, HSL)**:
  - ❌ CẤM Tailwind arbitrary color (`bg-[#0f1c16]`, `text-[rgb(...)]`), inline style color (`style={{ color: '#06c384' }}`), props màu trực tiếp (`fill="#..."`, `stroke="#..."`).
  - ✅ BẮT BUỘC dùng: Semantic Tailwind tokens (`bg-card`, `text-primary`, `border-border`), CSS Variables (`var(--rogym-*)`), hoặc `TOKEN_COLORS` từ `@/styles/token-values` (cho Canvas / Recharts).

---

## 4. Kiến Trúc Form, State, i18n, Ngày Tháng & Clean Code

- **Clean Visual Architecture**:
  - ❌ CẤM Magic Dimensions (`w-[327px]`, `p-[19px]`): dùng Spacing Scale 8pt (`p-4`, `h-11`).
  - ❌ CẤM Magic Z-Index (`z-[9999]`): dùng thang 5 tầng (`z-0`, `z-10`, `z-20`, `z-50`, `z-100`).
  - ❌ CẤM raw `<svg>` trên page: dùng `lucide-react` hoặc `<Icon>`.
  - ❌ CẤM hardcode URL API (`/api/v1/...`): gọi qua `src/services/` + custom Query hooks.
  - ❌ CẤM Falsy leakage (`items.length && <Component />`): viết `{items.length > 0 ? <Component /> : null}`.
  - ⚠️ Giới hạn: `.tsx` <= 250 dòng vật lý; JSX nesting depth <= 4; prop drilling <= 2; cấm `any` và `console.log`.
- **Form**: Dùng bộ ba `<Form onSubmit={handleSubmit} noValidate>`, `<FormField label="..." error={...}>`, `<SubmitButton>` kết hợp `zod` v4 (`safeParse`) và On-input Error Clearing.
- **Server State**: Bắt buộc dùng TanStack Query v5 kết hợp factory `@/lib/query-keys` (**13 domains**). Cấm fetch API trực tiếp trong `useEffect`.
- **Derived State**: Tính toán trực tiếp trong render; không dùng `useEffect` đồng bộ state phụ.
- **i18n**: Dùng `useTranslation()` (`t('key')`). **CẤM hardcode raw text** hiển thị trong JSX trên pages.
- **Ngày tháng**: Dùng formatters từ **`@/utils/date`** (`formatDate`, `formatDateTime`, `formatTimeSlot`).
- **Toast & Error**: Dùng `@/lib/toast` (Sonner), parse lỗi từ `@/lib/api-error`, log qua `@/lib/logger`.
- **LINE LIFF & Mobile**: Touch target tối thiểu **44×44px** (`min-h-[44px]`); test LIFF qua `@line/liff-mock`.

---

## 5. Project Skills Routing & Precedence Rule (12 Skills)

Khi thực hiện tác vụ khớp ngữ cảnh, đọc `SKILL.md` tương ứng trước khi triển khai hoặc review:

| Tác vụ / Ngữ cảnh | Skill cần đọc (`.agents/skills/...`) | Lưu ý thích ứng cho RoGym |
| :--- | :--- | :--- |
| Mọi tác vụ Frontend RoGym (components, forms, tokens, audit) | [`rogym-frontend-conventions/SKILL.md`](../.agents/skills/rogym-frontend-conventions/SKILL.md) | Cheatsheet cốt lõi + bản đồ 17 chuyên đề SSOT |
| Thiết kế TanStack Query v5 (`queryOptions()`, cache, prefetch, invalidation) | [`tanstack-integration-best-practices/SKILL.md`](../.agents/skills/tanstack-integration-best-practices/SKILL.md) | Kết hợp `@/lib/query-keys` (13 domains) & `AbortSignal` |
| Tối ưu React 19, bundle, waterfall, rendering performance | [`vercel-react-best-practices/SKILL.md`](../.agents/skills/vercel-react-best-practices/SKILL.md) | Áp dụng cho React 19 SPA + Vite (bỏ qua phần Next.js RSC) |
| Thiết kế compound components, tránh boolean-prop bloat | [`vercel-composition-patterns/SKILL.md`](../.agents/skills/vercel-composition-patterns/SKILL.md) | Kết hợp UI Primitives (`src/components/ui/`) & CVA |
| Thêm chuyển cảnh màn hình không cần thư viện animation nặng | [`vercel-react-view-transitions/SKILL.md`](../.agents/skills/vercel-react-view-transitions/SKILL.md) | Bọc `prefers-reduced-motion` & `MOTION-001..008` |
| Audit UI/UX, Accessibility WCAG 2.2 AA & thiết kế giao diện | [`web-design-guidelines/SKILL.md`](../.agents/skills/web-design-guidelines/SKILL.md) | Kết hợp Semantic Tokens 100% HEX & Touch target 44px |
| Viết hoặc review tài liệu `client/docs/` & nội dung UI | [`writing-guidelines/SKILL.md`](../.agents/skills/writing-guidelines/SKILL.md) | Tuân thủ thêm `.agents/rules/markdown-standards.md` |
| Tích hợp Supabase Storage / Auth | [`supabase/SKILL.md`](../.agents/skills/supabase/SKILL.md) | Đồng bộ hợp đồng upload & xác thực |

- **Deploy-only skills**: Chỉ dùng `deploy-to-vercel`, `vercel-cli-with-tokens`, `vercel-optimize` khi triển khai hoặc tối ưu hạ tầng Vercel.
- **Not applicable cho Web SPA**: Không áp dụng `vercel-react-native-skills` vào `client/` (chỉ tham khảo khi phát triển ứng dụng Expo/React Native riêng).
- **Precedence Rule (Quy tắc ưu tiên tối thượng)**: Các Hard Constraints tại **Section 1–4** của tệp này **luôn ghi đè** mọi ví dụ code chung trong third-party skills. Tuyệt đối không copy raw `<button>`, `<div>` thiếu exempt, mã màu thô hay thư viện chưa cài từ skill vào `client/`.

---

## 6. Task Router (Tra Cứu Nhanh Theo Tác Vụ)

| Khi cần làm... | Đọc ngay tài liệu SSOT |
| :--- | :--- |
| Khởi động nhanh, 4 Cheat-Recipes & 139 Rule IDs | [`docs/QUICK_REFERENCE.md`](./docs/QUICK_REFERENCE.md) |
| Triển khai/sửa phân hệ Auth/LIFF, Booking PT, Subscription/Payment | [`docs/features/README.md`](./docs/features/README.md) |
| Tra cứu 19 Rules, Tháp Ngữ Nghĩa & PR DoD 12 tiêu chí | [`FRONTEND_CONVENTIONS.md`](./FRONTEND_CONVENTIONS.md) |
| Bản đồ 17 chuyên đề & catalog 8 thư mục `src/*/README.md` | [`docs/README.md`](./docs/README.md) |
| Quy chuẩn Markdown, Relative Paths & Mermaid Syntax Safety | [`.agents/rules/markdown-standards.md`](../.agents/rules/markdown-standards.md) |

---

## 7. Kiểm Thử, Quality Gate & Markdown Safety

- **Vitest 2.1 + RTL**: Ưu tiên `getByRole` có accessible name; cấm lạm dụng `getByTestId`.
- **Boy Scout Rule**: `audit:strict` cấm phát sinh bất kỳ lỗi `ERROR` mới nào so với baseline snapshot.
- **Markdown**: Cấm tuyệt đối đường dẫn tuyệt đối (`file:///`, `C:\`, `/Users/`); luôn bọc nhãn Mermaid chứa `()` trong `["..."]` hoặc `|"..."|`.
- **Bắt buộc chạy kiểm tra tự động trước khi hoàn tất**:
  ```bash
  npm --prefix client run verify:docs
  npm --prefix client run audit:strict
  npm --prefix client run type-check
  npm --prefix client test
  ```

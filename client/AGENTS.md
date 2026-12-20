# RoGym Frontend Agent Directives (`client/`)

Hard constraints and routing for every edit, refactor, or test inside `client/`.

## 1. Package Policy and Anti-Hallucination

- Inspect `client/package.json` before importing any dependency; it is the sole source of truth for installed packages and versions.
- `[Target]` roadmap packages are **not installed** — do not import unless added to `client/package.json` first: `react-hook-form`, `@hookform/resolvers`, `msw`, `@playwright/test`, `@sentry/react`, `vitest-axe`, `jest-axe`, `storybook`.

## 2. Semantic HTML and UI Primitive Boundary

- Interactive HTML tags (`<button>`, `<a>`, `<form>`) live exclusively inside `src/components/ui/` and `src/components/shared/`.
- In `src/pages/` and feature components, use UI primitives:
  - Buttons: `<Button>`, `<SubmitButton>`, `<BackButton>`
  - Links: `<ButtonLink to="...">` (SPA route) or `<ButtonAnchor href="..." target="_blank" rel="noopener noreferrer">` (external)
  - Forms: `<Form onSubmit={handleSubmit} noValidate>`
- Structure layouts with semantic HTML (`<header>`, `<main>`, `<nav>`, `<aside>`, `<section>`, `<article>`, `<footer>`, `<p>`, `<strong>`, `<em>`) or primitives (`<Page>`, `<Card as="article|section">`, `<Badge>`, `<Separator>`, `<Icon>`).
- When a structural `<div>` or `<span>` is technically required (e.g., Radix/Recharts wrapper or multi-axis grid), place an adjacent exemption comment:
  `{/* rogym-convention-exempt: NO_NONSEMANTIC_TAGS [specific reason] until: YYYY-MM-DD */}`.

## 3. Colors, Tokens, and Tailwind Spacing (`SEM-TOKEN-011`)

- **Stylesheets (`src/styles/*.css`):** Express all colors in 6-digit (`#06c384`) or 8-digit (`#0c1611d1`) HEX (never `rgb/rgba/hsl/hsla/color-mix` or 3-digit `#fff`). Express spacing, sizing, and radius with `calc(var(--spacing) * N)`, `var(--radius-*)`, `var(--text-*)`, `rem`, `%`, or `dvh`/`svh`.
- **JSX / TSX:** Use Semantic Tailwind tokens (`bg-card`, `text-primary`, `border-border`), CSS variables (`var(--rogym-*)`), or `TOKEN_COLORS` from `@/styles/token-values` (for Canvas/Recharts). Never use arbitrary color classes, inline hex/rgb styles, or raw `fill`/`stroke` hex props.
- **Standard Tailwind Scale:** Use Tailwind scale utilities (`w-16`, `w-60`, `p-4`, `h-11`, `min-h-11`, `rounded-2xl`, `text-xs`) and the 5-level z-index scale (`z-0`, `z-10`, `z-20`, `z-50`, `z-100`). Only `1px` borders, `@media` breakpoints, `0px` resets, or lines with `rogym-convention-exempt: NO_MAGIC_DIMENSIONS [reason] until: YYYY-MM-DD` may use `px`.

## 4. Architecture, State, Forms, i18n, and Testing

- **Forms:** Compose `<Form noValidate>`, `<FormField label="..." error={...}>`, and `<SubmitButton isLoading={...}>` with Zod v4 `safeParse` and on-input error clearing.
- **Server State:** Fetch and mutate via `src/services/` + TanStack Query v5 hooks using `@/lib/query-keys` (13 domains); keep API calls out of `useEffect` and JSX.
- **Client & Derived State:** Use the 4 Zustand stores (`authStore`, `themeStore`, `chat.store`, `workoutSessionControlStore`) with atomic selectors, URL search params for filters/tabs, and render-time computation for derived values.
- **i18n, Date, Logging:** Render all user-facing copy via `useTranslation()` (`vi`/`ja`); format dates via `@/utils/date` (`formatDate`, `formatDateTime`, `formatTimeSlot`); handle feedback/errors/logs via `@/lib/toast`, `@/lib/api-error`, and `@/lib/logger` (zero `console.log`).
- **Code & Mobile Hygiene:** Keep `.tsx` files ≤ 250 lines, JSX nesting ≤ 4, prop drilling ≤ 2, zero `any`, explicit ternary guards (`items.length > 0 ? <List /> : null`), `lucide-react`/`<Icon>` instead of raw `<svg>`, and ≥ 44px touch targets (`min-h-11`) for LINE LIFF mobile (`@line/liff-mock`).
- **Testing:** Follow [`.agents/rules/testing-standards.md`](../.agents/rules/testing-standards.md); use accessible queries (`getByRole` → `getByLabelText` → `getByText`), `renderWithQueryClient` (`@/test/query-test-utils`), `audit:testing`, and `scripts/run-test-safe.ps1` for full suites (`minWorkers: 1`, `maxWorkers: 2`).

## 5. Skill Routing and Precedence Rule

Invoke matching skills by name when relevant:
- **RoGym frontend workflow & 17-topic index:** [`rogym-frontend-conventions`](../.agents/skills/rogym-frontend-conventions/SKILL.md)
- **Supabase storage/auth contract:** [`supabase`](../.agents/skills/supabase/SKILL.md)
- **Third-party skills (invoke by name if installed):** `tanstack-integration-best-practices` (Query v5 patterns), `vercel-react-best-practices` (React 19 SPA perf; ignore Next.js RSC), `vercel-composition-patterns` (compound components), `vercel-react-view-transitions` (with `prefers-reduced-motion`), `web-design-guidelines` (WCAG 2.2 AA), `writing-guidelines` (docs/copy); deploy-only: `deploy-to-vercel`, `vercel-cli-with-tokens`, `vercel-optimize`.
- **Precedence Rule:** Sections 1–4 of this file override any generic snippet from third-party skills.

## 6. Deep Reference Router and Verification Gate

| Need | Reference |
| :--- | :--- |
| Fast recipes & 140 Rule IDs | [`docs/QUICK_REFERENCE.md`](./docs/QUICK_REFERENCE.md) |
| Feature specs (Auth/LIFF, Booking, Subscription) | [`docs/features/README.md`](./docs/features/README.md) |
| Master 19 rules & PR DoD | [`FRONTEND_CONVENTIONS.md`](./FRONTEND_CONVENTIONS.md) |
| 17 deep topics & `src/*/README.md` catalog | [`docs/README.md`](./docs/README.md) |
| Markdown paths & Mermaid rules | [`.agents/rules/markdown-standards.md`](../.agents/rules/markdown-standards.md) |
| Testing & hardware-safe rules | [`.agents/rules/testing-standards.md`](../.agents/rules/testing-standards.md) |

Before finishing any change in `client/`, pass all gates with zero new `audit:strict` errors (Boy Scout Rule):
```bash
npm --prefix client run verify:docs && npm --prefix client run audit:strict && npm --prefix client run type-check && npm --prefix client test
```

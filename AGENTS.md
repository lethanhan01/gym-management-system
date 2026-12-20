# RoGym — Master Agent Directives (`AGENTS.md`)

Single source of truth for all AI coding assistants and subagents working in `gym-management-system`.

## 1. Monorepo Layout

Independent packages with separate `node_modules` and `tsconfig.json`:
- `client/` — React 19 + Vite + Tailwind CSS v4 + Radix UI + TanStack Query v5 + Zustand + Zod v4 SPA.
- `server/` — NestJS 10 + Prisma 6 + PostgreSQL (Supabase) REST & WebSocket API.
- `docs/` — Product, architecture, and operational documentation.

## 2. Mandatory Scope Read Gate

Read the matching domain contract **before** creating or editing files in that scope:

| When your task touches... | Read first |
| :--- | :--- |
| `client/**` (UI, hooks, styles, forms, tests) | [`client/AGENTS.md`](client/AGENTS.md) |
| `server/**` (NestJS, Prisma, SQL, auth, jobs) | [`server/AGENTS.md`](server/AGENTS.md) |
| Any `*.md` file or Mermaid diagram | [`.agents/rules/markdown-standards.md`](.agents/rules/markdown-standards.md) |
| Writing/editing tests, triaging failures, or running test suites | [`.agents/rules/testing-standards.md`](.agents/rules/testing-standards.md) |
| Supabase Storage or PostgreSQL RLS/auth | [`.agents/skills/supabase/SKILL.md`](.agents/skills/supabase/SKILL.md) |

## 3. Universal Invariants

- **Markdown & Mermaid:** Link internal files using relative paths from the current Markdown file; keep link text aligned with the target. Quote Mermaid node or edge labels containing `()` or `|` using `["..."]` and `|"..."|`.
- **Frontend baseline:** On pages and feature components, use UI primitives (`<Button>`, `<ButtonLink>`, `<ButtonAnchor>`, `<Form noValidate>`), semantic HTML (or explicit `rogym-convention-exempt`), Semantic Tailwind tokens + standard spacing scale (only `1px` borders, `@media` breakpoints, and `0px` resets may use `px`), and 6/8-digit HEX in `client/src/styles/*.css`.
- **Backend baseline:** Sync Prisma schema via `prisma:push` + `prisma:generate` only (never `prisma migrate` or destructive reset flags); preserve `BigInt` JSON serialization, `/api/v1/line/webhook` raw body middleware order, and global `JwtAuthGuard` + `RolesGuard`.
- **Testing & Hardware safety:** Follow [`.agents/rules/testing-standards.md`](.agents/rules/testing-standards.md); run at most 1 heavy runner at a time, wrap full suites with `pwsh -NoProfile -File scripts/run-test-safe.ps1`, and print `[TEST TRIAGE]` on failures.
- **Environment truth:** Check `client/package.json` or `server/package.json` before importing packages or running scripts instead of guessing versions or commands.
- **Language:** Write code identifiers and log messages in English; write inline code comments in Vietnamese where helpful; keep `client/docs/` in Vietnamese.

## 4. Completion Verification Gate

Run every gate matching the directories you modified before finishing:

```bash
# Docs or any *.md / AGENTS.md change
npm --prefix client run verify:docs

# Frontend (client/**) change
npm --prefix client run audit:strict && npm --prefix client run type-check
pwsh -NoProfile -File scripts/run-test-safe.ps1 -WorkingDirectory client -Command "npm test"

# Backend (server/**) change
npm --prefix server run db:safety:check && npm --prefix server run test:hygiene && npm --prefix server run lint
pwsh -NoProfile -File scripts/run-test-safe.ps1 -WorkingDirectory server -Command "npm test"
```

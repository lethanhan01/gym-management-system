---
name: rogym-frontend-conventions
description: >-
  Workflow guide and 17-topic SSOT index for RoGym Frontend (client/).
  Use when implementing, refactoring, or auditing React components, pages, forms,
  hooks, styles, i18n, LINE LIFF mobile flows, or Vitest tests in client/.
---

# RoGym Frontend Conventions Workflow & Index

Hard constraints, anti-hallucination package rules, and skill precedence live in [`client/AGENTS.md`](../../../client/AGENTS.md) — read it first before changing any file in `client/`.

## 1. Execution Workflow

1. **Read constraints:** Check [`client/AGENTS.md`](../../../client/AGENTS.md) (Sections 1–4) and inspect `client/package.json` before importing packages.
2. **Match your task to the narrowest reference below:** Open only the feature spec or topic doc relevant to your change (progressive disclosure — do not load all 17 docs).
3. **Implement cleanly:** Reuse UI primitives from `client/src/components/ui/` and `shared/`, Query Key Factory from `@/lib/query-keys` (13 domains), Zustand stores (`authStore`, `themeStore`, `chat.store`, `workoutSessionControlStore`), `@/utils/date`, `@/lib/toast`, `@/lib/api-error`, `@/lib/logger`, and `useTranslation()`.
4. **Verify before handoff:**
   ```bash
   npm --prefix client run verify:docs && npm --prefix client run audit:strict && npm --prefix client run type-check
   pwsh -NoProfile -File scripts/run-test-safe.ps1 -WorkingDirectory client -Command "npm test"
   ```

## 2. Entry Points & Feature Contracts

- [Quick Reference & 139 Rule IDs](../../../client/docs/QUICK_REFERENCE.md)
- [Enterprise Frontend Conventions Portal](../../../client/FRONTEND_CONVENTIONS.md)
- [Documentation Map & 4 Reading Paths](../../../client/docs/README.md)
- [Feature Implementation Specs (Auth/LIFF, Booking, Subscription)](../../../client/docs/features/README.md)
- [Markdown & Mermaid Standards](../../rules/markdown-standards.md)
- [Testing Standards & Hardware-Safe Execution](../../rules/testing-standards.md)

## 3. Deep Reference Topics (Open On Demand)

- [01 — Architecture & Directory Structure](../../../client/docs/01-architecture-and-structure.md)
- [02 — 4-Layer State Management](../../../client/docs/02-state-management.md)
- [03 — 19 Coding Standards & Primitive Map](../../../client/docs/03-coding-standards.md)
- [04 — Advanced React Component Patterns](../../../client/docs/04-component-patterns.md)
- [05 — Forms & Validation (Zod v4)](../../../client/docs/05-forms-and-validation.md)
- [06 — Styling & 100% HEX Design Tokens](../../../client/docs/06-styling-and-design-tokens.md)
- [07 — Vitest Testing & Definition of Done](../../../client/docs/07-testing-and-quality-assurance.md)
- [08 — Semantic Design System Architecture](../../../client/docs/08-semantic-design-system.md)
- [09 — Accessibility (WCAG 2.2 AA & APG)](../../../client/docs/09-accessibility.md)
- [10 — Frontend Security & Session Auth](../../../client/docs/10-frontend-security-and-auth.md)
- [11 — Performance & Core Web Vitals](../../../client/docs/11-performance-and-web-vitals.md)
- [12 — Observability, Telemetry & Logging](../../../client/docs/12-observability-and-telemetry.md)
- [13 — API Contracts & Network Resilience](../../../client/docs/13-api-contracts-and-resilience.md)
- [14 — Internationalization (vi / ja)](../../../client/docs/14-internationalization-and-localization.md)
- [15 — Release Engineering & Frontend DevOps](../../../client/docs/15-release-engineering-and-devops.md)
- [16 — View Transitions & Motion](../../../client/docs/16-view-transitions-and-motion.md)
- [17 — Mobile & LINE LIFF Architecture](../../../client/docs/17-mobile-and-native-architecture.md)

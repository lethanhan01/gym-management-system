# RoGym Backend Agent Directives (`server/`)

Hard constraints, unwritten architecture contracts, and verification gates for `server/` (NestJS 10 + Prisma 6 + PostgreSQL / Supabase).

## 1. HTTP Bootstrap and Runtime Contracts (`src/main.ts`, `src/app.module.ts`)

- Global API prefix is `/api/v1`, excluding `['/', 'health', 'health/live', 'health/ready']`.
- Raw body parsing (`express.raw`) is mounted on `/api/v1/line/webhook` **before** `express.json()` for LINE webhook signature verification — preserve this middleware order.
- Global pipeline: `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })`, `HttpExceptionFilter` (maps Prisma `P2002` → `409`, `P2025` → `404`), and `DatabaseRetryInterceptor`. Always declare `class-validator` decorators on DTOs.
- `BigInt.prototype.toJSON` in `src/main.ts` serializes PostgreSQL `BIGSERIAL` PKs to string. Keep `BigInt` fields serializable and keep JWT `sub` as string.
- Config loads `.env.local` over `.env` and validates via `src/config/configuration.ts`. Whenever adding an env var, update `server/.env.example` and config validation.

## 2. Prisma and Supabase Database (`prisma/schema/*.prisma`)

- Schema is split into 14 domain files under `server/prisma/schema/`. Inspect those files and `server/package.json` before changing models or scripts.
- **Schema sync:** Edit `prisma/schema/*.prisma` → run `npm --prefix server run prisma:push` → run `npm --prefix server run prisma:generate`.
- **Connection URLs:** `DATABASE_URL` uses Supabase Transaction pooler (`:6543`) for runtime; `DIRECT_URL` uses Session pooler or direct Postgres (`:5432`) for DDL (`prisma db push`).
- **Banned destructive commands** (enforced by `npm --prefix server run db:safety:check`): never run or add `prisma migrate`, `--force-reset`, `--accept-data-loss`, `prisma db seed`, or unbounded `deleteMany()`.
- **PrismaService lifecycle (`src/prisma/prisma.service.ts`):** Always inject `PrismaService` (never instantiate `PrismaClient`). `onModuleInit()` connects with graceful degradation on transient failures and exits fast on `P1000` (invalid credentials) — preserve this behavior.
- **Query performance & safety:**
  - Add `@@index` in `prisma/schema/*.prisma` for every FK, `WHERE`, `JOIN`, or `ORDER BY` filter column.
  - Batch relations with `include` / `select` or `{ in: ids }` instead of querying inside loops (zero N+1).
  - Inside `$transaction`, sort multi-row update IDs deterministically ascending to prevent deadlocks.
  - Prefer cursor pagination (`cursor` + `take`) over large `skip` offsets on growing tables.
  - Keep `BIGSERIAL` PKs (avoid random UUID v4 PKs that fragment B-tree indexes).

## 3. Auth, RBAC, and Supabase Security

- `JwtAuthGuard` and `RolesGuard` are registered globally (`APP_GUARD` in `src/auth/auth.module.ts`). Every route requires JWT unless explicitly marked `@Public()`.
- `RolesGuard` enforces multi-role access via `roles.some()`; trust `@CurrentUser()` JWT claims (`{ sub, email, roles[] }`), never `req.body.userId`.
- Never use Supabase `user_metadata` for authorization; keep `service_role` keys strictly server-side (never exposed to `client/` or `VITE_*`).
- Hash OTPs with `bcryptjs` before storing and validate expiry; never persist plaintext OTPs.
- For Supabase SQL / Storage rules (RLS on all `public` tables, `(select auth.uid())` policy caching, `WITH (security_invoker = true)` views, private schema for `SECURITY DEFINER`, signed URLs for `gym-media`), read [`.agents/skills/supabase/SKILL.md`](../.agents/skills/supabase/SKILL.md).

## 4. File Naming, Testing, and Verification Gate

- Name files in `kebab-case.<role>.ts` (`.controller`, `.service`, `.module`, `.guard`, `.decorator`, `.dto`, `.filter`, `.spec`).
- Follow [`.agents/rules/testing-standards.md`](../.agents/rules/testing-standards.md): keep Jest caps (`maxWorkers: 2`, `workerIdleMemoryLimit: "512MB"`), maintain coverage floors in `server/package.json` (`79/67/74/81`), pass `test:hygiene`, and wrap full `npm test` / `test:cov` runs with `scripts/run-test-safe.ps1`.
- Run before finishing any change in `server/`:

```bash
npm --prefix server run db:safety:check && npm --prefix server run test:hygiene && npm --prefix server run lint
pwsh -NoProfile -File scripts/run-test-safe.ps1 -WorkingDirectory server -Command "npm test"
```

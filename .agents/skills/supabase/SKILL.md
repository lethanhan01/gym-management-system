---
name: supabase
description: >-
  Supabase PostgreSQL, RLS, SQL security, and Storage integration standards for RoGym.
  Use when configuring database connections, writing RLS policies or SQL views/functions,
  or implementing file uploads and signed URLs in client/ or server/.
---

# RoGym Supabase Integration & Security Standards

## 1. PostgreSQL Connection & Prisma Sync

- `DATABASE_URL` points to Supabase Transaction pooler (`:6543`) for runtime queries.
- `DIRECT_URL` points to Supabase Session pooler or direct Postgres (`:5432`) for DDL (`npm --prefix server run prisma:push`).
- Never use `prisma migrate deploy/reset` (Supabase `public` schema triggers `P3005`); sync via `prisma:push` + `prisma:generate`.

## 2. API Keys & Auth Claims

- Keep `service_role` strictly server-side (never in `client/` or `VITE_*` env vars).
- Expose `anon` key to public clients only when RLS is enabled on every exposed table.
- Never authorize using user-editable `user_metadata` / `raw_user_meta_data`; rely on server-side `app_metadata` or backend RBAC tables.

## 3. Row-Level Security (RLS) & SQL Hardening

- Enable RLS on every table in `public` schema, even tables not directly queried via PostgREST.
- Cache `auth.uid()` per query by wrapping it in a subquery: `using ((select auth.uid()) = user_id)`.
- Always pair an `UPDATE` RLS policy with a matching `SELECT` policy on the same table (missing `SELECT` silently updates 0 rows).
- Add indexes on every column referenced by RLS predicates (`user_id`, `member_id`, etc.).
- Define views with `WITH (security_invoker = true)` (Postgres 15+) so they do not bypass RLS.
- Never create `SECURITY DEFINER` functions in `public`; place them in a private schema with `set search_path = ''`.

## 4. Supabase Storage (`gym-media`)

- Store member avatars and private media in the `gym-media` bucket.
- Serve private objects via short-lived Signed URLs with an explicit TTL (e.g., `300` seconds).

# Database recovery runbook

## Before restoring

1. Stop the API and every worker that can write to PostgreSQL.
2. Create and securely store a logical snapshot of the current database with `pg_dump`.
3. In Supabase Dashboard, review replication slots and subscriptions; follow Dashboard prompts before restoring.
4. Select the PITR point immediately before the incident. For the 24 July 2026 incident, use **14:43:59 ICT**.

## Restore and verify

1. Restore the selected PITR point in Supabase Dashboard. The project is unavailable while the restore runs.
2. Recreate any subscriptions or replication slots that Supabase requires to be removed.
3. Restart the API only after `npm run config:check` passes, then run `npm run prisma:smoke` as a read-only verification.
4. Verify row counts, foreign-key relationships, authentication, and business records. Keep the emergency snapshot until the owner accepts the restored data.

## Safety rules

- Production has no seed or reset command.
- Before every `prisma:push`, create a backup or clone and review the schema change.
- CI runs `npm run db:safety:check` to block reset flags, Prisma seed commands, and unscoped `deleteMany()` in Prisma/scripts.

## VPS PostgreSQL TCP Keepalive & Connection Stability (`systemd`)

When the NestJS backend connects over public networks (for example, local development or remote services connecting to PostgreSQL installed via `systemd` on a VPS), intermediate NAT routers or firewalls can silently drop idle TCP connections and leave half-open sockets (`503 DATABASE_UNAVAILABLE` / `P1001` / `P1017` / `ETIMEDOUT`).

### 1. Locate the active PostgreSQL configuration file

```bash
sudo -u postgres psql -c "SHOW config_file;"
```

### 2. Configure TCP keepalives in `postgresql.conf`

Edit `/etc/postgresql/<ver>/main/postgresql.conf` so keepalive probes run well before typical 2–5 minute NAT idle timeouts (lower `tcp_keepalives_idle` to `30` if a router drops idle flows around 60s):

```ini
tcp_keepalives_idle = 60
tcp_keepalives_interval = 10
tcp_keepalives_count = 6
```

### 3. Reload PostgreSQL without downtime

```bash
sudo systemctl reload postgresql
```

### 4. Verify active settings (avoid the Unix socket trap)

Do **not** rely on `sudo -u postgres psql -c "SHOW tcp_keepalives_idle;"`, because local Unix domain sockets do not use TCP and PostgreSQL typically reports `0`. Verify via `pg_settings` or an explicit TCP loopback connection instead:

```bash
sudo -u postgres psql -c "SELECT name, setting, source FROM pg_settings WHERE name LIKE 'tcp_keepalives%';"
# Or verify directly over TCP:
psql "postgresql://<user>@127.0.0.1:5432/<dbname>" -c "SHOW tcp_keepalives_idle; SHOW tcp_keepalives_interval; SHOW tcp_keepalives_count;"
```

Confirm `setting` values are `60`, `10`, `6` with `source = configuration file`.

### 5. Recycle existing pooled connections

After reloading PostgreSQL, restart the backend so Prisma opens fresh TCP sockets with the updated keepalive settings (e.g., `docker compose restart gym-server` on the VPS, or restart the local dev server).

### 6. `DATABASE_URL` checklist & rollout order

`validateConfig()` requires both `connect_timeout` and `pool_timeout` to be positive integers (`1..120` seconds). Update `.env` on the VPS **before** pushing/deploying code changes that enforce these parameters.

- **Container on the same VPS host** (see [../../server/.env.docker.example](../../server/.env.docker.example)):
  `sslmode=disable&connection_limit=10&pool_timeout=10&connect_timeout=10&application_name=gym-api`
- **Remote / public network connection** (see [../../server/.env.example](../../server/.env.example)):
  `sslmode=require&connection_limit=5&pool_timeout=15&connect_timeout=15&application_name=gym-api`

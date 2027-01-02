# CheckmaîtréX Database Report

**Date:** 2027-01-01
**Branch:** `feat/overnight-master-implementation` (base `7514d95`)
**Provider:** Neon PostgreSQL — project `cmx-auth` (id `blue-thunder-12081740`), branch `main` (id `br-square-breeze-bm4fe4hd`), database `neondb`

## Critical Finding — Schema Drift (production vs repo)

The **live production `neondb` schema does not match `migrations/`**. Observed (read-only, this session):

| Prod table | In repo 001? | Notes |
|------------|--------------|-------|
| `user` | yes | prod has extra `image` column (nullable) vs repo; otherwise compatible |
| `account` | yes | |
| `session` | yes | |
| `verification` | yes | |
| `cmx_accounts` | yes | |
| `cmx_account_identities` | **no** | prod-only |
| `cmx_auth_events` | **no** | prod-only (audit-ish) |
| `cmx_auth_operations` | **no** | prod-only |
| `cmx_otp_codes` | **no** | prod-only (2 rows) |
| `rate_limit` | **no** | prod-only (12 rows) |
| `cmx_sessions` (repo 001) | yes | **absent in prod** |

Prod row counts (read-only): `user`=32, `session`=44, `verification`=15, `cmx_accounts`=32, `cmx_otp_codes`=2, `rate_limit`=12.

**Consequence:** `migrations/001_initial_schema.sql` must NOT be applied to production as-is. A reconciliation migration (`003_reconcile.sql` or regenerated baseline from `pg_dump --schema-only` of prod) is required first. **Production writes require owner approval — none were performed (only read-only SELECTs and `get_database_tables`/`describe_table_schema`).**

## Migration Verification (scratch, non-production)

Created scratch database **`cmx_migration_test`** in the same Neon project (no cost to prod data; owner may delete after review). Applied:

- `001_initial_schema.sql` — all statements OK (after idempotency fix: `DROP TRIGGER IF EXISTS` added before every `CREATE TRIGGER`).
- `002_app_modules.sql` — all 108 statements OK (same trigger fix, 13 triggers total).
- Re-run idempotency of trigger/index statements — OK.
- Final table count in scratch: **34 tables** (auth + modules).

Scratch verification proves the repo migrations are **syntactically valid, ordered correctly, and idempotent**. It does **not** prove they match anything in production.

## Repo migration contents

- `001_initial_schema.sql`: `user`, `account`, `session`, `verification` (Better-Auth-style) + `cmx_accounts`, `cmx_sessions` (legacy) + indexes + `updated_at` triggers.
- `002_app_modules.sql`: notifications, puzzle_regions/areas/themes/puzzles/user_puzzle_progress/user_puzzle_stats, games/user_game_stats, user_streaks, courses/lessons/user_lesson_progress/user_course_progress, streams/videos, tournaments/tournament_registrations, calendar_events, rankings, achievements/user_achievements, friendships, search_index (GIN tsvector), daily_puzzles, highlights, news.
- `003_games_ratings.sql` (NEW, additive, NOT applied): `cmx_ratings` (per-user Elo, base 1500), `cmx_rating_history` (immutable rating-change log), `admin_audit_log` (privileged admin actions), indexes + `updated_at` trigger. Idempotent; no drops. Owner applies after Neon reconciliation.

Both files: FK constraints, ON DELETE rules, unique constraints, partial indexes, GIN full-text index. No destructive statements; all `IF NOT EXISTS` (after fix).

## Design notes

- Lazy registration: pending users live only in `verification` (JSON value) — no user row until verified.
- Single-use expiring tokens in `verification` (24h verify / 1h reset).
- `search_index` supports future cross-module search.
- `rankings` UNIQUE(user_id, time_control) — leaderboards per format.

## Remaining work

1. Reconcile repo ↔ prod (author `003_reconcile.sql` from a `pg_dump --schema-only` of prod + repo additions). **Owner approval required for prod apply.**
2. Apply 002 to prod (module tables) only after reconciliation. **Owner approval.**
3. Expired-token cleanup job; index maintenance; `cmx_migration_test` deletion (owner).
4. Point auth-api production `DATABASE_URL` at verified connection; smoke test register→verify→login.

**Database status: migrations IMPLEMENTED & scratch-VERIFIED; production BLOCKED on reconciliation + owner approval.**

## Local PostgreSQL 16 verification (2027-01-02)

Independent re-verification against an **ephemeral local postgres:16-alpine Docker container** (localhost only, no volume, thrown away afterwards) — no Neon, no providers, no production access. Harness committed as `scripts/local-pg-verify.ts` (re-runnable; honors `PGVERIFY_URL`).

Results (exact output in commit `scripts/local-pg-verify.ts` run log):

- Migrations `001`, `002`, `003_games_ratings` apply cleanly in order on a fresh PG16 database.
- All three re-apply cleanly (idempotent).
- **36 tables** created; every table referenced by `auth-api` handlers exists (35/35 PASS, incl. `friendships`, `search_index`, `tournaments`, `rankings`, `calendar_events`, `news`, `highlights`, `daily_puzzles`, `videos`, `streams`).
- All critical columns verified present on `user`, `account`, `session`, `verification`, `cmx_accounts`, `games`, `notifications`, `user_streaks`, `user_game_stats`, `cmx_ratings`, `cmx_rating_history`, `admin_audit_log`.
- **35 foreign keys** declared as designed.
- Full simulated user→game→rating→notification→admin flow executed with the real production SQL (and the real `computeRatingChange` from `auth-api/lib/ratings.ts`): register path, `requireAuth` session join, completed-game insert, Elo update + `cmx_ratings` upsert (+20 expected at K=32 was validated against the formula itself), `cmx_rating_history` insert, `user_game_stats` upsert, streak insert, notification insert/list/unread-count/mark-read-all, leaderboard query, admin stats/role update/audit insert.
- **Total: 69 checks, 0 FAIL.**

Not claimed: production applied, deployed, or runtime-verified end-to-end. Production still requires owner-approved reconciliation first (S4).


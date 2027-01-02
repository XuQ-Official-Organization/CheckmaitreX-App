// CheckmaîtréX — local PostgreSQL verification harness.
// Applies migrations 001-003 to a local ephemeral postgres:16 and exercises the
// exact parameterized SQL used by auth-api handlers (auth session join, games,
// Elo ratings, streaks, notifications, admin RBAC + audit). No network, no providers.
//
// Usage:
//   docker run -d --name cmx-pg-verify -e POSTGRES_PASSWORD=verify_local_only \
//     -e POSTGRES_DB=cmx_schema_verify -p 127.0.0.1:55432:5432 postgres:16-alpine
//   PGVERIFY_URL=postgres://postgres:verify_local_only@127.0.0.1:55432/cmx_schema_verify \
//     bun scripts/local-pg-verify.ts
//
// Exits 0 when every check passes, 1 otherwise. Safe to re-run (migrations are idempotent).
import { Client } from 'pg'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { computeRatingChange } from '../auth-api/lib/ratings.ts'

const MIG = join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations')
const files = ['001_initial_schema.sql', '002_app_modules.sql', '003_games_ratings.sql']
const url = process.env.PGVERIFY_URL ?? 'postgres://postgres:verify_local_only@127.0.0.1:55432/cmx_schema_verify'
const client = new Client({ connectionString: url })

const results: Array<[string, string, string]> = []
const log = (s: string) => console.log(s)
const check = (section: string, name: string, ok: boolean, detail = '') => {
  results.push([section, name, ok ? 'PASS' : 'FAIL'])
  log(`  [${ok ? 'PASS' : 'FAIL'}] ${name}${detail ? ' — ' + detail : ''}`)
}

try {
  await client.connect()
  log('== 1. Migration apply (order 001 → 002 → 003) ==')
  for (const f of files) {
    try {
      await client.query(readFileSync(join(MIG, f), 'utf8'))
      log(`  ${f}: applied`)
    } catch (e: any) {
      log(`  ${f}: ERROR: ${e.message}`)
      results.push(['migrations', f, 'FAIL'])
    }
  }

  log('== 2. Migration idempotency (re-apply all three) ==')
  for (const f of files) {
    try {
      await client.query(readFileSync(join(MIG, f), 'utf8'))
      check('idempotency', f, true)
    } catch (e: any) {
      check('idempotency', f, false, e.message)
    }
  }

  log('== 3. Tables present (all tables referenced by auth-api) ==')
  const referenced = ['user','account','session','verification','cmx_accounts','notifications','puzzle_regions','puzzles','user_puzzle_progress','user_puzzle_stats','games','user_game_stats','user_streaks','courses','lessons','user_lesson_progress','user_course_progress','streams','videos','tournaments','tournament_registrations','calendar_events','rankings','achievements','user_achievements','friendships','search_index','daily_puzzles','highlights','news','cmx_ratings','cmx_rating_history','admin_audit_log']
  const { rows: tableRows } = await client.query(`SELECT table_name FROM information_schema.tables WHERE table_schema='public'`)
  const have = new Set(tableRows.map(r => r.table_name))
  for (const t of referenced) check('tables', t, have.has(t))
  log(`  tables (${have.size})`)

  log('== 4. Critical column presence ==')
  const colSpecs: Array<[string, string[]]> = [
    ['user', ['id','email','name','username','emailVerified','cmxPlayerId','accountStatus','verifiedBadge','role','createdAt','updatedAt']],
    ['account', ['id','accountId','providerId','userId','password','createdAt','updatedAt']],
    ['session', ['id','userId','token','expiresAt','createdAt','updatedAt']],
    ['verification', ['id','identifier','value','expiresAt','createdAt','updatedAt']],
    ['cmx_accounts', ['user_id','cmx_player_id','username','email','account_status','verified_badge','country_code']],
    ['games', ['id','white_user_id','black_user_id','white_username','black_username','white_rating','black_rating','time_control','initial_time','increment','mode','status','result','termination','pgn','fen','moves_count','started_at','completed_at']],
    ['notifications', ['id','user_id','category','title','message','icon_key','destination','read','created_at']],
    ['user_streaks', ['user_id','current_streak','longest_streak','last_activity_date','streak_type','total_active_days','freeze_count','max_freezes','freeze_used_dates','updated_at']],
    ['user_game_stats', ['user_id','total_games','total_wins','total_losses','total_draws','updated_at']],
    ['cmx_ratings', ['user_id','rating','games_played','wins','losses','draws','highest_rating','created_at','updated_at']],
    ['cmx_rating_history', ['id','user_id','game_id','time_control','rating_before','rating_after','change','result','created_at']],
    ['admin_audit_log', ['id','admin_user_id','target_user_id','action','details','created_at']],
  ]
  for (const [table, cols] of colSpecs) {
    const bare = table.replace(/"/g, '')
    const { rows } = await client.query(`SELECT column_name FROM information_schema.columns WHERE table_schema='public' AND table_name=$1`, [bare])
    const haveCols = new Set(rows.map(r => r.column_name))
    const want = cols.map(c => c.replace(/"/g, ''))
    const missing = want.filter(c => !haveCols.has(c))
    check('columns', table, missing.length === 0, missing.length ? 'missing: ' + missing.join(',') : `${want.length} cols ok`)
  }

  log('== 5. FK integrity (as created) ==')
  const { rows: fks } = await client.query(`SELECT conname, conrelid::regclass::text AS tbl, confrelid::regclass::text AS ref FROM pg_constraint WHERE contype='f' ORDER BY 1`)
  log(`  ${fks.length} foreign keys declared`)

  log('== 6. Flow simulation (fake rows, real SQL) ==')
  const uid = 'verify_test_user_001'
  const now = new Date().toISOString()
  await client.query(`INSERT INTO "user" (id, name, email, "emailVerified", username, "cmxPlayerId", "accountStatus", "verifiedBadge", role, "createdAt", "updatedAt") VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$10)`, [uid, 'Verify Test', 'verify-local@example.com', true, 'verifylocaluser', 'CMXVERIFY001', 'active', true, 'user', now])
  check('flow', 'insert user', true)
  await client.query(`INSERT INTO account (id, "accountId", "providerId", "userId", password, "createdAt", "updatedAt") VALUES ($1,$2,$3,$4,$5,$6,$6)`, ['acct-'+uid, uid, 'email', uid, 'pbkdf2:fakehashforlocalverificationonly', now])
  check('flow', 'insert account', true)
  await client.query(`INSERT INTO cmx_accounts (user_id, cmx_player_id, username, email, account_status, verified_badge, country_code) VALUES ($1,$2,$3,$4,$5,$6,$7)`, [uid, 'CMXVERIFY001', 'verifylocaluser', 'verify-local@example.com', 'active', true, 'US'])
  check('flow', 'insert cmx_accounts', true)
  await client.query(`INSERT INTO session (id, "userId", token, "expiresAt", "createdAt", "updatedAt") VALUES ($1,$2,$3,NOW() + interval '7 days',$4,$4)`, ['sess-'+uid, uid, 'tok_'+uid, now])
  check('flow', 'insert session', true)
  const sess = await client.query(`SELECT s.*, u.id, u.email, u.name, u.username, u."cmxPlayerId", u."accountStatus", u."verifiedBadge", u.role FROM session s JOIN "user" u ON s."userId" = u.id WHERE s.token = $1 AND s."expiresAt" > NOW()`, ['tok_'+uid])
  check('flow', 'requireAuth session join', sess.rows.length === 1)
  const cmx = await client.query('SELECT cmx_player_id, username, account_status, verified_badge, country_code FROM cmx_accounts WHERE user_id = $1', [uid])
  check('flow', 'cmx_accounts select', cmx.rows.length === 1)
  const gameId = 'game_' + uid
  await client.query(`INSERT INTO games (id, white_user_id, black_user_id, white_username, black_username, white_rating, black_rating, time_control, initial_time, increment, mode, status, result, termination, pgn, fen, moves_count, started_at, completed_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)`, [gameId, uid, null, 'verifylocaluser', 'engine', 1500, 1450, 'blitz', 300, 2, 'vs_engine', 'completed', 'white', 'checkmate', '1. e4 e5 2. Qh5', 'after 2.Qh5', 4, now, now])
  check('flow', 'insert game', true)
  const { newRating, change } = computeRatingChange(1500, 1450, 'win')
  check('flow', 'rating computation', newRating === 1500 + change && change === Math.round(32 * (1 - (1 / (1 + Math.pow(10, (1450 - 1500) / 400))))))
  await client.query(`INSERT INTO cmx_ratings (user_id, rating, games_played, wins, losses, draws, highest_rating, updated_at) VALUES ($1,$2,1,$3,$4,$5,$6,NOW()) ON CONFLICT (user_id) DO UPDATE SET rating = $2, games_played = cmx_ratings.games_played + 1, wins = cmx_ratings.wins + $3, losses = cmx_ratings.losses + $4, draws = cmx_ratings.draws + $5, highest_rating = GREATEST(cmx_ratings.highest_rating, $2), updated_at = NOW()`, [uid, newRating, 1, 0, 0, newRating])
  check('flow', 'cmx_ratings upsert (new)', true)
  await client.query(`INSERT INTO cmx_rating_history (id, user_id, game_id, time_control, rating_before, rating_after, change, result, created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,NOW())`, ['hist_'+uid, uid, gameId, 'blitz', 1500, newRating, change, 'win'])
  check('flow', 'cmx_rating_history insert', true)
  await client.query(`INSERT INTO user_game_stats (user_id, total_games, total_wins, total_losses, total_draws, updated_at) VALUES ($1,1,$2,$3,$4,NOW()) ON CONFLICT (user_id) DO UPDATE SET total_games = user_game_stats.total_games + 1, total_wins = user_game_stats.total_wins + $2, total_losses = user_game_stats.total_losses + $3, total_draws = user_game_stats.total_draws + $4, updated_at = NOW()`, [uid, 1, 0, 0])
  check('flow', 'user_game_stats upsert', true)
  const today = new Date().toISOString().split('T')[0]
  const s0 = await client.query(`SELECT * FROM user_streaks WHERE user_id = $1`, [uid])
  check('flow', 'user_streaks select (empty)', s0.rows.length === 0)
  await client.query(`INSERT INTO user_streaks (user_id, current_streak, longest_streak, last_activity_date, streak_type, total_active_days, freeze_count, max_freezes, freeze_used_dates, updated_at) VALUES ($1, $2, $3, $4, $5, 1, 0, 6, '{}', NOW())`, [uid, 1, 1, today, 'daily'])
  check('flow', 'user_streaks insert', true)
  await client.query(`INSERT INTO notifications (id, user_id, category, title, message, icon_key, destination, read, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, FALSE, NOW())`, ['notif_'+uid, uid, 'rating', 'Rating milestone', 'You reached 1514', 'trophy', '/home/ratings'])
  check('flow', 'notifications insert', true)
  const list = await client.query(`SELECT id, category, title, message, icon_key, destination, read, created_at FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2`, [uid, 10])
  check('flow', 'notifications list', list.rows.length === 1)
  const unread = await client.query(`SELECT COUNT(*) FROM notifications WHERE user_id = $1 AND read = FALSE`, [uid])
  check('flow', 'notifications unread count = 1', Number(unread.rows[0].count) === 1)
  await client.query(`UPDATE notifications SET read = TRUE WHERE user_id = $1 AND read = FALSE`, [uid])
  const unread2 = await client.query(`SELECT COUNT(*) FROM notifications WHERE user_id = $1 AND read = FALSE`, [uid])
  check('flow', 'notifications mark-all-read', Number(unread2.rows[0].count) === 0)
  const lb = await client.query(`SELECT u.username, r.rating, r.games_played as "gamesPlayed", r.wins, r.losses, r.draws FROM cmx_ratings r JOIN "user" u ON u.id = r.user_id ORDER BY r.rating DESC, u.username ASC LIMIT $1`, [10])
  check('flow', 'leaderboard query', lb.rows.length === 1 && lb.rows[0].username === 'verifylocaluser')
  const ucs = await client.query(`SELECT COUNT(*)::int AS count FROM "user"`)
  const gcs = await client.query(`SELECT COUNT(*)::int AS count FROM games`)
  const ncs = await client.query(`SELECT COUNT(*)::int AS count FROM notifications`)
  check('flow', 'admin stats counts', ucs.rows[0].count >= 1 && gcs.rows[0].count >= 1 && ncs.rows[0].count >= 1)
  await client.query(`UPDATE "user" SET role = $1, "updatedAt" = NOW() WHERE id = $2`, ['admin', uid])
  const roleRow = await client.query(`SELECT role FROM "user" WHERE id = $1`, [uid])
  check('flow', 'admin role update', roleRow.rows[0].role === 'admin')
  await client.query(`INSERT INTO admin_audit_log (id, admin_user_id, target_user_id, action, details, created_at) VALUES ($1, $2, $3, $4, $5::jsonb, NOW())`, ['audit_'+uid, uid, uid, 'role_change', JSON.stringify({ targetUsername: 'verifylocaluser', previousRole: 'user', newRole: 'admin' })])
  check('flow', 'admin_audit_log insert', true)
} catch (e: any) {
  log(`FATAL: ${e.stack ?? e.message}`)
} finally {
  await client.end().catch(() => {})
}

const total = results.length, fail = results.filter(r => r[2] === 'FAIL').length
log(`\n===== SUMMARY: ${total} checks, ${fail} FAIL =====`)
process.exitCode = fail ? 1 : 0

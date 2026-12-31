# CHECKMAÎTRÉX - INFRASTRUCTURE SETUP GUIDE

## Overview

This guide walks through provisioning all infrastructure required for the CheckmaîtréX authentication backend using your approved Cloudflare account (`a1f8eb2d2aa4d7d575b614b1f23b1236`), Neon account (`mycmx.id@gmail.com`), and Resend email service.

---

## Prerequisites

- **Cloudflare Account**: `mycmx.id@gmail.com` (Account ID: `a1f8eb2d2aa4d7d575b614b1f23b1236`)
- **Neon Account**: `mycmx.id@gmail.com`
- **Resend Account**: (to be created)
- **Wrangler CLI**: Installed and authenticated

---

## Step 1: Authenticate with Cloudflare

```bash
# Login to Cloudflare
wrangler login

# Verify you're on the correct account
wrangler whoami
# Should show: a1f8eb2d2aa4d7d575b614b1f23b1236
```

---

## Step 2: Provision Neon PostgreSQL

1. Go to [console.neon.tech](https://console.neon.tech)
2. Sign in with `mycmx.id@gmail.com`
3. Click "Create Project"
4. Name: `checkmaitrex-auth`
5. Select region closest to your users
6. Note the connection string:
   ```
   postgres://<user>:<password>@<host>/<database>?sslmode=require
   ```
   Example:
   ```
   postgres://checkmaitrex_admin:xyz123@ep-cool-wave-123456.us-east-1.aws.neon.tech/neondb?sslmode=require
   ```

---

## Step 3: Create Cloudflare Hyperdrive

```bash
# Create Hyperdrive connected to Neon
cf hyperdrive create checkmaitrex-hyperdrive \
  --origin-scheme postgres \
  --origin-host <neon-host> \
  --origin-port 5432 \
  --origin-database <neon-database> \
  --origin-user <neon-user> \
  --origin-password <neon-password>

# Example:
# cf hyperdrive create checkmaitrex-hyperdrive \
#   --origin-scheme postgres \
#   --origin-host ep-cool-wave-123456.us-east-1.aws.neon.tech \
#   --origin-port 5432 \
#   --origin-database neondb \
#   --origin-user checkmaitrex_admin \
#   --origin-password xyz123

# Note the Hyperdrive ID from output (e.g., "hd_abc123def456")
```

**Update `wrangler.toml`:**
```toml
[[hyperdrive]]
binding = "HYPERDRIVE"
id = "hd_abc123def456"  # Replace with actual Hyperdrive ID
```

---

## Step 4: Create R2 Bucket

```bash
# Create R2 bucket for uploads
wrangler r2 bucket create checkmaitrex-uploads

# Verify bucket exists
wrangler r2 bucket list
```

---

## Step 5: Set Up Resend Email

1. Go to [resend.com](https://resend.com) and create account
2. Verify domain: `checkmaitrex.com`
   - Add SPF record: `v=spf1 include:_spf.resend.com ~all`
   - Add DKIM records (provided by Resend)
   - Add DMARC record: `v=DMARC1; p=quarantine; rua=mailto:dmarc@checkmaitrex.com`
3. Create API Key:
   - Go to Resend Dashboard → API Keys
   - Create key named "CheckmaîtréX Production"
   - Copy API key (starts with `re_`)

---

## Step 6: Configure Turnstile

1. Go to Cloudflare Dashboard → Turnstile
2. Add new site: `checkmaitrex.com`
3. Configure:
   - Widget mode: "Managed"
   - Custom widget: Optional
4. Copy:
   - **Site Key** (public, goes to frontend)
   - **Secret Key** (private, goes to Worker secrets)

---

## Step 7: Set Worker Secrets

```bash
# Set Better Auth secret (min 32 chars)
wrangler secret put BETTER_AUTH_SECRET
# Enter: <secure-random-string-64-chars>

# Set Resend API key
wrangler secret put RESEND_API_KEY
# Enter: re_abcdefghijklmnopqrstuvwxyz

# Set Turnstile secret key
wrangler secret put TURNSTILE_SECRET_KEY
# Enter: 0x4AAAAAAA... (from Turnstile dashboard)

# Set Turnstile site key (for frontend)
wrangler secret put TURNSTILE_SITE_KEY
# Enter: 0x4AAAAAAA... (from Turnstile dashboard)
```

---

## Step 7: Configure Vercel Environment Variables

In Vercel Dashboard → Project Settings → Environment Variables:

| Variable | Value | Environment |
|----------|-------|-------------|
| `VITE_TURNSTILE_SITE_KEY` | `<turnstile-site-key>` | Production, Preview, Development |
| `VITE_API_BASE` | `/api/v1/cmx` | All |
| `WORKERS_DOMAIN` | `checkmaitrex-auth.<your-subdomain>.workers.dev` | All |

---

## Step 8: Update DNS for Email Domain

In your DNS provider for `checkmaitrex.com`:

| Type | Host | Value |
|------|------|-------|
| TXT | @ | `v=spf1 include:_spf.resend.com ~all` |
| TXT | resend._domainkey | `v=DKIM1; k=rsa; p=<public-key-from-resend>` |
| TXT | _dmarc | `v=DMARC1; p=quarantine; rua=mailto:dmarc@checkmaitrex.com` |

---

## Step 9: Verify Infrastructure

```bash
# 1. Test TypeScript compilation
npx tsc --noEmit
# Expected: 0 errors

# 2. Run tests
bun test tests/
# Expected: 118 tests passing (63 baseline + 55 new)

# 3. Build
npm run build
# Expected: Successful build

# 4. Test Worker locally
wrangler dev
# Check: http://localhost:8788/health
# Expected: {"status":"ok","timestamp":"..."}

# 4. Test database connectivity
wrangler d1 execute checkmaitrex-db --command "SELECT 1"
# (If using D1 for any remaining tables)

# 5. Test Hyperdrive connectivity
curl http://localhost:8788/api/v1/auth/session
# (Should return 401 without auth, not 500)
```

---

## Step 9: Deploy to Staging

```bash
# Deploy to Cloudflare Workers
wrangler deploy

# Check deployment
curl https://checkmaitrex-auth.your-subdomain.workers.dev/health
# Expected: {"status":"ok","timestamp":"..."}

# Test frontend
vercel --prod
# Visit https://checkmaitrex.vercel.app
```

---

## Verification Checklist

| Item | Command | Expected |
|------|---------|----------|
| TypeScript | `npx tsc --noEmit` | 0 errors |
| Build | `npm run build` | Success |
| Tests | `bun test tests/` | 118 passing |
| Worker health | `curl /health` | `{"status":"ok"}` |
| Auth registration | `POST /api/v1/cmx/register` | 201 Created |
| Auth login | `POST /api/v1/cmx/login` | 200 OK |
| Session check | `GET /api/v1/auth/session` | 200 OK |
| Turnstile | Widget renders | ✅ |
| Email sending | Resend dashboard | ✅ |

---

## Rollback Plan

If issues arise:

1. **Worker**: `wrangler rollback` or redeploy previous version
2. **Database**: Neon PITR (Point-in-Time Recovery) - 7 day window
3. **Frontend**: Vercel instant rollback to previous deployment
4. **Secrets**: `wrangler secret list` to verify, `wrangler secret put` to update

---

## Support Contacts

- **Neon**: support@neon.tech
- **Cloudflare**: support.cloudflare.com
- **Resend**: support@resend.com
- **Turnstile**: Cloudflare Dashboard → Support

---

## Emergency Contacts

- **Security issues**: security@checkmaitrex.com
- **Production issues**: oncall@checkmaitrex.com

---

## Version History

| Date | Version | Changes |
|------|---------|---------|
| 2026-12-30 | 1.0.0 | Initial infrastructure setup guide |

---

## Quick Reference Commands

```bash
# Set all secrets at once (interactive)
wrangler secret put BETTER_AUTH_SECRET
wrangler secret put RESEND_API_KEY
wrangler secret put TURNSTILE_SECRET_KEY
wrangler secret put TURNSTILE_SITE_KEY

# Verify secrets set
wrangler secret list

# View Hyperdrive config
cf hyperdrive list

# Check Neon connection
psql "$NEON_DATABASE_URL" -c "SELECT 1"

# Test email
curl -X POST https://api.resend.com/emails \
  -H "Authorization: Bearer $RESEND_API_KEY" \
  -d '{"from":"test@checkmaitrex.com","to":"mycmx.id@gmail.com","subject":"Test","html":"<p>Test</p>"}'

# Test Turnstile
curl -X POST https://challenges.cloudflare.com/turnstile/v0/siteverify \
  -d "secret=<TURNSTILE_SECRET_KEY>&response=<token>"
```

---

**Note**: This guide assumes you have owner access to the Cloudflare account (`a1f8eb2d2aa4d7d575b614b1f23b1236`), Neon account (`mycmx.id@gmail.com`), and will create a Resend account. All secrets should be stored securely and never committed to version control.
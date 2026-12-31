# CheckmaîtréX transactional mail via Google Apps Script

This directory contains the Google Apps Script web app that the `cmx-auth`
Workers use to send OTP, email-verification, and password-reset emails from
`CheckmaîtréX App <cmx.id@gmail.com>`.

The Worker calls this web app with:

```json
{
  "token": "<APPS_SCRIPT_SECRET>",
  "to": "recipient@example.com",
  "subject": "Subject",
  "html": "<p>HTML body</p>",
  "text": "Plain-text fallback"
}
```

The web app returns `{"ok":true}` on success or
`{"ok":false,"error":"..."}` on failure.

## Setup

1. Sign in to <https://script.google.com> with the Google account that should
   be the sender (`cmx.id@gmail.com`).
2. Create a new project.
3. Replace the default `Code.gs` contents with `Code.gs` from this directory.
4. Open **Project Settings** (gear icon) → **Script Properties** → **Add
   script property**:
   - Property: `SHARE_SECRET`
   - Value: a long random string (for example `openssl rand -hex 32`)
5. Deploy: **Deploy → New deployment → Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Authorize the deployment when prompted and copy the URL that ends in
   `/exec` (not `/dev`).
7. Put that URL in the Worker as `APPS_SCRIPT_URL`. Put the same
   `SHARE_SECRET` value in the Worker as `APPS_SCRIPT_SECRET`.

If the code changes later, update the deployment (**Manage deployments →
Edit → New version**) so the deployed web app matches `Code.gs`.

## Test

From a terminal:

```bash
curl -X POST "<APPS_SCRIPT_URL>" \
  -H "Content-Type: application/json" \
  -d '{"token":"<SHARE_SECRET>","to":"you@example.com","subject":"Test","html":"<p>Test</p>","text":"Test"}'
```

Expected response:

```json
{"ok":true}
```

## Limits and notes

- A personal Gmail account via Apps Script has roughly **100 email
  recipients per day** (rolling 24 hours). If the limit is reached, sends
  fail until the quota resets. Google Workspace accounts may have a higher
  limit.
- Gmail may classify the message as spam. Check the recipient's spam folder
  and ask them to add the sender to contacts.
- The web app URL is public, but the shared secret is required. Use a long
  random secret, enable 2FA on the Google account, and rotate it if it
  leaks.
- Do not commit real `SHARE_SECRET` or `APPS_SCRIPT_SECRET` values.
- This is a small-scale workaround, not a dedicated transactional email
  provider. For high volume or stronger deliverability, migrate to a
  provider with a verified sending domain.
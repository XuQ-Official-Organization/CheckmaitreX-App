# Chess Corner content libraries

These files are the source of truth for the three GitHub-managed daily cards:

- `facts.json` — rules and chess facts, each with an authoritative source link.
- `history.json` — dated chess-history anniversaries and biographical highlights, each with a source link.
- `tips.json` — original instructional tips maintained by the CheckmaîtréX editorial team.

## Content rules

1. Keep each `id` unique within its library and stable after publication.
2. Add entries rather than replacing established content; correct errors with a focused edit.
3. Facts and history entries must include a human-readable source title and an HTTPS source URL.
4. Use `MM-DD` for history anniversaries. If no event is recorded for today's local date, the card clearly presents a rotating history spotlight instead of claiming it happened today.
5. Keep entries concise, accurate, and suitable for a general chess audience.
6. Run `npm run validate:chess-corner` before submitting content changes. The production build also runs this validation.

## Rotation and runtime

The content is bundled with the frontend at build time. Selection is deterministic by the visitor's local calendar date, requires no database, network request, account, API key, or runtime service, and remains available offline. Calendar-day arithmetic avoids daylight-saving-time drift. The existing Daily Chess Quote component and its local history/rotation logic are independent and must not be modified as part of these libraries.

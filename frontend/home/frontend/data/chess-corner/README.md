# Chess Corner content system

These GitHub-managed JSON libraries are the source of truth for the three daily cards:

- `facts.json` — chess rules, notation, competition procedures, variants, and chess knowledge.
- `history.json` — verified anniversaries and clearly labelled historical spotlights.
- `tips.json` — practical lessons progressing from beginner through advanced play.

## Runtime architecture

The current implementation is a **static content backend**:

1. Editors add and review entries in GitHub.
2. The JSON libraries are validated during every production build.
3. Vite bundles the approved content into the application.
4. A deterministic selector chooses one item per library using the visitor's local calendar date.
5. No database, runtime API, paid AI, API key, or external runtime service is required.

This is intentional: the three cards are editorial daily content, not live game-state data. Bundled content loads quickly, works offline after the app is cached, and cannot fail because a third-party API is unavailable.

## Daily rotation and exhaustion policy

- Each library rotates independently; Facts, Tips, and History do not advance in lockstep.
- The same local calendar date always selects the same item.
- Each item is selected once per full library cycle before the sequence repeats.
- If the library is exhausted, the selector starts the next cycle deterministically. The card never becomes blank.
- Repetition after exhaustion is an honest fallback, not new content. To avoid frequent repeats, expand libraries before they approach the end of their cycle.
- Today in Chess uses an exact-date anniversary only when one exists. Otherwise, it displays a historical spotlight and must not claim that the event happened on today's date.

## Content expansion policy

- Keep IDs unique and stable; append new entries rather than replacing published entries.
- Keep facts and history entries source-backed with a human-readable source title and HTTPS URL.
- Tips should be original, actionable, and technically sound; add a difficulty/category tag when the schema is expanded.
- Aim for at least 365 approved entries per daily library for a one-year no-repeat cycle, then continue expanding. Treat 365 as an editorial quality target, not a reason to publish weak or unverified filler. Facts and history require source verification; tips require a distinct, actionable coaching point.
- Review the inventory at least quarterly. Add a new batch when any library has fewer than 90 unused daily entries remaining.
- Never generate fake historical dates or unsupported records just to fill the calendar.

## Editorial and technical validation

Run `npm run validate:chess-corner` and `npm run test:chess-corner` before submitting content changes. The production build runs both checks before TypeScript and Vite. It checks:

- schema version and non-empty libraries;
- unique IDs and duplicate text;
- required fields and HTTPS source links;
- valid month/day values and integer history years;
- deterministic rotation without repeats until each library is exhausted, simulated across five full cycles;
- a separate behavior test that executes the actual TypeScript daily selector against the JSON libraries, including exact-date anniversaries, stable same-day selection, and historical spotlight labeling.

## Future API migration

Do not add a database or external API solely to serve these three daily cards. If an editor dashboard, scheduled publishing, multi-language editorial workflow, or frequently updated live content becomes necessary, introduce a first-party content API behind the same selector contract. Keep the JSON files as the durable source/export format and preserve an offline bundled fallback. This avoids a rewrite and avoids making the homepage depend on a third-party service.

The existing Daily Chess Quote and Daily Chess Challenge remain separate and must not be changed by edits to these libraries.

## Current reviewed inventory

The content expansion branch currently contains 90 facts, 120 tips, and 46 historical entries. The two added history spotlights are year-based and intentionally have no fabricated month/day. Continue expansion in reviewed batches; do not label a library as a full-year cycle until it contains at least 365 approved unique entries.

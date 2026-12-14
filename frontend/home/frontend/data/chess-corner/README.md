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
- Target: at least 1,500 approved, unique entries in each of the three daily libraries (4,500 total) and 1,500 approved, unique entries in each of the seven Daily Chess Quote categories (10,500 quotes total). This target supersedes the earlier 10,000-per-library goal and is a content target, not permission to weaken quality or fabricate entries. Expand in small, source-backed batches; preserve every existing record and behavior.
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

Daily Chess Quote remains a separate, GitHub-managed source with seven existing categories. Its quote records may be expanded additively, but the current category rotation, daily selection behavior, localStorage history, IDs, and UI must remain unchanged. Daily Chess Challenge is also preserved.

## Current reviewed inventory

The content libraries currently contain 398 facts, 932 tips, and 197 historical entries. The seven Daily Chess Quote categories currently contain 14 Philosophy, 14 Strategy & Calculations, 12 Psychology & Mindset, 17 Learning & Mastery, 14 Competition & Sportsmanship, 31 Theory & Principles, 31 History & Legacy entries (133 total; target 1,500 per category / 10,500 total). These are inventory counts, not verified unique-count certifications; legacy duplicates remain preserved. The added history spotlights are year-based and intentionally have no fabricated month/day. Continue additive expansion toward 1,500 entries in each of the three daily libraries and 1,500 entries in each Daily Chess Quote category. Run `npm run report:content` for the current gap.

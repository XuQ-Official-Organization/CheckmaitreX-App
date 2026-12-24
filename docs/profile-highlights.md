# Player Highlights

## Purpose

The **Highlights** area on a player's Profile page is a dynamic showcase of the player's highest qualifying recent accomplishment. It is intended to surface the most significant thing the player has recently reached or achieved, rather than display a general activity feed or duplicate the full Achievements list.

The system selects the highlight automatically. The player does not need to nominate, submit, or approve a highlight.

## Core product rules

1. **Highest qualifying accomplishment wins.** The system evaluates eligible accomplishments and selects the one with the highest significance according to the platform's defined ranking rules. It must not simply choose the most recent event.
2. **Rolling seven-day eligibility window.** Only newly recorded qualifying accomplishments from the previous seven days are candidates for replacing the current highlight. Use authoritative event timestamps and a consistent time basis (UTC recommended).
3. **Dynamic updates.** When a higher-ranked qualifying accomplishment is recorded within the seven-day window, it becomes the featured highlight automatically.
4. **No downgrade from a lesser event.** A newer but lower-ranked accomplishment must not replace a higher-ranked current highlight.
5. **Persistence.** The seven-day window controls eligibility for a new highlight; it is not an expiration timer. If no higher-ranked qualifying accomplishment appears, keep displaying the current highlight, even after its event is older than seven days.
6. **No fabricated claims.** Only accomplishments supported by authoritative CheckmaîtréX records or trusted integrations may be considered. Unverified, user-entered claims must not be presented as confirmed accomplishments.
7. **No player approval workflow.** Selection and replacement are automatic. Administrative correction/moderation may be provided separately to address invalid or disputed source records.

## Candidate accomplishment examples

The following are possible categories, subject to actual product capabilities and authoritative data availability:

- A new personal-best chess rating or rating milestone.
- A verified tournament result, title, or placement.
- A significant competitive milestone recorded by the platform.
- A meaningful platform milestone, where the platform has a defined and consistent significance scale.

These are examples, not a claim that every category or data integration currently exists. Routine activity (such as logging in, sending a friend request, or playing an ordinary game) should not qualify by itself.

## Significance and selection logic

- Maintain a documented, deterministic significance ranking for supported accomplishment types. The ranking must be consistent across players and must not be based on subjective LLM judgment.
- Compare eligible candidates by significance first.
- When candidates have equal significance, use the category-specific best result or metric where applicable; if still tied, prefer the more recent verified accomplishment.
- A lower-ranked candidate must not displace a higher-ranked highlight solely because it happened later.
- The ranking taxonomy and thresholds must be versioned and reviewed when new accomplishment categories are introduced.
- Do not compare unrelated raw values (for example, a rating number against a tournament placement number) without a defined common significance ranking.

## Display requirements

- Keep the section name **Highlights**.
- Feature one primary accomplishment at a time so the section communicates the player's strongest recent milestone clearly.
- Show a concise accomplishment title, relevant value/result, and the date achieved.
- Where useful, include a short contextual label (for example, Personal Best, Tournament Result, or Rating Milestone).
- Do not show sample/demo values as real player accomplishments.
- If a player has no qualifying accomplishment yet, show a neutral empty state such as **No highlights yet** rather than inventing one.
- The full achievement history remains in the separate Achievements area; Highlights is a curated single-item showcase, not a replacement for that history.

## Data and backend requirements

- Store each qualifying accomplishment as a durable, attributable event with player/account reference, category, verified result/value, event timestamp, source, and validity status.
- Store the currently selected highlight as a reference to its source accomplishment, or derive it from the event history using the same deterministic rules. Avoid maintaining conflicting copies of the same result.
- Evaluate new candidate events against the rolling seven-day window whenever authoritative accomplishment data is recorded; use a reliable scheduled/reconciliation process as a safeguard if needed.
- Preserve the current highlight when no eligible candidate outranks it.
- Provide a safe correction path for invalidated or corrected source events, including recomputing the player's highlight from valid records.
- Enforce server-side validation and authorization. The frontend must not be the source of truth for accomplishment validity, ranking, or selection.
- Record enough decision metadata to explain why a candidate was selected or rejected (for example, source event, ranking rule version, and evaluation timestamp).

## Privacy, integrity, and abuse prevention

- Respect the player's profile visibility and access-control rules when displaying Highlights.
- Do not expose private tournament, account, or moderation information through a public highlight.
- Prevent users from directly editing the selected highlight or submitting unsupported values as verified results.
- Treat external tournament/rating data as untrusted until validated against an approved source and matching player identity.

## Implementation and verification checklist

- [ ] Define and approve the supported accomplishment categories and deterministic significance ranking.
- [ ] Define category-specific thresholds and tie-break rules.
- [ ] Add durable accomplishment-event data structures and source attribution.
- [ ] Implement the rolling seven-day candidate eligibility calculation.
- [ ] Implement automatic selection of the highest-ranked qualifying accomplishment.
- [ ] Ensure a newer lower-ranked event cannot replace a higher-ranked highlight.
- [ ] Ensure the selected highlight persists beyond seven days until a higher-ranked qualifying accomplishment replaces it or its source event is invalidated.
- [ ] Implement correction/recomputation for invalid or corrected accomplishment records.
- [ ] Build the single-highlight Profile UI and a truthful empty state.
- [ ] Enforce profile visibility, server-side validation, and anti-tampering protections.
- [ ] Test boundary timestamps, seven-day window behavior, ranking, ties, persistence, invalidation, and concurrent event processing.
- [ ] Verify frontend, backend, database, integrations, security, and deployment behavior before marking the feature complete.

## Status

**Approved product direction; documented for future implementation.** This document does not claim that accomplishment ingestion, ranking, automatic updates, UI, backend, database, integrations, or tests are implemented.

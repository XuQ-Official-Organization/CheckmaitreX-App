# NEW Authoring Plan — 6,922-Record Shortfall (20,000 target)

**Status:** AWAITING OWNER SCOPE / SOURCE / REVIEWER AUTHORIZATION  
**Branch:** `content/integrity-quality-engine` (no merge to main, no deploy, no settings changes)  
**Date:** 2026-12-15  
**Prepared by:** Kilo Code QA agent

---

## 1. Current state (after Batch 61)

| Metric | Value |
|---|---|
| Existing inventory total | 13,078 |
| Published | 1,461 |
| NeedsResearch | 2,772 |
| Rejected | 8,845 |
| Gap to 20,000 target | **6,922** |

Even if *every* existing NeedsResearch record were verified and published, the ceiling is 13,078 < 20,000. Therefore **new records must be authored** to reach 20,000. No new records may be generated until the owner authorizes scope, sources, and reviewers.

## 2. Guiding constraints (non-negotiable)

- No fabricated quotes/facts/tips/history; no false `verified`.
- Wikiquote/Wikipedia Tier 3 alone never verifies a claim; Tier 1/2 required for factual origins.
- Never sacrifice quality for quantity; never template-generate volume.
- Preserve all record IDs and texts; never delete records.
- Fail-closed publication gate: `verified` + `evidenceLocator` + Tier 1/2 + integer `editorialScore` 90–100 + `published` + editorial `approved` + `reviewedBy`; rejected/disputed/needs_research/quarantined/draft/under_review/archived never publish.
- Quotes: promote only on EXACT wording + attribution confirmed in a fetched Tier 1/2 locus; paraphrase/fragment-only = hold.
- Every status change needs auditable `reviewNote`/ledger reason.
- GENERATED ≠ VALIDATED ≠ APPROVED ≠ PUBLISHED.
- Do not merge/deploy/force-push/change settings/secrets/submit approvals/resume PR #22 without explicit owner authorization.

## 3. Proposed source-backed authoring scope

The 6,922 shortfall should be filled by authoring **new, verifiable chess-history records** against Tier 1/2 loci, distributed across categories to balance the inventory. Proposed allocation (adjustable per owner):

| Category | Existing published | Target per category | New records to author | Primary Tier 1/2 source classes |
|---|---|---|---|---|
| chess-facts | 517 | 2,000 | ~1,483 | FIDE handbook/statutes, FIDE Chess Museum, OlimpBase, ChessBase news, official federation pages |
| chess-tips | 531 | 2,000 | ~1,469 | Original SME/editorial writing (no citations required; gate = approved + score + reviewer) |
| today-in-chess-history | 286 | 2,000 | ~1,714 | FIDE champion biographies/timeline, Chess.com player profiles, OlimpBase event tables, IBM Deep Blue heritage |
| chess-philosophy | 16 | 2,000 | ~1,984 | Tier 1/2 chess literature, verified quotes only (exact-match loci) |
| chess-strategy-calculations | 13 | 2,000 | ~1,987 | FIDE/ChessBase instructional, verified openings literature |
| chess-psychology-mindset | 15 | 2,000 | ~1,985 | Verified player interviews, sports-psychology sources |
| chess-learning-mastery | 14 | 2,000 | ~1,986 | FIDE/Chess.com training material, SME writing |
| chess-competition-sportsmanship | 11 | 2,000 | ~1,989 | FIDE Laws/handbook, verified tournament reports |
| chess-theory-principles | 30 | 2,000 | ~1,970 | FIDE/ChessBase theory, verified opening literature |
| chess-history-legacy-quotes | 28 | 2,000 | ~1,972 | Wikisource/Gutenberg primary transcriptions (Tier 1), chesshistory.com/Chess.com/USChess reproductions (Tier 2) |
| **TOTAL** | **1,461** | **20,000** | **~18,539** | |

*(New records to author ≈ gap to target across all categories. Per-category targets sum to 20,000; existing published counts toward each category's 2,000 cap.)*

**Recommended pilot:** Author and verify **50–100 records** first (≈5–10 per category), run them through the full gate, and have the owner review the pilot before authorizing volume.

## 4. Sourcing workflow (per record)

1. **Draft** record with ID, title, detail, year/monthDay, sourceTitle, sourceUrl.
2. **Fetch** Tier 1/2 locus (official FIDE page, FIDE Chess Museum biography/timeline, OlimpBase table, ChessBase news, Chess.com top-player profile, IBM heritage, Wikisource/Gutenberg for quotes).
3. **Clause-level verification**: every characterization word, venue, date, ordinal, score, age numeral, qualifier must appear verbatim or clean-exact in the fetched locus. Any single absent clause = hold.
4. **Record evidenceLocator** with verbatim quoted clauses + fetch date + file path.
5. **Set** `verificationStatus: verified`, `publicationStatus: published`, `editorialReviewStatus: approved`, `sourceTier: 1|2`, `editorialScore: 90–100 (integer)`, `reviewedBy`, `lastVerifiedAt`.
6. **Gate check**: 0 violations before commit; audit `reviewNote`.
7. **Update ledgers**: `batch-ledger.json` (batch entry + rejectedNew/promoted), `category-inventory.json` (by DELTA only), `progress.json` (checkpoint).
8. **Commit + push** explicitly to `content/integrity-quality-engine` with token URL; verify remote SHA via `git ls-remote`.

## 5. Per-record verification/approval gate (fail-closed)

A record publishes ONLY if ALL of the following hold:

- `verificationStatus === 'verified'`
- `publicationStatus === 'published'`
- `editorialReviewStatus === 'approved'`
- `evidenceLocator` present, non-empty, cites fetched Tier 1/2 locus with verbatim clauses
- `sourceTier` ∈ {1, 2}
- `editorialScore` is an integer in [90, 100]
- `reviewedBy` present
- `lastVerifiedAt` present

Any missing/unknown status → **never publishes**. No fallback to unfiltered library. Empty eligible set → safe empty state.

## 6. Ledger update rule (delta, not recompute)

`category-inventory.json` totals span all 10 categories. Update by **DELTA** (+promoted / −needsResearch / +rejected). Never recompute from the 3 JSON datasets (`facts.json`, `tips.json`, `history.json`) alone — 7 quote categories live in `frontend/home/frontend/data/daily-quotes/*.ts`.

## 7. Pilot deliverables (first 50–100 records)

For owner review and authorization:

- List of proposed new record IDs/titles/details with source URLs
- Fetched Tier 1/2 locus excerpts (verbatim clause quotes)
- Completed gate check report (0 violations)
- `batch-ledger.json` batch entry + `category-inventory.json` delta + `progress.json` checkpoint
- Commit + remote SHA verification

## 8. Authorization requested from owner

1. **Scope authorization:** Approve authoring ~6,922 new records across the 10 categories (or adjusted per-category counts above).
2. **Source authorization:** Approve the Tier 1/2 source classes (FIDE official, FIDE Chess Museum, OlimpBase, ChessBase, Chess.com profiles, IBM heritage, Wikisource/Gutenberg) as acceptable loci.
3. **Reviewer authorization:** Approve reviewer identity/string and per-record editorial approval workflow.
4. **Pilot go/no-go:** Approve the 50–100 record pilot before volume authoring.

**Do not generate new records until items 1–4 are explicitly authorized.**

## 9. What stays paused

- PR #22 (template `ec6d0a1`) — paused, recommended close as superseded, pending owner.
- PR #23 (branch `content/integrity-quality-engine`) — unmerged pending owner authorization.
- No push to `main`, no merge, no deploy, no settings/branch-protection/secrets changes.

---

**Next step on owner authorization:** Begin pilot authoring (50–100 records), run full gate, report exact promotions/rejections/holds, then scale to volume.

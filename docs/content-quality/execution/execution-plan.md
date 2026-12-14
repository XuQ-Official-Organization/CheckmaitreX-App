# CheckmaîtréX Content Execution Plan

Objective: 2,000 publication-approved records in each of 10 categories (20,000 total).
GENERATED ≠ VALIDATED ≠ APPROVED ≠ PUBLISHED. Only `published` records passing the
fail-closed gate (`lib/contentPublication.ts`) count toward the target.

## Repository posture (verified 2026-12-15)
- `main` = `0f3e1d9` (contains pre-remediation datasets; all quotes labelled verified).
- Corrective work lives on branch `content/integrity-quality-engine` (PR #23, draft):
  fail-closed gate + provenance + Phase 4 reclassification + Batch 1 promotions (see batch-ledger.json).
- PR #22 / Batch 06 (`ec6d0a1`): template-generated volume, same defects as PR #21.
  Disposition: DO NOT MERGE, do not use as content source. Recommend owner closes as superseded.

## Process per batch (25–50 records)
1. Inventory category by status; select legacy `needs_research` records (or draft genuinely new records).
2. Verify against primary/authoritative sources (fetch actually performed; Tier 3 alone never promotes).
   Original editorial/tips: SME review only (situation + recommendation + reason/exception), no fabricated citations.
3. Independent check: exact wording (quotes), chronology/event identity (history), chess soundness (tips/facts).
4. Promote only passing records: `verified` + `published` + `approved` + score ≥90 + locator/tier (factual) + reviewer + date.
5. Update ledgers, run validators/audits/tests, CI on exact commit, checkpoint.

## Sequencing / blockers
- Legacy queues: quotes 1,163 · facts 606 · tips 1,097 · history 1,346 records pending evidence review.
- Template populations (7,000 quotes / 942 facts / 891 tips) remain rejected; history 1,000 template remain needs_research.
- Reaching 2,000 published/category requires (a) promoting most legacy records that pass review, then
  (b) authoring new individually-reviewed records (original editorial/tips; researched facts/history;
  verified short public-domain quotations). This is multi-session work; progress persists in this directory.
- Branch protection is disabled on GitHub (owner settings action). Dependency audit is report-only in CI.

## Non-negotiables
No fabricated quotations/attributions/locators. No template rotation to manufacture volume.
No merge/deploy without explicit owner authorization. IDs preserved; nothing deleted.

# Frontend Regression Report (checkpoint: Phase 4b Batch 1)

Selectors consume only publishable subsets (fail-closed, no fallback). Empty/near-empty published sets
render the intentional editorial-verification empty state (HomePage cards, DailyQuote) instead of
rejected content or crashes. Selector tests now cycle eligible lengths and include synthetic
partial/complete-quarantine fixtures plus eligible/quarantined anniversary cases; Manila/DST date
behaviour retained. CI evidence is recorded per exact commit in the PR (split named steps).
Known limitation: no DOM/UI test runner in repo; exclusion is proven at gate/selector/integration level.

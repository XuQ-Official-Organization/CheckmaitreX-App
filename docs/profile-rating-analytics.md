# Profile Rating Analytics: Rating Progress, Distribution, and Milestones

**Status:** Product/frontend specification approved for documentation  
**Scope:** Profile page presentation and interaction design, with supporting data requirements for future implementation  
**Implementation status:** Not implemented by this document. No frontend, backend, database, integration, or deployment changes are included.

## Product direction

Keep all three existing Profile sections and names:

1. **Rating Progress**
2. **Distribution**
3. **Milestones**

The sections must have distinct purposes and must not repeat the same information:

- **Rating Progress:** How the player's rating changes over time.
- **Distribution:** How the player's ratings, game activity, and results are distributed across supported time controls or formats.
- **Milestones:** Which meaningful rating accomplishments the player has achieved and what milestone is next.

The overview should remain compact. Detailed information belongs in each section's own presentation, opened when the player selects its card.

## Critical layout requirement: preserve overview card size

The three overview cards must remain selectable without consuming more Profile page space.

- Preserve each card's existing rendered width, height, grid placement, spacing, padding, and overall footprint in the Profile overview.
- Do not enlarge cards to fit charts, long descriptions, extra statistics, or milestone galleries.
- Do not expand a selected card inline in a way that pushes neighboring cards or downstream Profile sections.
- Do not introduce a permanently visible second row or additional overview panels solely for these details.
- Keep each overview card's content concise: section title, a small meaningful preview/summary when real data exists, and a clear affordance that the card can be opened.
- Where there is no real data, show a compact, intentional empty-state summary rather than sample values or decorative charts that could be mistaken for real performance.
- The selected state may use a subtle border, surface, or focus treatment, but must not change the card's dimensions or cause layout shift.

The exact current card dimensions should be measured from the existing implementation before coding. Preserve those dimensions rather than inventing new fixed pixel values.

## Selectable-card interaction and dedicated presentations

Each card acts as an accessible navigation control.

- Tapping/clicking **Rating Progress** opens its own detailed Rating Progress presentation.
- Tapping/clicking **Distribution** opens its own detailed Distribution presentation.
- Tapping/clicking **Milestones** opens its own detailed Milestones presentation.
- Use a dedicated full-page/subpage presentation consistent with CheckmaîtréX Profile subpages (preferred), or a well-contained full-screen presentation if product navigation requires it.
- Do not use inline expansion that changes the overview layout.
- Provide a clear page title, back navigation to the Profile overview, and preserve the user's context when returning.
- On mobile, the detail presentation should use the available viewport width without horizontal overflow. On larger screens, use a readable constrained content width.
- Use semantic buttons or links, keyboard activation, visible focus, accessible names, and appropriate selected/current-page semantics.
- The entire card should be a clear tap target. Avoid nested interactive controls inside the card unless their behavior is explicitly designed and tested.
- Opening a detail presentation must not silently change rating filters, data, or account settings.

## 1. Rating Progress

### Purpose

Show the player's rating development as a readable, interactive history—not just a static number or placeholder chart.

### Compact overview-card preview

Within the preserved card footprint, show only a compact subset when authoritative data exists:

- Current rating for the selected/default rating format.
- Direction and amount of rating change for a clearly stated comparison period.
- A restrained mini-chart/sparkline or compact trend cue, if sufficient real history exists.
- A concise label such as the selected format or latest update context.

If there is insufficient history, explain briefly that rating history will appear after rated games are recorded. Never draw a fabricated trend line.

### Dedicated presentation

Include:

- **Current Rating:** prominent rating value and its rating format.
- **Rating History Chart:** interactive line chart showing rating changes across recorded dates.
- **Time-range filters:** 7 Days, 30 Days, 90 Days, 1 Year, and All Time.
- **Rating Change Summary:** absolute points gained/lost over the selected range; percentage change only if its calculation is meaningful and clearly defined.
- **Peak vs. Current Rating:** highest verified rating and current rating, including the date of the peak where available.
- **Previous-period comparison:** compare the selected period with the immediately preceding equivalent period, only when both periods have adequate data.
- **Chart highlights:** annotate meaningful rating gains/losses, new personal bests, and other verified events.
- **Format selection:** allow the player to switch between supported rating formats/time controls without mixing their rating histories.
- **Accessible chart details:** provide a textual/data-table alternative to chart-only information; support touch-friendly data inspection and clear axis labels.

### Interaction and calculation rules

- Filters must update the chart and all dependent summary metrics together.
- State the date range and rating format currently being viewed.
- Use authoritative rating snapshots/events and consistent server timestamps.
- Do not imply that a short-term rating movement is a permanent skill assessment.
- Do not show percentage changes where the denominator or interpretation would be misleading.
- Missing, delayed, or incomplete rating records must be identified as unavailable rather than interpreted as zero.

## 2. Distribution

### Purpose

Explain how the player's rating and chess activity are spread across supported formats, and how results differ by format. It is not another rating-history chart.

### Compact overview-card preview

Within the preserved card footprint, show a concise summary such as:

- A small format comparison cue or compact distribution visual, only when data is available.
- The most-played format or strongest verified performance category, with the selection criterion made clear.
- A brief distribution summary that does not duplicate the full Rating Progress card.

### Dedicated presentation

Organize the information into clearly separated visual groups:

#### A. Rating by format

- Bullet
- Blitz
- Rapid
- Classical
- Daily
- Other officially supported formats, when applicable

For each format, show current rating, peak rating, and rating status where available. Use horizontal comparison bars or compact format cards. Do not compare unlike rating pools as though they were directly equivalent.

#### B. Game activity distribution

- Total games by format.
- Share/percentage of games by format.
- A donut chart or another compact composition chart, accompanied by readable labels and exact counts.
- A clear selected date range if the activity distribution is time-bounded.

#### C. Results distribution

- Wins, draws, and losses by format.
- Counts and percentages, with the denominator stated.
- A stacked bar or similarly legible visual comparison.
- Do not count unfinished, aborted, or unrated games as completed rated results unless the metric explicitly includes them.

#### D. Performance comparison

- Win rate by format.
- Games played and sample size beside each rate.
- Optional average rating change per game/session only if its calculation is defined and data supports it.
- A strongest/most successful format insight only when there is sufficient comparable data.

### Interaction and calculation rules

- Provide clear format/category selection and date-range controls where relevant.
- Selecting a format should update the related breakdowns consistently.
- Clearly distinguish **most played** from **best performing**; these are not interchangeable.
- Avoid declaring a strongest format from tiny or statistically inadequate samples. Show a sample-size caveat or mark the insight unavailable.
- State whether the distribution uses all games, rated games only, or another explicit population.
- Keep rating distribution, game-count distribution, and win/draw/loss distribution visually and semantically distinct.

## 3. Milestones

### Purpose

Present meaningful, verified rating accomplishments as a visual achievement showcase, not an arbitrary list of numbers or decorative badges.

### Compact overview-card preview

Within the preserved card footprint, show a small preview such as:

- Most recent verified rating milestone.
- Highest rating milestone/personal best.
- Progress toward the next eligible milestone, if one is defined and supported.

Do not display multiple large achievement cards inside the overview card.

### Dedicated presentation

Include:

- **Achievement cards:** each with a clear title, icon, achievement date, and concise explanation.
- **Personal Best highlight:** the player's highest verified rating and the format in which it was achieved.
- **Rating thresholds:** configurable milestone levels with clear achieved/unachieved states.
- **Achievement timeline:** chronological view of when rating milestones were reached.
- **Recent achievement:** latest verified rating accomplishment.
- **Next milestone:** next eligible threshold and remaining rating points, only when the progression rule is meaningful.
- **Achievement categories:** Rating Records, Rating Growth, Consistency, and Time-Control Achievements, where supported by reliable data.
- **Locked/upcoming milestones:** optional previews of unachieved milestones, clearly labelled as not yet achieved. Do not present them as earned badges.

### Candidate milestone types

The exact threshold taxonomy requires product configuration and approval. Candidate types include:

- First official rating recorded.
- First time reaching configured rating thresholds.
- New personal best in a supported format.
- Meaningful rating improvement over a defined period.
- First verified milestone in a particular time control.
- Sustained rating/participation consistency, only if a precise rule is defined.

### Integrity rules

- Milestones must be generated from authoritative rating records, not user-entered claims or sample data.
- Define each milestone's eligibility rule, rating format, minimum evidence, and event timestamp.
- Avoid duplicate awards for the same milestone unless the product intentionally supports repeatable records.
- If rating data is corrected or invalidated, recompute affected milestones and retain an auditable correction history.
- Do not award a milestone merely because a player temporarily displays an unverified rating value.
- Keep milestone ranking and eligibility deterministic and explainable.

## Shared visual and interaction standards

- Maintain the existing CheckmaîtréX visual language while giving each detailed presentation its own clear hierarchy.
- Use charts only where they communicate real data more effectively than a concise table or statistic.
- Use restrained animation for transitions and chart updates; respect reduced-motion preferences.
- Provide tooltips or short explanations for non-obvious metrics.
- Design for narrow Android/mobile screens first; prevent clipped labels, tiny touch targets, and horizontal overflow.
- Use consistent number formatting, date/time display, and rating-format labels.
- Include loading, empty, partial-data, and error states.
- Avoid displaying sample/demo values as player data.
- Use clear accessibility labels and text alternatives for all charts.
- Preserve the overview layout during loading and when a card is selected; no content-driven card resizing.

## Data, backend, and security requirements

This is a frontend specification, but the future implementation depends on reliable data:

- Store or retrieve rating history with player/account identity, format, rating value, event timestamp, and authoritative source.
- Preserve peak/current rating derivation and enough event history to reproduce chart and milestone calculations.
- Associate completed games with their format, rated/unrated status, result, and rating changes.
- Define consistent date boundaries and timezone handling for filters.
- Calculate distributions from a clearly defined game population and avoid double-counting.
- Enforce account ownership and profile visibility on the server.
- Do not expose private rating/game details through unauthorized endpoints.
- Validate and reconcile imported or externally sourced rating records.
- Record provenance and correction history for rating events and milestone decisions.
- Return explicit unavailable/partial-data states rather than fabricated defaults.

## Implementation and verification checklist

### Frontend
- [ ] Preserve the measured existing width, height, spacing, padding, and grid footprint of all three overview cards.
- [ ] Make each card independently selectable and accessible.
- [ ] Open a dedicated presentation for each card; do not inline-expand or shift the overview layout.
- [ ] Add back navigation and preserve context on return.
- [ ] Build Rating Progress chart, filters, summaries, and empty/loading/error states.
- [ ] Build Distribution format comparison, activity distribution, and results breakdown.
- [ ] Build Milestones cards, timeline, personal-best treatment, and next-milestone preview.
- [ ] Add responsive/mobile, keyboard, screen-reader, and reduced-motion support.
- [ ] Verify there is no layout shift, horizontal overflow, or accidental nested interaction.

### Backend and database
- [ ] Define authoritative rating-event and rating-snapshot contracts.
- [ ] Define supported formats and their rating semantics.
- [ ] Define game/result aggregation rules and date-range boundaries.
- [ ] Define milestone taxonomy, eligibility, deduplication, and correction rules.
- [ ] Implement server-side visibility and authorization checks.
- [ ] Provide auditable provenance and correction handling.

### Integrations
- [ ] Connect only approved, verified rating/game data sources.
- [ ] Reconcile external rating updates and prevent duplicate events.
- [ ] Document source availability, freshness, and limitations.

### Testing
- [ ] Test each card's tap/click and keyboard activation.
- [ ] Verify the overview card dimensions and positions remain unchanged before/after opening and returning.
- [ ] Test all supported time ranges and format switches.
- [ ] Test empty, partial, delayed, corrected, and unavailable data.
- [ ] Validate chart calculations against source records.
- [ ] Validate distribution denominators, percentages, and game populations.
- [ ] Validate milestone eligibility, deduplication, and recomputation after corrections.
- [ ] Test mobile viewport sizes, accessibility, and reduced motion.
- [ ] Confirm no sample values are presented as real player statistics.

### Release
- [ ] Complete code review and security review.
- [ ] Verify automated tests and relevant integration tests.
- [ ] Verify in staging after explicit approval.
- [ ] Obtain production approval before any production deployment.
- [ ] Perform post-deployment verification before marking the feature complete.

## Decision record

**Approved product direction:** Keep Rating Progress, Distribution, and Milestones. Improve their frontend depth through separate detailed presentations.

**Approved interaction/layout requirement:** The overview cards remain selectable while preserving their existing size and layout footprint. Tapping a card opens its own dedicated presentation; details must not enlarge the card or consume additional space in the overview.

**Still to be decided during implementation planning:** exact chart library, exact visual styling, final rating-threshold taxonomy, supported data-source coverage, and precise statistical definitions where noted above.

**Completion status:** Documentation only. These requirements must not be described as implemented until the frontend, backend, data integrations, security controls, tests, and release checks have been completed and verified.

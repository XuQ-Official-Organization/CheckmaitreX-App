/**
 * Chess Corner selector integration tests (fail-closed publication gate).
 *
 * Rotation lengths are computed from the ELIGIBLE (publishable) subset —
 * never from raw library lengths — and excluded records must never be
 * served. Synthetic fixtures cover partial quarantine, complete quarantine,
 * single-eligible, and quarantined-anniversary behaviour deterministically.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import ts from 'typescript'

const root = process.cwd()
process.env.TZ = 'Asia/Manila'
const readJson = (path) => JSON.parse(readFileSync(root + '/' + path, 'utf8'))
const compile = (source) =>
  ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText
const loadModule = (code, extraParams = {}, extraArgs = []) => {
  const loaded = { exports: {} }
  const params = ['exports', 'require', 'module', ...Object.keys(extraParams)]
  new Function(...params, code)(loaded.exports, createRequire(import.meta.url), loaded, ...extraArgs)
  return loaded.exports
}

// --- dailyDate behavior (unchanged) ---
const dateModule = loadModule(compile(readFileSync(root + '/frontend/home/frontend/lib/dailyDate.ts', 'utf8')))
assert.equal(dateModule.getLocalDateKey(new Date('2026-07-19T16:30:00.000Z')), '2026-07-20', 'Daily date must follow Asia/Manila local midnight')
assert.equal(dateModule.getLocalDayNumber(new Date(2026, 0, 1)), 0, 'Daily rotation must start on the local calendar epoch')
process.env.TZ = 'America/New_York'
const beforeDst = new Date(2026, 2, 8)
const afterDst = new Date(2026, 2, 9)
assert.equal(
  dateModule.getLocalDayNumber(afterDst) - dateModule.getLocalDayNumber(beforeDst),
  1,
  'Daily rotation must advance by one across the spring daylight-saving transition'
)
assert.equal(
  dateModule.getLocalDateKey(new Date('2026-03-08T04:30:00.000Z')),
  '2026-03-07',
  'Daily date must follow the local calendar before midnight in a DST-observing timezone'
)
process.env.TZ = 'Asia/Manila'

// --- publication gate module ---
const pubModule = loadModule(compile(readFileSync(root + '/frontend/home/frontend/lib/contentPublication.ts', 'utf8')))
const { isPublishableRecord, publishableSubset } = pubModule
assert.equal(typeof publishableSubset, 'function')

// --- selector factory: compile the real selector against injected libraries ---
const selectorSource = readFileSync(root + '/frontend/home/frontend/lib/chessCornerContent.ts', 'utf8')
function makeSelector(factsItems, tipsItems, historyItems) {
  const replacements = [
    [/^import factsData from ['"].*facts\.json['"]\s*$/m, 'const factsData = ' + JSON.stringify({ version: 1, items: factsItems })],
    [/^import historyData from ['"].*history\.json['"]\s*$/m, 'const historyData = ' + JSON.stringify({ version: 1, items: historyItems })],
    [/^import tipsData from ['"].*tips\.json['"]\s*$/m, 'const tipsData = ' + JSON.stringify({ version: 1, items: tipsItems })],
  ]
  let source = selectorSource
  const dateImport = /^import \{ getLocalDateKey, getLocalDayNumber \} from ['"].*dailyDate['"]\s*$/m
  assert.match(source, dateImport, 'Shared daily date import changed; update the test adapter.')
  source = source.replace(dateImport, 'const { getLocalDateKey, getLocalDayNumber } = __dailyDate')
  const pubImport = /^import \{[^}]*\} from ['"]\.\/contentPublication['"]\s*$/m
  assert.match(source, pubImport, 'Publication gate import changed; update the test adapter.')
  source = source.replace(pubImport, 'const { publishableSubset } = __contentPublication')
  for (const [pattern, replacement] of replacements) {
    assert.match(source, pattern, 'Selector data import changed; update the test adapter.')
    source = source.replace(pattern, replacement)
  }
  const exports = loadModule(compile(source), { __dailyDate: dateModule, __contentPublication: pubModule }, [dateModule, pubModule])
  assert.equal(typeof exports.getDailyChessCornerContent, 'function')
  return exports.getDailyChessCornerContent
}

// Visit `days` consecutive local dates starting 2026-01-01 and collect picks.
function collectPicks(getContent, field, days) {
  const start = new Date(2026, 0, 1)
  const picks = []
  for (let day = 0; day < days; day += 1) {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + day)
    picks.push(getContent(date)[field])
  }
  return picks
}

function assertCycle(getContent, field, eligibleItems) {
  const ids = eligibleItems.map((item) => item.id)
  if (ids.length === 0) {
    for (const pick of collectPicks(getContent, field, 10)) {
      assert.equal(pick, null, `${field}: empty eligible library must yield null, never a fallback record`)
    }
    console.log(`✓ ${field}: no eligible records — safe null empty state (no fallback leak)`)
    return
  }
  const picks = collectPicks(getContent, field, ids.length * 5)
  const eligibleSet = new Set(ids)
  picks.forEach((pick, index) => {
    assert.ok(pick && eligibleSet.has(pick.id), `${field}: served ineligible record on day ${index}`)
    assert.ok(isPublishableRecord(pick), `${field}: served record fails publication gate on day ${index}`)
  })
  for (let cycle = 0; cycle < 5; cycle += 1) {
    const seen = new Set(picks.slice(cycle * ids.length, (cycle + 1) * ids.length).map((pick) => pick.id))
    assert.equal(seen.size, ids.length, `${field}: repeated before exhausting eligible cycle ${cycle}`)
  }
  console.log(`✓ ${field}: five cycles over ${ids.length} eligible records; excluded records never served`)
}

// ================= Real libraries =================
const realFacts = readJson('frontend/home/frontend/data/chess-corner/facts.json').items
const realTips = readJson('frontend/home/frontend/data/chess-corner/tips.json').items
const realHistory = readJson('frontend/home/frontend/data/chess-corner/history.json').items
const realGet = makeSelector(realFacts, realTips, realHistory)

const eligibleFacts = publishableSubset(realFacts)
const eligibleTips = publishableSubset(realTips)
const eligibleHistory = publishableSubset(realHistory)
assertCycle(realGet, 'fact', eligibleFacts)
assertCycle(realGet, 'tip', eligibleTips)
assertCycle(realGet, 'history', eligibleHistory)

// Same-date determinism on real data.
assert.deepEqual(
  realGet(new Date(2026, 6, 20)),
  realGet(new Date(2026, 6, 20)),
  'Same local date must produce identical content'
)

// Anniversaries: only ELIGIBLE dated events may appear, exactly on their date.
for (const event of realHistory) {
  if (!event.monthDay || !isPublishableRecord(event)) continue
  const [month, day] = event.monthDay.split('-').map(Number)
  const selected = realGet(new Date(2026, month - 1, day))
  assert.equal(selected.history?.id, event.id, `Eligible anniversary must be selected on ${event.monthDay}`)
  assert.equal(selected.historyIsExactDate, true, `Eligible anniversary must be marked exact on ${event.monthDay}`)
}
for (const event of realHistory) {
  if (!event.monthDay || isPublishableRecord(event)) continue
  const [month, day] = event.monthDay.split('-').map(Number)
  const selected = realGet(new Date(2026, month - 1, day))
  assert.notEqual(selected.history?.id, event.id, `Quarantined anniversary ${event.id} must never be served`)
  assert.equal(selected.historyIsExactDate, false, `Quarantined anniversary ${event.id} must never be marked exact`)
}
console.log('✓ real libraries: anniversary behaviour respects quarantine')

// ================= Synthetic fixtures =================
const eligible = (overrides = {}) => ({
  verificationStatus: 'verified',
  publicationStatus: 'published',
  editorialReviewStatus: 'approved',
  evidenceLocator: 'Test evidence locator, page 1',
  sourceTier: 2,
  editorialScore: 95,
  reviewedBy: 'test-reviewer',
  ...overrides,
})
const synthFacts = [
  { id: 'fact-a', text: 'Synthetic eligible fact A', sourceTitle: 'Fixture', sourceUrl: 'https://example.com/a', ...eligible({ contentOrigin: 'external_fact' }) },
  { id: 'fact-b', text: 'Synthetic quarantined fact B', sourceTitle: 'Fixture', sourceUrl: 'https://example.com/b', ...eligible({ contentOrigin: 'external_fact', publicationStatus: 'quarantined' }) },
  { id: 'fact-c', text: 'Synthetic eligible fact C', sourceTitle: 'Fixture', sourceUrl: 'https://example.com/c', ...eligible({ contentOrigin: 'external_fact' }) },
  { id: 'fact-d', text: 'Synthetic legacyunmarked fact D', sourceTitle: 'Fixture', sourceUrl: 'https://example.com/d' },
]
const synthTips = [
  { id: 'tip-a', text: 'Synthetic eligible tip', ...eligible({ contentOrigin: 'original_chess_tip', evidenceLocator: undefined, sourceTier: undefined }) },
  { id: 'tip-b', text: 'Synthetic needs-research tip', verificationStatus: 'needs_research', publicationStatus: 'quarantined', editorialReviewStatus: 'not_reviewed', contentOrigin: 'original_chess_tip' },
]
const synthHistory = [
  { id: 'history-a', monthDay: '07-20', year: 2024, title: 'Eligible anniversary event', detail: 'Eligible anniversary detail.', sourceTitle: 'Fixture', sourceUrl: 'https://example.com/ha', ...eligible({ contentOrigin: 'historical_record' }) },
  { id: 'history-b', monthDay: '01-05', year: 2020, title: 'Quarantined anniversary event', detail: 'Quarantined anniversary detail.', sourceTitle: 'Fixture', sourceUrl: 'https://example.com/hb', ...eligible({ contentOrigin: 'historical_record', publicationStatus: 'quarantined' }) },
  { id: 'history-c', monthDay: null, year: 2019, title: 'Eligible spotlight event', detail: 'Eligible spotlight detail.', sourceTitle: 'Fixture', sourceUrl: 'https://example.com/hc', ...eligible({ contentOrigin: 'historical_record' }) },
]
const synthGet = makeSelector(synthFacts, synthTips, synthHistory)

assertCycle(synthGet, 'fact', publishableSubset(synthFacts))
assertCycle(synthGet, 'tip', publishableSubset(synthTips))
assertCycle(synthGet, 'history', publishableSubset(synthHistory))

const july20 = synthGet(new Date(2026, 6, 20))
assert.equal(july20.history?.id, 'history-a', 'Eligible anniversary must be selected on 07-20')
assert.equal(july20.historyIsExactDate, true)
const jan5 = synthGet(new Date(2026, 0, 5))
assert.notEqual(jan5.history?.id, 'history-b', 'Quarantined anniversary must never be served on its date')
assert.equal(jan5.historyIsExactDate, false, 'Quarantined anniversary date must not be marked exact')
assert.deepEqual(synthGet(new Date(2026, 6, 20)), july20, 'Synthetic same-date selection must be deterministic')
console.log('✓ synthetic fixtures: partial quarantine, single-eligible tip, eligible/quarantined anniversaries')

// Complete quarantine: everything excluded -> nulls, never fallback records.
const deadGet = makeSelector(
  synthFacts.map((f) => ({ ...f, publicationStatus: 'quarantined', verificationStatus: 'rejected' })),
  synthTips.map((t) => ({ ...t, publicationStatus: 'archived' })),
  synthHistory.map((h) => ({ ...h, publicationStatus: 'quarantined', verificationStatus: 'needs_research' })),
)
const dead = deadGet(new Date(2026, 6, 20))
assert.equal(dead.fact, null, 'complete quarantine: fact must be null')
assert.equal(dead.tip, null, 'complete quarantine: tip must be null')
assert.equal(dead.history, null, 'complete quarantine: history must be null (no fallback leak)')
assert.equal(dead.historyIsExactDate, false)
console.log('✓ complete quarantine: safe null empty states, no fallback leak')

console.log('Chess Corner selector + publication-gate tests passed (eligible-length cycles).')

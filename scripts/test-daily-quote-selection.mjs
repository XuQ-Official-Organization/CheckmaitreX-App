import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import ts from 'typescript'

const root = process.cwd()
process.env.TZ = 'Asia/Manila'

const nodeRequire = createRequire(import.meta.url)

function loadModule(path, injectedRequire) {
  const source = readFileSync(root + '/' + path, 'utf8')
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText
  const module = { exports: {} }
  new Function('exports', 'require', 'module', compiled)(
    module.exports,
    injectedRequire ?? nodeRequire,
    module
  )
  return module.exports
}

const dailyDate = loadModule('frontend/home/frontend/lib/dailyDate.ts')
const selection = loadModule(
  'frontend/home/frontend/lib/dailyQuoteSelection.ts',
  (id) => {
    if (id === './dailyDate') return dailyDate
    return nodeRequire(id)
  }
)

const categoryFiles = [
  ['chess-philosophy', 'chessPhilosophy', 'chessPhilosophyQuotes'],
  ['chess-strategy-calculations', 'chessStrategyCalculations', 'chessStrategyCalculationsQuotes'],
  ['chess-psychology-mindset', 'chessPsychologyMindset', 'chessPsychologyMindsetQuotes'],
  ['chess-learning-mastery', 'chessLearningMastery', 'chessLearningMasteryQuotes'],
  ['chess-competition-sportsmanship', 'chessCompetitionSportsmanship', 'chessCompetitionSportsmanshipQuotes'],
  ['chess-theory-principles', 'chessTheoryPrinciples', 'chessTheoryPrinciplesQuotes'],
  ['chess-history-legacy', 'chessHistoryLegacy', 'chessHistoryLegacyQuotes'],
]

const categories = categoryFiles.map(([id, file, exportName]) => {
  const quotes = loadModule(
    `frontend/home/frontend/data/daily-quotes/${file}.ts`
  )[exportName]
  assert.ok(Array.isArray(quotes) && quotes.length > 0, `${id}: quotes must load`)
  return { id, name: id, quotes }
})

function makeStorage(initial = null) {
  let value = initial
  return {
    getItem: () => value,
    setItem: (_key, next) => {
      value = next
    },
    read: () => value,
  }
}

// 1. Date information: epoch, day counting, and seven-day category rotation.
assert.deepEqual(
  selection.getDailyDateInformation(new Date(2026, 0, 1)),
  { dateKey: '2026-01-01', elapsedDays: 0, categoryIndex: 0, categoryOccurrence: 0 },
  'Rotation must start on the local calendar epoch'
)
assert.equal(selection.getDailyDateInformation(new Date(2026, 0, 2)).categoryIndex, 1)
assert.equal(selection.getDailyDateInformation(new Date(2026, 0, 8)).categoryIndex, 0)
assert.equal(selection.getDailyDateInformation(new Date(2026, 0, 8)).categoryOccurrence, 1)

// 2. Same local date returns the same quote, even after state is persisted.
{
  const storage = makeStorage()
  const category = categories[0]
  const date = new Date(2026, 3, 6)
  const first = selection.chooseDailyQuote({
    category, quotes: category.quotes, state: null, now: date, storage,
  })
  assert.ok(first?.id, 'First selection must return a quote')
  const parsed = selection.parseStoredState(storage.read())
  assert.ok(parsed.state, 'Selection must persist a v2 state')
  const second = selection.chooseDailyQuote({
    category, quotes: category.quotes, state: parsed.state, now: date, storage,
  })
  assert.equal(second.id, first.id, 'Same local date must return the same quote')
}

// 3. Every quote is used once before the category cycle repeats.
// Keys are `id:index`, so legacy duplicate IDs must still rotate independently.
for (const [index, category] of categories.entries()) {
  const storage = makeStorage()
  let state = null
  const seen = new Set()
  const startDay = index

  for (let occurrence = 0; occurrence < category.quotes.length; occurrence += 1) {
    const now = new Date(2026, 0, 1 + startDay + occurrence * 7)
    const quote = selection.chooseDailyQuote({
      category, quotes: category.quotes, state, now, storage,
    })
    assert.ok(quote?.id, `${category.id}: selection ${occurrence} must return a quote`)
    const key = `${quote.id}:${category.quotes.indexOf(quote)}`
    assert.ok(!seen.has(key), `${category.id}: ${key} repeated before the cycle ended`)
    seen.add(key)
    state = selection.parseStoredState(storage.read()).state
  }

  assert.equal(
    seen.size,
    category.quotes.length,
    `${category.id}: every quote must be served within one cycle`
  )
  console.log(`✓ ${category.id}: ${category.quotes.length} quotes served without repeats`)
}

// 3b. Keys stay unique even when the source data contains legacy duplicate IDs.
for (const category of categories) {
  const keys = new Set(category.quotes.map((quote, index) => `${quote.id}:${index}`))
  assert.equal(keys.size, category.quotes.length, `${category.id}: keys must be unique`)
  const uniqueIds = new Set(category.quotes.map((quote) => quote.id)).size
  if (uniqueIds !== category.quotes.length) {
    console.log(`✓ ${category.id}: ${category.quotes.length - uniqueIds} legacy duplicate ID(s) kept distinct by index`)
  }
}

// 4. Legacy v1 state migrates to index-qualified keys.
{
  const category = categories[0]
  const [first, second, third] = category.quotes
  const migrated = selection.migrateLegacyState(
    {
      version: 1,
      lastDate: '2026-01-05',
      lastCategoryId: category.id,
      lastQuoteId: third.id,
      histories: {
        [category.id]: {
          remainingIds: [first.id, second.id],
          usedIds: [third.id],
          cycle: 0,
        },
      },
    },
    (id) => (id === category.id ? category.quotes : undefined)
  )

  assert.deepEqual(migrated.histories[category.id].remainingIds, [`${first.id}:0`, `${second.id}:1`])
  assert.deepEqual(migrated.histories[category.id].usedIds, [`${third.id}:2`])
  assert.equal(migrated.lastQuoteKey, `${third.id}:2`)
  assert.equal(migrated.version, 2)
}

// 5. Corrupt or unknown storage never throws and starts a fresh state.
{
  assert.deepEqual(selection.parseStoredState('not json'), { state: null, legacy: null })
  assert.deepEqual(selection.parseStoredState(null), { state: null, legacy: null })
  assert.deepEqual(
    selection.parseStoredState(JSON.stringify({ version: 9 })),
    { state: null, legacy: null }
  )
}

// 6. Blocked storage falls back to the deterministic seeded quote.
{
  const category = categories[1]
  const date = new Date(2026, 5, 14)
  const brokenStorage = {
    getItem: () => { throw new Error('blocked') },
    setItem: () => { throw new Error('blocked') },
  }
  const first = selection.chooseDailyQuote({
    category, quotes: category.quotes, state: null, now: date, storage: brokenStorage,
  })
  const second = selection.chooseDailyQuote({
    category, quotes: category.quotes, state: null, now: date, storage: brokenStorage,
  })
  assert.ok(first?.id, 'Blocked storage must still return a quote')
  assert.equal(second.id, first.id, 'Fallback selection must stay deterministic for the same date')
}

console.log('Daily Chess Quote selection tests passed.')

/**
 * Content-integrity quality audit (Phase 3, deterministic, local-only).
 *
 * Hard failures (exit 1):
 *  - invalid verification/publication status values
 *  - `verified` records carrying an editorialScore below 90
 *  - invalid sourceTier values
 *  - records simultaneously `verified` and quarantined/archived
 *
 * Legacy-debt warnings (exit 0, reported for Phase 4 remediation):
 *  - `verified` records without an evidenceLocator
 *  - texts matching known synthetic template families (see TEMPLATE_PREFIXES)
 *  - sentence-initial absolute language in tips (Always/Never)
 *  - generic feature attributions in facts ("is known for" / "often leads to")
 *  - combinatorial history titles ("<name> won the <year> <tournament>")
 *  - impossible chronology (FIDE World Cup before 2000)
 *  - exact/normalized duplicates and near-duplicate token similarity >= 0.85
 *
 * This script flags candidates for human review. It does not prove factual
 * truth; automation never substitutes for evidence.
 */
import { readFileSync } from 'node:fs'
import ts from 'typescript'

const VERIFICATION_STATUSES = new Set(['verified', 'needs_research', 'disputed', 'rejected'])
const PUBLICATION_STATUSES = new Set(['draft', 'under_review', 'approved', 'published', 'quarantined', 'archived'])
const NEAR_DUP_THRESHOLD = 0.85

// Known synthetic template families identified in the Phase 1 baseline.
// Prefixes are the literal text before the rotating concept slot.
const TEMPLATE_PREFIXES = {
  'Chess Philosophy': ['Chess is a mirror of ', 'In chess, ', 'The board teaches ', 'Every chess game is a lesson in ', 'Chess turns ', 'A player who studies ', 'There is no ', 'Chess is the disciplined pursuit of ', 'Behind every strong move lies ', 'The search for '],
  'Chess Strategy & Calculations': ['Good strategy rests on ', 'A plan built on ', 'Chess strategy is the art of applying ', 'Every plan needs ', 'Strategic mastery means recognizing when ', 'A position is won by ', 'Plans fail when ', 'Strategy is ', 'The strongest plans combine patience with ', 'Correct plans grow out of '],
  'Chess Psychology & Mindset': ['In chess, ', 'The psychological battle is often a contest of ', 'Players lose their nerve when ', 'Training the mind means training ', 'Every competitive player must protect ', 'Mental resilience is built on ', 'A player who trusts ', 'The clock tests ', 'Psychology begins with control of ', 'Strong minds turn '],
  'Chess Learning & Mastery': ['Progress depends on ', 'Study plans should be built around ', 'Every lesson in chess begins with ', 'Improvement accelerates when ', 'A serious student makes time for ', 'Mastery is the reward of consistent ', 'Coaches insist on ', 'The fastest learners protect ', 'Knowledge becomes skill through ', 'No shortcut replaces '],
  'Chess Competition & Sportsmanship': ['Competition demands ', 'True sportsmanship is shown through ', 'A champion is measured by ', 'Fair play rests on ', 'Tournaments are decided by ', 'Respect grows from ', 'The arena rewards ', 'Integrity guides ', 'Every event honors ', 'Victory means little without '],
  'Chess Theory & Principles': ['Theory begins with ', 'Sound play is founded on ', 'Every opening is a debate about ', 'Principles survive because of ', 'A student of theory studies ', 'Classical principles emphasize ', 'Modern theory reexamines ', 'The game is governed by ', 'Understanding grows through ', 'Theory is tested by '],
  'Chess History & Legacy': ['Chess history preserves ', 'The legacy of the game rests on ', 'Historians study ', 'Every era adds something to ', 'The classics are remembered for ', 'Archives safeguard ', 'Champions are honored for ', 'The story of chess continues through ', 'Tournaments remain famous for ', 'Generations inherit '],
}

function normalize(text) {
  return String(text).normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ')
}

function tokens(text) {
  return new Set(normalize(text).match(/[a-z0-9]+/g) ?? [])
}

function jaccard(a, b) {
  if (a.size === 0 || b.size === 0) return 0
  let intersection = 0
  for (const token of a) if (b.has(token)) intersection += 1
  return intersection / (a.size + b.size - intersection)
}

function skeleton(text) {
  const words = normalize(text).match(/[a-z0-9]+/g) ?? []
  if (words.length < 5) return null
  return `${words[0]} ${words[1]}|${words[words.length - 2]} ${words[words.length - 1]}`
}

let hardFailed = false

function checkStatusFields(label, record) {
  const { verificationStatus, publicationStatus, sourceTier, editorialScore } = record
  if (verificationStatus !== undefined && !VERIFICATION_STATUSES.has(verificationStatus)) {
    console.error(`✗ ${label}: invalid verificationStatus "${verificationStatus}"`)
    hardFailed = true
  }
  if (publicationStatus !== undefined && !PUBLICATION_STATUSES.has(publicationStatus)) {
    console.error(`✗ ${label}: invalid publicationStatus "${publicationStatus}"`)
    hardFailed = true
  }
  if (sourceTier !== undefined && ![1, 2, 3].includes(sourceTier)) {
    console.error(`✗ ${label}: invalid sourceTier "${sourceTier}"`)
    hardFailed = true
  }
  if (verificationStatus === 'verified' && editorialScore !== undefined && editorialScore < 90) {
    console.error(`✗ ${label}: verified record with editorialScore ${editorialScore} < 90`)
    hardFailed = true
  }
  if (verificationStatus === 'verified' && (publicationStatus === 'quarantined' || publicationStatus === 'archived')) {
    console.error(`✗ ${label}: verified record is quarantined/archived (contradictory states)`)
    hardFailed = true
  }
}

function reportSimilarity(label, texts) {
  const tokenSets = texts.map(tokens)
  let nearPairs = 0
  for (let i = 0; i < texts.length; i += 1) {
    for (let j = i + 1; j < texts.length; j += 1) {
      if (jaccard(tokenSets[i], tokenSets[j]) >= NEAR_DUP_THRESHOLD) nearPairs += 1
    }
  }
  const families = new Map()
  for (const text of texts) {
    const key = skeleton(text)
    if (key) families.set(key, (families.get(key) ?? 0) + 1)
  }
  const templateFamilies = [...families.values()].filter((size) => size > 1).length
  if (nearPairs > 0) console.warn(`! ${label}: ${nearPairs} near-duplicate pair(s) at Jaccard >= ${NEAR_DUP_THRESHOLD}`)
  if (templateFamilies > 0) console.warn(`! ${label}: ${templateFamilies} repeated sentence-structure skeleton(s)`)
  return { nearPairs, templateFamilies }
}

// ---- Daily quotes -------------------------------------------------------
const quoteFiles = [
  ['Chess Philosophy', 'frontend/home/frontend/data/daily-quotes/chessPhilosophy.ts', 'chessPhilosophyQuotes'],
  ['Chess Strategy & Calculations', 'frontend/home/frontend/data/daily-quotes/chessStrategyCalculations.ts', 'chessStrategyCalculationsQuotes'],
  ['Chess Psychology & Mindset', 'frontend/home/frontend/data/daily-quotes/chessPsychologyMindset.ts', 'chessPsychologyMindsetQuotes'],
  ['Chess Learning & Mastery', 'frontend/home/frontend/data/daily-quotes/chessLearningMastery.ts', 'chessLearningMasteryQuotes'],
  ['Chess Competition & Sportsmanship', 'frontend/home/frontend/data/daily-quotes/chessCompetitionSportsmanship.ts', 'chessCompetitionSportsmanshipQuotes'],
  ['Chess Theory & Principles', 'frontend/home/frontend/data/daily-quotes/chessTheoryPrinciples.ts', 'chessTheoryPrinciplesQuotes'],
  ['Chess History & Legacy', 'frontend/home/frontend/data/daily-quotes/chessHistoryLegacy.ts', 'chessHistoryLegacyQuotes'],
]

function propertyValue(object, name) {
  const property = object.properties.find((entry) =>
    ts.isPropertyAssignment(entry) &&
    (ts.isIdentifier(entry.name) || ts.isStringLiteral(entry.name)) &&
    entry.name.text === name
  )
  if (!property || !ts.isPropertyAssignment(property)) return undefined
  const initializer = property.initializer
  if (ts.isStringLiteral(initializer) || ts.isNoSubstitutionTemplateLiteral(initializer)) return initializer.text
  if (ts.isNumericLiteral(initializer)) return Number(initializer.text)
  return undefined
}

const seenQuoteTextsGlobal = new Map()
let quoteTotal = 0

for (const [category, path, exportName] of quoteFiles) {
  const source = ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true)
  let entries
  for (const statement of source.statements) {
    if (!ts.isVariableStatement(statement)) continue
    for (const declaration of statement.declarationList.declarations) {
      if (ts.isIdentifier(declaration.name) && declaration.name.text === exportName && declaration.initializer && ts.isArrayLiteralExpression(declaration.initializer)) {
        entries = declaration.initializer.elements
      }
    }
  }
  if (!entries) {
    console.error(`✗ ${category}: exported quote array not found`)
    hardFailed = true
    continue
  }

  const texts = []
  let verifiedWithoutLocator = 0
  let templateMatches = 0
  for (const entry of entries) {
    if (!ts.isObjectLiteralExpression(entry)) continue
    const id = propertyValue(entry, 'id')
    const quote = propertyValue(entry, 'quote') ?? ''
    const record = {
      verificationStatus: propertyValue(entry, 'verificationStatus'),
      publicationStatus: propertyValue(entry, 'publicationStatus'),
      sourceTier: propertyValue(entry, 'sourceTier'),
      editorialScore: propertyValue(entry, 'editorialScore'),
    }
    checkStatusFields(`${category}#${id}`, record)
    if (record.verificationStatus === 'verified' && !propertyValue(entry, 'evidenceLocator')) {
      verifiedWithoutLocator += 1
    }
    if ((TEMPLATE_PREFIXES[category] ?? []).some((prefix) => quote.startsWith(prefix))) {
      templateMatches += 1
    }
    texts.push(quote)
    const normalized = normalize(quote)
    if (normalized && seenQuoteTextsGlobal.has(normalized) && seenQuoteTextsGlobal.get(normalized) !== category) {
      console.warn(`! cross-category duplicate quote text: "${quote.slice(0, 60)}..." (${seenQuoteTextsGlobal.get(normalized)} / ${category})`)
    }
    if (normalized) seenQuoteTextsGlobal.set(normalized, category)
  }
  quoteTotal += entries.length
  reportSimilarity(category, texts)
  console.log(`• ${category}: ${entries.length} entries; verified-without-locator=${verifiedWithoutLocator}; template-matches=${templateMatches}`)
}

// ---- Chess Corner -------------------------------------------------------
const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'))
const facts = readJson('frontend/home/frontend/data/chess-corner/facts.json').items
const tips = readJson('frontend/home/frontend/data/chess-corner/tips.json').items
const history = readJson('frontend/home/frontend/data/chess-corner/history.json').items

for (const item of facts) checkStatusFields(`fact ${item.id}`, item)
for (const item of tips) checkStatusFields(`tip ${item.id}`, item)
for (const item of history) checkStatusFields(`history ${item.id}`, item)

const genericFacts = facts.filter((item) => / is known for | often leads to /.test(item.text)).length
const absoluteTips = tips.filter((item) => /^(Always|Never)\b/.test(item.text)).length
const templateHistory = history.filter((item) => / won the \d{4} /.test(item.title)).length
const impossibleHistory = history.filter((item) => /FIDE World Cup/i.test(item.title) && item.year < 2000).length

reportSimilarity('facts', facts.map((item) => item.text))
reportSimilarity('tips', tips.map((item) => item.text))
reportSimilarity('history', history.map((item) => `${item.title} ${item.detail}`))

console.log(`• facts: ${facts.length} entries; generic-feature-pattern=${genericFacts}`)
console.log(`• tips: ${tips.length} entries; sentence-initial Always/Never=${absoluteTips}`)
console.log(`• history: ${history.length} entries; combinatorial-title-pattern=${templateHistory}; World Cup pre-2000=${impossibleHistory}`)
console.log(`Content-quality audit: ${quoteTotal} quotes + ${facts.length + tips.length + history.length} corner records scanned; near-dup threshold=${NEAR_DUP_THRESHOLD}.`)
if (hardFailed) {
  console.error('Content-quality audit FAILED (hard gate violations above). Legacy-debt warnings require Phase 4 remediation.')
  process.exitCode = 1
} else {
  console.log('Content-quality audit passed hard gates. Legacy-debt warnings above remain open for Phase 4 — they are NOT verified quality.')
}

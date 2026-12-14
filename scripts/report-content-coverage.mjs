import { readFileSync } from 'node:fs'
import ts from 'typescript'

const TARGET_PER_CATEGORY = 1500
const strict = process.argv.includes('--strict')

const quoteCategories = [
  ['Chess Philosophy', 'frontend/home/frontend/data/daily-quotes/chessPhilosophy.ts', 'chessPhilosophyQuotes'],
  ['Chess Strategy & Calculations', 'frontend/home/frontend/data/daily-quotes/chessStrategyCalculations.ts', 'chessStrategyCalculationsQuotes'],
  ['Chess Psychology & Mindset', 'frontend/home/frontend/data/daily-quotes/chessPsychologyMindset.ts', 'chessPsychologyMindsetQuotes'],
  ['Chess Learning & Mastery', 'frontend/home/frontend/data/daily-quotes/chessLearningMastery.ts', 'chessLearningMasteryQuotes'],
  ['Chess Competition & Sportsmanship', 'frontend/home/frontend/data/daily-quotes/chessCompetitionSportsmanship.ts', 'chessCompetitionSportsmanshipQuotes'],
  ['Chess Theory & Principles', 'frontend/home/frontend/data/daily-quotes/chessTheoryPrinciples.ts', 'chessTheoryPrinciplesQuotes'],
  ['Chess History & Legacy', 'frontend/home/frontend/data/daily-quotes/chessHistoryLegacy.ts', 'chessHistoryLegacyQuotes'],
]

const cornerLibraries = [
  ['Chess Facts', 'frontend/home/frontend/data/chess-corner/facts.json'],
  ['Chess Tips', 'frontend/home/frontend/data/chess-corner/tips.json'],
  ['Today in Chess', 'frontend/home/frontend/data/chess-corner/history.json'],
]

function quoteEntryCount(filePath, exportName) {
  const source = ts.createSourceFile(filePath, readFileSync(filePath, 'utf8'), ts.ScriptTarget.Latest, true)

  for (const statement of source.statements) {
    if (!ts.isVariableStatement(statement)) continue
    for (const declaration of statement.declarationList.declarations) {
      if (
        ts.isIdentifier(declaration.name) &&
        declaration.name.text === exportName &&
        declaration.initializer &&
        ts.isArrayLiteralExpression(declaration.initializer)
      ) {
        return declaration.initializer.elements.length
      }
    }
  }

  return null
}

function libraryEntryCount(filePath) {
  const data = JSON.parse(readFileSync(filePath, 'utf8'))
  return Array.isArray(data.items) ? data.items.length : null
}

let failed = false
let overallCount = 0
let overallTarget = 0

function printRow(label, count) {
  const gap = Math.max(0, TARGET_PER_CATEGORY - count)
  const status = count >= TARGET_PER_CATEGORY ? 'complete' : `${gap.toLocaleString('en-US')} needed`
  console.log(`  ${label.padEnd(32)} ${String(count).padStart(6)} / ${TARGET_PER_CATEGORY}   ${status}`)
}

function reportSection(title, rows) {
  let count = 0
  let target = 0
  console.log(`\n${title}`)
  for (const [label, n] of rows) {
    printRow(label, n)
    count += n
    target += TARGET_PER_CATEGORY
  }
  overallCount += count
  overallTarget += target
  const gap = Math.max(0, target - count)
  console.log(`  ${'Total'.padEnd(32)} ${String(count).padStart(6)} / ${target}   ${gap ? `${gap.toLocaleString('en-US')} needed` : 'complete'}`)
}

console.log(`CheckmaîtréX content coverage (target: ${TARGET_PER_CATEGORY.toLocaleString('en-US')} per category)`)

const quoteRows = []
for (const [label, path, exportName] of quoteCategories) {
  const count = quoteEntryCount(path, exportName)
  if (count === null) {
    console.error(`\n✗ ${label}: exported quote array not found in ${path}`)
    failed = true
    continue
  }
  quoteRows.push([label, count])
}
reportSection('Daily Chess Quote', quoteRows)

const cornerRows = []
for (const [label, path] of cornerLibraries) {
  const count = libraryEntryCount(path)
  if (count === null) {
    console.error(`\n✗ ${label}: items array not found in ${path}`)
    failed = true
    continue
  }
  cornerRows.push([label, count])
}
reportSection('Chess Corner', cornerRows)

const overallGap = Math.max(0, overallTarget - overallCount)
console.log(`\nOverall: ${overallCount.toLocaleString('en-US')} / ${overallTarget.toLocaleString('en-US')} entries; ${overallGap.toLocaleString('en-US')} needed`)

if (failed) process.exitCode = 1
if (strict && overallGap > 0) {
  console.error('\n✗ Coverage target not met (--strict).')
  process.exitCode = 1
}

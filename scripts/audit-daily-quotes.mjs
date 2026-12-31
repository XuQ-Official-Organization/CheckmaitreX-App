import { readFileSync } from 'node:fs'

const files = [
  ['Chess Philosophy', 'frontend/home/frontend/data/daily-quotes/chessPhilosophy.ts', 'chessPhilosophyQuotes'],
  ['Chess Strategy & Calculations', 'frontend/home/frontend/data/daily-quotes/chessStrategyCalculations.ts', 'chessStrategyCalculationsQuotes'],
  ['Chess Psychology & Mindset', 'frontend/home/frontend/data/daily-quotes/chessPsychologyMindset.ts', 'chessPsychologyMindsetQuotes'],
  ['Chess Learning & Mastery', 'frontend/home/frontend/data/daily-quotes/chessLearningMastery.ts', 'chessLearningMasteryQuotes'],
  ['Chess Competition & Sportsmanship', 'frontend/home/frontend/data/daily-quotes/chessCompetitionSportsmanship.ts', 'chessCompetitionSportsmanshipQuotes'],
  ['Chess Theory & Principles', 'frontend/home/frontend/data/daily-quotes/chessTheoryPrinciples.ts', 'chessTheoryPrinciplesQuotes'],
  ['Chess History & Legacy', 'frontend/home/frontend/data/daily-quotes/chessHistoryLegacy.ts', 'chessHistoryLegacyQuotes'],
]

// Simple regex-based parser for the quote files
// The files have a predictable structure: export const X: Type[] = [ { id: N, quote: '...', author: '...', category: '...', source: '...', sourceUrl: '...', verificationStatus: 'verified' }, ... ]

function parseQuoteFile(content, exportName) {
  // Find the array content - handle type annotations like ChessQuote[]
  const exportRegex = new RegExp(`export\\s+const\\s+${exportName}\\s*:\\s*[\\w\\[\\]]+\\s*=\\s*\\[([\\s\\S]*?)\\n\\]`, 'm')
  const match = content.match(exportRegex)
  if (!match) {
    return null
  }
  
  const arrayContent = match[1]
  
  // Parse each object in the array
  const entries = []
  
  // Split by '},' followed by optional whitespace and '{'
  const objects = arrayContent.split(/\},\s*(?=\{)/)
  
  for (const obj of objects) {
    const entry = {}
    // Extract key-value pairs using regex
    const keyValueRegex = /(\w+)\s*:\s*('[^']*'|"[^"]*"|`[^`]*`|\d+|true|false|null)/g
    let kvMatch
    while ((kvMatch = keyValueRegex.exec(obj)) !== null) {
      const key = kvMatch[1]
      let value = kvMatch[2]
      
      // Parse value
      if (value.startsWith("'") || value.startsWith('"') || value.startsWith('`')) {
        value = value.slice(1, -1)
      } else if (value === 'true') {
        value = true
      } else if (value === 'false') {
        value = false
      } else if (value === 'null') {
        value = null
      } else if (!isNaN(value)) {
        value = Number(value)
      }
      
      entry[key] = value
    }
    
    if (Object.keys(entry).length > 0) {
      entries.push(entry)
    }
  }
  
  return entries
}

let failed = false
let total = 0
for (const [category, path, exportName] of files) {
  const content = readFileSync(path, 'utf8')
  const entries = parseQuoteFile(content, exportName)
  
  if (!entries) {
    console.error(`✗ ${category}: exported quote array not found`)
    failed = true
    continue
  }
  
  const seenIds = new Set()
  const seenQuotes = new Set()
  let collisions = 0
  
  for (const [index, entry] of entries.entries()) {
    const id = entry.id
    const quote = entry.quote
    const author = entry.author
    const entryCategory = entry.category
    const source = entry.source
    const sourceUrl = entry.sourceUrl
    const status = entry.verificationStatus
    
    if (!Number.isInteger(id) || !quote?.trim() || !author?.trim() ||
        entryCategory !== category || !source?.trim() || !sourceUrl?.trim() ||
        status !== 'verified') {
      console.error(`✗ ${category}[${index}]: missing/invalid required field or category mismatch`)
      failed = true
    }
    
    try {
      const url = new URL(sourceUrl)
      if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) throw new Error('invalid')
    } catch {
      console.error(`✗ ${category}[${index}]: sourceUrl must be a valid HTTPS URL`)
      failed = true
    }
    
    if (seenIds.has(id)) {
      collisions += 1
      console.warn(`! ${category}: legacy ID collision ${id}; preserved without rewriting`)
    }
    seenIds.add(id)
    
    const normalized = quote?.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ')
    if (normalized && seenQuotes.has(normalized)) {
      console.warn(`! ${category}: repeated legacy quote text at entry ${index + 1}; preserved`)
    }
    if (normalized) seenQuotes.add(normalized)
    
    total++
  }
  
  console.log(`✓ ${category}: ${entries.length} entries; ${collisions} ID collision(s) flagged`)
}

console.log(`Daily Chess Quote audit: ${total} records across ${files.length} categories; 1,500 records/category target (10,500 total).`)
if (failed) process.exitCode = 1
else console.log('Daily Chess Quote structural and source-field validation passed.')

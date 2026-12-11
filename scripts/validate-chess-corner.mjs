import { readFileSync } from 'node:fs'

const files = [
  ['facts', 'frontend/home/frontend/data/chess-corner/facts.json', (item) =>
    typeof item.text === 'string' && item.text.trim() &&
    typeof item.sourceTitle === 'string' && item.sourceTitle.trim() &&
    isHttpsUrl(item.sourceUrl)],
  ['tips', 'frontend/home/frontend/data/chess-corner/tips.json', (item) =>
    typeof item.text === 'string' && item.text.trim()],
  ['history', 'frontend/home/frontend/data/chess-corner/history.json', (item) =>
    /^\\d{2}-\\d{2}$/.test(item.monthDay) &&
    Number.isInteger(item.year) &&
    typeof item.title === 'string' && item.title.trim() &&
    typeof item.detail === 'string' && item.detail.trim() &&
    typeof item.sourceTitle === 'string' && item.sourceTitle.trim() &&
    isHttpsUrl(item.sourceUrl)],
]

function isHttpsUrl(value) {
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}

let failed = false
for (const [name, path, validate] of files) {
  const data = JSON.parse(readFileSync(path, 'utf8'))
  if (data.version !== 1 || !Array.isArray(data.items) || data.items.length === 0) {
    console.error(`✗ ${name}: expected version 1 and a non-empty items array`)
    failed = true
    continue
  }

  const ids = new Set()
  for (const [index, item] of data.items.entries()) {
    if (!item.id || typeof item.id !== 'string' || ids.has(item.id) || !validate(item)) {
      console.error(`✗ ${name}[${index}]: invalid fields, source URL, or duplicate/missing id`)
      failed = true
    }
    ids.add(item.id)
  }
  console.log(`${failed ? '•' : '✓'} ${name}: ${data.items.length} entries checked`)
}
if (failed) process.exitCode = 1
else console.log('Chess Corner content validation passed.')

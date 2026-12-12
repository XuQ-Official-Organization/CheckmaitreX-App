import { readFileSync } from 'node:fs'

const files = [
  ['facts', 'frontend/home/frontend/data/chess-corner/facts.json', (item) =>
    nonEmpty(item.text) && nonEmpty(item.sourceTitle) && isHttpsUrl(item.sourceUrl)],
  ['tips', 'frontend/home/frontend/data/chess-corner/tips.json', (item) =>
    nonEmpty(item.text)],
  ['history', 'frontend/home/frontend/data/chess-corner/history.json', (item) =>
    (item.monthDay === null || isValidMonthDay(item.monthDay)) &&
    Number.isInteger(item.year) &&
    nonEmpty(item.title) &&
    nonEmpty(item.detail) &&
    nonEmpty(item.sourceTitle) &&
    isHttpsUrl(item.sourceUrl)],
]

function nonEmpty(value) {
  return typeof value === 'string' && value.trim().length > 0
}

function isHttpsUrl(value) {
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}

function isValidMonthDay(value) {
  if (typeof value !== 'string' || value.length !== 5 || value[2] !== '-') return false
  const [month, day] = value.split('-').map(Number)
  if (!Number.isInteger(month) || !Number.isInteger(day)) return false
  const date = new Date(`2000-${value}T00:00:00Z`)
  return month >= 1 && month <= 12 && day >= 1 && day <= 31 &&
    !Number.isNaN(date.getTime()) && date.toISOString().slice(5, 10) === value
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
    if (!item || typeof item !== 'object' || !nonEmpty(item.id) || ids.has(item.id) || !validate(item)) {
      console.error(`✗ ${name}[${index}]: invalid fields, source URL, or duplicate/missing id`)
      failed = true
    }
    if (item?.id) ids.add(item.id)
  }
  console.log(`${failed ? '•' : '✓'} ${name}: ${data.items.length} entries checked`)
}
if (failed) process.exitCode = 1
else console.log('Chess Corner content validation passed.')

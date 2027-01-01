// CheckmaîtréX — in-process search over bundled chess-corner content.
// Pure function over in-memory assets; no database reads or writes.
//
// Loads the public chess-corner content (facts / tips / history) shipped with
// the auth-api package and matches a free-text query against it using a
// simple, dependency-free substring search.

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))
const CONTENT_DIR = new URL('../data/chess-corner/', __dirname)

interface ContentItem {
  type: 'fact' | 'tip' | 'history'
  id: string
  title: string
  text: string
  metadata: Record<string, unknown>
}

type ContentFile = { version: number; items: unknown[] }

let cached: ContentItem[] | null = null

function loadContent(): ContentItem[] {
  if (cached) return cached
  const items: ContentItem[] = []

  const load = (file: string, type: ContentItem['type'], titleField: (it: unknown) => string) => {
    try {
      const raw = readFileSync(new URL(file, CONTENT_DIR), 'utf8')
      const data = JSON.parse(raw) as ContentFile
      for (const it of data.items ?? []) {
        items.push({
          type,
          id: String((it as Record<string, unknown>).id ?? ''),
          title: titleField(it),
          text: String((it as Record<string, unknown>).text ?? (it as Record<string, unknown>).detail ?? ''),
          metadata: {},
        })
      }
    } catch (error) {
      // Bundled content missing (e.g. not copied into the deployment package);
      // search simply returns no content results rather than crashing.
      console.error(`Search content load failed for ${file}:`, error)
    }
  }

  load('facts.json', 'fact', (it) => `Chess fact`)
  load('tips.json', 'tip', (it) => `Chess tip`)
  load('history.json', 'history', (it) =>
    String((it as Record<string, unknown>).title ?? 'Chess history')
  )

  cached = items
  return items
}

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKC')
    .replace(/\s+/g, ' ')
    .trim()
}

function tokenize(value: string): string[] {
  return normalize(value).split(/\s+/).filter(Boolean)
}

export interface SearchResult {
  type: string
  id: string
  title: string
  snippet: string
  metadata: Record<string, unknown>
}

export function searchContent(query: string, limit: number): SearchResult[] {
  const tokens = tokenize(query)
  if (tokens.length === 0) return []

  const items = loadContent()
  const scored: Array<{ item: ContentItem; score: number }> = []

  for (const item of items) {
    const haystack = normalize(`${item.title} ${item.text}`)
    let score = 0
    let matched = false
    for (const token of tokens) {
      if (haystack.includes(token)) {
        matched = true
        // Title matches score higher than body matches.
        if (normalize(item.title).includes(token)) score += 3
        score += 1
      }
    }
    if (matched) scored.push({ item, score })
  }

  scored.sort((a, b) => b.score - a.score || a.item.id.localeCompare(b.item.id))

  return scored.slice(0, limit).map(({ item }) => ({
    type: item.type,
    id: item.id,
    title: item.title,
    snippet: item.text.slice(0, 200),
    metadata: item.metadata,
  }))
}

export function contentCount(): { facts: number; tips: number; history: number } {
  const items = loadContent()
  const counts = { facts: 0, tips: 0, history: 0 }
  for (const item of items) {
    if (item.type === 'fact') counts.facts++
    else if (item.type === 'tip') counts.tips++
    else if (item.type === 'history') counts.history++
  }
  return counts
}

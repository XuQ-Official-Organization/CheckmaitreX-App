/**
 * Unit tests for the publication gate (lib/contentPublication.ts).
 * Executes the real TypeScript module via transpile, mirroring the
 * selector-test adapter pattern.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import ts from 'typescript'

const source = readFileSync('frontend/home/frontend/lib/contentPublication.ts', 'utf8')
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText
const loaded = { exports: {} }
new Function('exports', 'require', 'module', compiled)(loaded.exports, createRequire(import.meta.url), loaded)
const { isPublishableRecord, publishableSubset, isVerifiedRecord } = loaded.exports
assert.equal(typeof isPublishableRecord, 'function')
assert.equal(typeof publishableSubset, 'function')

// Legacy unmarked records remain publishable (backward compatibility).
assert.equal(isPublishableRecord({}), true, 'legacy record without status fields must publish')
assert.equal(isPublishableRecord({ verificationStatus: 'verified' }), true)
assert.equal(isPublishableRecord({ publicationStatus: 'published' }), true)
assert.equal(isPublishableRecord({ publicationStatus: 'approved' }), true)
assert.equal(isPublishableRecord({ verificationStatus: 'verified', publicationStatus: 'published' }), true)

// Explicit non-publishable states are excluded.
assert.equal(isPublishableRecord({ verificationStatus: 'needs_research' }), false)
assert.equal(isPublishableRecord({ verificationStatus: 'disputed' }), false)
assert.equal(isPublishableRecord({ verificationStatus: 'rejected' }), false)
assert.equal(isPublishableRecord({ publicationStatus: 'draft' }), false)
assert.equal(isPublishableRecord({ publicationStatus: 'under_review' }), false)
assert.equal(isPublishableRecord({ publicationStatus: 'quarantined' }), false)
assert.equal(isPublishableRecord({ publicationStatus: 'archived' }), false)
assert.equal(isPublishableRecord({ verificationStatus: 'verified', publicationStatus: 'quarantined' }), false)

// Subset filtering + documented empty fallback (never blank, never throws).
const mixed = [
  { id: 1 },
  { id: 2, verificationStatus: 'rejected' },
  { id: 3, verificationStatus: 'verified' },
  { id: 4, publicationStatus: 'quarantined' },
]
assert.deepEqual(publishableSubset(mixed).map((r) => r.id), [1, 3])
const allExcluded = [{ id: 1, verificationStatus: 'rejected' }, { id: 2, publicationStatus: 'archived' }]
assert.deepEqual(publishableSubset(allExcluded).map((r) => r.id), [1, 2], 'empty subset must fall back to full library')
assert.deepEqual(publishableSubset([]), [])

assert.equal(isVerifiedRecord({ verificationStatus: 'verified' }), true)
assert.equal(isVerifiedRecord({}), false)
assert.equal(isVerifiedRecord({ verificationStatus: 'needs_research' }), false)

console.log('✓ content-publication gate: legacy publishable, explicit bad states excluded, empty fallback intact')

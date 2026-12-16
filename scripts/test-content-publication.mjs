/**
 * Unit tests for the FAIL-CLOSED publication gate
 * (lib/contentPublication.ts). Executes the real TypeScript module via
 * transpile, mirroring the selector-test adapter pattern.
 *
 * Critical rule under test: an empty eligible library must NEVER return
 * rejected/quarantined/legacy records — there is no fallback.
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
const { isPublishableRecord, publishableSubset, partitionPublishable, isVerifiedRecord } = loaded.exports
assert.equal(typeof isPublishableRecord, 'function')
assert.equal(typeof publishableSubset, 'function')

const validFact = {
  verificationStatus: 'verified',
  publicationStatus: 'published',
  editorialReviewStatus: 'approved',
  contentOrigin: 'external_fact',
  evidenceLocator: 'FIDE Laws of Chess, section 4',
  sourceTier: 1,
  editorialScore: 96,
  reviewedBy: 'editorial-board',
}
const validTip = {
  verificationStatus: 'verified',
  publicationStatus: 'published',
  editorialReviewStatus: 'approved',
  contentOrigin: 'original_chess_tip',
  editorialScore: 92,
  reviewedBy: 'grandmaster-reviewer',
}

// Missing / legacy state fails closed.
assert.equal(isPublishableRecord({}), false, 'legacy record with no status fields must NOT publish')
assert.equal(isPublishableRecord({ verificationStatus: 'verified' }), false, 'bare verified flag must NOT publish')
assert.equal(isPublishableRecord({ publicationStatus: 'published' }), false, 'missing verification/origin/review must NOT publish')

// Unknown enum values fail closed.
assert.equal(isPublishableRecord({ ...validFact, verificationStatus: 'verifed' }), false, 'unknown verificationStatus must fail closed')
assert.equal(isPublishableRecord({ ...validFact, publicationStatus: 'live' }), false, 'unknown publicationStatus must fail closed')
assert.equal(isPublishableRecord({ ...validFact, editorialReviewStatus: 'ok' }), false, 'unknown editorialReviewStatus must fail closed')
assert.equal(isPublishableRecord({ ...validFact, contentOrigin: 'web' }), false, 'unknown contentOrigin must fail closed')

// Explicit non-publishable states.
assert.equal(isPublishableRecord({ ...validFact, verificationStatus: 'rejected' }), false)
assert.equal(isPublishableRecord({ ...validFact, verificationStatus: 'disputed' }), false)
assert.equal(isPublishableRecord({ ...validFact, verificationStatus: 'needs_research' }), false)
assert.equal(isPublishableRecord({ ...validFact, publicationStatus: 'quarantined' }), false)
assert.equal(isPublishableRecord({ ...validFact, publicationStatus: 'draft' }), false)
assert.equal(isPublishableRecord({ ...validFact, publicationStatus: 'under_review' }), false)
assert.equal(isPublishableRecord({ ...validFact, publicationStatus: 'archived' }), false)
assert.equal(isPublishableRecord({ ...validFact, publicationStatus: 'approved' }), false, 'approved (pre-release) alone is not published')
assert.equal(isPublishableRecord({ ...validFact, editorialReviewStatus: 'not_reviewed' }), false)
assert.equal(isPublishableRecord({ ...validFact, editorialReviewStatus: 'in_review' }), false)
assert.equal(isPublishableRecord({ ...validFact, editorialReviewStatus: 'revision_required' }), false)
assert.equal(isPublishableRecord({ ...validFact, editorialReviewStatus: 'rejected' }), false)

// Evidence requirements for factual origins.
assert.equal(isPublishableRecord({ ...validFact, evidenceLocator: '' }), false, 'verified without locator must NOT publish')
assert.equal(isPublishableRecord({ ...validFact, evidenceLocator: '   ' }), false)
assert.equal(isPublishableRecord({ ...validFact, sourceTier: 3 }), false, 'Tier 3 discovery source alone must NOT publish factual claims')
assert.equal(isPublishableRecord({ ...validFact, sourceTier: 2 }), true, 'Tier 2 specialist source with locator may publish')
assert.equal(isPublishableRecord({ ...validFact, editorialScore: 89 }), false, 'score below 90 must NOT publish')
assert.equal(isPublishableRecord({ ...validFact, editorialScore: 101 }), false, 'impossible score must NOT publish')
assert.equal(isPublishableRecord({ ...validFact, editorialScore: 95.5 }), false, 'non-integer score must NOT publish')
assert.equal(isPublishableRecord({ ...validFact, reviewedBy: '' }), false, 'missing reviewer attribution must NOT publish')

// Approved/published labels without verification do not publish factual claims.
assert.equal(isPublishableRecord({ ...validFact, verificationStatus: 'needs_research', publicationStatus: 'published', editorialReviewStatus: 'approved' }), false)
assert.equal(isPublishableRecord({ ...validFact, verificationStatus: undefined }), false)

// Valid records publish.
assert.equal(isPublishableRecord(validFact), true, 'valid verified factual record must publish')
assert.equal(isPublishableRecord({ ...validFact, contentOrigin: 'attributed_quote' }), true)
assert.equal(isPublishableRecord({ ...validFact, contentOrigin: 'historical_record' }), true)
assert.equal(isPublishableRecord(validTip), true, 'valid original editorial tip must publish without fabricated citations')
assert.equal(isPublishableRecord({ ...validTip, verificationStatus: undefined }), true, 'original tip may omit verificationStatus when editorially approved')
assert.equal(isPublishableRecord({ ...validTip, verificationStatus: 'needs_research' }), false, 'original tip flagged needs_research must NOT publish')
assert.equal(isPublishableRecord({ ...validTip, reviewedBy: undefined }), false)

// Subset semantics: ONLY eligible records, empty stays empty (no fallback leak).
const mixed = [
  { id: 1, ...validFact },
  { id: 2, verificationStatus: 'rejected', publicationStatus: 'quarantined' },
  { id: 3 },
  { id: 4, ...validTip },
]
assert.deepEqual(publishableSubset(mixed).map((r) => r.id), [1, 4])
const allExcluded = [
  { id: 1, verificationStatus: 'rejected', publicationStatus: 'quarantined', editorialReviewStatus: 'rejected', contentOrigin: 'attributed_quote' },
  { id: 2, verificationStatus: 'needs_research', publicationStatus: 'quarantined', editorialReviewStatus: 'not_reviewed', contentOrigin: 'external_fact' },
  { id: 3 },
]
assert.deepEqual(publishableSubset(allExcluded), [], 'empty eligible library must return [] — never the original records')
assert.deepEqual(publishableSubset([]), [])
const parts = partitionPublishable(mixed)
assert.deepEqual(parts.publishable.map((r) => r.id), [1, 4])
assert.deepEqual(parts.excluded.map((r) => r.id), [2, 3])

assert.equal(isVerifiedRecord({ verificationStatus: 'verified' }), true)
assert.equal(isVerifiedRecord({}), false)
assert.equal(isVerifiedRecord({ verificationStatus: 'needs_research' }), false)

console.log('✓ fail-closed publication gate: legacy/unknown/unapproved excluded; empty subset stays empty (no fallback leak)')

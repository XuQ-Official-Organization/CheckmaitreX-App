/**
 * Publication eligibility gate for editorial content (FAIL-CLOSED).
 *
 * Verification status (is the claim evidence-backed?), publication status
 * (may it be displayed?), editorial review status (has a qualified reviewer
 * approved it?) and content origin are distinct axes. A record is
 * publishable only when EVERY applicable requirement passes:
 *
 *  - All present enum values must be KNOWN values. Unknown values fail closed.
 *  - Missing status/origin/review fields fail closed: absence never implies
 *    approval. Legacy records without explicit fields are NOT publishable
 *    until they are individually reviewed and migrated (Phase 4).
 *  - `publicationStatus` must be exactly `'published'`.
 *  - `editorialReviewStatus` must be exactly `'approved'`.
 *  - `editorialScore` must be an integer in [90, 100].
 *  - `reviewedBy` must be a non-empty reviewer attribution.
 *  - Factual origins (`external_fact`, `historical_record`,
 *    `attributed_quote`): `verificationStatus === 'verified'`, a non-empty
 *    `evidenceLocator`, and `sourceTier` 1 or 2. A Tier 3 (discovery-only)
 *    source never suffices on its own. A URL alone is never evidence.
 *  - Original origins (`original_editorial`, `original_chess_tip`): no
 *    fabricated external citations; SME/editorial approval above is the
 *    evidence model. If a verificationStatus is present it must be
 *    `'verified'` (reviewed-sound), never `needs_research`/`rejected`.
 *
 * `publishableSubset` returns ONLY eligible records (possibly empty). There
 * is deliberately NO fallback to the unfiltered library: an empty result is
 * rendered by consumers as a safe "undergoing editorial verification" state.
 * Rejected/quarantined content can never reappear through this gate.
 */

export type VerificationStatus =
  | 'verified'
  | 'needs_research'
  | 'disputed'
  | 'rejected'

export type PublicationStatus =
  | 'draft'
  | 'under_review'
  | 'approved'
  | 'published'
  | 'quarantined'
  | 'archived'

export type EditorialReviewStatus =
  | 'not_reviewed'
  | 'in_review'
  | 'approved'
  | 'rejected'
  | 'revision_required'

export type SourceTier = 1 | 2 | 3

export type ContentOrigin =
  | 'external_fact'
  | 'historical_record'
  | 'attributed_quote'
  | 'original_editorial'
  | 'original_chess_tip'

export type StatusLikeRecord = {
  verificationStatus?: string
  publicationStatus?: string
  editorialReviewStatus?: string
  contentOrigin?: string
  evidenceLocator?: string
  sourceTier?: number
  editorialScore?: number
  reviewedBy?: string
}

export const VERIFICATION_STATUSES: ReadonlySet<string> = new Set([
  'verified',
  'needs_research',
  'disputed',
  'rejected',
])

export const PUBLICATION_STATUSES: ReadonlySet<string> = new Set([
  'draft',
  'under_review',
  'approved',
  'published',
  'quarantined',
  'archived',
])

export const EDITORIAL_REVIEW_STATUSES: ReadonlySet<string> = new Set([
  'not_reviewed',
  'in_review',
  'approved',
  'rejected',
  'revision_required',
])

export const CONTENT_ORIGINS: ReadonlySet<string> = new Set([
  'external_fact',
  'historical_record',
  'attributed_quote',
  'original_editorial',
  'original_chess_tip',
])

const FACTUAL_ORIGINS: ReadonlySet<string> = new Set([
  'external_fact',
  'historical_record',
  'attributed_quote',
])

const ORIGINAL_ORIGINS: ReadonlySet<string> = new Set([
  'original_editorial',
  'original_chess_tip',
])

function isNonEmptyString(value: string | undefined): boolean {
  return typeof value === 'string' && value.trim().length > 0
}

export function isPublishableRecord(record: StatusLikeRecord): boolean {
  // Unknown enum values fail closed.
  if (
    record.verificationStatus !== undefined &&
    !VERIFICATION_STATUSES.has(record.verificationStatus)
  ) {
    return false
  }
  if (
    record.publicationStatus !== undefined &&
    !PUBLICATION_STATUSES.has(record.publicationStatus)
  ) {
    return false
  }
  if (
    record.editorialReviewStatus !== undefined &&
    !EDITORIAL_REVIEW_STATUSES.has(record.editorialReviewStatus)
  ) {
    return false
  }
  if (
    record.contentOrigin !== undefined &&
    !CONTENT_ORIGINS.has(record.contentOrigin)
  ) {
    return false
  }

  // Explicit approval is mandatory on every axis. Missing fields fail closed.
  if (record.publicationStatus !== 'published') return false
  if (record.editorialReviewStatus !== 'approved') return false
  if (!isNonEmptyString(record.reviewedBy)) return false
  if (
    typeof record.editorialScore !== 'number' ||
    !Number.isInteger(record.editorialScore) ||
    record.editorialScore < 90 ||
    record.editorialScore > 100
  ) {
    return false
  }

  if (record.contentOrigin !== undefined && FACTUAL_ORIGINS.has(record.contentOrigin)) {
    if (record.verificationStatus !== 'verified') return false
    if (!isNonEmptyString(record.evidenceLocator)) return false
    if (record.sourceTier !== 1 && record.sourceTier !== 2) return false
    return true
  }

  if (record.contentOrigin !== undefined && ORIGINAL_ORIGINS.has(record.contentOrigin)) {
    // No external citation required, but any stated verification status must
    // affirm reviewed soundness; needs_research/disputed/rejected fail.
    if (record.verificationStatus !== undefined && record.verificationStatus !== 'verified') {
      return false
    }
    return true
  }

  // Missing origin: fail closed.
  return false
}

/**
 * Returns ONLY the eligible records (possibly an empty array). Callers must
 * render a safe empty state for an empty result — never fall back to the
 * unfiltered library.
 */
export function publishableSubset<T extends StatusLikeRecord>(
  items: readonly T[],
): T[] {
  return items.filter(isPublishableRecord)
}

export function partitionPublishable<T extends StatusLikeRecord>(
  items: readonly T[],
): { publishable: T[]; excluded: T[] } {
  const publishable: T[] = []
  const excluded: T[] = []
  for (const item of items) {
    if (isPublishableRecord(item)) publishable.push(item)
    else excluded.push(item)
  }
  return { publishable, excluded }
}

export function isVerifiedRecord(record: StatusLikeRecord): boolean {
  return record.verificationStatus === 'verified'
}

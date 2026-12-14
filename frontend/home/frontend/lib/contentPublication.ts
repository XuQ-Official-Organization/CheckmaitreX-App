/**
 * Publication eligibility gate for editorial content.
 *
 * Verification status (is the claim evidence-backed?) is deliberately kept
 * separate from publication status (may it be displayed?).
 *
 * A record is excluded from public selectors when it is explicitly marked
 * `needs_research`, `disputed`, or `rejected`, or when its publication
 * status is anything other than `approved`/`published` (i.e. `draft`,
 * `under_review`, `quarantined`, `archived`). Records with no status fields are
 * legacy records predating this gate and remain publishable until they are
 * individually reviewed (Phase 4 remediation + evidence review).
 *
 * If filtering would leave a library empty, the full library is returned as
 * a documented fallback so daily selectors never crash or render blank.
 * Fallback use is observable: libraries should be monitored so the filtered
 * subset is non-empty through real reviewed content.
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

export type SourceTier = 1 | 2 | 3

export type StatusLikeRecord = {
  verificationStatus?: string
  publicationStatus?: string
}

const EXCLUDED_VERIFICATION_STATUSES: ReadonlySet<string> = new Set([
  'needs_research',
  'disputed',
  'rejected',
])

const EXCLUDED_PUBLICATION_STATUSES: ReadonlySet<string> = new Set([
  'draft',
  'under_review',
  'quarantined',
  'archived',
])

export function isPublishableRecord(record: StatusLikeRecord): boolean {
  if (
    record.verificationStatus !== undefined &&
    EXCLUDED_VERIFICATION_STATUSES.has(record.verificationStatus)
  ) {
    return false
  }
  if (
    record.publicationStatus !== undefined &&
    EXCLUDED_PUBLICATION_STATUSES.has(record.publicationStatus)
  ) {
    return false
  }
  return true
}

/**
 * Returns the publishable subset of `items`. Falls back to the full library
 * when the subset would be empty, preserving existing selector behaviour
 * (never blank, never throws) while remediation is in progress.
 */
export function publishableSubset<T extends StatusLikeRecord>(
  items: readonly T[],
): T[] {
  const filtered = items.filter(isPublishableRecord)
  return filtered.length > 0 ? filtered : [...items]
}

export function isVerifiedRecord(record: StatusLikeRecord): boolean {
  return record.verificationStatus === 'verified'
}

import type {
  ContentOrigin,
  EditorialReviewStatus,
  PublicationStatus,
  SourceTier,
  VerificationStatus,
} from '../../lib/contentPublication'

export type {
  ContentOrigin,
  EditorialReviewStatus,
  PublicationStatus,
  SourceTier,
  VerificationStatus,
}

export type ChessQuote = {
  id: number
  quote: string
  author: string
  category: string
  source: string
  sourceUrl: string
  verificationStatus: VerificationStatus
  sourceNote?: string
  /** Additive provenance fields (Phase 3/4 quality engine). Optional in type; the fail-closed gate requires them for publication. */
  publicationStatus?: PublicationStatus
  evidenceLocator?: string
  sourceTier?: SourceTier
  editorialScore?: number
  lastVerifiedAt?: string
  contentOrigin?: ContentOrigin
  editorialReviewStatus?: EditorialReviewStatus
  reviewedBy?: string
  reviewNote?: string
}

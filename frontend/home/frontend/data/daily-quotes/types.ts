import type {
  PublicationStatus,
  SourceTier,
  VerificationStatus,
} from '../../lib/contentPublication'

export type { PublicationStatus, SourceTier, VerificationStatus }

export type ChessQuote = {
  id: number
  quote: string
  author: string
  category: string
  source: string
  sourceUrl: string
  verificationStatus: VerificationStatus
  sourceNote?: string
  /** Additive provenance fields (Phase 3 quality engine). Optional for backward compatibility. */
  publicationStatus?: PublicationStatus
  evidenceLocator?: string
  sourceTier?: SourceTier
  editorialScore?: number
  lastVerifiedAt?: string
}

# Chess Accuracy Audit — CheckmaîtréX App Public Entry

Date of audit: 2026-12-30.

## 1. Method

- All boards are now generated in `frontend/public-entry/visuals/positions.ts` using `chess.js`.
- `piecesFromMoves(moves)` applies a legal move list to the starting position.
- `coordsOf(square)` returns board coordinates.
- `legalDestinations(square, moves)` returns the legal destination squares.
- `fenAfter(moves)` validates the resulting FEN.
- A separate audit script `scripts/audit-chess-presentation.mjs` checks 10 rules.
- Result: 10/10 passed, 0 failed.

## 2. Defects found and fixed

| ID | Defect | Fix |
|---|---|---|
| CH-01 | Hand-typed sparse boards in intro and landing | All boards now come from chess.js |
| CH-02 | Play demo showed a black knight on f6 after 2.Nf3 (impossible) | Position is now after 1.e4 e5 only, then 2.Nf3 animates |
| CH-03 | Scene 02 claimed three knight moves including e2 (occupied) | Legal markers are f3 and h3 only |
| CH-04 | Learn book and MaîtronX used hand-typed pieces | Generated positions |
| CH-05 | Hero board was a partial starting layout | Full 32-piece starting position |

## 3. Board geometry checks

- 8 × 8 CSS grid.
- Square color is `(file + rank) % 2`.
- White sits at the bottom, black at the top.
- File 0 = a, rank 0 = 8th rank.
- Measured in the browser: knight target at f3 (`sqX` 4.9, `sqY` 5.0); pawn target rank index 4.4 after moving from e2 (rank index 6); 64 squares present.
- Legal markers in Scene 02: f3 and h3 only.

## 4. Piece set

Pieces use the existing custom inline SVG geometric family. Tones: white pieces in ivory, black pieces in gold. This family is consistent across all boards. The logo asset is unchanged. The silhouettes are stylized, not Staunton; replacing them with approved Staunton assets is an owner decision.

## 5. Remaining item

`PUZZLE_PREVIEW` is text-only (`Nf7! forks queen d8 and rook h8`). No board is shown for it, so no position validation applies. The fork claim is geometrically true for a knight on f7 attacking d8 and h8.

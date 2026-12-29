# Domain K — Chess Data, Game Services and Engine Integration

**Repository:** `XuQ-Official-Organization/CheckmaîtreX-App`  
**Branch:** `docs/backend-provider-preparation`  
**Deliverable:** Domain K of 25 (architecture domains A–Y)  
**Status:** Proposed — architecture documentation only, no application code changes  
**Provider research source:** `docs/backend-preparation/PROVIDER-REGISTRY.md` (D01–D59) — reused by reference, not duplicated

## 1. Domain purpose and scope

Domain K defines the chess-specific architecture for CheckmaîtréX: public chess data sources, game services, engine integration, PGN/FEN handling, and rating data. It covers how the application integrates external chess data and engines through server-side adapters without introducing any application code.

This domain is preparation only. Production chess is client-side (WebAssembly Stockfish) with no external chess API integration.

## 2. Current verified production state

- Client-side chess engine via WebAssembly (`crates/chess-core`, `crates/chess-wasm`); 16 cargo tests; perft(2)=400, perft(3)=8902; cross-checked against chess.js
- No external chess API integration in production (no Lichess, Chess.com, or FIDE integration)
- No live gameplay, multiplayer, or server-side game persistence certified
- Chess Corner content (facts 398, tips 932, history 197) is build-time JSON with five-cycle rotation

## 3. Proposed chess data and engine direction

Candidates (from provider registry §6, D9.1–D9.3):

- **Chess public data:** Lichess API (preferred first external chess-data candidate); Chess.com PubAPI (secondary read-only public data); no FIDE API integration approved
- **Chess engine:** Stockfish — preferred open-source chess-engine candidate for analysis where runtime and performance allow; GPL-3.0 obligations reviewed before distributing binaries, WASM builds, modified code, or linked components

## 4. Chess data and engine design (documentation only)

- **Server-side adapters:** all external chess API calls (Lichess, Chess.com) go through server-side adapters with timeouts, caching, rate limits, schema validation, and provider-independent interfaces (registry principle 7); no scraping, no parallel requests that trigger HTTP 429
- **Lichess usage:** one request at a time; wait a full minute after HTTP 429 before resuming; cache responses; identify the application appropriately
- **Chess.com PubAPI:** read-only public player/game/club/tournament data; endpoints refresh at most every 12 hours; serial access and caching; clearly identify CheckmaîtréX as independent and not affiliated with Chess.com
- **FIDE ratings:** no third-party rating or scraped page labelled as an official FIDE rating; no FIDE API integration approved; verify official source, access permission, update schedule, attribution, and reuse terms before any integration
- **Stockfish:** engine computation kept separate from authoritative server-side game/rating records; GPL-3.0 obligations reviewed for distribution of binaries/WASM/modified/linked code
- **PGN/FEN:** PGN generation and FEN validation handled by the application (client-side WASM or server-side adapter); no proprietary chess data model as the sole application representation
- **Client-first:** analysis and game logic remain client-side where possible; server-side engine use only where the target runtime and performance allow and fit free quotas

No engine binaries, WASM builds, API adapters, or PGN/FEN code are included in this deliverable.

## 5. Provider registry references (reuse D01–D59)

- D9.1 — Chess engine and analysis
- D9.2 — PGN and chess-data processing
- D9.3 — Official rating lists and federation data
- Registry §6.1 — Lichess API
- Registry §6.2 — Chess.com PubAPI
- Registry §6.3 — FIDE ratings and federation data
- Registry §6.4 — Stockfish

No provider research is duplicated here; provider names, allowances, and sources live in the registry.

## 6. Free-tier constraints and limits

| Concern | Constraint | Architectural consequence |
|---|---|---|
| Lichess API rate guidance | One request at a time; 1-minute wait after HTTP 429 | Caching and serial access required; no burst requests |
| Chess.com PubAPI refresh | Endpoints refresh at most every 12 hours | Data treated as cached public snapshots, not live |
| Stockfish | GPL-3.0 open source (no license fee) | Distribution obligations reviewed; no per-request cost |
| Engine CPU | Client-side WASM (no server cost) | Server-side engine use bounded by Worker 10 ms CPU budget |

## 7. Fallback and redundancy

- Chess public data has multiple sources (Lichess primary, Chess.com secondary); loss of one does not break core gameplay (client-side engine remains)
- Datasets with one authoritative source (e.g., FIDE ratings) follow the special rule: no fallback assumed; integration only after access and terms verified (D11.7)
- No external chess data is required for core client-side gameplay

## 8. Release gate / verification requirements

Before external chess data is integrated:

- Lichess adapter tested against rate guidance (serial, 429 backoff, caching)
- Chess.com integration clearly identifies CheckmaîtréX as independent; brand/IP restrictions respected
- No third-party rating labelled as official FIDE rating
- Stockfish version and GPL-3.0 obligations reviewed if distributing engine code
- No provider-specific chess SDK objects in application code (Domain W)

## 9. Relation to other domains

- Depends on Domain A (principles, free-only policy, static-first/client-first)
- Consumed by Domain B (backend compute relays chess data), Domain E (cache public chess data), Domain F (realtime relay of moves), Domain L (search over chess content)
- Client-side engine WASM is outside the backend scope (frontend concern)

## 10. Status

Proposed. Architecture documentation only. No application code changes. Committed on `docs/backend-provider-preparation` only.

---
*End of Domain K deliverable.*
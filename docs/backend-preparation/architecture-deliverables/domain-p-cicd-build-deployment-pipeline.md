# Domain P — CI/CD, Build and Deployment Pipeline

**Repository:** `XuQ-Official-Organization/CheckmaîtreX-App`  
**Branch:** `docs/backend-provider-preparation`  
**Deliverable:** Domain P of 25 (architecture domains A–Y)  
**Status:** Proposed — architecture documentation only, no application code changes  
**Provider research source:** `docs/backend-preparation/PROVIDER-REGISTRY.md` (D01–D59) — reused by reference, not duplicated

## 1. Domain purpose and scope

Domain P defines the continuous integration, build, and deployment architecture for CheckmaîtréX: CI workflows, build commands, deployment targets, preview deployments, secrets handling in CI, and deployment safety. It covers pipeline design without introducing any application code or CI workflow files.

This domain is preparation only. Production deploys via Vercel from `main` with Git deployment disabled.

## 2. Current verified production state

- Platform: Vercel; project `checkmaitrex` (`prj_46JNVSXkdF7fjS0MrypSpP38ixuu`)
- Production branch: `main`, commit `2dab00b404bd1816fc804b38529ca1840ba7ca70`
- Build: `npm run build` (runs `validate:chess-corner && audit:daily-quotes && test:chess-corner && tsc -b && vite build`)
- Output: `dist/`; SPA fallback and asset rewrites in `vercel.json`
- Git deployment: disabled (`deploymentEnabled: false` in vercel.json)
- GitHub Actions CI workflow `.github/workflows/ci.yml` runs `npm run build` on PRs against `main` and `feat/home-dynamic-welcome`

## 3. Proposed CI/CD direction

Candidate (from provider registry D4, B4, D14.6, D36):

- **GitHub Actions** — existing repository CI; use for build, type checks, unit/integration tests, dependency checks, and security analysis
- **Cloudflare Workers/Wrangler** — for deploying backend Workers (when a backend is added); wrangler dev for local development, wrangler deploy for publication
- Confirm the current GitHub Actions allowance for this repository's visibility and account plan before adding workflows that consume hosted minutes

No CI workflow files, build scripts, or deployment configurations are included in this deliverable.

## 4. CI/CD design (documentation only)

- **Build pipeline:** `npm install --no-audit --no-fund` then `npm run build`; build must remain hermetic and reproducible from a clean checkout
- **Pre-build validation:** chess-corner validation, daily-quote audit, chess-corner tests, TypeScript build (`tsc -b`), Vite build (existing production behaviour preserved)
- **CI on PRs:** build and type checks run on pull requests; no merge to production without explicit approval (per IMPLEMENTATION-COVERAGE.md s.5, 6)
- **Preview deployments:** feature branches trigger preview deployments (not production); previews separate from production
- **Secrets in CI:** secrets stored in approved GitHub/Cloudflare secret stores; never committed; never logged
- **Backend deployment (future):** when Workers are added, deploy via Wrangler to Cloudflare; preview deployments for backend changes separate from production
- **Rollback:** Vercel built-in preview and rollback; production rollback by reverting to a previous verified commit

No `.github/workflows` files, `wrangler.toml`, or deploy scripts are included in this deliverable.

## 5. Provider registry references (reuse D01–D59)

- D4 — CI/CD and build automation
- B4 — CI/CD and build automation (addendum B)
- D14.6 — CI/CD and build-provider fallback
- D36 — Queues and workflow provider research (workflow context)
- Registry §5.3 — GitHub Actions and repository security

No provider research is duplicated here; provider names, allowances, and sources live in the registry.

## 6. Free-tier constraints and limits

| Concern | Constraint | Architectural consequence |
|---|---|---|
| GitHub Actions hosted minutes | Allowance depends on repository visibility and account plan | CI workloads (build, tests, scans) bounded; avoid adding minute-heavy workflows without confirming allowance |
| Vercel free tier | Build minutes and bandwidth within free plan | Preview and production builds within free allowance |
| Wrangler/Cloudflare deploy | Free-tier deploy limits | Backend Workers deployment within Cloudflare free allowance |

## 7. Fallback and redundancy

- CI provider fallback: if GitHub Actions is unavailable, builds can be run locally and deployed manually via Vercel CLI/Wrangler; not an automated fallback but a documented escape hatch
- Deployment target fallback: primary Vercel; secondary eligible free hosting target considered per D10–D13 (deploy same API contract to primary and two independent free targets) — applicable once a backend API exists
- Do not treat a second product in the same provider account as an independent failure domain

## 8. Release gate / verification requirements

Before any CI/CD change affects production:

- Build validated on a clean checkout (`npm install --no-audit --no-fund && npm run build`)
- Type checks and tests pass in CI
- No secrets committed or logged in CI
- GitHub Actions allowance confirmed for added workflows
- Production deployment remains on `main` only; feature branches are preview-only
- No application code changes introduced by architecture deliverables

## 9. Relation to other domains

- Depends on Domain A (principles: free-only, no secrets)
- Consumed by all domains (architecture deliverables are versioned in Git; CI validates the repo)
- Deployment targets relate to Domain B (backend compute hosting) and Domain R (data residency of build artifacts)
- Security scanning relates to Domain N

## 10. Status

Proposed. Architecture documentation only. No application code changes. Committed on `docs/backend-provider-preparation` only.

---
*End of Domain P deliverable.*
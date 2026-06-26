---
name: ZBX Chain Audit Dashboard
description: Architecture and data patterns for the zbx-audit Vite/React dashboard artifact.
---

## Key files
- `artifacts/zbx-audit/src/data/auditData.ts` — all findings[], modules[], sessions[], metrics{}
- `artifacts/zbx-audit/src/pages/GapAnalysis.tsx` — criticalGaps[] with status:'resolved'|'partial'|'open' + resolvedNote
- `artifacts/zbx-audit/public/source/zbx-chain/` — static source files (NOT compiled). manifest.json at public/source/manifest.json.
- `artifacts/zbx-audit/public/source/zbx-chain/docs/MAINNET-READINESS-2026-05-09.md` — main readiness doc (updated 2026-06-25)

## Gap status pattern
Each criticalGap in GapAnalysis.tsx has: `status: 'resolved'|'partial'|'open'` and `resolvedNote?: string`.
Resolved gaps render green with "✓ RESOLVED" badge and show RESOLUTION (SESSION 16) panel.
Partial gaps render amber with "⟳ IN PROGRESS" badge.

## Current state (as of 2026-06-25, Session 16)
- closedFindings: 99, openFindings: 7, deferredFindings: 16, productionBlockers: 2
- wiredCrates: 14, orphanCrates: 49
- Resolved gaps: GAP-02,03,04,05,06,07,09,10 (8 resolved)
- Remaining open: GAP-01 (EVM CALL/CREATE partial), GAP-08 (duplicate finality)

**Why:** Many gaps were already fixed in source (real Groth16 S26, pruner BFS S10, bridge nonce S36, ZusdPricePeg M53-01, ProductionZvmHost in zbx-state, N-06 integer liveness) but dashboard data was stale.

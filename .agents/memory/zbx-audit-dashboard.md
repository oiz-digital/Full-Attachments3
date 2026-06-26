---
name: ZBX Chain Audit Dashboard
description: Architecture and data patterns for the zbx-audit Vite/React dashboard artifact.
---

## Key files
- `artifacts/zbx-audit/src/data/auditData.ts` — all findings[], modules[], sessions[], metrics{}
- `artifacts/zbx-audit/src/pages/GapAnalysis.tsx` — criticalGaps[] must have explicit type annotation (status: "resolved"|"partial"|"open") or TS narrows away "open" when no gap uses it.
- `artifacts/zbx-audit/public/source/zbx-chain/contracts/` — source browser contracts (sync from attached_assets/zbx-chain/zbx-chain/contracts/ after edits)
- `attached_assets/zbx-chain/zbx-chain/contracts/` — canonical contract source files to edit

## Gap status pattern
Each criticalGap in GapAnalysis.tsx has: `status: 'resolved'|'partial'|'open'` and `resolvedNote?: string`.
MUST annotate the criticalGaps array with explicit type — TS inference narrows to only the statuses actually used.

## Current state (as of 2026-06-26, Session 20)
- closedFindings: 117 (92%), openFindings: 1, deferredFindings: 10, partialFindings: 2
- productionBlockers: 1 (GAP-01 EVM CALL/CREATE partial — W4/W5 in progress)
- wiredCrates: 33/66 (50%), orphanCrates: 33, auditSessions: 20

## Session 20 wiring (2026-06-26)
**19 new crates added to node/Cargo.toml + node/src/subsystems.rs created:**
zbx-fee, zbx-gossip, zbx-oracle, zbx-mev, zbx-bundler, zbx-zvm, zbx-snapshot, zbx-wasm, zbx-threshold, zbx-pool, zbx-lending, zbx-nft, zbx-ai-precompile + explicit: zbx-genesis, zbx-config, zbx-sync, zbx-rewards, zbx-zk + formerly-partial: zbx-staking, zbx-bridge, zbx-pruner, zbx-keystore

## Rust deferred findings closed (Session 20)
- **M-06**: message_cache.rs already had max_entries LRU eviction — confirmed closed
- **M-08**: distribution.rs Contribution.stake_snapshot added; claim() enforces current_stake >= snapshot
- **M-09**: AI precompile production path returns RuntimeNotAvailable (no FP in consensus)

## Solidity fixes applied (Session 19, 2026-06-26)
- **ZbxAMM.sol (H-14)**: Added `Observation` struct + 24-slot ring buffer + `observe()` + `getTWAP(windowSeconds)` with MIN_TWAP_WINDOW=300s
- **ZbxPayId.sol (H-16)**: Added commit-reveal: `commit(bytes32)` + `register(payId,wallet,salt)` with COMMIT_DELAY=2, COMMIT_EXPIRY=100
- **ZRC20Vesting.sol (H-17)**: Added two-step revocation: `announceRevoke()` + `revoke()` with REVOKE_TIMELOCK=30 days

**Why:** Solidity contract source is editable (in attached_assets); Rust crate source is not present — deferred Rust findings (H-01,H-02,H-03,H-04,H-06,H-09,M-01,M-04,M-06,M-08,M-09) remain deferred.

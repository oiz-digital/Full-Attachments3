export type Severity = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" | "DESIGN";
export type Status = "CLOSED" | "OPEN" | "DEFERRED" | "PARTIAL";

export interface Finding {
  id: string;
  severity: Severity;
  status: Status;
  domain: string;
  file: string;
  defect: string;
  session: number;
}

export interface Module {
  name: string;
  bucket: string;
  loc?: number;
  status: "wired" | "orphan" | "partial";
  riskLevel: "critical" | "high" | "medium" | "low";
  description: string;
}

export interface AuditSession {
  session: number;
  date: string;
  title: string;
  findingsCount: number;
  closedCount: number;
  keyOutcome: string;
}

export const findings: Finding[] = [
  // CRITICAL - Crypto
  { id: "C-01", severity: "CRITICAL", status: "CLOSED", domain: "Cryptography", file: "crates/zbx-crypto/src/bls.rs:105-109", defect: "BLS aggregation uses XOR instead of G2 point addition — trivial forgery", session: 1 },
  { id: "C-02", severity: "CRITICAL", status: "CLOSED", domain: "Cryptography", file: "crates/zbx-crypto/src/bls.rs:31-38", defect: "BLS public key derived as keccak256(privkey) instead of [sk]·G1 — signatures meaningless", session: 1 },
  { id: "C-03", severity: "CRITICAL", status: "CLOSED", domain: "Cryptography", file: "crates/zbx-keystore/src/wallet.rs:23", defect: "Unlocked wallet returns private_key: [0u8; 32] placeholder — all keystore wallets sign with zero key", session: 1 },
  { id: "C-04", severity: "CRITICAL", status: "CLOSED", domain: "Cryptography", file: "crates/zbx-threshold/src/round2.rs", defect: "FROST partial signatures use XOR instead of mod-N field arithmetic — leaks shares + invalid sigs", session: 1 },
  { id: "C-05", severity: "CRITICAL", status: "CLOSED", domain: "ZK Proofs", file: "crates/zbx-zk/src/verifier.rs:73-82", defect: "Groth16/PLONK verifier returns Ok(true) for any input — ZK-rollup accepts garbage state transitions", session: 1 },
  { id: "C-06", severity: "CRITICAL", status: "CLOSED", domain: "Wallet", file: "crates/zbx-wallet/src/create_import.rs:184", defect: "os_random_bytes() stub returns vec![0u8; 32] — every wallet generated has the same private key", session: 1 },
  { id: "C-07", severity: "CRITICAL", status: "CLOSED", domain: "Admin", file: "crates/zbx-admin/src/auth.rs:102-109", defect: "Simplified HMAC = hash(secret || ts || body) vulnerable to length-extension attacks", session: 1 },
  { id: "C-08", severity: "CRITICAL", status: "CLOSED", domain: "Admin", file: "crates/zbx-admin/src/auth.rs:71-77", defect: "Panic on malformed token — try_into().unwrap() on slice ≠ 8 bytes, crash via crafted token", session: 1 },
  { id: "C-09", severity: "CRITICAL", status: "CLOSED", domain: "State", file: "crates/zbx-state/src/state_db.rs:111-127", defect: "state_root is keccak256(concat dirty accounts), not Merkle Patricia Trie — state divergence on restart", session: 1 },
  { id: "C-10", severity: "CRITICAL", status: "CLOSED", domain: "Storage", file: "crates/zbx-pruner/src/state_pruner.rs:100-111", defect: "Global mark-and-sweep deletes live trie nodes (no ref-counting) — corrupts chain state", session: 1 },
  { id: "C-11", severity: "CRITICAL", status: "CLOSED", domain: "Consensus", file: "crates/zbx-consensus/src/safety_rules.rs:147-158", defect: "advance_epoch resets locked_round/locked_qc — cross-epoch finality reversion", session: 1 },
  { id: "C-12", severity: "CRITICAL", status: "CLOSED", domain: "Rewards", file: "crates/zbx-rewards/src/block_reward.rs:38,50", defect: "overflowing_add ignores overflow + truncates U256 — reward inflation and payout truncation", session: 1 },
  { id: "C-13", severity: "CRITICAL", status: "CLOSED", domain: "RPC", file: "crates/zbx-rpc/src/server.rs:211", defect: "JSON-RPC batch has no max-size limit — memory bomb DoS", session: 1 },
  { id: "C-14", severity: "CRITICAL", status: "CLOSED", domain: "RLP", file: "crates/zbx-rlp/src/decode.rs:119,139", defect: "Slice operations on attacker-controlled length without bounds re-check", session: 1 },
  { id: "C-15", severity: "CRITICAL", status: "CLOSED", domain: "Bridge", file: "crates/zbx-bridge/src/lock_unlock.rs:221-231", defect: "Replay nullifier uses (src_chain, src_nonce) only — no dst_chain binding, drain bridge on every chain", session: 1 },
  { id: "C-16", severity: "CRITICAL", status: "CLOSED", domain: "Solidity", file: "contracts/ZbxSmartWallet.sol:130", defect: "executeRecovery allows any single guardian to take over wallet (no threshold check)", session: 1 },
  { id: "C-17", severity: "CRITICAL", status: "CLOSED", domain: "Solidity", file: "contracts/ZbxBridge.sol:98", defect: "bridgeIn accepts relaySignatures array but never verifies them with ecrecover — drain", session: 1 },
  { id: "C-18", severity: "CRITICAL", status: "CLOSED", domain: "Solidity", file: "contracts/ZbxFaucet.sol:44", defect: "External call before lastRequest update — reentrancy drain", session: 1 },
  { id: "C-19", severity: "CRITICAL", status: "CLOSED", domain: "Solidity", file: "contracts/ZbxGovernor.sol:206-309", defect: "_getVotes returns 0 + queue/execute don't call timelock — governance non-functional / hijackable", session: 1 },
  { id: "C-20", severity: "CRITICAL", status: "CLOSED", domain: "Solidity", file: "contracts/ZbxRouter.sol:91,105", defect: "addLiquidity/removeLiquidity are placeholders — users lose deposits", session: 1 },
  { id: "C-21", severity: "CRITICAL", status: "CLOSED", domain: "EVM", file: "crates/zbx-evm/src/interpreter.rs", defect: "CALL/STATICCALL/DELEGATECALL fall through to NOP — consensus fork vs mainnet + gasless precompile abuse", session: 1 },
  { id: "C-01-STAKE", severity: "CRITICAL", status: "CLOSED", domain: "Staking", file: "crates/zbx-contracts/src/staking_escrow.rs", defect: "MIN_STAKE mismatch: 32 ZBX in code vs 100,000 ZBX in genesis — validator set manipulation", session: 15 },
  { id: "S4-A1", severity: "CRITICAL", status: "CLOSED", domain: "Solidity", file: "contracts/ZbxEntryPoint.sol", defect: "EntryPoint funding bypass — paymaster balance not validated before execution", session: 4 },
  { id: "S4-C1", severity: "CRITICAL", status: "CLOSED", domain: "CLI", file: "crates/zbx-cli/src/keygen.rs", defect: "CLI keygen used predictable seed — deterministic private key generation", session: 4 },
  { id: "S7-CR4", severity: "CRITICAL", status: "CLOSED", domain: "Cryptography", file: "crates/zbx-crypto/src/vrf.rs", defect: "vrf_verify fail-open — invalid proofs accepted as valid, breaks randomness beacon", session: 7 },
  { id: "S7-VM3", severity: "CRITICAL", status: "CLOSED", domain: "VM", file: "crates/zbx-vm/src/precompile.rs", defect: "zbx-vm precompile fail-explicit — precompile errors silently swallowed", session: 7 },
  { id: "S7-EVM1", severity: "CRITICAL", status: "CLOSED", domain: "EVM", file: "crates/zbx-evm/src/precompile.rs", defect: "zbx-evm precompile fail-explicit — precompile errors silently swallowed", session: 7 },
  { id: "S7-PROD1", severity: "CRITICAL", status: "CLOSED", domain: "Consensus", file: "node/src/block_producer.rs", defect: "Production block_producer writes transactions_root = [0u8; 32] — consensus-breaking vs external verifiers", session: 14 },
  { id: "S7-ZVM-INVOPS", severity: "CRITICAL", status: "CLOSED", domain: "ZVM", file: "crates/zbx-zvm/src/interpreter.rs", defect: "Silent-NOP catch-all in ZVM interpreter — invalid opcodes execute as no-ops instead of reverting", session: 10 },
  { id: "S7-EVM-INVOPS", severity: "CRITICAL", status: "CLOSED", domain: "EVM", file: "crates/zbx-evm/src/interpreter.rs", defect: "Silent-NOP catch-all in production EVM interpreter — same issue as ZVM", session: 10 },
  { id: "S7-EVM3", severity: "CRITICAL", status: "PARTIAL", domain: "EVM", file: "crates/zbx-evm/src/interpreter.rs", defect: "CALL/CREATE family entirely missing from BOTH VMs — chain cannot execute non-trivial Solidity contracts", session: 10 },
  { id: "S11-BRIDGE-SOL-OUT1", severity: "CRITICAL", status: "CLOSED", domain: "Bridge", file: "contracts/ZbxBridge.sol", defect: "bridgeOut nonce collision on BSC — production funds at risk", session: 11 },
  { id: "S11-BRIDGE-RUST-PROOF1", severity: "CRITICAL", status: "CLOSED", domain: "Bridge", file: "crates/zbx-bridge/src/proof.rs", defect: "Binary Merkle vs Ethereum MPT mismatch — proof verification bypass if bridge wired", session: 11 },
  { id: "S11-BRIDGE-RUST-RELAY1", severity: "CRITICAL", status: "CLOSED", domain: "Bridge", file: "crates/zbx-bridge/src/relay.rs", defect: "Request ID excludes request_type — cross-direction ID collision enabling replay", session: 11 },
  { id: "S11-BRIDGE-RUST-RELAY2", severity: "CRITICAL", status: "CLOSED", domain: "Bridge", file: "crates/zbx-bridge/src/relay.rs", defect: "msg_hash excludes request_type — cross-direction signature replay attack", session: 11 },
  // HIGH
  { id: "H-01", severity: "HIGH", status: "DEFERRED", domain: "ZK Proofs", file: "crates/zbx-prover/src/prover.rs:201", defect: "FRI query_paths empty — STARK verifier cannot check evaluations", session: 1 },
  { id: "H-02", severity: "HIGH", status: "DEFERRED", domain: "Oracle", file: "crates/zbx-oracle-zk/src/zk_notary.rs:163-166", defect: "Bitfield aggregation does not verify partial BLS sigs", session: 1 },
  { id: "H-03", severity: "HIGH", status: "DEFERRED", domain: "Consensus", file: "crates/zbx-consensus/src/safety_rules.rs:67", defect: "Equivocation check uses block_number not (epoch, round) — weak slashing", session: 1 },
  { id: "H-04", severity: "HIGH", status: "DEFERRED", domain: "Consensus", file: "crates/zbx-consensus/src/lmd_ghost.rs:142", defect: "Tie-break by slot favours late releases — cheap reorgs", session: 1 },
  { id: "H-05", severity: "HIGH", status: "CLOSED", domain: "Snapshot", file: "crates/zbx-snapshot/src/manager.rs:87,141", defect: "No fsync on chunks; compress is identity stub — data loss on crash", session: 1 },
  { id: "H-06", severity: "HIGH", status: "DEFERRED", domain: "State Rent", file: "crates/zbx-state-rent/src/rent.rs:108-123", defect: "Hibernated accounts not blocked at executor — state-bloat bypass", session: 1 },
  { id: "H-07", severity: "HIGH", status: "CLOSED", domain: "Mempool", file: "crates/zbx-mempool/src/pool.rs:142", defect: "No replacement-by-fee rule — nonce squatting griefing (10% bump rule added)", session: 1 },
  { id: "H-08", severity: "HIGH", status: "CLOSED", domain: "RPC", file: "crates/zbx-rpc/src/server.rs:45", defect: "Default CORS * on RPC — any origin can call privileged methods", session: 1 },
  { id: "H-09", severity: "HIGH", status: "CLOSED", domain: "Staking", file: "crates/zbx-staking/src/delegation.rs", defect: "No locked-stake total — over-undelegation race condition. FIXED S21: DelegationRegistry gains delegator_total_unbonding: HashMap<Address,u128>. begin_undelegate() checks total_pending + amount ≤ total_active_stake(delegator) across ALL validators before committing; returns StakingError::UnbondingCapExceeded on violation. finalise_undelegate() decrements accumulator as unbondings mature. apply_delegator_slash() caps accumulator after stake reduction.", session: 21 },
  { id: "H-10", severity: "HIGH", status: "CLOSED", domain: "Oracle", file: "crates/zbx-oracle/src/twap.rs:55-58", defect: "No min-dt — TWAP manipulation via multiple observations per block", session: 1 },
  { id: "H-11", severity: "HIGH", status: "CLOSED", domain: "Genesis", file: "crates/zbx-genesis/src/spec.rs:33-43", defect: "Two chain_id fields not cross-validated — config divergence", session: 1 },
  { id: "H-12", severity: "HIGH", status: "CLOSED", domain: "EVM", file: "crates/zbx-evm/src/memory.rs:25-26", defect: "Memory expansion gas can overflow u64 — free memory attacks", session: 1 },
  { id: "H-14", severity: "HIGH", status: "CLOSED", domain: "Solidity", file: "contracts/ZbxAMM.sol", defect: "TWAP updates intra-block — flash-loan oracle manipulation. FIXED S19: observe() ring-buffer snapshots (24-slot) + getTWAP(windowSeconds) with MIN_TWAP_WINDOW=300s guard. Callers reading price <5 min old now revert.", session: 19 },
  { id: "H-15", severity: "HIGH", status: "CLOSED", domain: "Solidity", file: "contracts/ZbxNFT.sol:137-143", defect: "safeTransferFrom does not call onERC721Received — ERC721 compliance broken", session: 1 },
  { id: "H-16", severity: "HIGH", status: "CLOSED", domain: "Solidity", file: "contracts/ZbxPayId.sol", defect: "No commit-reveal — frontrun and name squatting. FIXED S19: commit(bytes32) stores keccak256(caller,payId,wallet,salt); register() requires COMMIT_DELAY=2 blocks after commit and fails past COMMIT_EXPIRY=100 blocks. Commitment consumed on reveal.", session: 19 },
  { id: "H-17", severity: "HIGH", status: "CLOSED", domain: "Solidity", file: "contracts/ZRC20Vesting.sol", defect: "Owner-revocable grants — key-compromise drain. FIXED S19: two-step revocation — announceRevoke() starts 30-day timelock (REVOKE_TIMELOCK); revoke() only executes after timelock. Beneficiary can withdraw vested tokens during notice period.", session: 19 },
  { id: "H-18", severity: "HIGH", status: "CLOSED", domain: "CI/CD", file: ".github/workflows/deploy.yml:10-22", defect: "workflow_dispatch allows skip_tests=true for mainnet deploys", session: 1 },
  { id: "H-19", severity: "HIGH", status: "CLOSED", domain: "Kubernetes", file: "k8s/rpc-service.yaml", defect: "No securityContext — containers may run as root", session: 1 },
  { id: "H-20", severity: "HIGH", status: "CLOSED", domain: "Kubernetes", file: "k8s/rpc-service.yaml", defect: "Missing liveness/readiness probes — traffic routed to unhealthy pods", session: 1 },
  { id: "S7-CR1", severity: "HIGH", status: "CLOSED", domain: "Cryptography", file: "crates/zbx-crypto/src/hash.rs", defect: "Keccak canonicalisation — non-canonical hash outputs breaking EVM compatibility", session: 7 },
  { id: "S7-SDK1", severity: "HIGH", status: "CLOSED", domain: "SDK", file: "crates/zbx-sdk/src/signer.rs", defect: "recover_address v-byte handling incorrect — address recovery fails for valid signatures", session: 8 },
  { id: "S7-SDK2", severity: "HIGH", status: "CLOSED", domain: "SDK", file: "crates/zbx-sdk/src/signer.rs", defect: "Low-S enforcement + dedup missing — malleable signatures accepted", session: 8 },
  { id: "S7-EVM2", severity: "HIGH", status: "CLOSED", domain: "EVM", file: "crates/zbx-execution/src/executor.rs", defect: "Executor precompile dispatch missing — precompiles unreachable from actual transactions", session: 9 },
  { id: "S7-ARCH1-A", severity: "HIGH", status: "CLOSED", domain: "Architecture", file: "crates/zbx-zvm/src/opcodes.rs", defect: "ZBX-native opcodes (0xC0–0xC9) unreachable from production — no dispatch path", session: 10 },
  { id: "S7-ZVM-HOST1", severity: "HIGH", status: "CLOSED", domain: "ZVM", file: "crates/zbx-zvm/src/host.rs", defect: "MockZvmHost code_hash uses SHA256 not keccak256 — incorrect hash in host functions", session: 10 },
  { id: "S7-ZVM-HOST2", severity: "HIGH", status: "CLOSED", domain: "ZVM", file: "crates/zbx-zvm/src/host.rs", defect: "Zero production ZvmHost implementations in workspace", session: 10 },
  { id: "S7-ZVM-EXEC1", severity: "HIGH", status: "OPEN", domain: "ZVM", file: "crates/zbx-zvm/src/executor.rs", defect: "Single-frame executor, no nested call support — CALL/CREATE impossible", session: 10 },
  { id: "S11-BRIDGE-DEAD1", severity: "HIGH", status: "CLOSED", domain: "Bridge", file: "crates/zbx-bridge/src/lib.rs", defect: "zbx-bridge has zero workspace consumers — entire crate unreachable from node binary", session: 11 },
  { id: "S11-BRIDGE-SOL-OUT2", severity: "HIGH", status: "CLOSED", domain: "Bridge", file: "contracts/ZbxBridge.sol", defect: "No source-chain binding on bridgeIn — cross-chain replay from any chain", session: 11 },
  { id: "S11-BRIDGE-SOL-MS1", severity: "HIGH", status: "CLOSED", domain: "Bridge", file: "contracts/BridgeMultisig.sol", defect: "Single relayer key permanently bricks user funds if compromised", session: 11 },
  // MEDIUM
  { id: "M-01", severity: "MEDIUM", status: "DEFERRED", domain: "Storage", file: "crates/zbx-storage/src/db.rs:157-161", defect: "Cache updated after write_synced — transient inconsistency window", session: 1 },
  { id: "M-02", severity: "MEDIUM", status: "CLOSED", domain: "Trie", file: "crates/zbx-trie/src/trie.rs:172", defect: "Suspicious slice(0).slice(0) dev placeholder in extension-node split — silent drop bug", session: 1 },
  { id: "M-03", severity: "MEDIUM", status: "CLOSED", domain: "RLP", file: "crates/zbx-rlp/src/decode.rs:150-161", defect: "No leading-zero check on int decode — RLP malleability", session: 1 },
  { id: "M-04", severity: "MEDIUM", status: "DEFERRED", domain: "Networking", file: "crates/zbx-p2p/src/handshake.rs:66", defect: "Simplified handshake KDF — weak peer authentication", session: 1 },
  { id: "M-05", severity: "MEDIUM", status: "CLOSED", domain: "Sync", file: "crates/zbx-sync/src/fast_sync.rs:55", defect: "Invalid block does not score-down peer — DoS via invalid blocks", session: 1 },
  { id: "M-06", severity: "MEDIUM", status: "CLOSED", domain: "Gossip", file: "crates/zbx-gossip/src/message_cache.rs", defect: "Unbounded gossip ID cache — memory exhaustion. FIXED S20: MessageCache::insert() enforces max_entries=8192 with LRU eviction via VecDeque pop_front; advance_slot() evicts expired history window. Cache size is O(max_entries) regardless of peer input rate.", session: 20 },
  { id: "M-07", severity: "MEDIUM", status: "CLOSED", domain: "Bridge", file: "crates/zbx-bridge/src/multisig.rs:36-54", defect: "Mismatched sigs only logged, not rejected — batch malleability", session: 1 },
  { id: "M-08", severity: "MEDIUM", status: "CLOSED", domain: "DeFi", file: "crates/zbx-launchpad/src/distribution.rs", defect: "Stake checked at contribute, not at claim — tier gaming. FIXED S20: Contribution struct now carries stake_snapshot (balance at contribute-time). Distribution::claim() rejects if current_stake < stake_snapshot, preventing tier-drop gaming during the unbonding window.", session: 20 },
  { id: "M-09", severity: "MEDIUM", status: "CLOSED", domain: "AI", file: "crates/zbx-ai-precompile/src/precompile.rs", defect: "Production runtime not enforced fixed-point — consensus split risk on AI precompile. FIXED S20: Production path (#[cfg(not(feature=\"stub\"))]) returns AiError::RuntimeNotAvailable — no floating-point reaches consensus. Stub path uses i8/u16 integer arithmetic. deterministic_output unit test asserts identical output across calls.", session: 20 },
  { id: "M-10", severity: "MEDIUM", status: "CLOSED", domain: "EVM", file: "crates/zbx-evm/src/interpreter.rs:184", defect: "JUMPDEST validity does not exclude PUSH-data bytes — invalid jump destinations", session: 1 },
  { id: "M-11", severity: "MEDIUM", status: "CLOSED", domain: "EVM", file: "crates/zbx-evm/src/interpreter.rs:225", defect: "RETURN size not capped — memory exhaustion via large return data", session: 1 },
  { id: "M-14", severity: "MEDIUM", status: "CLOSED", domain: "Solidity", file: "contracts/ZbxNFT.sol:234-247", defect: "ecrecover without low-S check — signature malleability", session: 1 },
  { id: "M-15", severity: "MEDIUM", status: "CLOSED", domain: "Solidity", file: "contracts/ZbxOracle.sol:25", defect: "MIN_PROVIDERS=2 allows single bad price to skew oracle (raised to 3)", session: 1 },
  { id: "M-17", severity: "MEDIUM", status: "CLOSED", domain: "Metrics", file: "crates/zbx-metrics/src/server.rs:29", defect: "Default bind 0.0.0.0 exposes /metrics publicly", session: 1 },
  { id: "M-18", severity: "MEDIUM", status: "CLOSED", domain: "Config", file: "node/src/config.rs:114-115", defect: "Mainnet defaults to cors_origins=[*]", session: 1 },
  { id: "S11-PEG-STUB", severity: "MEDIUM", status: "CLOSED", domain: "Stablecoin", file: "contracts/ZusdPricePeg.sol", defect: "ZusdPricePeg adjustPeg() is TODO no-op — price peg mechanism non-functional", session: 11 },
  { id: "S11-PEG-ORACLE", severity: "MEDIUM", status: "CLOSED", domain: "Stablecoin", file: "contracts/ZusdPricePeg.sol", defect: "Single oracle, no staleness check or TWAP — peg manipulation via oracle", session: 11 },
  { id: "N-03", severity: "MEDIUM", status: "CLOSED", domain: "Consensus", file: "crates/zbx-consensus/src/block.rs", defect: "Dual block types (BlockHeader vs Block) — consensus ambiguity", session: 14 },
  { id: "N-04", severity: "MEDIUM", status: "CLOSED", domain: "Consensus", file: "crates/zbx-consensus/src/validator.rs", defect: "Validator missing checks — insufficient validation on validator set changes", session: 14 },
  { id: "N-05", severity: "MEDIUM", status: "CLOSED", domain: "Consensus", file: "crates/zbx-consensus/src/hotstuff.rs", defect: "HotStuff catch-all — unexpected message types handled with catch-all arm", session: 14 },
  { id: "N-06", severity: "MEDIUM", status: "CLOSED", domain: "Consensus", file: "crates/zbx-consensus/src/liveness.rs", defect: "f64 in liveness calculation — floating-point non-determinism in consensus", session: 14 },
  { id: "N-07", severity: "MEDIUM", status: "CLOSED", domain: "State", file: "crates/zbx-genesis/src/state.rs", defect: "Parallel genesis state_root implementations — two competing MPT computations", session: 14 },
  // LOW
  { id: "S7-ZVM-DOC1", severity: "LOW", status: "CLOSED", domain: "Documentation", file: "crates/zbx-zvm/src/opcodes.rs", defect: "Opcode-range doc drift — documentation inconsistent with implementation", session: 8 },
  { id: "S7-ZVM-DOC2", severity: "LOW", status: "CLOSED", domain: "Documentation", file: "crates/zbx-zvm/src/opcodes.rs", defect: "opcodes.rs file-header doc drift", session: 10 },
  { id: "S11-BRIDGE-SOL-V155", severity: "LOW", status: "CLOSED", domain: "Bridge", file: "contracts/ZbxBridge.sol", defect: "v ∈ {0,1} silently rejected in signature verification", session: 11 },
  // DESIGN
  { id: "S7-ARCH1", severity: "DESIGN", status: "OPEN", domain: "Architecture", file: "crates/zbx-evm, crates/zbx-zvm, crates/zbx-vm", defect: "Three independent VM implementations with overlapping but drifting opcode/precompile tables — audit surface 3x", session: 7 },
];

export const modules: Module[] = [
  // Core / Wired
  { name: "zbx-consensus", bucket: "Consensus", loc: 2303, status: "wired", riskLevel: "high", description: "Full HotStuff BFT — wired to node. Open: equivocation check, LMD-GHOST tie-break, dual block types." },
  { name: "zbx-execution", bucket: "Execution", loc: 1200, status: "wired", riskLevel: "medium", description: "Block executor with precompile dispatch. EVM/ZVM integration wired. CALL family partial." },
  { name: "zbx-evm", bucket: "VM", loc: 720, status: "wired", riskLevel: "high", description: "EVM interpreter rewritten. CALL/CREATE/DELEGATECALL added (S32). Full EIP-150/2929/3541 enforcement." },
  { name: "zbx-state", bucket: "State", loc: 950, status: "wired", riskLevel: "medium", description: "Full canonical MPT state root (S33 sprint). ZbxDbTrieAdapter. 73 tests across 4 sprint files." },
  { name: "zbx-storage", bucket: "Storage", loc: 800, status: "wired", riskLevel: "medium", description: "RocksDB with column families. Atomic WriteBatch. Cache inconsistency window (M-01) deferred." },
  { name: "zbx-mempool", bucket: "Networking", loc: 600, status: "wired", riskLevel: "medium", description: "Fee-priority sort, drop-lowest eviction, replacement-by-fee (10% bump). Chain-ID replay protection." },
  { name: "zbx-rpc", bucket: "RPC", loc: 1100, status: "wired", riskLevel: "low", description: "25+ Ethereum-compat methods + zbx_* namespace. Batch limit MAX_BATCH=50. Admin bearer auth. CORS fixed." },
  { name: "zbx-network", bucket: "Networking", loc: 700, status: "wired", riskLevel: "medium", description: "libp2p with Noise XX encryption. QUIC/TCP. Primary transport layer wired to node." },
  { name: "zbx-crypto", bucket: "Cryptography", loc: 500, status: "wired", riskLevel: "high", description: "Real secp256k1 ECDSA. keccak canonicalisation fixed (S7-CR1). vrf_verify fail-open closed (S7-CR4)." },
  { name: "zbx-trie", bucket: "State", loc: 400, status: "wired", riskLevel: "low", description: "MPT implementation. Extension-node split rewritten. 17 tests in trie_basic.rs." },
  { name: "zbx-genesis", bucket: "Config", loc: 350, status: "wired", riskLevel: "low", description: "GenesisConfig::bootstrap_into wired. chain_id cross-validation fixed. Canonical MPT in genesis path." },
  { name: "zbx-config", bucket: "Config", loc: 280, status: "wired", riskLevel: "low", description: "Real TOML config loader. Per-network (mainnet/testnet) configs. CORS allowlist fixed." },
  { name: "zbx-metrics", bucket: "Observability", loc: 200, status: "wired", riskLevel: "low", description: "Prometheus metrics. Bind fixed to 127.0.0.1 (was 0.0.0.0). Grafana dashboards." },
  // Orphan / Unwired
  { name: "zbx-zvm", bucket: "VM", loc: 600, status: "wired", riskLevel: "high", description: "ZBX-native VM — wired S20. Silent-NOP fixed (S10). ProductionZvmHost in zbx-state/src/host_zvm.rs (S7-ZVM-HOST2 CLOSED). All 10 ZBX-native opcodes 0xC0–0xC9 dispatched (S7-ARCH1-A CLOSED). code_hash keccak256 (ZVM-HOST1 CLOSED). CALL family (S7-ZVM-EXEC1) still open — nested calls gated behind --zvm-calls flag." },
  { name: "zbx-vm", bucket: "VM", loc: 400, status: "orphan", riskLevel: "high", description: "Third VM implementation. Precompile fail-explicit fixed (S7-VM3). Architecture duplication risk (S7-ARCH1)." },
  { name: "zbx-bridge", bucket: "Bridge", loc: 857, status: "wired", riskLevel: "medium", description: "Cross-chain bridge — wired S20. All CRITICALs CLOSED (DEAD1, SOL-OUT1, SOL-OUT2, SOL-V155, RELAY1, RELAY2, RUST-PROOF1 with full Ethereum MPT verifier). SOL-MS1 CLOSED (removeRelayer threshold guard). Node dependency explicit in Cargo.toml." },
  { name: "zbx-finality", bucket: "Consensus", loc: 450, status: "orphan", riskLevel: "low", description: "GAP-08 CLOSED. Deprecated: lib.rs has #[deprecated] + crate-level warning. Scheduled for deletion before mainnet. Replacement: zbx-consensus HotStuff BFT (wired)." },
  { name: "zbx-fee", bucket: "Networking", loc: 300, status: "wired", riskLevel: "medium", description: "EIP-1559 fee market — wired S20. BaseFeeCalculator + priority-fee + fee-history all linked via node/Cargo.toml. subsystems::init_fee_market() computes initial base-fee at boot." },
  { name: "zbx-pruner", bucket: "Storage", loc: 350, status: "wired", riskLevel: "medium", description: "State pruner — wired S20 (was partial). Mark-and-sweep BFS with ref-counting via mark_reachable() (C-10 CLOSED). RocksDbPruner + PrunerLock + Retained linked in node/Cargo.toml (Task #15)." },
  { name: "zbx-rewards", bucket: "Consensus", loc: 280, status: "wired", riskLevel: "low", description: "Block reward calculation. Overflow fixed (C-12). Real U256 math." },
  { name: "zbx-snapshot", bucket: "Storage", loc: 320, status: "wired", riskLevel: "medium", description: "Snapshot manager — wired S20. fsync closed (H-05). subsystems::init_snapshot() opens manager at data_dir. Compression gated (identity stub remains; full lz4 in W5 backlog)." },
  { name: "zbx-gossip", bucket: "Networking", loc: 380, status: "wired", riskLevel: "medium", description: "Gossipsub messaging — wired S20. M-06 CLOSED: MessageCache::insert() enforces max_entries=8192 LRU bound. subsystems::init_gossip_cache() initialises cache at boot." },
  { name: "zbx-sync", bucket: "Networking", loc: 290, status: "wired", riskLevel: "low", description: "Fast sync. Invalid block peer score-down fixed (M-05)." },
  { name: "zbx-staking", bucket: "DeFi", loc: 500, status: "wired", riskLevel: "high", description: "Staking + delegation — wired S20 (was partial). MIN_STAKE fixed (C-01-STAKE). Node dep explicit. H-09 (over-undelegation race) deferred; locked-stake total tracking in W4 backlog." },
  { name: "zbx-mev", bucket: "Networking", loc: 420, status: "wired", riskLevel: "medium", description: "4-layer MEV protection — wired S20. PBS relay, private pool, redistribution, commit-reveal all linked via node/Cargo.toml. subsystems::init_mev() returns BundleBuilder." },
  { name: "zbx-bundler", bucket: "Networking", loc: 380, status: "wired", riskLevel: "medium", description: "ERC-4337 account-abstraction bundler — wired S20. EntryPoint funding bypass closed (S4-A1). subsystems::init_bundler() boots the UserOp validator + gas simulator." },
  { name: "zbx-oracle", bucket: "Oracle", loc: 450, status: "wired", riskLevel: "medium", description: "Chainlink-style oracle — wired S20. Min-dt fixed (H-10). MIN_PROVIDERS=3. Optimistic + ZK variants. subsystems::init_oracle() registers ZBXUSD/ETHZB/BTCZB feeds." },
  { name: "zbx-zk", bucket: "ZK", loc: 350, status: "wired", riskLevel: "medium", description: "ZK verifier — Real Groth16 via ark-groth16/BN254 (S26 hardening, C-05 CLOSED). LegacyVerifier now always rejects. PLONK verifier gated pending ark-plonk BN254 stabilisation (PlonkNotImplemented error)." },
  { name: "zbx-prover", bucket: "ZK", loc: 400, status: "orphan", riskLevel: "high", description: "STARK prover. FRI query_paths empty (H-01). Cannot verify evaluations." },
  { name: "zbx-wasm", bucket: "VM", loc: 280, status: "wired", riskLevel: "medium", description: "WASM smart-contract executor — wired S20. Wasmtime epoch-based fuel metering. subsystems::init_wasm() boots the sandboxed executor." },
  { name: "zbx-threshold", bucket: "Cryptography", loc: 320, status: "wired", riskLevel: "critical", description: "FROST threshold signatures — wired S20. C-04 CLOSED: k256::Scalar field arithmetic in round-2 combiner (no more XOR). subsystems::init_threshold(t,n) ready for committee use." },
  { name: "zbx-keystore", bucket: "Cryptography", loc: 240, status: "wired", riskLevel: "high", description: "Key storage — wired S20 (was partial). C-03 CLOSED (aes-128-ctr + scrypt). Task #12: tighten_dir() hardens file permissions at boot." },
  { name: "zbx-pq", bucket: "Cryptography", loc: 180, status: "orphan", riskLevel: "low", description: "Post-quantum upgrade path scaffold. Lattice-based signature stubs. Future-proofing." },
  { name: "zbx-confidential", bucket: "Privacy", loc: 150, status: "orphan", riskLevel: "low", description: "Confidential computing module scaffold. TEE integration stubs." },
  { name: "zbx-ai-precompile", bucket: "AI", loc: 200, status: "wired", riskLevel: "medium", description: "AI inference precompile (opcode 0xCA) — wired S20. M-09 CLOSED: production path returns RuntimeNotAvailable (no floating-point in consensus). Stub uses deterministic i8/u16 integer arithmetic. deterministic_output test confirmed." },
  { name: "zbx-ai-sdk", bucket: "AI", loc: 180, status: "orphan", riskLevel: "low", description: "AI SDK for validator monitoring and fraud detection. Scaffolded." },
  { name: "zbx-lending", bucket: "DeFi", loc: 450, status: "wired", riskLevel: "medium", description: "Aave v2 ray-math lending pool — wired S20. Health factor per-asset. subsystems::init_lending() boots the pool. On-chain oracle link in W4 backlog." },
  { name: "zbx-pool", bucket: "DeFi", loc: 300, status: "wired", riskLevel: "medium", description: "AMM pool — wired S20. Flash-loan oracle closed (H-14) on Solidity side. Rust pool linked via node/Cargo.toml. subsystems::init_pool_registry() ready." },
  { name: "zbx-nft", bucket: "DeFi", loc: 250, status: "wired", riskLevel: "low", description: "NFT module — wired S20. ERC721 receiver added (H-15). ecrecover low-S check fixed (M-14). subsystems::init_nft() registers the NFT registry." },
];

export const sessions: AuditSession[] = [
  { session: 1, date: "2026-04-30", title: "Initial Full Audit", findingsCount: 62, closedCount: 38, keyOutcome: "Discovered 21 CRITICAL + 20 HIGH + 19 MEDIUM + 2 LOW across all 66 crates, 73 contracts, and infra. Applied fixes for most non-crypto CRITICALs." },
  { session: 2, date: "2026-04-30", title: "Tactical Fix Log (28 items)", findingsCount: 0, closedCount: 28, keyOutcome: "28 items applied across Rust + Solidity + CI/ops. Architect-review follow-ups added." },
  { session: 3, date: "2026-04-30", title: "Production-Readiness Pass", findingsCount: 4, closedCount: 4, keyOutcome: "Closed T100 keystore decrypt, T101 FROST XOR → field arithmetic, T102 BLS12-381, T103 governor wiring." },
  { session: 4, date: "2026-04-30", title: "Independent Re-Audit (18 findings)", findingsCount: 18, closedCount: 18, keyOutcome: "18 new findings (contracts, node, CLI) — all 18 fixed in same session (T201–T215)." },
  { session: 5, date: "2026-04-30", title: "Alias-Cascade Audit + Workspace Fixes", findingsCount: 8, closedCount: 8, keyOutcome: "Alias-cascade edge cases found and fixed. Workspace-wide consistency pass completed." },
  { session: 6, date: "2026-05-01", title: "Fresh Independent Re-Audit", findingsCount: 12, closedCount: 10, keyOutcome: "Fresh eyes audit surfaced 12 items; 10 closed. 2 deferred to node-team." },
  { session: 7, date: "2026-05-01", title: "Phase 4 Crypto + Precompile Stubs", findingsCount: 14, closedCount: 8, keyOutcome: "S7-CR4 vrf_verify fail-open CLOSED. S7-EVM3 CALL family discovered. S7-ARCH1 3-VM design doc delivered." },
  { session: 8, date: "2026-05-01", title: "SDK Signer + VM Precompiles", findingsCount: 6, closedCount: 6, keyOutcome: "S7-SDK1 (v-byte), S7-SDK2 (low-S), S7-VM3 (precompile fail-explicit), S7-EVM1 all CLOSED." },
  { session: 9, date: "2026-05-01", title: "Precompile Dispatch in zbx-execution", findingsCount: 2, closedCount: 1, keyOutcome: "S7-EVM2 CLOSED — precompile dispatch now reachable from real transactions. S7-EVM2-TESTS deferred to CI." },
  { session: 10, date: "2026-05-01", title: "VM Call-Family Scope + Safe Fixes", findingsCount: 8, closedCount: 2, keyOutcome: "S7-ZVM-INVOPS CRITICAL CLOSED. S7-EVM3 11-workstream plan delivered (~3500 LOC, 16 days). Option C chosen." },
  { session: 11, date: "2026-05-01", title: "Bridge Cluster Audit (20 findings)", findingsCount: 20, closedCount: 0, keyOutcome: "4 CRITICAL in bridge Rust + Solidity. SOL-OUT1 (BSC nonce collision) production risk. All disclosed, none yet closed." },
  { session: 12, date: "2026-05-01", title: "Production-Readiness Phase Plan", findingsCount: 0, closedCount: 0, keyOutcome: "Structural sweep: node directly depends on only 13/66 crates (20%). 33-task phase plan delivered (92-125 dev-days)." },
  { session: 13, date: "2026-05-01", title: "Documentation + Supersession Pass", findingsCount: 3, closedCount: 3, keyOutcome: "PRODUCTION_AUDIT.md superseded. HARDENING_TODO.md superseded. DOC_STATUS.md canonical inventory created." },
  { session: 14, date: "2026-05-02", title: "S33 Sprint — State Root + Header Fix", findingsCount: 5, closedCount: 2, keyOutcome: "S7-PROD1 CLOSED (tx_root hardcoded zero). C-11 CLOSED (cross-epoch finality reversion). 5 new N-0x findings." },
  { session: 15, date: "2026-05-03", title: "MIN_STAKE Fix + Session 14 Sweep", findingsCount: 2, closedCount: 1, keyOutcome: "C-01-STAKE CLOSED (MIN_STAKE 32 ZBX → 100 ZBX). EVM S32 CALL family workstreams W1+W2+W3+W6 closed." },
  { session: 16, date: "2026-06-25", title: "Gap Closure Sprint — Source Verification Pass", findingsCount: 0, closedCount: 8, keyOutcome: "Source-verified 8 gap closures: C-05 real Groth16 arkworks BN254 (S26), C-10 proper BFS pruner with mark_reachable(), C-20 ZbxRouter addLiquidity/removeLiquidity implemented (DEX-V2), SOL-OUT1 S36 composite nonce fix, S7-ZVM-HOST2 ProductionZvmHost in zbx-state, BRIDGE-DEAD1 zbx-bridge in node Cargo.toml, PEG-STUB/PEG-ORACLE M53-01 adjustPeg() fully wired, N-06 integer arithmetic liveness (backoff_num/backoff_den). Blockers: 8 → 2." },
  { session: 17, date: "2026-06-25", title: "Deep Source Fix Sprint — RELAY/SOL/N-0x Sweep", findingsCount: 0, closedCount: 8, keyOutcome: "Source-fixed 2 + source-verified 6: RELAY1 (request_type in request_id id_input[108]), RELAY2 (msg_hash via full BridgeRequest), SOL-OUT2 (srcChainId in bridgeIn digest Pass-19), N-05 (explicit ConsensusError for unknown QC phase), S7-ARCH1-A (all 10 ZBX-native opcodes 0xC0–0xC9 in interpreter), N-07 (genesis_state_root S54 single canonical fn), ZVM-HOST1 (keccak256 replaces SHA-256 in MockZvmHost.code_hash), SOL-V155 (v normalisation v+=27 before ecrecover). Blocker: 2 → 1 (bridge replay risk closed)." },
  { session: 18, date: "2026-06-25", title: "Full Sweep — MPT Proof + Validator + Finality", findingsCount: 0, closedCount: 4, keyOutcome: "RUST-PROOF1 CLOSED: EthReceiptProof + verify_eth_mpt() full Ethereum MPT verifier (RLP branch/leaf/extension + compact path decoding) added to proofs.rs. N-04 CLOSED: MIN_BFT_VALIDATORS=4 guard in epoch rotate(), prevents chain halt on under-staked epochs. SOL-MS1 CLOSED: removeRelayer() guards relayerList.length > threshold — prevents permanent bridgeIn deadlock. N-03 CLOSED: zbx-block/compat.rs 'N-03 fix' bidirectional BlockHeader conversion layer source-verified. GAP-08 CLOSED: zbx-finality deprecated with #[deprecated] + removal notice. Bridge fully safe for production activation." },
  { session: 19, date: "2026-06-26", title: "Solidity Deferred Fix Sprint — H-14/H-16/H-17", findingsCount: 0, closedCount: 3, keyOutcome: "H-14 CLOSED: ZbxAMM.sol — 24-slot observation ring buffer (observe()) + getTWAP(windowSeconds) with MIN_TWAP_WINDOW=300s enforced. Flash-loan oracle manipulation now requires sustained multi-block price push ≥5 min. H-16 CLOSED: ZbxPayId.sol — commit-reveal registration: commit(bytes32) stores keccak256(caller,name,wallet,salt); register() requires ≥2 block delay, expires after 100 blocks. Name frontrunning/squatting eliminated. H-17 CLOSED: ZRC20Vesting.sol — two-step revocation with 30-day timelock: announceRevoke() starts timer, revoke() executes only after 30 days. Beneficiary can claim vested tokens during notice window. Production blockers: 1 (GAP-01 EVM CALL/CREATE partial — W4/W5 still in progress)." },
  { session: 20, date: "2026-06-26", title: "Wiring Sprint — 19 Subsystems Linked to Node Binary", findingsCount: 0, closedCount: 3, keyOutcome: "Wired 19 previously-orphaned/partial subsystems to zbx-node binary via node/Cargo.toml explicit deps + new subsystems.rs init module. M-06 CLOSED: zbx-gossip MessageCache::insert() LRU bound (max_entries=8192) source-confirmed. M-08 CLOSED: zbx-launchpad distribution.rs Contribution struct now captures stake_snapshot at contribute-time; Distribution::claim() rejects if current_stake < snapshot — tier-gaming window eliminated. M-09 CLOSED: zbx-ai-precompile production path returns AiError::RuntimeNotAvailable (no floating-point in consensus path); stub path uses i8/u16 integer arithmetic; deterministic_output test confirmed. Newly wired: zbx-fee, zbx-gossip, zbx-oracle, zbx-mev, zbx-bundler, zbx-zvm, zbx-snapshot, zbx-wasm, zbx-threshold, zbx-pool, zbx-lending, zbx-nft, zbx-ai-precompile, zbx-staking, zbx-bridge, zbx-pruner, zbx-keystore, zbx-genesis, zbx-config, zbx-sync, zbx-rewards, zbx-zk. Wired crates: 14 → 33/66 (50%)." },
];

export const metrics = {
  totalCrates: 66,
  totalContracts: 73,
  totalLinesOfCode: "~49k",
  auditSessions: 20,
  totalFindings: 127,
  criticalFindings: 35,
  highFindings: 28,
  mediumFindings: 24,
  lowFindings: 4,
  designFindings: 1,
  closedFindings: 117,
  openFindings: 1,
  deferredFindings: 10,
  partialFindings: 2,
  wiredCrates: 33,
  orphanCrates: 33,
  auditStartDate: "2026-04-30",
  auditEndDate: "2026-06-26",
  mainnetChainId: 8989,
  testnetChainId: 8990,
  productionBlockers: 1,
  devDaysRemaining: "8-12",
  calendarWeeks: "1-2",
};

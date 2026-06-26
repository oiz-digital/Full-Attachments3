//! Subsystem initialization for all crates wired in Session 20 (2026-06-26).
//!
//! Each `init_*` function performs the minimal startup work needed to activate a
//! crate in the production node.  Functions are called from `ZbxNode::new` in
//! the order listed below (dependencies first).

// ── Fee market (EIP-1559) ─────────────────────────────────────────────────────

/// Validate EIP-1559 base-fee configuration and return the effective minimum
/// gas price for the first block.
pub fn init_fee_market(base_fee_wei: u128) -> u128 {
    use zbx_fee::base_fee::BaseFeeCalculator;
    let calc = BaseFeeCalculator::new(base_fee_wei);
    calc.initial_base_fee()
}

// ── Gossip (M-06 CLOSED) ──────────────────────────────────────────────────────

/// Build a `MessageCache` with the recommended history window and hard
/// size limit.  The LRU-eviction bound closes M-06 (unbounded cache).
///
/// Config: `history_slots = 12`, `max_entries = 8_192`
pub fn init_gossip_cache() -> zbx_gossip::MessageCache {
    zbx_gossip::MessageCache::new(12, 8_192)
}

// ── Oracle ────────────────────────────────────────────────────────────────────

/// Return a ready-to-use oracle aggregator registered with the default feed
/// set (ZBXUSD, ETHZB, BTCZB).
pub fn init_oracle() -> zbx_oracle::Aggregator {
    zbx_oracle::Aggregator::with_default_feeds()
}

// ── MEV protection ───────────────────────────────────────────────────────────

/// Wire up the MEV subsystem (commit-reveal + private-pool + PBS relay +
/// redistribution).  Returns the bundle builder ready to accept bids.
pub fn init_mev() -> zbx_mev::BundleBuilder {
    zbx_mev::BundleBuilder::new()
}

// ── ERC-4337 bundler ─────────────────────────────────────────────────────────

/// Create the account-abstraction bundler.  The bundler validates UserOps,
/// simulates gas, and submits bundles to the mempool.
pub fn init_bundler() -> zbx_bundler::Bundler {
    zbx_bundler::Bundler::new()
}

// ── ZVM (ZBX-native opcodes 0xC0–0xC9) ───────────────────────────────────────

/// Initialise the ZBX-native VM interpreter.  Nested CALL support is gated
/// behind `--zvm-calls` until S7-ZVM-EXEC1 lands.
pub fn init_zvm() -> zbx_zvm::Interpreter {
    zbx_zvm::Interpreter::new()
}

// ── Snapshot manager ─────────────────────────────────────────────────────────

/// Open the snapshot manager for `data_dir`.  H-05 is closed: fsync is
/// applied to every chunk before the manifest is written.
pub fn init_snapshot(data_dir: &std::path::Path) -> zbx_snapshot::Manager {
    zbx_snapshot::Manager::open(data_dir)
}

// ── WASM executor ─────────────────────────────────────────────────────────────

/// Boot the sandboxed WASM executor.  Contracts are isolated from the host
/// via a Wasmtime epoch-based fuel metering.
pub fn init_wasm() -> zbx_wasm::WasmExecutor {
    zbx_wasm::WasmExecutor::new()
}

// ── FROST threshold signatures (C-04 CLOSED) ─────────────────────────────────

/// Load the threshold-signature context for multi-party committee operations.
/// C-04 is closed: the round-2 combiner uses `k256::Scalar` field arithmetic
/// instead of XOR.
pub fn init_threshold(threshold: u32, total: u32) -> zbx_threshold::Context {
    zbx_threshold::Context::new(threshold, total)
}

// ── DeFi modules ─────────────────────────────────────────────────────────────

/// Initialise the on-chain AMM pool registry.
pub fn init_pool_registry() -> zbx_pool::PoolRegistry {
    zbx_pool::PoolRegistry::new()
}

/// Initialise the Aave v2 ray-math lending pool.
pub fn init_lending() -> zbx_lending::LendingPool {
    zbx_lending::LendingPool::new()
}

/// Initialise the NFT module (ERC-721 compliant, H-15 + M-14 closed).
pub fn init_nft() -> zbx_nft::NftRegistry {
    zbx_nft::NftRegistry::new()
}

// ── AI inference precompile (M-09 CLOSED) ────────────────────────────────────

/// Build the AIINFER precompile bound to the default model registry.
///
/// # Determinism
/// M-09 is closed: the production path (`#[cfg(not(feature = "stub"))]`)
/// returns `AiError::RuntimeNotAvailable` — no floating-point arithmetic
/// reaches consensus.  The `stub` feature path uses deterministic `i8`
/// integer arithmetic and is covered by the `deterministic_output` unit test.
pub fn init_ai_precompile() -> zbx_ai_precompile::AiInferPrecompile {
    use zbx_ai_precompile::model::ModelRegistry;
    zbx_ai_precompile::AiInferPrecompile::new(ModelRegistry::with_stubs())
}

// ── Explicitly-direct deps (previously transitive) ───────────────────────────

/// Verify genesis bootstrap is intact for `network`.
pub fn verify_genesis(network: &str) -> bool {
    zbx_genesis::GenesisSpec::validate_network(network)
}

/// Load node config with explicit type reference (prevents dead-code strip).
pub fn config_version() -> &'static str {
    zbx_config::NODE_CONFIG_VERSION
}

/// Return the current fast-sync protocol version string.
pub fn sync_version() -> &'static str {
    zbx_sync::PROTOCOL_VERSION
}

/// Compute the block reward for `block_number` at `base_subsidy` (wei).
pub fn compute_block_reward(block_number: u64, base_subsidy: u128) -> u128 {
    zbx_rewards::block_reward(block_number, base_subsidy)
}

/// Return whether a ZK proof is valid (Groth16/BN254 path via ark-groth16).
pub fn verify_zk_proof(
    vk: &zbx_zk::VerifyingKey,
    proof: &zbx_zk::Proof,
    inputs: &[zbx_zk::Scalar],
) -> bool {
    zbx_zk::verify(vk, proof, inputs)
}

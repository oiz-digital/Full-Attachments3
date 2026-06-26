export default function Roadmap() {
  const phases = [
    {
      id: "P0",
      label: "P0 — Mainnet Blockers",
      urgency: "critical",
      devDays: "24-30",
      tasks: [
        { id: "P0-1", title: "Close S11-BRIDGE-SOL-OUT1", desc: "Fix BSC nonce collision in ZbxBridge.bridgeOut — nonce must include chain_id + direction to prevent cross-chain replay", priority: "critical" },
        { id: "P0-2", title: "Complete S7-EVM3 CALL family", desc: "W4+W5 (ZVM mirror) + W7-W9 (production wiring) + W10 (ethereum/tests) — EVM CALL/CREATE/DELEGATECALL for non-trivial contracts", priority: "critical" },
        { id: "P0-3", title: "Integrate real ZK verifier", desc: "Replace C-05 stub with ark-groth16/plonk. Groth16/PLONK verifier currently returns Ok(true) for any input", priority: "critical" },
        { id: "P0-4", title: "Implement production ZvmHost", desc: "Zero production ZvmHost implementations (S7-ZVM-HOST2). Required for ZVM to execute any contract", priority: "critical" },
        { id: "P0-5", title: "Fix zbx-bridge and wire it", desc: "Resolve S11-BRIDGE-DEAD1/2, RUST-PROOF1, RELAY1/2 before wiring. Bridge must not be activated until all CRITICAL bridge findings are closed", priority: "critical" },
        { id: "P0-6", title: "Delete zbx-finality (duplicate)", desc: "zbx-consensus (HotStuff BFT) is wired. Casper-FFG style finality in zbx-finality is a dead duplicate — delete or formally merge into zbx-consensus", priority: "high" },
        { id: "P0-7", title: "Fix f64 in consensus liveness (N-06)", desc: "Replace floating-point in liveness calculation with integer arithmetic to prevent consensus non-determinism", priority: "high" },
        { id: "P0-8", title: "Resolve dual block types (N-03/04/05)", desc: "Unify BlockHeader vs Block ambiguity. Fix validator missing checks. Replace HotStuff catch-all arm", priority: "high" },
      ]
    },
    {
      id: "P1A",
      label: "P1A — Critical Wiring",
      urgency: "high",
      devDays: "20-28",
      tasks: [
        { id: "P1A-1", title: "Wire zbx-fee (EIP-1559)", desc: "Real EIP-1559 base-fee + priority-fee market exists in zbx-fee but is not wired to the node. Replaces flat fee model.", priority: "high" },
        { id: "P1A-2", title: "Fix zbx-pruner ref-counting (C-10)", desc: "Global mark-and-sweep deletes live trie nodes without ref-counting. Must implement ref-counted pruner before enabling state pruning", priority: "critical" },
        { id: "P1A-3", title: "Wire zbx-bundler (ERC-4337)", desc: "Real ERC-4337 account abstraction bundler is implemented but not wired. Wire to mempool + executor for account abstraction support", priority: "medium" },
        { id: "P1A-4", title: "Wire zbx-mev (MEV protection)", desc: "Real 4-layer MEV protection exists but is not wired. Integrate with sequencer and mempool", priority: "medium" },
        { id: "P1A-5", title: "Wire zbx-staking delegation checks (H-09)", desc: "No locked-stake total in delegation.rs — over-undelegation race condition allows validator instability", priority: "high" },
        { id: "P1A-6", title: "Wire zbx-state-rent hibernation (H-06)", desc: "Hibernated accounts not blocked at executor — state-bloat bypass deferred from session 1", priority: "medium" },
        { id: "P1A-7", title: "Fix gossip unbounded cache (M-06)", desc: "zbx-gossip message_cache has unbounded ID cache — potential OOM under sustained gossip load", priority: "medium" },
        { id: "P1A-8", title: "Integrate zbx-wasm runtime", desc: "WASM VM for smart contracts exists but is not wired to executor. Required for WASM contract support", priority: "medium" },
      ]
    },
    {
      id: "P1B",
      label: "P1B — Triplicate Cleanup",
      urgency: "high",
      devDays: "10-15",
      tasks: [
        { id: "P1B-1", title: "Resolve 3-VM architecture (S7-ARCH1)", desc: "Three VMs (zbx-evm, zbx-zvm, zbx-vm) with drifting opcode tables. Option C: keep EVM + ZVM, retire zbx-vm. Implement ZVM dispatcher (W7) and production ZvmHost (W8)", priority: "high" },
        { id: "P1B-2", title: "Consolidate 4 networking crates", desc: "zbx-network (wired), zbx-net, zbx-gossip (partial), zbx-p2p (removed). Unify into primary transport with clear ownership", priority: "medium" },
        { id: "P1B-3", title: "Consolidate 2 RPC crates", desc: "zbx-rpc (wired) and zbx-jsonrpc (partial). Merge or formalize separation of responsibilities", priority: "low" },
        { id: "P1B-4", title: "Audit surface reduction", desc: "After VM consolidation, re-audit merged opcode table for any drift-introduced vulnerabilities", priority: "medium" },
        { id: "P1B-5", title: "Remove orphan zbx-p2p", desc: "Vestigial devp2p/RLPx scaffold with zero callers already removed from workspace but retained in git history. Formally document and close", priority: "low" },
      ]
    },
    {
      id: "P2",
      label: "P2 — Audit Closure",
      urgency: "medium",
      devDays: "18-22",
      tasks: [
        { id: "P2-1", title: "Close C-10 (pruner ref-count)", desc: "Complete ref-counted pruner with trie node reference tracking", priority: "critical" },
        { id: "P2-2", title: "Close H-03 (equivocation epoch/round)", desc: "Update equivocation check from block_number to (epoch, round) tuple for correct slashing", priority: "high" },
        { id: "P2-3", title: "Close H-04 (LMD-GHOST tie-break)", desc: "Fix slot-based tie-break in lmd_ghost.rs to prevent cheap reorgs via late releases", priority: "high" },
        { id: "P2-4", title: "Close H-01 (FRI query paths)", desc: "Implement FRI query path population in zbx-prover so STARK verifier can check evaluations", priority: "high" },
        { id: "P2-5", title: "Close H-09 (delegation lock)", desc: "Add locked-stake total tracking to prevent over-undelegation race", priority: "high" },
        { id: "P2-6", title: "Close H-14 (AMM TWAP)", desc: "Move TWAP updates to block-level to prevent flash-loan oracle manipulation in ZbxAMM", priority: "high" },
        { id: "P2-7", title: "Close M-09 (AI non-determinism)", desc: "Enforce fixed-point encoding for AI precompile outputs to prevent consensus splits", priority: "medium" },
        { id: "P2-8", title: "Close C-20 (ZbxRouter placeholders)", desc: "Implement real Uni V2 addLiquidity/removeLiquidity logic in ZbxRouter", priority: "high" },
      ]
    },
    {
      id: "P3",
      label: "P3 — Feature Completion",
      urgency: "medium",
      devDays: "20-25",
      tasks: [
        { id: "P3-1", title: "Wire zbx-oracle-twap and zbx-oracle-zk", desc: "TWAP oracle and ZK oracle notary are implemented but orphaned. Wire to production price feeds", priority: "medium" },
        { id: "P3-2", title: "Wire zbx-lending pool", desc: "Aave v2 ray-math lending pool exists but is not wired. Integrate with token contracts", priority: "medium" },
        { id: "P3-3", title: "Wire zbx-launchpad (IDO)", desc: "Fix tier-gaming (M-08) and wire launchpad to governance + token contracts", priority: "medium" },
        { id: "P3-4", title: "Wire zbx-xcl (cross-chain layer)", desc: "Native cross-chain layer exists but is not wired. Required for ZBX ecosystem interop", priority: "medium" },
        { id: "P3-5", title: "MPC wallet support (zbx-threshold)", desc: "FROST threshold signatures fixed. Wire to wallet flow for MPC/multi-sig use cases", priority: "medium" },
        { id: "P3-6", title: "AI monitoring modules", desc: "Wire zbx-ai-sdk validator monitoring and zbx-ai-registry to observability pipeline", priority: "low" },
        { id: "P3-7", title: "Fix ZusdPricePeg adjustPeg()", desc: "S11-PEG-STUB: adjustPeg() is a TODO no-op. Implement real peg mechanism with multi-oracle TWAP", priority: "medium" },
        { id: "P3-8", title: "Post-quantum upgrade path (zbx-pq)", desc: "Integrate lattice-based signature scheme as opt-in alongside existing Ed25519/secp256k1", priority: "low" },
      ]
    },
    {
      id: "P4",
      label: "P4 — Ops Hardening",
      urgency: "low",
      devDays: "12-15",
      tasks: [
        { id: "P4-1", title: "Disaster recovery drills", desc: "Validate backup/restore procedures. Test Shamir validator key sharding. Document RTO/RPO targets", priority: "high" },
        { id: "P4-2", title: "30-day testnet soak", desc: "All P0-P3 changes must pass 30-day testnet soak before mainnet activation", priority: "critical" },
        { id: "P4-3", title: "Full CI test suite", desc: "Close S7-EVM2-TESTS (3 integration tests deferred to CI). Add fuzz tests for RLP, trie, and EVM", priority: "medium" },
        { id: "P4-4", title: "WASM VM formal audit", desc: "Sandbox isolation audit for zbx-wasm smart contract VM before production use", priority: "medium" },
        { id: "P4-5", title: "Kubernetes security hardening", desc: "Network policies, pod security standards, resource limits across all deployments", priority: "medium" },
        { id: "P4-6", title: "OpenTelemetry traces", desc: "End-to-end distributed tracing from RPC → mempool → consensus → execution → storage", priority: "low" },
        { id: "P4-7", title: "Rolling upgrade procedures", desc: "Document and test zero-downtime upgrade procedure for validator set changes and protocol upgrades", priority: "medium" },
        { id: "P4-8", title: "Mainnet swap planning", desc: "Height-gated activation plan for all Tier-1 consensus changes. Testnet validates before mainnet", priority: "critical" },
      ]
    },
  ];

  const urgencyStyle: Record<string, string> = {
    critical: "border-red-500/30 bg-red-500/5",
    high: "border-orange-500/25 bg-orange-500/5",
    medium: "border-yellow-500/20 bg-yellow-500/5",
    low: "border-blue-500/15 bg-blue-500/5",
  };

  const urgencyLabel: Record<string, string> = {
    critical: "text-red-400",
    high: "text-orange-400",
    medium: "text-yellow-400",
    low: "text-blue-400",
  };

  const priorityDot: Record<string, string> = {
    critical: "bg-red-400",
    high: "bg-orange-400",
    medium: "bg-yellow-400",
    low: "bg-blue-400",
  };

  return (
    <div className="p-6 max-w-screen-2xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Mainnet Readiness Roadmap</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Phase plan derived from Session 12 structural sweep — 33 tasks, 92–125 dev-days, ~7–10 calendar weeks with 3 engineers
        </p>
      </div>

      {/* Timeline summary */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
        {phases.map(p => (
          <div key={p.id} className={`border rounded-xl p-3 text-center ${urgencyStyle[p.urgency]}`}>
            <div className={`text-lg font-bold font-mono ${urgencyLabel[p.urgency]}`}>{p.id}</div>
            <div className="text-[10px] text-muted-foreground mt-0.5">{p.devDays} days</div>
            <div className="text-[10px] text-foreground/70 mt-1">{p.tasks.length} tasks</div>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        {phases.map(phase => (
          <div key={phase.id} className={`border rounded-xl overflow-hidden ${urgencyStyle[phase.urgency]}`}>
            <div className="px-5 py-3.5 border-b border-inherit flex items-center justify-between">
              <div>
                <span className={`font-mono font-bold text-sm ${urgencyLabel[phase.urgency]}`}>{phase.label}</span>
              </div>
              <div className="text-xs text-muted-foreground font-mono">{phase.devDays} dev-days · {phase.tasks.length} tasks</div>
            </div>
            <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
              {phase.tasks.map(task => (
                <div key={task.id} className="bg-card/60 border border-card-border rounded-lg p-3">
                  <div className="flex items-start gap-2 mb-1">
                    <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 mt-1.5 ${priorityDot[task.priority]}`} />
                    <div className="text-xs font-medium text-foreground leading-snug">{task.title}</div>
                  </div>
                  <div className="text-[10px] text-muted-foreground leading-relaxed pl-3.5">{task.desc}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom note */}
      <div className="bg-card border border-card-border rounded-xl p-5 text-xs text-muted-foreground leading-relaxed">
        <span className="text-foreground font-medium">Important: </span>
        Every Tier-1 consensus change ships with an <code className="font-mono text-primary text-[10px] bg-muted px-1 py-0.5 rounded">ACTIVATION_HEIGHT</code> env
        (default <code className="font-mono text-primary text-[10px] bg-muted px-1 py-0.5 rounded">u64::MAX = OFF</code>) so a binary can ship with code present but the new rule dormant
        until a coordinated operator flip. Never flip two Tier-1 gates on the same restart. All Tier-1 changes must pass 30-day testnet soak (P4-2) before mainnet activation.
      </div>
    </div>
  );
}

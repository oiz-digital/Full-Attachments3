export default function Architecture() {
  const layers = [
    {
      label: "Client Layer",
      color: "border-blue-500/30 bg-blue-500/5",
      labelColor: "text-blue-400",
      components: [
        { name: "zbx-cli", desc: "Command-line interface", status: "wired" },
        { name: "zbx-sdk", desc: "TypeScript/Rust SDK", status: "wired" },
        { name: "zbx-wallet", desc: "Key management + signing", status: "partial" },
        { name: "zbx-light", desc: "Light client (SPV)", status: "orphan" },
      ],
    },
    {
      label: "RPC / API Layer",
      color: "border-primary/30 bg-primary/5",
      labelColor: "text-primary",
      components: [
        { name: "zbx-rpc", desc: "Ethereum JSON-RPC server", status: "wired" },
        { name: "zbx-jsonrpc", desc: "JSON-RPC protocol lib", status: "partial" },
        { name: "zbx-admin", desc: "Admin API + auth", status: "wired" },
        { name: "zbx-explorer", desc: "Block explorer API", status: "orphan" },
      ],
    },
    {
      label: "Consensus Layer",
      color: "border-purple-500/30 bg-purple-500/5",
      labelColor: "text-purple-400",
      components: [
        { name: "zbx-consensus", desc: "HotStuff BFT (2303 LoC)", status: "wired" },
        { name: "zbx-block", desc: "Block structure + validation", status: "wired" },
        { name: "zbx-sequencer", desc: "Block sequencing", status: "wired" },
        { name: "zbx-finality", desc: "Casper-FFG (DUPLICATE)", status: "orphan" },
      ],
    },
    {
      label: "Execution Layer",
      color: "border-orange-500/30 bg-orange-500/5",
      labelColor: "text-orange-400",
      components: [
        { name: "zbx-execution", desc: "Block executor + dispatch", status: "wired" },
        { name: "zbx-evm", desc: "EVM interpreter (CALL family partial)", status: "wired" },
        { name: "zbx-zvm", desc: "ZBX-native VM (no prod host)", status: "orphan" },
        { name: "zbx-vm", desc: "Generic VM (3rd impl)", status: "orphan" },
        { name: "zbx-wasm", desc: "WASM runtime", status: "orphan" },
      ],
    },
    {
      label: "State / Storage Layer",
      color: "border-yellow-500/30 bg-yellow-500/5",
      labelColor: "text-yellow-400",
      components: [
        { name: "zbx-state", desc: "Account state + MPT root", status: "wired" },
        { name: "zbx-storage", desc: "RocksDB backend", status: "wired" },
        { name: "zbx-trie", desc: "Merkle Patricia Trie", status: "wired" },
        { name: "zbx-verkle", desc: "Verkle tree (future)", status: "orphan" },
        { name: "zbx-pruner", desc: "State pruning (BROKEN)", status: "orphan" },
        { name: "zbx-snapshot", desc: "Snapshot manager", status: "partial" },
      ],
    },
    {
      label: "Networking Layer",
      color: "border-emerald-500/30 bg-emerald-500/5",
      labelColor: "text-emerald-400",
      components: [
        { name: "zbx-network", desc: "libp2p Noise XX (primary)", status: "wired" },
        { name: "zbx-net", desc: "QUIC transport", status: "partial" },
        { name: "zbx-gossip", desc: "Gossipsub messaging", status: "partial" },
        { name: "zbx-sync", desc: "Fast-sync protocol", status: "wired" },
        { name: "zbx-mempool", desc: "Transaction mempool", status: "wired" },
        { name: "zbx-bundler", desc: "ERC-4337 bundler", status: "orphan" },
        { name: "zbx-mev", desc: "4-layer MEV protection", status: "orphan" },
      ],
    },
    {
      label: "Cryptography / ZK Layer",
      color: "border-red-500/30 bg-red-500/5",
      labelColor: "text-red-400",
      components: [
        { name: "zbx-crypto", desc: "Ed25519 + secp256k1 + BLS", status: "wired" },
        { name: "zbx-keystore", desc: "Key storage + encrypt", status: "partial" },
        { name: "zbx-threshold", desc: "FROST threshold sigs", status: "orphan" },
        { name: "zbx-zk", desc: "ZK verifier (BROKEN)", status: "partial" },
        { name: "zbx-prover", desc: "STARK prover (BROKEN)", status: "orphan" },
        { name: "zbx-pq", desc: "Post-quantum stubs", status: "orphan" },
      ],
    },
    {
      label: "AI / Oracle Layer",
      color: "border-cyan-500/30 bg-cyan-500/5",
      labelColor: "text-cyan-400",
      components: [
        { name: "zbx-ai-precompile", desc: "AI precompile (non-det risk)", status: "partial" },
        { name: "zbx-ai-sdk", desc: "AI validator monitoring SDK", status: "orphan" },
        { name: "zbx-ai-registry", desc: "AI model registry", status: "orphan" },
        { name: "zbx-oracle", desc: "Chainlink-style oracle", status: "partial" },
        { name: "zbx-oracle-twap", desc: "TWAP oracle", status: "orphan" },
        { name: "zbx-oracle-zk", desc: "ZK oracle notary", status: "orphan" },
      ],
    },
  ];

  const statusColor: Record<string, string> = {
    wired: "bg-emerald-500/15 text-emerald-400",
    partial: "bg-amber-500/15 text-amber-400",
    orphan: "bg-red-500/10 text-red-400/80",
  };

  const statusDot: Record<string, string> = {
    wired: "bg-emerald-400",
    partial: "bg-amber-400",
    orphan: "bg-red-400",
  };

  return (
    <div className="p-6 max-w-screen-2xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-foreground">System Architecture</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Layer-by-layer breakdown of all 66 crates — wired status, risk level, and audit findings
        </p>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 text-xs">
        {[
          { status: "wired", label: "Wired to node binary" },
          { status: "partial", label: "Partially active" },
          { status: "orphan", label: "Orphaned (not wired)" },
        ].map(l => (
          <div key={l.status} className="flex items-center gap-1.5">
            <div className={`w-2 h-2 rounded-full ${statusDot[l.status]}`} />
            <span className="text-muted-foreground">{l.label}</span>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        {layers.map(layer => (
          <div key={layer.label} className={`border rounded-xl p-4 ${layer.color}`}>
            <div className={`text-xs font-mono font-bold uppercase tracking-widest mb-3 ${layer.labelColor}`}>
              {layer.label}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2">
              {layer.components.map(c => (
                <div key={c.name} className="bg-card/70 border border-card-border rounded-lg px-3 py-2.5">
                  <div className="flex items-center gap-1.5 mb-1">
                    <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${statusDot[c.status]}`} />
                    <span className="font-mono text-[10px] font-bold text-foreground truncate">{c.name}</span>
                  </div>
                  <div className="text-[10px] text-muted-foreground leading-snug">{c.desc}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Key architectural risks */}
      <div className="bg-card border border-card-border rounded-xl p-5">
        <div className="text-sm font-semibold text-foreground mb-4">Key Architectural Risks</div>
        <div className="space-y-3">
          {[
            { id: "S7-ARCH1", title: "Three Independent VM Implementations", severity: "DESIGN", desc: "zbx-evm, zbx-zvm, zbx-vm all have overlapping but drifting opcode and precompile tables. Audit surface is 3×. User chose Option C — keep both in production with full functionality (ZVM for ZBX-native opcodes, EVM for Ethereum compat)." },
            { id: "Session 12", title: "80% of Crates Not Wired", severity: "HIGH", desc: "Only 13 of 66 crates are directly imported by the node binary. This creates a deceptive completeness impression — the implementations exist, but are silently bypassed in production. The PHASE-PLAN-2026-05-01.md addresses this with 33 tasks." },
            { id: "zbx-finality", title: "Duplicate Finality Mechanism", severity: "HIGH", desc: "zbx-consensus (HotStuff BFT, 2303 LoC) is wired. zbx-finality (Casper-FFG style) is an orphan duplicate. Having two finality crates creates confusion and must be deleted or merged before mainnet." },
            { id: "M-09", title: "AI Precompile Non-Determinism", severity: "MEDIUM", desc: "zbx-ai-precompile uses floating-point math without enforced fixed-point encoding. Different nodes running AI inference on the same input could produce different results, causing consensus splits. Must use fixed-point or deterministic ML inference before enabling." },
          ].map(r => (
            <div key={r.id} className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg border border-border/50">
              <div className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold flex-shrink-0 ${
                r.severity === "DESIGN" ? "bg-purple-500/15 text-purple-400 border border-purple-500/30" :
                r.severity === "HIGH" ? "bg-orange-500/15 text-orange-400 border border-orange-500/30" :
                "bg-yellow-500/15 text-yellow-400 border border-yellow-500/30"
              }`}>{r.severity}</div>
              <div>
                <div className="text-xs font-medium text-foreground mb-0.5">{r.title}</div>
                <div className="text-xs text-muted-foreground leading-relaxed">{r.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

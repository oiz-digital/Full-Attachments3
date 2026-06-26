import { useState, useMemo } from "react";
import { Search } from "lucide-react";
import { modules, findings } from "@/data/auditData";

const BUCKETS = [...new Set(modules.map(m => m.bucket))].sort();

const statusConfig = {
  wired: { label: "Wired", color: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
  orphan: { label: "Orphan", color: "bg-red-500/15 text-red-400 border-red-500/30" },
  partial: { label: "Partial", color: "bg-amber-500/15 text-amber-400 border-amber-500/30" },
};

const riskConfig = {
  critical: { label: "Critical", color: "text-red-400" },
  high: { label: "High", color: "text-orange-400" },
  medium: { label: "Medium", color: "text-yellow-400" },
  low: { label: "Low", color: "text-emerald-400" },
};

export default function Modules() {
  const [search, setSearch] = useState("");
  const [bucket, setBucket] = useState("ALL");
  const [wireFilter, setWireFilter] = useState<"all" | "wired" | "orphan" | "partial">("all");

  const filtered = useMemo(() => modules.filter(m => {
    if (bucket !== "ALL" && m.bucket !== bucket) return false;
    if (wireFilter !== "all" && m.status !== wireFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return m.name.toLowerCase().includes(q) || m.description.toLowerCase().includes(q) || m.bucket.toLowerCase().includes(q);
    }
    return true;
  }), [search, bucket, wireFilter]);

  // Map crate name to finding count
  const findingsByModule = useMemo(() => {
    const map: Record<string, number> = {};
    findings.forEach(f => {
      modules.forEach(m => {
        if (f.file.includes(m.name)) {
          map[m.name] = (map[m.name] || 0) + 1;
        }
      });
    });
    return map;
  }, []);

  const stats = {
    total: modules.length,
    wired: modules.filter(m => m.status === "wired").length,
    orphan: modules.filter(m => m.status === "orphan").length,
    partial: modules.filter(m => m.status === "partial").length,
  };

  return (
    <div className="p-6 max-w-screen-2xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Rust Crate Modules</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {stats.total} crates audited · {stats.wired} wired to node · {stats.orphan} orphaned · {stats.partial} partial
        </p>
      </div>

      {/* Quick stat */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { key: "wired" as const, label: "Wired to Node", count: stats.wired, color: "border-emerald-500/25 bg-emerald-500/8", textColor: "text-emerald-400", desc: "Directly used by node binary" },
          { key: "partial" as const, label: "Partially Wired", count: stats.partial, color: "border-amber-500/25 bg-amber-500/8", textColor: "text-amber-400", desc: "Some components active" },
          { key: "orphan" as const, label: "Orphaned Crates", count: stats.orphan, color: "border-red-500/25 bg-red-500/8", textColor: "text-red-400", desc: "Implemented but unreachable" },
        ].map(s => (
          <button
            key={s.key}
            onClick={() => setWireFilter(wireFilter === s.key ? "all" : s.key)}
            className={`border rounded-xl p-4 text-left transition-all ${s.color} ${wireFilter === s.key ? "ring-1 ring-current opacity-100" : "opacity-70 hover:opacity-90"}`}
          >
            <div className={`text-2xl font-bold ${s.textColor}`}>{s.count}</div>
            <div className="text-sm font-medium text-foreground mt-0.5">{s.label}</div>
            <div className="text-xs text-muted-foreground mt-1">{s.desc}</div>
          </button>
        ))}
      </div>

      {/* Integration reality banner */}
      <div className="bg-yellow-500/8 border border-yellow-500/25 rounded-xl p-4">
        <div className="text-sm font-medium text-yellow-400 mb-1">Integration Gap — Phase Plan Required</div>
        <div className="text-xs text-muted-foreground leading-relaxed">
          The production node binary directly depends on only <strong className="text-foreground">13 of 66 crates (20%)</strong>.
          53 crates are real, implemented modules — the gap is integration, not implementation.
          Most orphan crates contain production-grade code (real EIP-1559 fee market, real ERC-4337 bundler, real 4-layer MEV,
          real Chainlink-style oracle) that is not yet wired into the node runtime.
          The Phase Plan (P0–P4, 92–125 dev-days) addresses all integration work.
        </div>
      </div>

      {/* Filters */}
      <div className="bg-card border border-card-border rounded-xl p-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search crate name, description..."
            className="w-full bg-muted/50 border border-border rounded-lg pl-9 pr-4 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/50"
          />
        </div>
        <select
          value={bucket}
          onChange={e => setBucket(e.target.value)}
          className="bg-muted/50 border border-border rounded-lg px-3 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50"
        >
          <option value="ALL">All Buckets</option>
          {BUCKETS.map(b => <option key={b} value={b}>{b}</option>)}
        </select>
        <div className="text-xs text-muted-foreground ml-auto">{filtered.length} crates</div>
      </div>

      {/* Module cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {filtered.map(m => {
          const findingCount = findingsByModule[m.name] || 0;
          const cfg = statusConfig[m.status];
          const risk = riskConfig[m.riskLevel];
          return (
            <div key={m.name} className="bg-card border border-card-border rounded-xl p-4 hover:border-primary/30 transition-colors group">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <div className="font-mono text-xs font-bold text-primary/90">{m.name}</div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">{m.bucket} · {m.loc ? `${m.loc} LoC` : "~"}</div>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border flex-shrink-0 ${cfg.color}`}>
                  {cfg.label}
                </span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed mb-3">{m.description}</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <div className={`w-1.5 h-1.5 rounded-full ${
                    m.riskLevel === "critical" ? "bg-red-400" :
                    m.riskLevel === "high" ? "bg-orange-400" :
                    m.riskLevel === "medium" ? "bg-yellow-400" : "bg-emerald-400"
                  }`} />
                  <span className={`text-[10px] font-mono ${risk.color}`}>{risk.label} Risk</span>
                </div>
                {findingCount > 0 && (
                  <span className="text-[10px] font-mono text-muted-foreground">
                    {findingCount} finding{findingCount !== 1 ? "s" : ""}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

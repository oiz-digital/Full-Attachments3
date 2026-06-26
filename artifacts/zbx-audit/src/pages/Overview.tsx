import { useState } from "react";
import {
  AreaChart, Area, PieChart, Pie, Cell, ResponsiveContainer,
  Tooltip, BarChart, Bar, XAxis, YAxis, RadialBarChart, RadialBar,
} from "recharts";
import {
  Shield, AlertTriangle, CheckCircle2, Clock, GitBranch, Cpu,
  ChevronRight, TrendingUp, AlertCircle, Zap, Flame, XCircle,
  Activity, Lock, Layers, Network, Code2, Target
} from "lucide-react";
import { metrics, findings, sessions } from "@/data/auditData";
import { StatusBadge } from "@/components/SeverityBadge";
import { useLocation } from "wouter";

/* ─── colours ─────────────────────────────────────────────── */
const C = {
  critical: "#ef4444", high: "#f97316", medium: "#eab308",
  low: "#3b82f6", design: "#a855f7",
  closed: "#10b981", open: "#ef4444", deferred: "#64748b", partial: "#f59e0b",
};

/* ─── static chart data ────────────────────────────────────── */
const severityData = [
  { name: "CRITICAL", value: metrics.criticalFindings, color: C.critical },
  { name: "HIGH",     value: metrics.highFindings,     color: C.high },
  { name: "MEDIUM",   value: metrics.mediumFindings,   color: C.medium },
  { name: "LOW",      value: metrics.lowFindings,      color: C.low },
  { name: "DESIGN",   value: metrics.designFindings,   color: C.design },
];

const statusData = [
  { name: "Closed",   value: metrics.closedFindings,   color: C.closed },
  { name: "Deferred", value: metrics.deferredFindings, color: C.deferred },
  { name: "Partial",  value: metrics.partialFindings,  color: C.partial },
  { name: "Open",     value: metrics.openFindings,     color: C.open },
];

const sessionProgressData = sessions.map(s => ({
  session: `S${s.session}`,
  findings: s.findingsCount,
  closed: s.closedCount,
}));

const domainData = (() => {
  const counts: Record<string, number> = {};
  findings.forEach(f => { counts[f.domain] = (counts[f.domain] || 0) + 1; });
  return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 8)
    .map(([name, value]) => ({ name, value }));
})();

/* ─── readiness dimensions ─────────────────────────────────── */
const openBlockers    = findings.filter(f => f.severity === "CRITICAL" && f.status !== "CLOSED").length;
const totalBlockers   = 7;
const closureRate     = metrics.closedFindings / metrics.totalFindings;         // 0-1
const wiringRate      = metrics.wiredCrates / metrics.totalCrates;              // 0-1
const noBlockerScore  = Math.max(0, (totalBlockers - openBlockers) / totalBlockers); // 0-1

const DIMS = [
  {
    key: "blockers",
    label: "Mainnet Blockers Resolved",
    score: noBlockerScore,
    weight: 0.28,
    icon: Flame,
    color: noBlockerScore < 0.5 ? "text-red-400" : "text-orange-400",
    bar: noBlockerScore < 0.5 ? "bg-red-500" : "bg-orange-500",
    detail: `${totalBlockers - openBlockers}/${totalBlockers} blockers closed`,
    sub: "EVM CALL family, ZK verifier, ZVM host, bridge, pruner",
  },
  {
    key: "closure",
    label: "Finding Closure Rate",
    score: closureRate,
    weight: 0.25,
    icon: CheckCircle2,
    color: closureRate > 0.7 ? "text-emerald-400" : "text-yellow-400",
    bar: closureRate > 0.7 ? "bg-emerald-500" : "bg-yellow-500",
    detail: `${metrics.closedFindings}/${metrics.totalFindings} findings closed`,
    sub: `${metrics.openFindings} open · ${metrics.deferredFindings} deferred · ${metrics.partialFindings} partial`,
  },
  {
    key: "wiring",
    label: "Crate Integration (Wiring)",
    score: wiringRate,
    weight: 0.22,
    icon: Network,
    color: wiringRate < 0.3 ? "text-red-400" : "text-orange-400",
    bar: wiringRate < 0.3 ? "bg-red-500" : "bg-orange-500",
    detail: `${metrics.wiredCrates}/${metrics.totalCrates} crates wired`,
    sub: `${metrics.orphanCrates} orphan crates — EIP-1559, MEV, bundler, lending unreachable`,
  },
  {
    key: "contracts",
    label: "Smart Contract Remediation",
    score: 0.55,
    weight: 0.15,
    icon: Code2,
    color: "text-yellow-400",
    bar: "bg-yellow-500",
    detail: "40/73 contract findings closed",
    sub: "SOL-OUT1 bridge drain, ZbxRouter stubs, ZusdPricePeg TODO still open",
  },
  {
    key: "arch",
    label: "Architecture Consolidation",
    score: 0.30,
    weight: 0.10,
    icon: Layers,
    color: "text-orange-400",
    bar: "bg-orange-500",
    detail: "3 VM impls, 2 finality crates, 4 net crates",
    sub: "zbx-finality not deleted, f64 in consensus, AI precompile non-determinism",
  },
];

const READINESS = Math.round(DIMS.reduce((acc, d) => acc + d.score * d.weight, 0) * 100);
const radialData = [{ name: "Readiness", value: READINESS, fill: READINESS < 40 ? "#ef4444" : READINESS < 65 ? "#f97316" : "#10b981" }];

/* ─── helpers ──────────────────────────────────────────────── */
const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-card-border rounded-lg px-3 py-2 text-xs shadow-xl">
      {label && <div className="font-mono text-muted-foreground mb-1">{label}</div>}
      {payload.map((p: any, i: number) => (
        <div key={i} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: p.color || p.fill }} />
          <span className="text-foreground font-medium">{p.name}: {p.value}</span>
        </div>
      ))}
    </div>
  );
};

function StatCard({ title, value, sub, color, icon: Icon }: {
  title: string; value: string | number; sub: string; color: string; icon: React.ElementType;
}) {
  return (
    <div className="bg-card border border-card-border rounded-xl p-5 flex items-start gap-4">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <div className="text-2xl font-bold text-foreground">{value}</div>
        <div className="text-sm font-medium text-foreground/80 mt-0.5">{title}</div>
        <div className="text-xs text-muted-foreground mt-1">{sub}</div>
      </div>
    </div>
  );
}

/* ─── component ────────────────────────────────────────────── */
export default function Overview() {
  const [, navigate] = useLocation();
  const [hoveredDim, setHoveredDim] = useState<string | null>(null);
  const criticalOpen = findings.filter(
    f => f.severity === "CRITICAL" && (f.status === "OPEN" || f.status === "DEFERRED" || f.status === "PARTIAL")
  );

  const readinessLabel =
    READINESS < 30 ? "Not Ready" :
    READINESS < 50 ? "Early Stage" :
    READINESS < 70 ? "Approaching" :
    READINESS < 85 ? "Near Ready" : "Mainnet Ready";

  const readinessColor =
    READINESS < 30 ? "text-red-400" :
    READINESS < 50 ? "text-orange-400" :
    READINESS < 70 ? "text-yellow-400" : "text-emerald-400";

  return (
    <div className="p-6 max-w-screen-2xl mx-auto space-y-6">

      {/* ── Hero banner ──────────────────────────────────────── */}
      <div className="border border-border rounded-xl p-6 bg-card relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-primary/5 rounded-full -translate-y-1/3 translate-x-1/4" />
        <div className="absolute bottom-0 left-1/3 w-40 h-40 bg-red-500/5 rounded-full translate-y-1/2" />
        <div className="relative">
          <div className="flex items-center gap-2 text-xs font-mono text-primary/70 mb-2 uppercase tracking-widest">
            <Shield className="w-3.5 h-3.5" />
            Enterprise Security Audit · Rolling 15-Session
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Zebvix Chain Audit Report</h1>
          <p className="text-muted-foreground max-w-2xl text-sm leading-relaxed">
            Comprehensive security, performance, and architecture audit of the ZBX Layer-1 blockchain.
            Covers all {metrics.totalCrates} Rust crates, {metrics.totalContracts} Solidity contracts,
            node binary, infra, CI/CD, and SDK.
          </p>
          <div className="mt-4 flex flex-wrap gap-4 text-xs font-mono">
            <span className="text-muted-foreground">Chain ID (mainnet): <span className="text-primary">{metrics.mainnetChainId}</span></span>
            <span className="text-muted-foreground">Chain ID (testnet): <span className="text-primary">{metrics.testnetChainId}</span></span>
            <span className="text-muted-foreground">Codebase: <span className="text-primary">{metrics.totalLinesOfCode} LoC</span></span>
            <span className="text-muted-foreground">Period: <span className="text-primary">Apr 30 – Jun 25, 2026</span></span>
            <span className="text-muted-foreground">Sessions: <span className="text-primary">{metrics.auditSessions}</span></span>
          </div>
        </div>
      </div>

      {/* ── Mainnet Readiness Score ───────────────────────────── */}
      <div className="bg-card border border-card-border rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b border-border">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Target className="w-4 h-4 text-primary" />
            Mainnet Readiness Score
          </div>
          <button
            onClick={() => navigate("/gaps")}
            className="text-xs text-primary hover:text-primary/80 flex items-center gap-1"
          >
            View Gap Analysis <ChevronRight className="w-3 h-3" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-0">
          {/* Gauge */}
          <div className="flex flex-col items-center justify-center p-6 border-r border-border">
            <div className="relative">
              <ResponsiveContainer width={160} height={160}>
                <RadialBarChart
                  cx="50%" cy="55%"
                  innerRadius="65%"
                  outerRadius="90%"
                  startAngle={180}
                  endAngle={0}
                  data={[{ value: 100, fill: "hsl(220 18% 14%)" }, ...radialData]}
                  barSize={14}
                >
                  <RadialBar dataKey="value" cornerRadius={6} background={false} />
                </RadialBarChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pt-6">
                <div className={`text-4xl font-black ${readinessColor}`}>{READINESS}%</div>
                <div className={`text-[10px] font-bold uppercase tracking-widest mt-0.5 ${readinessColor}`}>
                  {readinessLabel}
                </div>
              </div>
            </div>
            <div className="mt-3 text-center">
              <div className="text-xs text-muted-foreground leading-relaxed">
                Weighted composite score across<br />5 readiness dimensions
              </div>
              <div className="mt-2 text-[10px] font-mono text-muted-foreground">
                {metrics.devDaysRemaining} dev-days · {metrics.calendarWeeks} calendar weeks
              </div>
            </div>
          </div>

          {/* Dimensions */}
          <div className="p-5 space-y-3">
            {DIMS.map(d => {
              const pct = Math.round(d.score * 100);
              const weighted = Math.round(d.score * d.weight * 100);
              return (
                <div
                  key={d.key}
                  onMouseEnter={() => setHoveredDim(d.key)}
                  onMouseLeave={() => setHoveredDim(null)}
                  className={`rounded-lg p-3 border transition-all cursor-default ${
                    hoveredDim === d.key ? "border-border bg-muted/40" : "border-transparent"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <d.icon className={`w-3.5 h-3.5 flex-shrink-0 ${d.color}`} />
                      <span className="text-xs font-medium text-foreground">{d.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-muted-foreground">
                        weight {Math.round(d.weight * 100)}% → +{weighted}pts
                      </span>
                      <span className={`text-sm font-bold ${d.color}`}>{pct}%</span>
                    </div>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${d.bar}`}
                      style={{ width: `${pct}%`, opacity: 0.85 }}
                    />
                  </div>
                  {hoveredDim === d.key && (
                    <div className="mt-2 flex items-center justify-between text-[10px] text-muted-foreground">
                      <span className="font-medium text-foreground/80">{d.detail}</span>
                      <span>{d.sub}</span>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Total bar */}
            <div className="pt-2 border-t border-border">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold text-foreground">Composite Score</span>
                <span className={`text-base font-black ${readinessColor}`}>{READINESS}%</span>
              </div>
              <div className="h-3 bg-muted rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-1000 ${
                    READINESS < 40 ? "bg-red-500" : READINESS < 65 ? "bg-orange-500" : "bg-emerald-500"
                  }`}
                  style={{ width: `${READINESS}%` }}
                />
              </div>
              <div className="flex justify-between text-[9px] font-mono text-muted-foreground mt-1">
                <span>0% — Not Ready</span>
                <span>50% — Approaching</span>
                <span>100% — Ready</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Key stats row 1 ──────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Total Findings" value={metrics.totalFindings} sub={`Across ${metrics.auditSessions} sessions`} color="bg-primary/15 text-primary" icon={Shield} />
        <StatCard title="Closure Rate"   value={`${Math.round(closureRate * 100)}%`} sub={`${metrics.closedFindings} of ${metrics.totalFindings} closed`} color="bg-emerald-500/15 text-emerald-400" icon={CheckCircle2} />
        <StatCard title="Critical Findings" value={metrics.criticalFindings} sub="Consensus-breaking or fund loss" color="bg-red-500/15 text-red-400" icon={AlertTriangle} />
        <StatCard title="Blockers Remaining" value={openBlockers} sub={`${metrics.devDaysRemaining} dev-days to mainnet`} color="bg-orange-500/15 text-orange-400" icon={Clock} />
      </div>

      {/* ── Key stats row 2 ──────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Wired Crates"     value={`${metrics.wiredCrates}/${metrics.totalCrates}`} sub="Directly used by node binary" color="bg-blue-500/15 text-blue-400" icon={Cpu} />
        <StatCard title="Orphan Crates"    value={metrics.orphanCrates} sub="Implemented but not wired" color="bg-yellow-500/15 text-yellow-400" icon={GitBranch} />
        <StatCard title="Smart Contracts"  value={metrics.totalContracts} sub="Solidity contracts audited" color="bg-purple-500/15 text-purple-400" icon={Zap} />
        <StatCard title="Open Findings"    value={metrics.openFindings} sub="Require immediate attention" color="bg-red-500/15 text-red-400" icon={AlertCircle} />
      </div>

      {/* ── Charts row ───────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Severity pie */}
        <div className="bg-card border border-card-border rounded-xl p-5">
          <div className="text-sm font-semibold text-foreground mb-4">Findings by Severity</div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={severityData} cx="50%" cy="50%" innerRadius={45} outerRadius={75}
                   dataKey="value" strokeWidth={2} stroke="hsl(220 18% 9%)">
                {severityData.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {severityData.map(d => (
              <div key={d.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ background: d.color }} />
                  <span className="text-muted-foreground font-mono">{d.name}</span>
                </div>
                <span className="font-bold text-foreground">{d.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Status pie */}
        <div className="bg-card border border-card-border rounded-xl p-5">
          <div className="text-sm font-semibold text-foreground mb-4">Findings by Status</div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" innerRadius={45} outerRadius={75}
                   dataKey="value" strokeWidth={2} stroke="hsl(220 18% 9%)">
                {statusData.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {statusData.map(d => (
              <div key={d.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ background: d.color }} />
                  <span className="text-muted-foreground font-mono">{d.name}</span>
                </div>
                <span className="font-bold text-foreground">{d.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top domains */}
        <div className="bg-card border border-card-border rounded-xl p-5">
          <div className="text-sm font-semibold text-foreground mb-4">Top Affected Domains</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={domainData} layout="vertical" margin={{ left: 0, right: 8, top: 0, bottom: 0 }}>
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" width={80} tick={{ fontSize: 10, fill: "hsl(215 18% 55%)" }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" fill="hsl(171 77% 35%)" radius={[0, 3, 3, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Session progress ──────────────────────────────────── */}
      <div className="bg-card border border-card-border rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="text-sm font-semibold text-foreground">Findings Discovered vs Closed Per Session</div>
          <button onClick={() => navigate("/sessions")}
            className="text-xs text-primary hover:text-primary/80 flex items-center gap-1">
            View all <ChevronRight className="w-3 h-3" />
          </button>
        </div>
        <ResponsiveContainer width="100%" height={160}>
          <AreaChart data={sessionProgressData} margin={{ left: 0, right: 0, top: 5, bottom: 0 }}>
            <defs>
              <linearGradient id="gradFindings" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ef4444" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gradClosed" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="session" tick={{ fontSize: 9, fill: "hsl(215 18% 55%)" }} />
            <YAxis hide />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="findings" name="Found"  stroke="#ef4444" fill="url(#gradFindings)" strokeWidth={1.5} />
            <Area type="monotone" dataKey="closed"   name="Closed" stroke="#10b981" fill="url(#gradClosed)"   strokeWidth={1.5} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* ── Open critical blockers ────────────────────────────── */}
      {criticalOpen.length > 0 && (
        <div className="bg-red-500/8 border border-red-500/25 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-4">
            <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
            <div>
              <div className="text-sm font-bold text-red-400">Production Blockers — Require Immediate Action</div>
              <div className="text-xs text-muted-foreground mt-0.5">
                {criticalOpen.length} critical findings are open, deferred, or partial
              </div>
            </div>
            <button onClick={() => navigate("/findings")}
              className="ml-auto text-xs text-red-400 hover:text-red-300 flex items-center gap-1 flex-shrink-0">
              View all <ChevronRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-2">
            {criticalOpen.slice(0, 6).map(f => (
              <div key={f.id} className="flex items-start gap-3 py-2 px-3 bg-card/50 rounded-lg border border-border/50">
                <div className="flex items-center gap-2 flex-shrink-0 mt-0.5">
                  <span className="text-[10px] font-mono font-bold text-red-400 w-20">{f.id}</span>
                  <StatusBadge status={f.status} />
                </div>
                <div className="min-w-0">
                  <div className="text-xs text-foreground/90 leading-relaxed">{f.defect}</div>
                  <div className="text-[10px] font-mono text-muted-foreground mt-0.5 truncate">{f.file}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Bottom two-panel ─────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        {/* Production checklist */}
        <div className="bg-card border border-card-border rounded-xl p-5">
          <div className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary" />
            Production Readiness Checklist
          </div>
          <div className="space-y-2">
            {[
              { label: "RocksDB persistent storage",              done: true  },
              { label: "25+ Ethereum-compatible RPC methods",     done: true  },
              { label: "Real ECDSA secp256k1 cryptography",       done: true  },
              { label: "HotStuff BFT consensus wired",            done: true  },
              { label: "Full MPT state root computation",         done: true  },
              { label: "Libp2p Noise XX peer discovery",          done: true  },
              { label: "EVM CALL/CREATE family (S32 partial)",    done: false },
              { label: "ZK verifier (Groth16/PLONK real proofs)", done: false },
              { label: "Bridge cluster wired + all CRITICALs closed", done: false },
              { label: "EIP-1559 fee market wired",               done: false },
              { label: "Pruner ref-counting (safe state pruning)", done: false },
              { label: "ZVM production host implementation",      done: false },
              { label: "f64 → integer in consensus liveness",    done: false },
              { label: "zbx-finality crate deleted",             done: false },
            ].map(item => (
              <div key={item.label} className="flex items-center gap-3 text-xs">
                <div className={`w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 text-[10px] font-bold ${
                  item.done ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/10 text-red-500/60"
                }`}>
                  {item.done ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                </div>
                <span className={item.done ? "text-foreground/80" : "text-muted-foreground"}>{item.label}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-3 border-t border-border">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Checklist completion</span>
              <span className="font-bold text-foreground">6 / 14</span>
            </div>
            <div className="mt-1.5 h-2 bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500/70 rounded-full" style={{ width: `${(6/14)*100}%` }} />
            </div>
          </div>
        </div>

        {/* Phase plan */}
        <div className="bg-card border border-card-border rounded-xl p-5">
          <div className="text-sm font-semibold text-foreground mb-4">Mainnet Readiness — Phase Plan</div>
          <div className="space-y-3">
            {[
              { phase: "P0",  label: "Mainnet Blockers",   tasks: 8,  urgency: "critical", weeks: "Wk 1–3",  desc: "Bridge SOL-OUT1, EVM CALL family, ZK verifier, ZVM host, pruner" },
              { phase: "P1A", label: "Critical Wiring",    tasks: 11, urgency: "high",     weeks: "Wk 3–5",  desc: "EIP-1559, bundler, MEV, gossip fix, 8 orphan crate integrations" },
              { phase: "P1B", label: "Triplicate Cleanup", tasks: 5,  urgency: "high",     weeks: "Wk 4–5",  desc: "Delete zbx-finality, 4-network crate consolidation, f64 fix" },
              { phase: "P2",  label: "Audit Closures",     tasks: 6,  urgency: "medium",   weeks: "Wk 5–7",  desc: "Close all 19 DEFERRED findings, ZusdPricePeg, equivocation check" },
              { phase: "P3",  label: "Feature Completion", tasks: 8,  urgency: "medium",   weeks: "Wk 6–8",  desc: "MEV, lending pool, launchpad, oracle TWAP, MPC wallet wiring" },
              { phase: "P4",  label: "Ops Hardening",      tasks: 8,  urgency: "low",      weeks: "Wk 8–10", desc: "DR drills, 30-day testnet soak, mainnet activation plan" },
            ].map(p => (
              <div key={p.phase} className="flex items-start gap-3">
                <div className={`px-2 py-1 rounded text-[10px] font-mono font-bold flex-shrink-0 ${
                  p.urgency === "critical" ? "bg-red-500/15 text-red-400" :
                  p.urgency === "high"     ? "bg-orange-500/15 text-orange-400" :
                  p.urgency === "medium"   ? "bg-yellow-500/15 text-yellow-400" :
                                            "bg-blue-500/15 text-blue-400"
                }`}>{p.phase}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-medium text-foreground">
                      {p.label} <span className="text-muted-foreground font-normal">({p.tasks} tasks)</span>
                    </div>
                    <span className="text-[9px] font-mono text-muted-foreground flex-shrink-0">{p.weeks}</span>
                  </div>
                  <div className="text-[10px] text-muted-foreground mt-0.5 leading-relaxed">{p.desc}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-border text-xs text-muted-foreground">
            Total: <span className="text-foreground font-medium">33 tasks</span> ·&nbsp;
            <span className="text-foreground font-medium">{metrics.devDaysRemaining} dev-days</span> ·&nbsp;
            <span className="text-foreground font-medium">{metrics.calendarWeeks} calendar weeks</span> with 3 engineers
          </div>

          {/* Quick navigation pills */}
          <div className="mt-4 flex flex-wrap gap-2">
            {[
              { label: "→ Gap Analysis", href: "/gaps" },
              { label: "→ Risk Heatmap", href: "/heatmap" },
              { label: "→ Findings",     href: "/findings" },
              { label: "→ Roadmap",      href: "/roadmap" },
            ].map(l => (
              <button
                key={l.href}
                onClick={() => navigate(l.href)}
                className="text-[10px] font-mono text-primary/80 hover:text-primary px-2 py-1 rounded border border-primary/20 hover:border-primary/40 transition-colors"
              >{l.label}</button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Security posture quick-view ───────────────────────── */}
      <div className="bg-card border border-card-border rounded-xl p-5">
        <div className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
          <Lock className="w-4 h-4 text-primary" />
          Security Posture by Layer
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { layer: "Cryptography",  score: 78, open: 2, color: "bg-yellow-500" },
            { layer: "Consensus",     score: 55, open: 5, color: "bg-orange-500" },
            { layer: "EVM / ZVM",     score: 32, open: 8, color: "bg-red-500" },
            { layer: "Bridge",        score: 28, open: 7, color: "bg-red-500" },
            { layer: "Staking",       score: 65, open: 3, color: "bg-yellow-500" },
            { layer: "Solidity",      score: 58, open: 6, color: "bg-orange-500" },
            { layer: "RPC / API",     score: 82, open: 1, color: "bg-emerald-500" },
            { layer: "Infra / CI",    score: 88, open: 0, color: "bg-emerald-500" },
          ].map(l => (
            <div key={l.layer} className="bg-muted/30 rounded-lg p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-foreground">{l.layer}</span>
                <span className={`text-xs font-bold ${
                  l.score >= 75 ? "text-emerald-400" : l.score >= 55 ? "text-yellow-400" : "text-red-400"
                }`}>{l.score}%</span>
              </div>
              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${l.color} opacity-75`} style={{ width: `${l.score}%` }} />
              </div>
              <div className="text-[10px] text-muted-foreground mt-1.5">
                {l.open === 0
                  ? <span className="text-emerald-400/80">All closed ✓</span>
                  : <span className="text-orange-400/80">{l.open} open finding{l.open !== 1 ? "s" : ""}</span>
                }
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

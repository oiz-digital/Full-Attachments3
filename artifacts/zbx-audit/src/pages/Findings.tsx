import { useState, useMemo } from "react";
import { Search, Filter, ChevronDown, ChevronUp, Download } from "lucide-react";
import { findings, type Finding, type Severity, type Status } from "@/data/auditData";
import { SeverityBadge, StatusBadge } from "@/components/SeverityBadge";
import FindingModal from "@/components/FindingModal";

const SEVERITIES: Severity[] = ["CRITICAL", "HIGH", "MEDIUM", "LOW", "DESIGN"];
const STATUSES: Status[] = ["OPEN", "PARTIAL", "DEFERRED", "CLOSED"];
const DOMAINS = [...new Set(findings.map(f => f.domain))].sort();

function exportCSV(data: Finding[]) {
  const headers = ["ID", "Severity", "Status", "Domain", "Session", "File", "Description"];
  const rows = data.map(f => [
    f.id, f.severity, f.status, f.domain, String(f.session),
    `"${f.file.replace(/"/g, '""')}"`,
    `"${f.defect.replace(/"/g, '""')}"`,
  ]);
  const csv = [headers, ...rows].map(r => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "zbx-audit-findings.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export default function Findings() {
  const [search, setSearch] = useState("");
  const [severity, setSeverity] = useState<Severity | "ALL">("ALL");
  const [status, setStatus] = useState<Status | "ALL">("ALL");
  const [domain, setDomain] = useState("ALL");
  const [sort, setSort] = useState<"severity" | "status" | "id" | "domain">("severity");
  const [sortAsc, setSortAsc] = useState(false);
  const [modal, setModal] = useState<Finding | null>(null);

  const severityOrder: Record<Severity, number> = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3, DESIGN: 4 };
  const statusOrder: Record<Status, number> = { OPEN: 0, PARTIAL: 1, DEFERRED: 2, CLOSED: 3 };

  const filtered = useMemo(() => {
    let list = findings.filter(f => {
      if (severity !== "ALL" && f.severity !== severity) return false;
      if (status !== "ALL" && f.status !== status) return false;
      if (domain !== "ALL" && f.domain !== domain) return false;
      if (search) {
        const q = search.toLowerCase();
        return f.id.toLowerCase().includes(q) ||
          f.defect.toLowerCase().includes(q) ||
          f.file.toLowerCase().includes(q) ||
          f.domain.toLowerCase().includes(q);
      }
      return true;
    });
    list.sort((a, b) => {
      let cmp = 0;
      if (sort === "severity") cmp = severityOrder[a.severity] - severityOrder[b.severity];
      else if (sort === "status") cmp = statusOrder[a.status] - statusOrder[b.status];
      else if (sort === "id") cmp = a.id.localeCompare(b.id);
      else if (sort === "domain") cmp = a.domain.localeCompare(b.domain);
      return sortAsc ? cmp : -cmp;
    });
    return list;
  }, [search, severity, status, domain, sort, sortAsc]);

  function toggleSort(key: typeof sort) {
    if (sort === key) setSortAsc(!sortAsc);
    else { setSort(key); setSortAsc(false); }
  }

  function SortIcon({ col }: { col: typeof sort }) {
    if (sort !== col) return <span className="text-muted-foreground/40 text-xs">⇅</span>;
    return sortAsc ? <ChevronUp className="w-3 h-3 text-primary" /> : <ChevronDown className="w-3 h-3 text-primary" />;
  }

  const stats = {
    critical: findings.filter(f => f.severity === "CRITICAL").length,
    high: findings.filter(f => f.severity === "HIGH").length,
    medium: findings.filter(f => f.severity === "MEDIUM").length,
    low: findings.filter(f => f.severity === "LOW").length,
    design: findings.filter(f => f.severity === "DESIGN").length,
  };

  return (
    <>
      <FindingModal finding={modal} onClose={() => setModal(null)} />

      <div className="p-6 max-w-screen-2xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Security Findings</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {findings.length} total · {findings.filter(f => f.severity === "CRITICAL").length} critical · {findings.filter(f => f.status === "CLOSED").length} closed · {findings.filter(f => f.status === "OPEN").length} open
            </p>
          </div>
          <button
            onClick={() => exportCSV(filtered)}
            className="flex items-center gap-2 px-3 py-2 bg-primary/10 hover:bg-primary/20 border border-primary/30 text-primary rounded-lg text-xs font-medium transition-colors flex-shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV ({filtered.length})
          </button>
        </div>

        {/* Quick severity filters */}
        <div className="grid grid-cols-5 gap-3">
          {[
            { sev: "CRITICAL" as Severity, count: stats.critical, color: "text-red-400 bg-red-500/10 border-red-500/20" },
            { sev: "HIGH" as Severity, count: stats.high, color: "text-orange-400 bg-orange-500/10 border-orange-500/20" },
            { sev: "MEDIUM" as Severity, count: stats.medium, color: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20" },
            { sev: "LOW" as Severity, count: stats.low, color: "text-blue-400 bg-blue-500/10 border-blue-500/20" },
            { sev: "DESIGN" as Severity, count: stats.design, color: "text-purple-400 bg-purple-500/10 border-purple-500/20" },
          ].map(s => (
            <button
              key={s.sev}
              onClick={() => setSeverity(severity === s.sev ? "ALL" : s.sev)}
              className={`border rounded-xl p-3 text-left transition-all ${s.color} ${severity === s.sev ? "ring-1 ring-current opacity-100" : "opacity-60 hover:opacity-90"}`}
            >
              <div className="text-xl font-bold">{s.count}</div>
              <div className="text-[10px] font-mono font-bold tracking-widest mt-0.5">{s.sev}</div>
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="bg-card border border-card-border rounded-xl p-4 flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-44">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search ID, description, file..."
              className="w-full bg-muted/50 border border-border rounded-lg pl-9 pr-4 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/50"
            />
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <Filter className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
            {(["ALL", ...STATUSES] as const).map(s => (
              <button
                key={s}
                onClick={() => setStatus(s as any)}
                className={`px-2.5 py-1.5 rounded text-[10px] font-mono font-bold border transition-all ${
                  status === s ? "bg-primary/20 border-primary/50 text-primary" : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >{s === "ALL" ? "All" : s}</button>
            ))}
          </div>
          <select
            value={domain}
            onChange={e => setDomain(e.target.value)}
            className="bg-muted/50 border border-border rounded-lg px-3 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50"
          >
            <option value="ALL">All Domains</option>
            {DOMAINS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          <div className="ml-auto text-xs text-muted-foreground">{filtered.length} results</div>
        </div>

        {/* Table */}
        <div className="bg-card border border-card-border rounded-xl overflow-hidden">
          <div className="grid grid-cols-[90px_90px_90px_110px_1fr] gap-3 px-4 py-2.5 border-b border-border bg-muted/30 text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
            {[
              { key: "id", label: "ID" },
              { key: "severity", label: "Severity" },
              { key: "status", label: "Status" },
              { key: "domain", label: "Domain" },
              { key: null, label: "Finding — click to expand" },
            ].map(col => (
              <button
                key={col.label}
                className={`flex items-center gap-1 text-left ${col.key ? "hover:text-foreground" : ""}`}
                onClick={() => col.key && toggleSort(col.key as any)}
              >
                {col.label}
                {col.key && <SortIcon col={col.key as any} />}
              </button>
            ))}
          </div>

          <div className="divide-y divide-border/50 max-h-[60vh] overflow-y-auto">
            {filtered.map((f: Finding) => (
              <button
                key={f.id}
                className="w-full grid grid-cols-[90px_90px_90px_110px_1fr] gap-3 px-4 py-3 text-left hover:bg-accent/50 transition-colors items-center group"
                onClick={() => setModal(f)}
              >
                <span className="font-mono text-[11px] text-primary/90 font-bold">{f.id}</span>
                <span><SeverityBadge severity={f.severity} /></span>
                <span><StatusBadge status={f.status} /></span>
                <span className="text-[10px] text-muted-foreground font-medium truncate">{f.domain}</span>
                <span className="text-xs text-foreground/85 leading-snug pr-4 group-hover:text-foreground transition-colors">{f.defect}</span>
              </button>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-16 text-muted-foreground text-sm">
              No findings match your filters.
            </div>
          )}
        </div>

        {/* Status summary bar */}
        <div className="grid grid-cols-4 gap-3">
          {[
            { label: "CLOSED", count: findings.filter(f => f.status === "CLOSED").length, color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
            { label: "DEFERRED", count: findings.filter(f => f.status === "DEFERRED").length, color: "text-slate-400 bg-slate-500/10 border-slate-500/20" },
            { label: "PARTIAL", count: findings.filter(f => f.status === "PARTIAL").length, color: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
            { label: "OPEN", count: findings.filter(f => f.status === "OPEN").length, color: "text-red-400 bg-red-500/10 border-red-500/20" },
          ].map(s => (
            <button
              key={s.label}
              onClick={() => setStatus(status === s.label as any ? "ALL" : s.label as any)}
              className={`border rounded-xl p-3 text-left transition-all ${s.color} ${status === s.label ? "ring-1 ring-current" : "opacity-70 hover:opacity-100"}`}
            >
              <div className="text-xl font-bold">{s.count}</div>
              <div className="text-[10px] font-mono font-bold tracking-widest mt-0.5">{s.label}</div>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

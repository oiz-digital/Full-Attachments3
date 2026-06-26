import { useState } from "react";
import { modules, findings } from "@/data/auditData";

const riskScore: Record<string, number> = { critical: 4, high: 3, medium: 2, low: 1 };

const severityScore: Record<string, number> = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1, DESIGN: 0 };
const statusMult: Record<string, number> = { OPEN: 1, PARTIAL: 0.8, DEFERRED: 0.5, CLOSED: 0 };

// compute per-module composite risk score
const moduleScores = modules.map(m => {
  const mFindings = findings.filter(f => f.file.includes(m.name));
  const findingScore = mFindings.reduce((acc, f) => acc + (severityScore[f.severity] ?? 0) * (statusMult[f.status] ?? 0), 0);
  const intrinsicScore = riskScore[m.riskLevel] ?? 1;
  const wireBonus = m.status === "orphan" ? 0.5 : m.status === "partial" ? 0.7 : 1.0;
  const composite = (findingScore + intrinsicScore) * wireBonus;
  return { ...m, findingScore, intrinsicScore, composite, findingCount: mFindings.length };
});

const maxScore = Math.max(...moduleScores.map(m => m.composite), 1);

function heatColor(score: number, max: number): string {
  const t = score / max;
  if (t < 0.1) return "bg-emerald-500/20 border-emerald-500/20 text-emerald-400";
  if (t < 0.25) return "bg-yellow-500/15 border-yellow-500/25 text-yellow-400";
  if (t < 0.5) return "bg-orange-500/15 border-orange-500/30 text-orange-400";
  if (t < 0.75) return "bg-red-500/15 border-red-500/30 text-red-400";
  return "bg-red-600/25 border-red-500/50 text-red-300";
}

function heatBg(score: number, max: number): string {
  const t = score / max;
  if (t < 0.1) return "#10b98118";
  if (t < 0.25) return "#eab30818";
  if (t < 0.5) return "#f9731618";
  if (t < 0.75) return "#ef444420";
  return "#ef444432";
}

const BUCKETS = [...new Set(modules.map(m => m.bucket))].sort();

export default function Heatmap() {
  const [selected, setSelected] = useState<typeof moduleScores[0] | null>(null);
  const [bucketFilter, setBucketFilter] = useState("ALL");

  const filtered = moduleScores
    .filter(m => bucketFilter === "ALL" || m.bucket === bucketFilter)
    .sort((a, b) => b.composite - a.composite);

  return (
    <div className="p-6 max-w-screen-2xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Risk Heatmap</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Composite risk score per crate — weighted by severity, open findings, and wiring status
        </p>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-6 flex-wrap">
        <div className="text-xs text-muted-foreground font-medium">Risk intensity:</div>
        {[
          { label: "Low", color: "bg-emerald-500/30 border-emerald-500/40" },
          { label: "Moderate", color: "bg-yellow-500/30 border-yellow-500/40" },
          { label: "High", color: "bg-orange-500/30 border-orange-500/40" },
          { label: "Critical", color: "bg-red-500/30 border-red-500/40" },
          { label: "Severe", color: "bg-red-600/40 border-red-500/60" },
        ].map(l => (
          <div key={l.label} className="flex items-center gap-1.5">
            <div className={`w-4 h-4 rounded border ${l.color}`} />
            <span className="text-xs text-muted-foreground">{l.label}</span>
          </div>
        ))}
        <div className="ml-auto flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-amber-400" />
          <span className="text-xs text-muted-foreground">Orphaned crate</span>
          <div className="w-2 h-2 rounded-full bg-emerald-400 ml-2" />
          <span className="text-xs text-muted-foreground">Wired crate</span>
        </div>
      </div>

      {/* Bucket filter */}
      <div className="flex flex-wrap gap-1.5">
        {["ALL", ...BUCKETS].map(b => (
          <button
            key={b}
            onClick={() => setBucketFilter(b)}
            className={`px-3 py-1 rounded-full text-[10px] font-medium border transition-all ${
              bucketFilter === b
                ? "bg-primary/20 border-primary/50 text-primary"
                : "border-border text-muted-foreground hover:text-foreground"
            }`}
          >{b === "ALL" ? "All Buckets" : b}</button>
        ))}
      </div>

      {/* Heatmap grid */}
      <div className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-7 xl:grid-cols-9 gap-2">
        {filtered.map(m => {
          const t = m.composite / maxScore;
          const colorClass = heatColor(m.composite, maxScore);
          return (
            <button
              key={m.name}
              onClick={() => setSelected(selected?.name === m.name ? null : m)}
              className={`
                border rounded-lg p-2 text-left transition-all relative
                ${colorClass}
                ${selected?.name === m.name ? "ring-2 ring-primary scale-105" : "hover:scale-102 hover:shadow-md"}
              `}
              style={{ background: heatBg(m.composite, maxScore) }}
            >
              <div className="flex items-center gap-1 mb-1">
                <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                  m.status === "wired" ? "bg-emerald-400" :
                  m.status === "partial" ? "bg-amber-400" : "bg-red-400/60"
                }`} />
                <span className="text-[9px] font-mono truncate leading-none">{m.name.replace("zbx-", "")}</span>
              </div>
              <div className="text-[10px] font-bold">{m.composite.toFixed(1)}</div>
              {m.findingCount > 0 && (
                <div className="text-[8px] opacity-70 mt-0.5">{m.findingCount} finding{m.findingCount !== 1 ? "s" : ""}</div>
              )}
              {/* Heat bar */}
              <div className="mt-1.5 h-0.5 bg-black/20 rounded-full overflow-hidden">
                <div className="h-full bg-current opacity-70 rounded-full" style={{ width: `${t * 100}%` }} />
              </div>
            </button>
          );
        })}
      </div>

      {/* Detail panel */}
      {selected && (
        <div className="bg-card border border-card-border rounded-xl p-5">
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="font-mono text-sm font-bold text-primary">{selected.name}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{selected.bucket} · {selected.status} · {selected.riskLevel} intrinsic risk</div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-foreground">{selected.composite.toFixed(2)}</div>
              <div className="text-[10px] text-muted-foreground">composite risk score</div>
            </div>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed mb-4">{selected.description}</p>
          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="bg-muted/30 rounded-lg p-3">
              <div className="text-[10px] text-muted-foreground mb-1">Intrinsic Risk</div>
              <div className="font-bold text-foreground">{selected.intrinsicScore} / 4</div>
              <div className="text-[10px] text-muted-foreground mt-0.5 capitalize">{selected.riskLevel}</div>
            </div>
            <div className="bg-muted/30 rounded-lg p-3">
              <div className="text-[10px] text-muted-foreground mb-1">Finding Score</div>
              <div className="font-bold text-foreground">{selected.findingScore.toFixed(1)}</div>
              <div className="text-[10px] text-muted-foreground mt-0.5">{selected.findingCount} findings tracked</div>
            </div>
            <div className="bg-muted/30 rounded-lg p-3">
              <div className="text-[10px] text-muted-foreground mb-1">Wire Status</div>
              <div className={`font-bold capitalize ${
                selected.status === "wired" ? "text-emerald-400" :
                selected.status === "partial" ? "text-amber-400" : "text-red-400"
              }`}>{selected.status}</div>
              <div className="text-[10px] text-muted-foreground mt-0.5">
                {selected.status === "orphan" ? "Not wired — score dampened" :
                 selected.status === "partial" ? "Partial — score at 70%" : "Fully wired — full score"}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sorted risk ranking */}
      <div className="bg-card border border-card-border rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-border">
          <div className="text-sm font-semibold text-foreground">Risk Ranking</div>
        </div>
        <div className="divide-y divide-border/50 max-h-96 overflow-y-auto">
          {filtered.map((m, i) => (
            <div key={m.name} className="flex items-center gap-4 px-5 py-2.5">
              <span className="text-[10px] font-mono text-muted-foreground w-5 text-right">{i + 1}</span>
              <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: heatBg(m.composite, maxScore).replace("18", "cc").replace("20", "cc").replace("32", "cc") }}></div>
              <span className="font-mono text-xs text-foreground w-44 truncate">{m.name}</span>
              <span className="text-[10px] text-muted-foreground w-20">{m.bucket}</span>
              <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${(m.composite / maxScore) * 100}%`,
                    background: heatBg(m.composite, maxScore).replace("18", "bb").replace("20", "bb").replace("32", "bb"),
                  }}
                />
              </div>
              <span className="font-mono text-xs text-foreground w-12 text-right">{m.composite.toFixed(2)}</span>
              <span className={`text-[9px] font-mono w-14 text-right ${
                m.status === "wired" ? "text-emerald-400" :
                m.status === "partial" ? "text-amber-400" : "text-red-400/70"
              }`}>{m.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

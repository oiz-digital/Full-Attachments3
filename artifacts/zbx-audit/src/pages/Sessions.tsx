import { sessions, findings } from "@/data/auditData";
import { SeverityBadge } from "@/components/SeverityBadge";

export default function Sessions() {
  return (
    <div className="p-6 max-w-screen-2xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Audit Sessions</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Rolling {sessions.length}-session audit spanning ~72 hours of intensive analysis and remediation
        </p>
      </div>

      <div className="relative">
        {/* Timeline line */}
        <div className="absolute left-[28px] top-4 bottom-4 w-px bg-border hidden md:block" />

        <div className="space-y-4">
          {sessions.map((s, i) => {
            const sessionFindings = findings.filter(f => f.session === s.session);
            const crits = sessionFindings.filter(f => f.severity === "CRITICAL");
            const highs = sessionFindings.filter(f => f.severity === "HIGH");
            const isLast = i === sessions.length - 1;
            const closureRate = s.findingsCount > 0 ? Math.round((s.closedCount / s.findingsCount) * 100) : 100;

            return (
              <div key={s.session} className="md:flex gap-6 items-start">
                {/* Timeline dot */}
                <div className="hidden md:flex flex-col items-center flex-shrink-0 w-14">
                  <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold font-mono z-10 ${
                    s.closedCount >= s.findingsCount && s.findingsCount > 0
                      ? "border-emerald-500 bg-emerald-500/15 text-emerald-400"
                      : s.findingsCount > 0
                      ? "border-primary bg-primary/15 text-primary"
                      : "border-border bg-card text-muted-foreground"
                  }`}>
                    {s.session}
                  </div>
                </div>

                {/* Card */}
                <div className="flex-1 bg-card border border-card-border rounded-xl p-5 hover:border-primary/25 transition-colors">
                  <div className="flex flex-wrap items-start gap-3 mb-3">
                    <div className="md:hidden w-7 h-7 rounded-full border border-primary bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary flex-shrink-0">
                      {s.session}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold text-foreground">Session {s.session}</span>
                        <span className="text-[10px] font-mono text-muted-foreground">—</span>
                        <span className="text-sm font-medium text-foreground/80">{s.title}</span>
                      </div>
                      <div className="text-xs text-muted-foreground font-mono mt-0.5">{s.date}</div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {s.findingsCount > 0 && (
                        <span className="px-2 py-0.5 bg-primary/10 text-primary border border-primary/25 rounded text-[10px] font-mono font-bold">
                          +{s.findingsCount} found
                        </span>
                      )}
                      {s.closedCount > 0 && (
                        <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 rounded text-[10px] font-mono font-bold">
                          ✓ {s.closedCount} closed
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed mb-3">{s.keyOutcome}</p>

                  {sessionFindings.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {crits.length > 0 && (
                        <div className="flex items-center gap-1 px-2 py-1 bg-red-500/10 rounded text-[10px]">
                          <span className="text-red-400 font-mono font-bold">{crits.length}×</span>
                          <SeverityBadge severity="CRITICAL" />
                        </div>
                      )}
                      {highs.length > 0 && (
                        <div className="flex items-center gap-1 px-2 py-1 bg-orange-500/10 rounded text-[10px]">
                          <span className="text-orange-400 font-mono font-bold">{highs.length}×</span>
                          <SeverityBadge severity="HIGH" />
                        </div>
                      )}
                      {s.findingsCount > 0 && (
                        <div className="ml-auto flex items-center gap-2">
                          <div className="text-[10px] text-muted-foreground">
                            {closureRate}% same-session closure
                          </div>
                          <div className="w-20 h-1.5 bg-muted rounded-full overflow-hidden">
                            <div
                              className="h-full bg-emerald-500 rounded-full"
                              style={{ width: `${closureRate}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Total Sessions", value: sessions.length, color: "text-primary" },
          { label: "Total Found", value: sessions.reduce((a, s) => a + s.findingsCount, 0), color: "text-red-400" },
          { label: "Total Closed", value: sessions.reduce((a, s) => a + s.closedCount, 0), color: "text-emerald-400" },
          { label: "Audit Duration", value: "72h", color: "text-yellow-400" },
        ].map(s => (
          <div key={s.label} className="bg-card border border-card-border rounded-xl p-4 text-center">
            <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
            <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

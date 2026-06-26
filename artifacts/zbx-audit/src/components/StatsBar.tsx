import { metrics } from "@/data/auditData";

export default function StatsBar() {
  const closureRate = Math.round((metrics.closedFindings / metrics.totalFindings) * 100);
  return (
    <div className="hidden lg:flex items-center gap-4 text-[10px] font-mono border-b border-border bg-muted/20 px-6 py-2">
      <span className="text-muted-foreground">ZBX Chain ID: <span className="text-primary">{metrics.mainnetChainId}</span></span>
      <span className="text-border">|</span>
      <span className="text-muted-foreground">Findings: <span className="text-foreground font-bold">{metrics.totalFindings}</span></span>
      <span className="text-border">|</span>
      <span className="text-muted-foreground">Critical: <span className="text-red-400 font-bold">{metrics.criticalFindings}</span></span>
      <span className="text-border">|</span>
      <span className="text-muted-foreground">Open: <span className="text-orange-400 font-bold">{metrics.openFindings}</span></span>
      <span className="text-border">|</span>
      <span className="text-muted-foreground">Closed: <span className="text-emerald-400 font-bold">{metrics.closedFindings}</span> ({closureRate}%)</span>
      <span className="text-border">|</span>
      <span className="text-muted-foreground">Crates: <span className="text-foreground">{metrics.wiredCrates}/{metrics.totalCrates} wired</span></span>
      <span className="text-border">|</span>
      <span className="text-muted-foreground">Blockers: <span className="text-red-400 font-bold">{metrics.productionBlockers}</span></span>
      <div className="ml-auto flex items-center gap-1.5">
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        <span className="text-emerald-400">Audit Complete · Jun 25, 2026</span>
      </div>
    </div>
  );
}

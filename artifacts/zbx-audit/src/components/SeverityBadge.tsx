import type { Severity, Status } from "@/data/auditData";

export function SeverityBadge({ severity }: { severity: Severity }) {
  const styles: Record<Severity, string> = {
    CRITICAL: "bg-red-500/15 text-red-400 border-red-500/30",
    HIGH: "bg-orange-500/15 text-orange-400 border-orange-500/30",
    MEDIUM: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
    LOW: "bg-blue-500/15 text-blue-400 border-blue-500/30",
    DESIGN: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold font-mono border tracking-wider ${styles[severity]}`}>
      {severity}
    </span>
  );
}

export function StatusBadge({ status }: { status: Status }) {
  const styles: Record<Status, string> = {
    CLOSED: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    OPEN: "bg-red-500/15 text-red-400 border-red-500/30",
    DEFERRED: "bg-slate-500/15 text-slate-400 border-slate-500/30",
    PARTIAL: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  };
  const icons: Record<Status, string> = {
    CLOSED: "✓",
    OPEN: "●",
    DEFERRED: "◌",
    PARTIAL: "◑",
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold font-mono border ${styles[status]}`}>
      <span>{icons[status]}</span>
      {status}
    </span>
  );
}

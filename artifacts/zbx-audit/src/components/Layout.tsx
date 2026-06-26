import { useState } from "react";
import { useLocation } from "wouter";
import {
  Shield, LayoutDashboard, AlertTriangle, Database,
  Network, FileCode, GitBranch, ChevronRight, Menu, X, Activity, Flame, SearchX, Code2
} from "lucide-react";
import GlobalSearch from "./GlobalSearch";
import StatsBar from "./StatsBar";
import { metrics } from "@/data/auditData";

const nav = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/findings", label: "Findings", icon: AlertTriangle },
  { href: "/gaps", label: "Gap Analysis", icon: SearchX },
  { href: "/modules", label: "Modules", icon: Database },
  { href: "/sessions", label: "Sessions", icon: Activity },
  { href: "/architecture", label: "Architecture", icon: Network },
  { href: "/roadmap", label: "Roadmap", icon: GitBranch },
  { href: "/contracts", label: "Contracts", icon: FileCode },
  { href: "/heatmap", label: "Risk Heatmap", icon: Flame },
  { href: "/source", label: "Source Code", icon: Code2 },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location, navigate] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-60 border-r border-sidebar-border bg-sidebar
        flex flex-col transition-transform duration-200
        ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0 lg:static lg:flex
      `}>
        {/* Logo */}
        <div className="h-14 flex items-center gap-3 px-4 border-b border-sidebar-border">
          <div className="w-7 h-7 rounded-lg bg-primary/20 flex items-center justify-center ring-1 ring-primary/40">
            <Shield className="w-3.5 h-3.5 text-primary" />
          </div>
          <div>
            <div className="text-xs font-bold text-sidebar-foreground tracking-tight">ZBX Chain</div>
            <div className="text-[9px] text-primary/70 font-mono uppercase tracking-widest">Audit Report</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">
          {nav.map(({ href, label, icon: Icon }) => {
            const active = href === "/" ? location === "/" : location.startsWith(href);
            return (
              <button
                key={href}
                onClick={() => { navigate(href); setMobileOpen(false); }}
                className={`
                  w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-all group
                  ${active
                    ? "bg-primary/15 text-primary"
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  }
                `}
              >
                <Icon className={`w-3.5 h-3.5 flex-shrink-0 ${active ? "text-primary" : "text-muted-foreground group-hover:text-sidebar-accent-foreground"}`} />
                {label}
                {active && <ChevronRight className="w-3 h-3 ml-auto text-primary/60" />}
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-sidebar-border">
          <div className="text-[9px] text-muted-foreground font-mono space-y-0.5">
            <div className="text-primary/70 font-semibold text-[10px]">Zebvix Technologies</div>
            <div>Audit: Apr 30 – Jun 25, 2026</div>
            <div>{metrics.auditSessions} Sessions · {metrics.totalCrates} Crates · {metrics.totalContracts} Contracts</div>
          </div>
        </div>
      </aside>

      {/* Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-0 overflow-hidden">
        {/* Topbar */}
        <header className="h-14 border-b border-border bg-card/80 flex items-center gap-3 px-4 sticky top-0 z-20 backdrop-blur flex-shrink-0">
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-1.5 rounded-md text-muted-foreground hover:text-foreground"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div className="lg:hidden flex items-center gap-2">
            <Shield className="w-4 h-4 text-primary" />
            <span className="font-bold text-sm">ZBX Audit</span>
          </div>
          <div className="flex-1" />
          <GlobalSearch />
        </header>

        {/* Stats bar */}
        <StatsBar />

        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

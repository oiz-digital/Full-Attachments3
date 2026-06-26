import { useState, useRef, useEffect } from "react";
import { Search, X, AlertTriangle, Database, FileCode, Activity } from "lucide-react";
import { useLocation } from "wouter";
import { findings, modules } from "@/data/auditData";

interface SearchResult {
  type: "finding" | "module" | "contract";
  id: string;
  title: string;
  sub: string;
  href: string;
  severity?: string;
}

const contractNames = [
  "ZbxBridge.sol","BridgeMultisig.sol","ZbxGovernor.sol","ZbxSmartWallet.sol",
  "ZbxEntryPoint.sol","ZbxFaucet.sol","ZbxAMM.sol","ZbxRouter.sol","ZUSD.sol",
  "ZRC20.sol","ZRC20Vesting.sol","ZbxNFT.sol","ZbxOracle.sol","ZusdPricePeg.sol",
];

export default function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const [, navigate] = useLocation();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setOpen(true);
        setTimeout(() => inputRef.current?.focus(), 50);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const results: SearchResult[] = query.length < 2 ? [] : (() => {
    const q = query.toLowerCase();
    const out: SearchResult[] = [];

    findings.forEach(f => {
      if (
        f.id.toLowerCase().includes(q) ||
        f.defect.toLowerCase().includes(q) ||
        f.file.toLowerCase().includes(q) ||
        f.domain.toLowerCase().includes(q)
      ) {
        out.push({
          type: "finding",
          id: f.id,
          title: f.defect.slice(0, 70) + (f.defect.length > 70 ? "…" : ""),
          sub: `${f.severity} · ${f.domain} · S${f.session}`,
          href: "/findings",
          severity: f.severity,
        });
      }
    });

    modules.forEach(m => {
      if (m.name.toLowerCase().includes(q) || m.description.toLowerCase().includes(q) || m.bucket.toLowerCase().includes(q)) {
        out.push({
          type: "module",
          id: m.name,
          title: m.name,
          sub: `${m.bucket} · ${m.status} · ${m.riskLevel} risk`,
          href: "/modules",
        });
      }
    });

    contractNames.forEach(c => {
      if (c.toLowerCase().includes(q)) {
        out.push({
          type: "contract",
          id: c,
          title: c,
          sub: "Solidity contract",
          href: "/contracts",
        });
      }
    });

    return out.slice(0, 12);
  })();

  const severityColors: Record<string, string> = {
    CRITICAL: "text-red-400",
    HIGH: "text-orange-400",
    MEDIUM: "text-yellow-400",
    LOW: "text-blue-400",
    DESIGN: "text-purple-400",
  };

  function go(href: string) {
    navigate(href);
    setOpen(false);
    setQuery("");
  }

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => { setOpen(true); setTimeout(() => inputRef.current?.focus(), 50); }}
        className="flex items-center gap-2 px-3 py-1.5 bg-muted/60 hover:bg-muted border border-border rounded-lg text-xs text-muted-foreground transition-colors"
      >
        <Search className="w-3 h-3" />
        <span className="hidden sm:block">Search everything...</span>
        <kbd className="hidden sm:block text-[9px] font-mono bg-card border border-border rounded px-1">⌘K</kbd>
      </button>

      {/* Modal */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative w-full max-w-2xl mx-4 bg-card border border-card-border rounded-2xl shadow-2xl overflow-hidden">
            {/* Input */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border">
              <Search className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <input
                ref={inputRef}
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search findings, modules, contracts..."
                className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                autoComplete="off"
              />
              {query && (
                <button onClick={() => setQuery("")} className="text-muted-foreground hover:text-foreground">
                  <X className="w-4 h-4" />
                </button>
              )}
              <kbd className="text-[9px] font-mono bg-muted border border-border rounded px-1.5 py-0.5 text-muted-foreground">ESC</kbd>
            </div>

            {/* Results */}
            <div className="max-h-80 overflow-y-auto">
              {query.length < 2 && (
                <div className="px-4 py-8 text-center text-xs text-muted-foreground">
                  Type at least 2 characters to search findings, modules, and contracts
                </div>
              )}
              {query.length >= 2 && results.length === 0 && (
                <div className="px-4 py-8 text-center text-xs text-muted-foreground">
                  No results for "{query}"
                </div>
              )}
              {results.map((r, i) => (
                <button
                  key={i}
                  onClick={() => go(r.href)}
                  className="w-full flex items-start gap-3 px-4 py-3 hover:bg-accent/60 transition-colors text-left border-b border-border/30 last:border-0"
                >
                  <div className="mt-0.5 flex-shrink-0">
                    {r.type === "finding" && <AlertTriangle className={`w-3.5 h-3.5 ${r.severity ? severityColors[r.severity] : "text-muted-foreground"}`} />}
                    {r.type === "module" && <Database className="w-3.5 h-3.5 text-primary" />}
                    {r.type === "contract" && <FileCode className="w-3.5 h-3.5 text-purple-400" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-muted-foreground">{r.id}</span>
                    </div>
                    <div className="text-xs text-foreground mt-0.5 leading-snug">{r.title}</div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">{r.sub}</div>
                  </div>
                </button>
              ))}
            </div>

            {results.length > 0 && (
              <div className="px-4 py-2 border-t border-border bg-muted/20 text-[10px] text-muted-foreground">
                {results.length} result{results.length !== 1 ? "s" : ""} · Press Enter to navigate
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

import { X, FileCode, AlertTriangle, Calendar, Tag, ExternalLink } from "lucide-react";
import type { Finding } from "@/data/auditData";
import { SeverityBadge, StatusBadge } from "./SeverityBadge";

interface Props {
  finding: Finding | null;
  onClose: () => void;
}

const remediation: Record<string, string> = {
  "CLOSED": "Fix has been applied and architect-reviewed. The vulnerability is no longer present in the codebase.",
  "OPEN": "This finding requires immediate remediation before mainnet activation. It is tracked as a production blocker.",
  "DEFERRED": "Deferred to a later sprint. Tracked in HARDENING_TODO.md and the Phase Plan (P0–P4).",
  "PARTIAL": "Partially addressed. Remaining workstreams are in progress — see the Roadmap for the detailed task breakdown.",
};

const categoryDesc: Record<string, string> = {
  Cryptography: "Affects key generation, signature schemes, or cryptographic primitives. Incorrect implementations can lead to full key compromise or trivial forgery.",
  Consensus: "Affects block finality, validator safety, or the BFT protocol. Exploits can cause chain forks or finality reversions.",
  EVM: "Affects the Ethereum Virtual Machine interpreter. Bugs cause incorrect smart contract execution or gas accounting errors.",
  ZVM: "Affects the ZBX-native VM. Bugs cause incorrect native contract execution.",
  Bridge: "Affects cross-chain asset transfers. Exploits can drain bridged assets.",
  Solidity: "Affects on-chain smart contracts. Can cause fund loss, governance hijack, or protocol disruption.",
  State: "Affects the account state database or Merkle Patricia Trie. Can cause state divergence between nodes.",
  RPC: "Affects the JSON-RPC API layer. Can cause DoS, CORS bypass, or unauthorized access.",
  Staking: "Affects validator staking, delegation, or reward distribution.",
  Oracle: "Affects price feeds. Can enable market manipulation or incorrect liquidations.",
  ZK: "Affects zero-knowledge proof verification. Invalid proofs accepted as valid.",
  "Account Abstraction": "Affects ERC-4337 bundler or paymaster logic.",
  DeFi: "Affects decentralized finance protocol logic — AMM, lending, or launchpad.",
};

export default function FindingModal({ finding, onClose }: Props) {
  if (!finding) return null;

  const catDesc = Object.entries(categoryDesc).find(([k]) =>
    finding.domain.toLowerCase().includes(k.toLowerCase())
  )?.[1] ?? "Security finding from the ZBX Chain audit.";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl bg-card border border-card-border rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className={`px-6 py-4 border-b border-border flex items-start justify-between gap-4 ${
          finding.severity === "CRITICAL" ? "bg-red-500/8" :
          finding.severity === "HIGH" ? "bg-orange-500/8" :
          finding.severity === "MEDIUM" ? "bg-yellow-500/8" : "bg-blue-500/8"
        }`}>
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="font-mono text-xs font-bold text-primary">{finding.id}</span>
              <SeverityBadge severity={finding.severity} />
              <StatusBadge status={finding.status} />
            </div>
            <p className="text-sm font-medium text-foreground leading-snug pr-8">{finding.defect}</p>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground flex-shrink-0 mt-0.5">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Meta grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-muted/30 rounded-lg p-3">
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-muted-foreground uppercase tracking-wider mb-1.5">
                <FileCode className="w-3 h-3" /> Location
              </div>
              <div className="text-xs font-mono text-primary/90 break-all leading-relaxed">{finding.file}</div>
            </div>
            <div className="bg-muted/30 rounded-lg p-3">
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-muted-foreground uppercase tracking-wider mb-1.5">
                <Calendar className="w-3 h-3" /> Discovered
              </div>
              <div className="text-xs text-foreground">Session {finding.session}</div>
              <div className="text-[10px] text-muted-foreground mt-0.5">Rolling audit (Apr 30 – Jun 25, 2026)</div>
            </div>
            <div className="bg-muted/30 rounded-lg p-3">
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-muted-foreground uppercase tracking-wider mb-1.5">
                <Tag className="w-3 h-3" /> Domain
              </div>
              <div className="text-xs text-foreground font-medium">{finding.domain}</div>
              <div className="text-[10px] text-muted-foreground mt-0.5 leading-relaxed">{catDesc.slice(0, 80)}…</div>
            </div>
            <div className={`rounded-lg p-3 ${
              finding.status === "CLOSED" ? "bg-emerald-500/10 border border-emerald-500/20" :
              finding.status === "OPEN" ? "bg-red-500/10 border border-red-500/20" :
              finding.status === "PARTIAL" ? "bg-amber-500/10 border border-amber-500/20" :
              "bg-slate-500/10 border border-slate-500/20"
            }`}>
              <div className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider mb-1.5">Resolution</div>
              <div className="text-xs leading-relaxed text-foreground/90">{remediation[finding.status]}</div>
            </div>
          </div>

          {/* Domain context */}
          <div className="bg-muted/20 border border-border rounded-lg p-4">
            <div className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <AlertTriangle className="w-3 h-3" /> Impact Assessment
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">{catDesc}</p>
          </div>

          {/* Severity guidance */}
          {(finding.severity === "CRITICAL" || finding.severity === "HIGH") && finding.status !== "CLOSED" && (
            <div className="bg-red-500/8 border border-red-500/25 rounded-lg p-4">
              <div className="text-xs font-bold text-red-400 mb-1">⚠ Production Risk</div>
              <div className="text-xs text-muted-foreground leading-relaxed">
                This finding is classified as a <strong className="text-foreground">{finding.severity}</strong> severity production blocker.
                It must be resolved before mainnet activation. See Phase Plan P0 in the Roadmap for remediation timeline.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

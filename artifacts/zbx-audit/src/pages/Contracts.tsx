import { useState } from "react";
import { findings } from "@/data/auditData";
import { SeverityBadge, StatusBadge } from "@/components/SeverityBadge";

const contracts = [
  // Core protocol
  { name: "ZbxBridge.sol", category: "Bridge", risk: "critical", findings: 3, desc: "Cross-chain bridge contract. SOL-OUT1 (nonce collision) is a production CRITICAL. bridgeIn relay sig verification now fixed.", key: "ZbxBridge" },
  { name: "BridgeMultisig.sol", category: "Bridge", risk: "high", findings: 2, desc: "M-of-N bridge relayer multisig. Single-relayer key risk bricks user funds permanently (S11-BRIDGE-SOL-MS1).", key: "BridgeMultisig" },
  { name: "BridgeVault.sol", category: "Bridge", risk: "medium", findings: 1, desc: "Vault holding bridged assets. Per-day mint cap added. Vault setter window before lockVault (M-level) deferred.", key: "BridgeVault" },
  { name: "ZbxGovernor.sol", category: "Governance", risk: "closed", findings: 2, desc: "Governor contract. CRITICAL C-19 closed (S37 sprint): timelock wiring + vote machinery fully implemented.", key: "ZbxGovernor" },
  { name: "ZbxSmartWallet.sol", category: "Account Abstraction", risk: "closed", findings: 1, desc: "Smart wallet with social recovery. C-16 closed: executeRecovery now requires recoveryThreshold guardian signatures.", key: "ZbxSmartWallet" },
  { name: "ZbxEntryPoint.sol", category: "Account Abstraction", risk: "closed", findings: 1, desc: "ERC-4337 entry point. S4-A1 closed: paymaster balance validated before execution.", key: "ZbxEntryPoint" },
  { name: "ZbxPaymaster.sol", category: "Account Abstraction", risk: "medium", findings: 1, desc: "ERC-4337 paymaster. Blocklist enforcement for malicious paymasters (S4-A2) closed.", key: "ZbxPaymaster" },
  { name: "ZbxFaucet.sol", category: "Utility", risk: "closed", findings: 1, desc: "Testnet faucet. C-18 closed: CEI ordering fixed + nonReentrant added. No longer reentrancy-drainable.", key: "ZbxFaucet" },
  { name: "ZbxAMM.sol", category: "DeFi", risk: "high", findings: 2, desc: "AMM with TWAP oracle. H-14 (intra-block TWAP) deferred — flash-loan oracle manipulation still possible.", key: "ZbxAMM" },
  { name: "ZbxRouter.sol", category: "DeFi", risk: "critical", findings: 2, desc: "AMM router. C-20 OPEN: addLiquidity/removeLiquidity are placeholders — users would lose deposits.", key: "ZbxRouter" },
  { name: "ZbxLendingPool.sol", category: "DeFi", risk: "low", findings: 0, desc: "Aave v2 ray-math lending pool. Per-asset health factor. nonReentrant on all state-mutating functions.", key: "ZbxLendingPool" },
  { name: "ZbxFlashLoan.sol", category: "DeFi", risk: "medium", findings: 1, desc: "Flash loan contract. M-13: pairA.call(swapData) arbitrary call vector — deferred.", key: "ZbxFlashLoan" },
  { name: "ZUSD.sol", category: "Stablecoin", risk: "medium", findings: 0, desc: "USD-pegged stablecoin. ZusdVault has nonReentrant + removed wallet-balance liquidation bypass.", key: "ZUSD" },
  { name: "ZusdPricePeg.sol", category: "Stablecoin", risk: "medium", findings: 2, desc: "Price peg mechanism. S11-PEG-STUB: adjustPeg() is TODO no-op. S11-PEG-ORACLE: single oracle, no staleness.", key: "ZusdPricePeg" },
  { name: "ZRC20.sol", category: "Token", risk: "low", findings: 0, desc: "ZBX ERC-20 token standard. Full ERC-20 compliance. Batch transfer event is redundant (M-16, gas only).", key: "ZRC20" },
  { name: "ZRC20Staking.sol", category: "Staking", risk: "low", findings: 0, desc: "ZRC-20 staking contract with reward distribution.", key: "ZRC20Staking" },
  { name: "ZRC20Vesting.sol", category: "Token", risk: "high", findings: 1, desc: "Vesting schedule. H-17 deferred: owner-revocable grants enable key-compromise drain — needs DAO/timelock.", key: "ZRC20Vesting" },
  { name: "ZbxNFT.sol", category: "NFT", risk: "low", findings: 2, desc: "NFT contract. H-15 closed: onERC721Received now called. M-14 closed: ecrecover low-S check added.", key: "ZbxNFT" },
  { name: "ZbxOracle.sol", category: "Oracle", risk: "low", findings: 1, desc: "Price oracle. M-15 closed: MIN_PROVIDERS raised from 2 to 3 — requires quorum for price acceptance.", key: "ZbxOracle" },
  { name: "ZbxAggregatorV3.sol", category: "Oracle", risk: "low", findings: 0, desc: "Chainlink AggregatorV3 interface implementation for ZBX price feeds.", key: "ZbxAggregatorV3" },
  { name: "ZbxLiquidStaking.sol", category: "Staking", risk: "medium", findings: 0, desc: "Liquid staking derivatives. Slashing risk disclosure required.", key: "ZbxLiquidStaking" },
  { name: "ZbxMultisig.sol", category: "Governance", risk: "low", findings: 0, desc: "Multi-signature contract for protocol governance actions.", key: "ZbxMultisig" },
  { name: "ZbxGroth16Verifier.sol", category: "ZK", risk: "medium", findings: 0, desc: "On-chain Groth16 ZK proof verifier. Requires pairing-based verification — not a stub.", key: "ZbxGroth16Verifier" },
  { name: "ZbxPayId.sol", category: "Utility", risk: "high", findings: 1, desc: "Human-readable payment ID. H-16 deferred: no commit-reveal exposes to frontrun + name squatting.", key: "ZbxPayId" },
  { name: "ZbxGovernor.sol", category: "Governance", risk: "closed", findings: 1, desc: "On-chain governance with timelock. queue()/execute() now wire to IZbxTimelock. ProposalId-unique ETAs.", key: "ZbxTimelock" },
  { name: "RewardPool.sol", category: "Staking", risk: "low", findings: 0, desc: "Validator reward pool with epoch-based distribution.", key: "RewardPool" },
  { name: "ZbxPerpetuals.sol", category: "DeFi", risk: "medium", findings: 0, desc: "Perpetual futures contract. Mark price oracle dependency.", key: "ZbxPerpetuals" },
  { name: "ZbxLaunchpad.sol", category: "DeFi", risk: "medium", findings: 1, desc: "IDO launchpad. M-08 deferred: stake checked at contribute, not at claim — tier gaming possible.", key: "ZbxLaunchpad" },
  { name: "ZbxBundler.sol", category: "Account Abstraction", risk: "low", findings: 0, desc: "ERC-4337 transaction bundler for UserOperation batching.", key: "ZbxBundler" },
  { name: "Multicall3.sol", category: "Utility", risk: "low", findings: 0, desc: "Standard Multicall3 for batching view calls.", key: "Multicall3" },
];

const riskConfig: Record<string, { color: string; label: string }> = {
  critical: { color: "bg-red-500/15 text-red-400 border-red-500/30", label: "CRITICAL" },
  high: { color: "bg-orange-500/15 text-orange-400 border-orange-500/30", label: "HIGH" },
  medium: { color: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30", label: "MEDIUM" },
  low: { color: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30", label: "SAFE" },
  closed: { color: "bg-blue-500/15 text-blue-400 border-blue-500/30", label: "CLOSED" },
};

const CATEGORIES = [...new Set(contracts.map(c => c.category))].sort();

export default function Contracts() {
  const [category, setCategory] = useState("ALL");
  const [search, setSearch] = useState("");

  const filtered = contracts.filter(c => {
    if (category !== "ALL" && c.category !== category) return false;
    if (search) {
      const q = search.toLowerCase();
      return c.name.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q) || c.category.toLowerCase().includes(q);
    }
    return true;
  });

  const contractFindings = (key: string) =>
    findings.filter(f => f.file.toLowerCase().includes(key.toLowerCase()));

  return (
    <div className="p-6 max-w-screen-2xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Solidity Smart Contracts</h1>
        <p className="text-sm text-muted-foreground mt-1">
          73 contracts audited · ZRC-20, DeFi, governance, bridge, NFT, and account abstraction
        </p>
      </div>

      {/* Category filter */}
      <div className="bg-card border border-card-border rounded-xl p-4 flex flex-wrap gap-3 items-center">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search contracts..."
          className="flex-1 min-w-40 bg-muted/50 border border-border rounded-lg px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/50"
        />
        <div className="flex flex-wrap gap-1.5">
          {(["ALL", ...CATEGORIES]).map(c => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`px-2.5 py-1 rounded text-[10px] font-medium border transition-all ${
                category === c ? "bg-primary/20 border-primary/50 text-primary" : "border-border text-muted-foreground hover:text-foreground"
              }`}
            >{c}</button>
          ))}
        </div>
        <div className="text-xs text-muted-foreground ml-auto">{filtered.length} contracts</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {filtered.map(c => {
          const rc = riskConfig[c.risk];
          const cFindings = contractFindings(c.key);
          return (
            <div key={c.name + c.key} className="bg-card border border-card-border rounded-xl p-4 hover:border-primary/25 transition-colors">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <div className="font-mono text-xs font-bold text-foreground/90">{c.name}</div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">{c.category}</div>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border flex-shrink-0 ${rc.color}`}>
                  {rc.label}
                </span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed mb-3">{c.desc}</p>
              {cFindings.length > 0 && (
                <div className="space-y-1.5 border-t border-border/50 pt-2">
                  {cFindings.slice(0, 3).map(f => (
                    <div key={f.id} className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-primary/70 w-16 flex-shrink-0">{f.id}</span>
                      <SeverityBadge severity={f.severity} />
                      <StatusBadge status={f.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Audit standards */}
      <div className="bg-card border border-card-border rounded-xl p-5">
        <div className="text-sm font-semibold text-foreground mb-4">Audit Standards Applied</div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {[
            { title: "Reentrancy", desc: "CEI pattern enforced on all state-mutating external calls. nonReentrant added to high-risk contracts (ZusdVault, ZbxFaucet, ZbxEntryPoint)." },
            { title: "Signature Security", desc: "ecrecover calls validated for low-S enforcement (EIP-2), malleability protection, and correct v ∈ {27, 28} handling across all contracts." },
            { title: "Access Control", desc: "Ownable2Step for all administrative functions. Guardian threshold checks. DAO/timelock gating for protocol parameter changes." },
            { title: "Oracle Safety", desc: "MIN_PROVIDERS=3 quorum enforced. TWAP manipulation vectors documented. Commit-reveal scheme required for PayId name registration." },
            { title: "Economic Safety", desc: "Per-day mint caps on bridge. Flash loan repayment verification. Liquidation health-factor per asset (not aggregate)." },
            { title: "Upgrade Safety", desc: "Timelock on governance queued transactions. Eta collision prevention via proposalId-unique offsets. GRACE_PERIOD enforcement." },
          ].map(s => (
            <div key={s.title} className="bg-muted/30 rounded-lg p-3">
              <div className="font-medium text-foreground mb-1">{s.title}</div>
              <div className="text-muted-foreground leading-relaxed">{s.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect, useCallback, useRef } from "react";
import {
  ChevronRight, ChevronDown, File, Folder, FolderOpen,
  Search, X, Copy, Check, Download, FileCode, FileText, Loader2
} from "lucide-react";

/* ─── types ─────────────────────────────────────────────── */
interface FileNode {
  type: "file" | "dir";
  name: string;
  path: string;
  ext?: string;
  size?: number;
  children?: FileNode[];
}

/* ─── syntax highlighter ─────────────────────────────────── */
function highlight(code: string, ext: string): string {
  if (!["rs", "sol", "toml", "md", "json", "ts", "yaml", "yml"].includes(ext)) {
    return escapeHtml(code);
  }

  let s = escapeHtml(code);

  if (ext === "rs") {
    // Rust keywords
    s = s.replace(/\b(fn|let|mut|pub|use|struct|enum|impl|trait|for|in|if|else|match|return|self|Self|super|crate|mod|where|type|const|static|async|await|loop|while|break|continue|ref|move|unsafe|extern|dyn|box|true|false|Some|None|Ok|Err|Vec|String|Option|Result|i8|i16|i32|i64|i128|u8|u16|u32|u64|u128|usize|isize|f32|f64|bool|char|str)\b/g,
      '<span class="hl-kw">$1</span>');
    // Strings
    s = s.replace(/"([^"\\]*(\\.[^"\\]*)*)"/g, '<span class="hl-str">"$1"</span>');
    // Comments
    s = s.replace(/(\/\/[^\n]*)/g, '<span class="hl-cmt">$1</span>');
    s = s.replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="hl-cmt">$1</span>');
    // Macros
    s = s.replace(/\b([a-z_]+!)\s*[({[]/g, '<span class="hl-mac">$1</span>(');
    // Numbers
    s = s.replace(/\b(\d[\d_]*(?:\.\d+)?(?:u8|u16|u32|u64|i8|i16|i32|i64|f32|f64|usize)?)\b/g,
      '<span class="hl-num">$1</span>');
    // Attributes
    s = s.replace(/(#\[[\s\S]*?\])/g, '<span class="hl-attr">$1</span>');
    // Type names (PascalCase)
    s = s.replace(/\b([A-Z][A-Za-z0-9]*)\b/g, '<span class="hl-ty">$1</span>');
    // Lifetimes
    s = s.replace(/('[a-z_]+)\b/g, '<span class="hl-lt">$1</span>');
  } else if (ext === "sol") {
    s = s.replace(/\b(pragma|solidity|contract|interface|library|function|event|modifier|mapping|address|uint|uint8|uint16|uint32|uint64|uint128|uint256|int|int256|bool|bytes|bytes32|string|memory|storage|calldata|public|private|internal|external|view|pure|payable|returns|emit|require|revert|assembly|if|else|for|while|return|import|using|is|new|delete|true|false|constructor|fallback|receive|override|virtual|abstract|immutable|indexed|anonymous|constant)\b/g,
      '<span class="hl-kw">$1</span>');
    s = s.replace(/"([^"\\]*(\\.[^"\\]*)*)"/g, '<span class="hl-str">"$1"</span>');
    s = s.replace(/(\/\/[^\n]*)/g, '<span class="hl-cmt">$1</span>');
    s = s.replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="hl-cmt">$1</span>');
    s = s.replace(/\b(\d[\d_]*(?:\.\d+)?(?:e\d+)?)\b/g, '<span class="hl-num">$1</span>');
    s = s.replace(/\b([A-Z][A-Za-z0-9]*)\b/g, '<span class="hl-ty">$1</span>');
  } else if (ext === "toml") {
    s = s.replace(/^\[([^\]]+)\]/gm, '<span class="hl-sec">[$1]</span>');
    s = s.replace(/(#[^\n]*)/g, '<span class="hl-cmt">$1</span>');
    s = s.replace(/^([a-z_-]+)\s*=/gm, '<span class="hl-key">$1</span> =');
    s = s.replace(/"([^"\\]*(\\.[^"\\]*)*)"/g, '<span class="hl-str">"$1"</span>');
  } else if (ext === "json") {
    s = s.replace(/"([^"]+)":/g, '<span class="hl-key">"$1"</span>:');
    s = s.replace(/:\s*"([^"\\]*(\\.[^"\\]*)*)"/g, ': <span class="hl-str">"$1"</span>');
    s = s.replace(/\b(true|false|null)\b/g, '<span class="hl-kw">$1</span>');
    s = s.replace(/\b(\d[\d.]*)\b/g, '<span class="hl-num">$1</span>');
  } else if (ext === "md") {
    s = s.replace(/^(#{1,6}\s.*)/gm, '<span class="hl-sec">$1</span>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/`([^`]+)`/g, '<span class="hl-str">`$1`</span>');
    s = s.replace(/^(\s*[-*]\s)/gm, '<span class="hl-kw">$1</span>');
    s = s.replace(/^(\s*>\s.*)/gm, '<span class="hl-cmt">$1</span>');
  }

  return s;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/* ─── helpers ─────────────────────────────────────────────── */
const LANG: Record<string, string> = {
  rs: "Rust", sol: "Solidity", toml: "TOML", md: "Markdown",
  json: "JSON", ts: "TypeScript", yaml: "YAML", yml: "YAML",
  lock: "Lock", sh: "Shell", py: "Python", txt: "Text",
};

const EXT_COLOR: Record<string, string> = {
  rs: "text-orange-400", sol: "text-purple-400", toml: "text-blue-400",
  md: "text-emerald-400", json: "text-yellow-400", lock: "text-muted-foreground",
};

function extColor(ext = "") { return EXT_COLOR[ext] || "text-muted-foreground"; }

function fmtSize(b: number) {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / 1024 / 1024).toFixed(2)} MB`;
}

/* ─── flat search helper ─────────────────────────────────── */
function flatten(nodes: FileNode[], out: FileNode[] = []): FileNode[] {
  for (const n of nodes) {
    if (n.type === "file") out.push(n);
    if (n.children) flatten(n.children, out);
  }
  return out;
}

/* ─── Tree node component ────────────────────────────────── */
function TreeNode({
  node, depth, selected, onSelect, expandedPaths, toggleDir, searchQuery,
}: {
  node: FileNode; depth: number; selected: string; onSelect: (n: FileNode) => void;
  expandedPaths: Set<string>; toggleDir: (p: string) => void; searchQuery: string;
}) {
  const isOpen = expandedPaths.has(node.path);
  const isActive = selected === node.path;
  const q = searchQuery.toLowerCase();
  const matches = !q || node.name.toLowerCase().includes(q);

  if (node.type === "dir") {
    const hasMatch = !q || flatMatchesQuery(node, q);
    if (!hasMatch) return null;
    return (
      <div>
        <button
          onClick={() => toggleDir(node.path)}
          className={`w-full flex items-center gap-1.5 py-0.5 px-2 rounded text-left hover:bg-accent/50 transition-colors text-[11px]`}
          style={{ paddingLeft: `${depth * 12 + 8}px` }}
        >
          {isOpen
            ? <><ChevronDown className="w-3 h-3 text-muted-foreground flex-shrink-0" /><FolderOpen className="w-3 h-3 text-primary/70 flex-shrink-0" /></>
            : <><ChevronRight className="w-3 h-3 text-muted-foreground flex-shrink-0" /><Folder className="w-3 h-3 text-primary/50 flex-shrink-0" /></>
          }
          <span className="text-foreground/80 truncate">{node.name}</span>
        </button>
        {isOpen && node.children?.map(child => (
          <TreeNode
            key={child.path} node={child} depth={depth + 1}
            selected={selected} onSelect={onSelect}
            expandedPaths={expandedPaths} toggleDir={toggleDir} searchQuery={searchQuery}
          />
        ))}
      </div>
    );
  }

  if (!matches) return null;

  return (
    <button
      onClick={() => onSelect(node)}
      className={`w-full flex items-center gap-1.5 py-0.5 px-2 rounded text-left text-[11px] transition-colors group ${
        isActive ? "bg-primary/15 text-primary" : "hover:bg-accent/50 text-foreground/75"
      }`}
      style={{ paddingLeft: `${depth * 12 + 8}px` }}
    >
      <File className={`w-3 h-3 flex-shrink-0 ${extColor(node.ext)} opacity-80`} />
      <span className={`truncate ${isActive ? "text-primary font-medium" : ""}`}>{node.name}</span>
    </button>
  );
}

function flatMatchesQuery(node: FileNode, q: string): boolean {
  if (node.name.toLowerCase().includes(q)) return true;
  if (node.children) return node.children.some(c => flatMatchesQuery(c, q));
  return false;
}

/* ─── Main component ─────────────────────────────────────── */
export default function SourceBrowser() {
  const [tree, setTree] = useState<FileNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<FileNode | null>(null);
  const [fileContent, setFileContent] = useState<string | null>(null);
  const [fileLoading, setFileLoading] = useState(false);
  const [expanded, setExpanded] = useState<Set<string>>(new Set(["crates"]));
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<FileNode[]>([]);
  const [copied, setCopied] = useState(false);
  const [lineNumbers, setLineNumbers] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const allFiles = useRef<FileNode[]>([]);

  /* load manifest */
  useEffect(() => {
    fetch("/source/manifest.json")
      .then(r => r.json())
      .then((data: FileNode[]) => {
        setTree(data);
        allFiles.current = flatten(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  /* search */
  useEffect(() => {
    if (!searchQuery.trim()) { setSearchResults([]); return; }
    const q = searchQuery.toLowerCase();
    setSearchResults(allFiles.current.filter(f => f.name.toLowerCase().includes(q) || f.path.toLowerCase().includes(q)).slice(0, 40));
  }, [searchQuery]);

  /* load file */
  const openFile = useCallback(async (node: FileNode) => {
    if (node.type !== "file") return;
    setSelected(node);
    setFileContent(null);
    setFileLoading(true);
    setSearchOpen(false);
    setSearchQuery("");
    try {
      const res = await fetch(`/source/zbx-chain/${node.path}`);
      const text = await res.text();
      setFileContent(text);
    } catch {
      setFileContent("// Error loading file");
    }
    setFileLoading(false);
  }, []);

  const toggleDir = useCallback((path: string) => {
    setExpanded(prev => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path); else next.add(path);
      return next;
    });
  }, []);

  const copyCode = async () => {
    if (!fileContent) return;
    await navigator.clipboard.writeText(fileContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const downloadFile = () => {
    if (!fileContent || !selected) return;
    const blob = new Blob([fileContent], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = selected.name;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const ext = selected?.ext ?? "";
  const lines = fileContent ? fileContent.split("\n") : [];
  const highlighted = fileContent ? highlight(fileContent, ext) : "";
  const highlightedLines = highlighted.split("\n");

  return (
    <div className="flex h-[calc(100vh-7rem)] overflow-hidden">
      {/* ── Sidebar ────────────────────────────────────────── */}
      <aside className="w-72 flex-shrink-0 border-r border-border flex flex-col bg-card/50">
        {/* Sidebar header */}
        <div className="px-3 py-2.5 border-b border-border flex items-center gap-2">
          <FileCode className="w-3.5 h-3.5 text-primary flex-shrink-0" />
          <span className="text-xs font-semibold text-foreground flex-1">ZBX Chain Source</span>
          <button
            onClick={() => { setSearchOpen(s => !s); setTimeout(() => searchRef.current?.focus(), 50); }}
            className="p-1 rounded hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
          >
            <Search className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Search box */}
        {searchOpen && (
          <div className="px-2 py-2 border-b border-border">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
              <input
                ref={searchRef}
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search files..."
                className="w-full bg-muted/60 border border-border rounded pl-7 pr-7 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/50"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* File tree or search results */}
        <div className="flex-1 overflow-y-auto py-1">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-4 h-4 text-primary animate-spin" />
            </div>
          ) : searchQuery.trim() && searchResults.length > 0 ? (
            <div className="py-1">
              <div className="px-3 py-1 text-[9px] font-mono text-muted-foreground uppercase tracking-wider">
                {searchResults.length} results
              </div>
              {searchResults.map(n => (
                <button
                  key={n.path}
                  onClick={() => openFile(n)}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 text-left hover:bg-accent/50 transition-colors ${
                    selected?.path === n.path ? "bg-primary/15" : ""
                  }`}
                >
                  <File className={`w-3 h-3 flex-shrink-0 ${extColor(n.ext)}`} />
                  <div className="min-w-0">
                    <div className="text-[11px] text-foreground truncate">{n.name}</div>
                    <div className="text-[9px] text-muted-foreground truncate font-mono">{n.path}</div>
                  </div>
                </button>
              ))}
            </div>
          ) : searchQuery.trim() ? (
            <div className="px-3 py-8 text-center text-xs text-muted-foreground">No files match</div>
          ) : (
            tree.map(node => (
              <TreeNode
                key={node.path} node={node} depth={0}
                selected={selected?.path ?? ""} onSelect={openFile}
                expandedPaths={expanded} toggleDir={toggleDir} searchQuery=""
              />
            ))
          )}
        </div>

        {/* Sidebar footer */}
        <div className="px-3 py-2 border-t border-border text-[9px] font-mono text-muted-foreground">
          {allFiles.current.length} files · zbx-chain v1.0.0-testnet
        </div>
      </aside>

      {/* ── Editor pane ──────────────────────────────────── */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Tab bar */}
        <div className="h-9 border-b border-border flex items-center px-3 gap-2 bg-card/30 flex-shrink-0">
          {selected ? (
            <div className="flex items-center gap-2 px-2 py-1 bg-card border border-border rounded text-xs">
              <File className={`w-3 h-3 ${extColor(selected.ext)}`} />
              <span className="font-mono text-foreground">{selected.name}</span>
              <span className="text-muted-foreground font-mono text-[10px]">
                {LANG[selected.ext ?? ""] ?? ""}
              </span>
            </div>
          ) : (
            <span className="text-xs text-muted-foreground">Select a file to view</span>
          )}
          {selected && fileContent && (
            <div className="ml-auto flex items-center gap-1.5">
              <span className="text-[10px] font-mono text-muted-foreground">
                {lines.length} lines · {fmtSize(selected.size ?? fileContent.length)}
              </span>
              <button
                onClick={() => setLineNumbers(l => !l)}
                className={`px-2 py-1 rounded text-[10px] border transition-colors ${
                  lineNumbers ? "border-primary/40 text-primary bg-primary/10" : "border-border text-muted-foreground"
                }`}
              >#</button>
              <button onClick={copyCode}
                className="flex items-center gap-1 px-2 py-1 rounded text-[10px] border border-border text-muted-foreground hover:text-foreground transition-colors">
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                {copied ? "Copied" : "Copy"}
              </button>
              <button onClick={downloadFile}
                className="flex items-center gap-1 px-2 py-1 rounded text-[10px] border border-border text-muted-foreground hover:text-foreground transition-colors">
                <Download className="w-3 h-3" />
                Download
              </button>
            </div>
          )}
        </div>

        {/* Breadcrumb */}
        {selected && (
          <div className="px-4 py-1.5 border-b border-border/50 bg-muted/10 text-[10px] font-mono text-muted-foreground flex items-center gap-1 flex-shrink-0">
            <span className="text-primary/60">zbx-chain</span>
            {selected.path.split("/").map((seg, i, arr) => (
              <span key={i} className="flex items-center gap-1">
                <ChevronRight className="w-2.5 h-2.5 opacity-40" />
                <span className={i === arr.length - 1 ? "text-foreground" : ""}>{seg}</span>
              </span>
            ))}
          </div>
        )}

        {/* Code area */}
        <div className="flex-1 overflow-auto bg-[hsl(220_20%_5%)]">
          {!selected && (
            <div className="flex flex-col items-center justify-center h-full text-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                <FileCode className="w-8 h-8 text-primary/60" />
              </div>
              <div>
                <div className="text-sm font-medium text-foreground/70">ZBX Chain Source Code</div>
                <div className="text-xs text-muted-foreground mt-1">Select any file from the tree to view it</div>
              </div>
              <div className="flex flex-wrap justify-center gap-2 max-w-md">
                {[
                  ["crates/zbx-evm/src/interpreter.rs", "EVM Interpreter"],
                  ["crates/zbx-consensus/src/hotstuff.rs", "HotStuff BFT"],
                  ["contracts/ZbxBridge.sol", "Bridge Contract"],
                  ["crates/zbx-zk/src/verifier.rs", "ZK Verifier"],
                  ["crates/zbx-bridge/src/lib.rs", "Bridge Crate"],
                  ["AUDIT_2026-04-30.md", "Audit Report"],
                ].map(([path, label]) => {
                  const file = allFiles.current.find(f => f.path === path);
                  return file ? (
                    <button
                      key={path}
                      onClick={() => openFile(file)}
                      className="px-3 py-1.5 bg-card border border-border rounded-lg text-[11px] text-foreground/70 hover:text-foreground hover:border-primary/40 transition-colors font-mono"
                    >{label}</button>
                  ) : null;
                })}
              </div>
            </div>
          )}

          {fileLoading && (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="w-5 h-5 text-primary animate-spin" />
            </div>
          )}

          {!fileLoading && fileContent !== null && (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs font-mono leading-5">
                <tbody>
                  {highlightedLines.map((lineHtml, i) => (
                    <tr key={i} className="hover:bg-white/[0.02] group">
                      {lineNumbers && (
                        <td className="select-none text-right pr-4 pl-4 text-[10px] text-muted-foreground/40 w-10 group-hover:text-muted-foreground/60 align-top border-r border-border/20 sticky left-0 bg-[hsl(220_20%_5%)]">
                          {i + 1}
                        </td>
                      )}
                      <td
                        className="pl-4 pr-6 text-foreground/85 align-top whitespace-pre"
                        dangerouslySetInnerHTML={{ __html: lineHtml || "&nbsp;" }}
                      />
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

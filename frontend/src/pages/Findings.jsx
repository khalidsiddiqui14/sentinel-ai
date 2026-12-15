import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle, Search, Filter, RefreshCw, ShieldAlert, FileCode2,
  ChevronLeft, ChevronRight, X, Eye, Sparkles, LoaderCircle, ShieldCheck,
  Bug, Bot,
} from "lucide-react";
import api from "../services/api";

const PAGE_SIZE = 10;

const severityStyles = {
  critical: "border-red-500/30 bg-red-500/10 text-red-400",
  high: "border-orange-500/30 bg-orange-500/10 text-orange-400",
  medium: "border-yellow-500/30 bg-yellow-500/10 text-yellow-400",
  low: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
  unknown: "border-zinc-500/30 bg-zinc-500/10 text-zinc-400",
};

const scannerStyles = {
  bandit: "border-violet-500/20 bg-violet-500/10 text-violet-300",
  osv: "border-cyan-500/20 bg-cyan-500/10 text-cyan-300",
  gitleaks: "border-amber-500/20 bg-amber-500/10 text-amber-300",
};

const card = "rounded-2xl border border-[#D4AF37]/20 bg-[#0D0D0D]";
const inputCls =
  "rounded-xl border border-zinc-800 bg-zinc-900 text-sm text-white outline-none transition placeholder:text-zinc-500 focus:border-[#D4AF37]";

const sev = (v) => String(v || "unknown").toLowerCase();

function errMsg(err) {
  const d = err?.response?.data?.detail;
  if (typeof d === "string") return d;
  if (Array.isArray(d)) return d.map((x) => x.msg).join(" | ");
  if (!err?.response) return "Server se connect nahi ho paya. 1 minute baad try karo.";
  return `Error ${err.response.status}`;
}

function SeverityBadge({ severity }) {
  const v = sev(severity);
  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${severityStyles[v] || severityStyles.unknown}`}>
      {v}
    </span>
  );
}

function ScannerBadge({ scanner }) {
  const v = String(scanner || "unknown").toLowerCase();
  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium uppercase ${scannerStyles[v] || "border-zinc-500/20 bg-zinc-500/10 text-zinc-400"}`}>
      {v}
    </span>
  );
}

function MetricCard({ label, value, icon: Icon, color }) {
  return (
    <div className={`${card} p-5`}>
      <div className="flex items-center justify-between">
        <p className="text-sm text-zinc-400">{label}</p>
        <div className={`rounded-xl bg-zinc-900 p-2.5 ${color}`}><Icon size={19} /></div>
      </div>
      <p className="mt-4 text-3xl font-black text-white">{value}</p>
      <p className="mt-1 text-xs text-zinc-500">Tumhare saare projects ka total</p>
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="flex flex-col gap-1 border-b border-white/5 py-3 last:border-0 sm:flex-row sm:justify-between">
      <span className="text-sm text-zinc-500">{label}</span>
      <span className="break-all text-sm font-medium text-zinc-200 sm:max-w-[65%] sm:text-right">
        {value ?? "Not available"}
      </span>
    </div>
  );
}

function TextBlock({ title, value, empty, accent = "text-[#D4AF37]" }) {
  return (
    <div className="rounded-xl border border-white/10 bg-black/40 p-4">
      <p className={`mb-2 text-xs font-bold uppercase tracking-wider ${accent}`}>{title}</p>
      <p className="whitespace-pre-wrap text-sm leading-7 text-zinc-300">{value || empty}</p>
    </div>
  );
}

export default function Findings() {
  const [findings, setFindings] = useState([]);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState({ total: 0, critical: 0, high: 0 });

  const [severity, setSeverity] = useState("");
  const [scanner, setScanner] = useState("");
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");

  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selected, setSelected] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [agentLoading, setAgentLoading] = useState(false);
  const [agentError, setAgentError] = useState("");

  // Search: 400ms ruk ke backend ko bhejo
  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(search.trim());
      setPage(0);
    }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const loadStats = useCallback(async () => {
    try {
      const { data } = await api.get("/findings/stats");
      setStats(data);
    } catch {
      /* cards bas purane rahenge */
    }
  }, []);

  const loadFindings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = {
        severity: severity || undefined,
        scanner_source: scanner || undefined,
        search: debounced || undefined,
      };
      const [list, count] = await Promise.all([
        api.get("/findings/", { params: { ...params, skip: page * PAGE_SIZE, limit: PAGE_SIZE } }),
        api.get("/findings/count", { params }),
      ]);
      setFindings(Array.isArray(list.data) ? list.data : []);
      setTotal(Number(count.data?.total_findings) || 0);
    } catch (err) {
      setError(errMsg(err));
      setFindings([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [severity, scanner, debounced, page]);

  useEffect(() => { loadFindings(); }, [loadFindings]);
  useEffect(() => { loadStats(); }, [loadStats]);

  const onFilter = (setter, value) => {
    setter(value);
    setPage(0);
  };

  const openFinding = async (finding) => {
    setSelected(finding);
    setDetailsLoading(true);
    setDetailsError("");
    setAiError("");
    setAgentError("");
    try {
      const { data } = await api.get(`/findings/${finding.id}`);
      setSelected(data);
    } catch (err) {
      setDetailsError(errMsg(err));
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeDetails = () => {
    setSelected(null);
    setDetailsError("");
    setAiError("");
    setAgentError("");
  };

  const runAi = async () => {
    if (!selected?.id) return;
    setAiLoading(true);
    setAiError("");
    try {
      const { data } = await api.post(`/ai/findings/${selected.id}/analyze`);
      setSelected((cur) => ({
        ...cur,
        ai_explanation: data.ai_explanation,
        ai_impact: data.ai_impact,
        ai_recommendation: data.ai_recommendation,
      }));
    } catch (err) {
      setAiError(errMsg(err));
    } finally {
      setAiLoading(false);
    }
  };

  const runAgents = async () => {
    if (!selected?.id) return;
    setAgentLoading(true);
    setAgentError("");
    try {
      const { data } = await api.post(`/agents/findings/${selected.id}/analyze`);
      setSelected((cur) => ({
        ...cur,
        agent_analysis: data.analysis,
        agent_research: data.research,
        agent_verification: data.verification,
        agent_final_report: data.final_report || data.agent_final_report,
      }));
    } catch (err) {
      setAgentError(errMsg(err));
    } finally {
      setAgentLoading(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="mx-auto max-w-7xl space-y-7 text-zinc-200">
      {/* Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-bold text-[#D4AF37]">
            <ShieldAlert size={16} /> Security Intelligence
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">Security Findings</h1>
          <p className="mt-2 text-sm text-zinc-500">
            Scanners ne jo vulnerabilities pakdi, unhe dekho, samjho aur fix karo.
          </p>
        </div>
        <button
          onClick={() => { loadFindings(); loadStats(); }}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/30 px-4 py-2.5 text-sm font-medium text-zinc-200 transition hover:bg-[#D4AF37]/10 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refresh
        </button>
      </div>

      {/* Cards: poore data ke */}
      <div className="grid gap-4 sm:grid-cols-3">
        <MetricCard label="Total Findings" value={stats.total} icon={Bug} color="text-[#D4AF37]" />
        <MetricCard label="Critical" value={stats.critical} icon={AlertTriangle} color="text-red-400" />
        <MetricCard label="High" value={stats.high} icon={ShieldAlert} color="text-orange-400" />
      </div>

      {/* Table panel */}
      <section className={`${card} overflow-hidden`}>
        <div className="border-b border-white/10 p-5">
          <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
            <div>
              <h2 className="text-lg font-bold text-white">Vulnerability Inventory</h2>
              <p className="mt-1 text-sm text-zinc-500">{total} findings is filter mein</p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search findings..."
                  className={`${inputCls} w-full py-2.5 pl-10 pr-4 sm:w-56`}
                />
              </div>

              <div className="relative">
                <Filter size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                <select
                  value={severity}
                  onChange={(e) => onFilter(setSeverity, e.target.value)}
                  className={`${inputCls} w-full appearance-none py-2.5 pl-9 pr-8 sm:w-40`}
                >
                  <option value="">All Severities</option>
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                  <option value="unknown">Unknown</option>
                </select>
              </div>

              <select
                value={scanner}
                onChange={(e) => onFilter(setScanner, e.target.value)}
                className={`${inputCls} px-3 py-2.5 sm:w-36`}
              >
                <option value="">All Scanners</option>
                <option value="bandit">Bandit</option>
                <option value="osv">OSV</option>
                <option value="gitleaks">Gitleaks</option>
              </select>
            </div>
          </div>
        </div>

        {error && (
          <div className="m-5 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            <AlertTriangle size={18} className="mt-0.5 shrink-0" />
            <div className="flex-1">{error}</div>
            <button onClick={loadFindings} className="underline">Retry</button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-black/40 text-xs uppercase tracking-wider text-zinc-500">
              <tr>
                <th className="px-5 py-4 font-semibold">Finding</th>
                <th className="px-5 py-4 font-semibold">Severity</th>
                <th className="px-5 py-4 font-semibold">Scanner</th>
                <th className="px-5 py-4 font-semibold">Affected File</th>
                <th className="px-5 py-4 text-right font-semibold">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan="5" className="py-16 text-center">
                    <LoaderCircle size={28} className="mx-auto animate-spin text-[#D4AF37]" />
                    <p className="mt-3 text-sm text-zinc-400">Loading findings...</p>
                  </td>
                </tr>
              ) : findings.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-5 py-16 text-center">
                    <ShieldCheck size={34} className="mx-auto text-emerald-400" />
                    <p className="mt-3 font-medium text-white">
                      {debounced || severity || scanner ? "Koi matching finding nahi" : "Abhi koi finding nahi"}
                    </p>
                    <p className="mt-1 text-sm text-zinc-500">
                      {debounced || severity || scanner
                        ? "Filter ya search badal ke dekho."
                        : "Security Scans mein jaake repository scan chalao."}
                    </p>
                  </td>
                </tr>
              ) : (
                findings.map((f) => (
                  <tr key={f.id} className="transition hover:bg-white/[0.03]">
                    <td className="px-5 py-4">
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 rounded-lg bg-zinc-900 p-2 text-[#D4AF37]"><Bug size={17} /></div>
                        <div className="max-w-sm whitespace-normal">
                          <p className="font-medium text-zinc-100">{f.title || "Untitled finding"}</p>
                          <p className="mt-1 line-clamp-2 text-xs text-zinc-500">{f.description || "No description"}</p>
                          <p className="mt-1 text-xs text-zinc-600">Finding #{f.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4"><SeverityBadge severity={f.severity} /></td>
                    <td className="px-5 py-4"><ScannerBadge scanner={f.scanner_source} /></td>
                    <td className="px-5 py-4">
                      <div className="flex max-w-xs items-center gap-2 text-sm text-zinc-400">
                        <FileCode2 size={15} className="shrink-0 text-zinc-500" />
                        <span className="truncate">{f.file_path || "Not specified"}</span>
                      </div>
                      {f.line_number != null && <p className="ml-6 mt-1 text-xs text-zinc-600">Line {f.line_number}</p>}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => openFinding(f)}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#D4AF37]/30 px-3 py-2 text-xs font-medium text-[#D4AF37] transition hover:bg-[#D4AF37]/10"
                      >
                        <Eye size={14} /> Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col justify-between gap-3 border-t border-white/10 px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-xs text-zinc-500">
            Showing {total === 0 ? 0 : page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, total)} of {total}
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((c) => Math.max(0, c - 1))}
              disabled={page === 0 || loading}
              className="rounded-lg border border-zinc-800 p-2 text-zinc-300 transition hover:bg-white/5 disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft size={17} />
            </button>
            <span className="px-2 text-xs text-zinc-400">Page {page + 1} of {totalPages}</span>
            <button
              onClick={() => setPage((c) => Math.min(totalPages - 1, c + 1))}
              disabled={page >= totalPages - 1 || loading}
              className="rounded-lg border border-zinc-800 p-2 text-zinc-300 transition hover:bg-white/5 disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </section>

      {/* Details drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
          <button onClick={closeDetails} className="absolute inset-0 cursor-default" aria-label="Close details" />

          <aside className="relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-[#D4AF37]/20 bg-[#0A0A0A] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#D4AF37]">Finding Investigation</p>
                <h2 className="mt-1 text-lg font-bold text-white">Finding Details</h2>
              </div>
              <button onClick={closeDetails} className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/5 hover:text-white" aria-label="Close">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto p-6">
              {detailsLoading ? (
                <div className="py-16 text-center">
                  <LoaderCircle size={30} className="mx-auto animate-spin text-[#D4AF37]" />
                  <p className="mt-3 text-sm text-zinc-400">Loading details...</p>
                </div>
              ) : (
                <>
                  {detailsError && (
                    <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">{detailsError}</div>
                  )}

                  <div>
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <SeverityBadge severity={selected.severity} />
                      <ScannerBadge scanner={selected.scanner_source} />
                    </div>
                    <h3 className="text-xl font-bold text-white">{selected.title || "Untitled finding"}</h3>
                    <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-zinc-400">
                      {selected.description || "No description available."}
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-black/40 px-4">
                    <DetailRow label="Finding ID" value={selected.id} />
                    <DetailRow label="Scan ID" value={selected.scan_id} />
                    <DetailRow label="Affected File" value={selected.file_path} />
                    <DetailRow label="Line Number" value={selected.line_number} />
                  </div>

                  {selected.code_snippet && (
                    <div className="space-y-2">
                      <h4 className="flex items-center gap-2 font-bold text-white">
                        <FileCode2 size={17} className="text-[#D4AF37]" /> Vulnerable Code
                      </h4>
                      <pre className="overflow-x-auto rounded-xl border border-white/10 bg-black p-4 text-xs leading-6 text-zinc-300">
                        <code>{selected.code_snippet}</code>
                      </pre>
                    </div>
                  )}

                  <div className="space-y-3">
                    <h4 className="flex items-center gap-2 font-bold text-white">
                      <ShieldCheck size={17} className="text-emerald-400" /> Remediation Guidance
                    </h4>
                    <TextBlock
                      title="Scanner ki salah"
                      value={selected.recommendation}
                      empty="Abhi koi guidance nahi hai."
                      accent="text-emerald-400"
                    />
                  </div>

                  {/* AI analysis */}
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h4 className="flex items-center gap-2 font-bold text-white">
                        <Sparkles size={17} className="text-[#D4AF37]" /> AI Security Analysis
                      </h4>
                      <button
                        onClick={runAi}
                        disabled={aiLoading}
                        className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#F5D67B] to-[#D4AF37] px-3 py-2 text-xs font-bold text-black transition hover:opacity-90 disabled:opacity-50"
                      >
                        {aiLoading ? <LoaderCircle size={14} className="animate-spin" /> : <Sparkles size={14} />}
                        {aiLoading ? "Analyzing..." : selected.ai_explanation ? "Re-run AI Analysis" : "Run AI Analysis"}
                      </button>
                    </div>

                    {aiError && (
                      <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">{aiError}</div>
                    )}

                    <TextBlock title="AI Explanation" value={selected.ai_explanation} empty="Run AI Analysis dabao." />
                    <TextBlock title="Potential Impact" value={selected.ai_impact} empty="Run AI Analysis dabao." />
                    <TextBlock title="AI Recommendation" value={selected.ai_recommendation} empty="Run AI Analysis dabao." />
                  </div>

                  {/* Agent report */}
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h4 className="flex items-center gap-2 font-bold text-white">
                        <Bot size={17} className="text-violet-400" /> Agent Report
                      </h4>
                      <button
                        onClick={runAgents}
                        disabled={agentLoading}
                        className="inline-flex items-center gap-2 rounded-lg bg-violet-500 px-3 py-2 text-xs font-bold text-white transition hover:bg-violet-400 disabled:opacity-50"
                      >
                        {agentLoading ? <LoaderCircle size={14} className="animate-spin" /> : <Bot size={14} />}
                        {agentLoading
                          ? "Agents kaam kar rahe hain (30-60 sec)..."
                          : selected.agent_final_report ? "Regenerate Report" : "Generate Agent Report"}
                      </button>
                    </div>

                    {agentError && (
                      <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">{agentError}</div>
                    )}

                    {selected.agent_final_report ? (
                      <>
                        <TextBlock title="Final Report" value={selected.agent_final_report} accent="text-violet-400" />
                        <TextBlock title="Verification" value={selected.agent_verification} empty="—" accent="text-violet-400" />
                      </>
                    ) : (
                      <p className="text-sm text-zinc-500">
                        4 AI agents (analyst, researcher, verifier, writer) is finding ki poori report banayenge.
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>

            <div className="border-t border-white/10 px-6 py-4">
              <button
                onClick={closeDetails}
                className="w-full rounded-xl border border-zinc-800 py-2.5 text-sm font-medium text-zinc-300 transition hover:bg-white/5"
              >
                Close
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Search,
  Filter,
  RefreshCw,
  ShieldAlert,
  FileCode2,
  ChevronLeft,
  ChevronRight,
  X,
  Eye,
  Sparkles,
  LoaderCircle,
  ShieldCheck,
  Bug,
  ExternalLink,
} from "lucide-react";

import {
  getFindings,
  getFindingsCount,
  getFindingDetails,
} from "../services/findingService";

import { analyzeFinding } from "../services/aiService";

const PAGE_SIZE = 10;

const severityStyles = {
  critical: "border-red-500/30 bg-red-500/10 text-red-400",
  high: "border-orange-500/30 bg-orange-500/10 text-orange-400",
  medium: "border-yellow-500/30 bg-yellow-500/10 text-yellow-400",
  low: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
  unknown: "border-slate-500/30 bg-slate-500/10 text-slate-400",
};

const scannerStyles = {
  bandit: "bg-violet-500/10 text-violet-300 border-violet-500/20",
  osv: "bg-cyan-500/10 text-cyan-300 border-cyan-500/20",
  gitleaks: "bg-amber-500/10 text-amber-300 border-amber-500/20",
};

function getSeverity(value) {
  return String(value || "unknown").toLowerCase();
}

function getScanner(value) {
  return String(value || "unknown").toLowerCase();
}

function getErrorMessage(error) {
  return (
    error?.response?.data?.detail ||
    error?.message ||
    "Something went wrong. Please try again."
  );
}

function normalizeList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.findings)) return data.findings;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

function SeverityBadge({ severity }) {
  const value = getSeverity(severity);

  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${
        severityStyles[value] || severityStyles.unknown
      }`}
    >
      {value}
    </span>
  );
}

function ScannerBadge({ scanner }) {
  const value = getScanner(scanner);

  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium uppercase ${
        scannerStyles[value] ||
        "border-slate-500/20 bg-slate-500/10 text-slate-400"
      }`}
    >
      {value}
    </span>
  );
}

function MetricCard({ label, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-[#111a2d] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{label}</p>
        <div className={`rounded-xl bg-slate-800/80 p-2.5 ${color}`}>
          <Icon size={19} />
        </div>
      </div>

      <p className="mt-4 text-3xl font-bold text-white">{value}</p>
      <p className="mt-1 text-xs text-slate-500">Detected security findings</p>
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="flex flex-col gap-1 border-b border-slate-800 py-3 sm:flex-row sm:justify-between">
      <span className="text-sm text-slate-500">{label}</span>
      <span className="break-all text-sm font-medium text-slate-200 sm:max-w-[65%] sm:text-right">
        {value || "Not available"}
      </span>
    </div>
  );
}

export default function Findings() {
  const [findings, setFindings] = useState([]);
  const [total, setTotal] = useState(0);

  const [severity, setSeverity] = useState("");
  const [scanner, setScanner] = useState("");
  const [search, setSearch] = useState("");

  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedFinding, setSelectedFinding] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  const loadFindings = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const filters = {
        severity: severity || undefined,
        scanner_source: scanner || undefined,
      };

      const [listResponse, countResponse] = await Promise.all([
        getFindings({
          ...filters,
          skip: page * PAGE_SIZE,
          limit: PAGE_SIZE,
        }),
        getFindingsCount(filters),
      ]);

      setFindings(normalizeList(listResponse));

      const count =
        typeof countResponse === "number"
          ? countResponse
          : countResponse?.total ??
            countResponse?.count ??
            countResponse?.total_findings ??
            0;

      setTotal(Number(count) || 0);
    } catch (err) {
      setError(getErrorMessage(err));
      setFindings([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [severity, scanner, page]);

  useEffect(() => {
    loadFindings();
  }, [loadFindings]);

  const visibleFindings = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return findings;

    return findings.filter((finding) => {
      const searchableText = [
        finding.title,
        finding.description,
        finding.file_path,
        finding.scanner_source,
        finding.severity,
        finding.recommendation,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(query);
    });
  }, [findings, search]);

  const criticalCount = findings.filter(
    (item) => getSeverity(item.severity) === "critical"
  ).length;

  const highCount = findings.filter(
    (item) => getSeverity(item.severity) === "high"
  ).length;

  const handleFilterChange = (setter, value) => {
    setter(value);
    setPage(0);
  };

  const openFinding = async (finding) => {
    setSelectedFinding(finding);
    setDetailsLoading(true);
    setDetailsError("");
    setAiError("");

    try {
      const details = await getFindingDetails(finding.id);
      setSelectedFinding(details);
    } catch (err) {
      setDetailsError(getErrorMessage(err));
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleAiAnalysis = async () => {
    if (!selectedFinding?.id) return;

    setAiLoading(true);
    setAiError("");

    try {
      const result = await analyzeFinding(selectedFinding.id);

      setSelectedFinding((current) => ({
        ...current,
        ...result,
      }));

      await loadFindings();
    } catch (err) {
      setAiError(getErrorMessage(err));
    } finally {
      setAiLoading(false);
    }
  };

  const closeDetails = () => {
    setSelectedFinding(null);
    setDetailsError("");
    setAiError("");
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-7 text-slate-200">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-cyan-400">
            <ShieldAlert size={16} />
            Security Intelligence
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Security Findings
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Identify, investigate, and analyze vulnerabilities across your
            repositories.
          </p>
        </div>

        <button
          onClick={loadFindings}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-[#111a2d] px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-cyan-500/50 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard
          label="Total Findings"
          value={total}
          icon={Bug}
          color="text-cyan-400"
        />

        <MetricCard
          label="Critical Findings"
          value={criticalCount}
          icon={AlertTriangle}
          color="text-red-400"
        />

        <MetricCard
          label="High Findings"
          value={highCount}
          icon={ShieldAlert}
          color="text-orange-400"
        />
      </div>

      {/* Findings panel */}
      <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#111a2d]">
        <div className="border-b border-slate-800 p-5">
          <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Vulnerability Inventory
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Review findings generated by your security scanners.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search findings..."
                  className="w-full rounded-xl border border-slate-700 bg-[#0b1220] py-2.5 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-500 sm:w-56"
                />
              </div>

              <div className="relative">
                <Filter
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                />
                <select
                  value={severity}
                  onChange={(event) =>
                    handleFilterChange(setSeverity, event.target.value)
                  }
                  className="w-full appearance-none rounded-xl border border-slate-700 bg-[#0b1220] py-2.5 pl-9 pr-8 text-sm text-slate-200 outline-none focus:border-cyan-500 sm:w-36"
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
                onChange={(event) =>
                  handleFilterChange(setScanner, event.target.value)
                }
                className="rounded-xl border border-slate-700 bg-[#0b1220] px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-cyan-500 sm:w-36"
              >
                <option value="">All Scanners</option>
                <option value="bandit">Bandit</option>
                <option value="osv">OSV</option>
                <option value="gitleaks">Gitleaks</option>
              </select>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="m-5 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            <AlertTriangle size={18} className="mt-0.5 shrink-0" />
            <div className="flex-1">{error}</div>
            <button onClick={loadFindings} className="underline">
              Retry
            </button>
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-[#0d1628] text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-4 font-semibold">Finding</th>
                <th className="px-5 py-4 font-semibold">Severity</th>
                <th className="px-5 py-4 font-semibold">Scanner</th>
                <th className="px-5 py-4 font-semibold">Affected File</th>
                <th className="px-5 py-4 text-right font-semibold">
                  Action
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800/80">
              {loading ? (
                <tr>
                  <td colSpan="5" className="py-16 text-center">
                    <LoaderCircle
                      size={28}
                      className="mx-auto animate-spin text-cyan-400"
                    />
                    <p className="mt-3 text-sm text-slate-400">
                      Loading security findings...
                    </p>
                  </td>
                </tr>
              ) : visibleFindings.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-5 py-16 text-center">
                    <ShieldCheck
                      size={34}
                      className="mx-auto text-emerald-400"
                    />
                    <p className="mt-3 font-medium text-white">
                      {search
                        ? "No matching findings"
                        : "No security findings found"}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {search
                        ? "Try a different search term."
                        : "Run a repository scan to discover vulnerabilities."}
                    </p>
                  </td>
                </tr>
              ) : (
                visibleFindings.map((finding) => (
                  <tr
                    key={finding.id}
                    className="transition hover:bg-slate-800/30"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 rounded-lg bg-slate-800 p-2 text-cyan-400">
                          <Bug size={17} />
                        </div>

                        <div className="max-w-sm">
                          <p className="font-medium text-slate-100">
                            {finding.title || "Untitled finding"}
                          </p>
                          <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                            {finding.description || "No description available"}
                          </p>
                          <p className="mt-1 text-xs text-slate-600">
                            Finding #{finding.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <SeverityBadge severity={finding.severity} />
                    </td>

                    <td className="px-5 py-4">
                      <ScannerBadge scanner={finding.scanner_source} />
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex max-w-xs items-center gap-2 text-sm text-slate-400">
                        <FileCode2
                          size={15}
                          className="shrink-0 text-slate-500"
                        />
                        <span className="truncate">
                          {finding.file_path || "Not specified"}
                        </span>
                      </div>
                      {finding.line_number != null && (
                        <p className="ml-6 mt-1 text-xs text-slate-600">
                          Line {finding.line_number}
                        </p>
                      )}
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => openFinding(finding)}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-cyan-500/50 hover:bg-cyan-500/10 hover:text-cyan-300"
                      >
                        <Eye size={14} />
                        Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col justify-between gap-3 border-t border-slate-800 px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-500">
            Showing {total === 0 ? 0 : page * PAGE_SIZE + 1}– 
            {Math.min((page + 1) * PAGE_SIZE, total)} of {total} findings
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((current) => Math.max(0, current - 1))}
              disabled={page === 0 || loading}
              className="rounded-lg border border-slate-700 p-2 text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft size={17} />
            </button>

            <span className="px-2 text-xs text-slate-400">
              Page {page + 1} of {totalPages}
            </span>

            <button
              onClick={() =>
                setPage((current) => Math.min(totalPages - 1, current + 1))
              }
              disabled={page >= totalPages - 1 || loading}
              className="rounded-lg border border-slate-700 p-2 text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </section>

      {/* Finding details drawer */}
      {selectedFinding && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
          <button
            onClick={closeDetails}
            className="absolute inset-0 cursor-default"
            aria-label="Close finding details"
          />

          <aside className="relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-slate-800 bg-[#0d1628] shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-6 py-5">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-cyan-400">
                  Finding Investigation
                </p>
                <h2 className="mt-1 text-lg font-semibold text-white">
                  Finding Details
                </h2>
              </div>

              <button
                onClick={closeDetails}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto p-6">
              {detailsLoading ? (
                <div className="py-16 text-center">
                  <LoaderCircle
                    size={30}
                    className="mx-auto animate-spin text-cyan-400"
                  />
                  <p className="mt-3 text-sm text-slate-400">
                    Loading finding details...
                  </p>
                </div>
              ) : (
                <>
                  {detailsError && (
                    <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
                      {detailsError}
                    </div>
                  )}

                  <div>
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <SeverityBadge severity={selectedFinding.severity} />
                      <ScannerBadge scanner={selectedFinding.scanner_source} />
                    </div>

                    <h3 className="text-xl font-semibold text-white">
                      {selectedFinding.title || "Untitled finding"}
                    </h3>

                    <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-400">
                      {selectedFinding.description ||
                        "No description available."}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-[#111a2d] px-4">
                    <DetailRow
                      label="Finding ID"
                      value={selectedFinding.id}
                    />
                    <DetailRow
                      label="Scan ID"
                      value={selectedFinding.scan_id}
                    />
                    <DetailRow
                      label="Scanner"
                      value={selectedFinding.scanner_source}
                    />
                    <DetailRow
                      label="Affected File"
                      value={selectedFinding.file_path}
                    />
                    <DetailRow
                      label="Line Number"
                      value={selectedFinding.line_number}
                    />
                  </div>

                  <div className="space-y-3">
                    <h4 className="flex items-center gap-2 font-semibold text-white">
                      <ShieldCheck size={17} className="text-emerald-400" />
                      Remediation Guidance
                    </h4>

                    <div className="rounded-xl border border-slate-800 bg-[#111a2d] p-4">
                      <p className="whitespace-pre-wrap text-sm leading-7 text-slate-300">
                        {selectedFinding.recommendation ||
                          "No remediation guidance is available yet."}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h4 className="flex items-center gap-2 font-semibold text-white">
                        <Sparkles size={17} className="text-cyan-400" />
                        AI Security Analysis
                      </h4>

                      <button
                        onClick={handleAiAnalysis}
                        disabled={aiLoading}
                        className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-3 py-2 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {aiLoading ? (
                          <LoaderCircle size={14} className="animate-spin" />
                        ) : (
                          <Sparkles size={14} />
                        )}
                        {aiLoading ? "Analyzing..." : "Run AI Analysis"}
                      </button>
                    </div>

                    {aiError && (
                      <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
                        {aiError}
                      </div>
                    )}

                    {[
                      {
                        title: "AI Explanation",
                        value: selectedFinding.ai_explanation,
                      },
                      {
                        title: "Potential Impact",
                        value: selectedFinding.ai_impact,
                      },
                      {
                        title: "AI Recommendation",
                        value: selectedFinding.ai_recommendation,
                      },
                    ].map((item) => (
                      <div
                        key={item.title}
                        className="rounded-xl border border-slate-800 bg-[#111a2d] p-4"
                      >
                        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-cyan-400">
                          {item.title}
                        </p>
                        <p className="whitespace-pre-wrap text-sm leading-7 text-slate-300">
                          {item.value || "Run AI analysis to generate this information."}
                        </p>
                      </div>
                    ))}
                  </div>

                  {selectedFinding.agent_final_report && (
                    <div className="space-y-3">
                      <h4 className="flex items-center gap-2 font-semibold text-white">
                        <Sparkles size={17} className="text-violet-400" />
                        Agent Final Report
                      </h4>
                      <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-4">
                        <p className="whitespace-pre-wrap text-sm leading-7 text-slate-300">
                          {selectedFinding.agent_final_report}
                        </p>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="border-t border-slate-800 px-6 py-4">
              <button
                onClick={closeDetails}
                className="w-full rounded-xl border border-slate-700 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800"
              >
                Close Details
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ScanSearch, Plus, RefreshCw, Search, FolderGit2, ShieldCheck, AlertTriangle,
  Clock3, X, ExternalLink, Bug, ShieldAlert, LoaderCircle, Info,
} from "lucide-react";
import api from "../services/api";

const card = "rounded-2xl border border-[#D4AF37]/20 bg-[#0D0D0D]";
const inputCls =
  "w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white outline-none focus:border-[#D4AF37]";

const STATUS = {
  completed: { label: "Completed", cls: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400" },
  failed: { label: "Failed", cls: "border-red-500/20 bg-red-500/10 text-red-400" },
  running: { label: "Running", cls: "border-blue-500/20 bg-blue-500/10 text-blue-400" },
  pending: { label: "Pending", cls: "border-amber-500/20 bg-amber-500/10 text-amber-400" },
};

const getStatus = (s) =>
  STATUS[String(s || "").toLowerCase()] || {
    label: s || "Unknown",
    cls: "border-zinc-600 bg-zinc-800 text-zinc-400",
  };

function errMsg(err, fallback) {
  const d = err?.response?.data?.detail;
  if (typeof d === "string") return d;
  if (err?.code === "ECONNABORTED") return "Scan bahut der le raha hai. Thodi der baad Refresh karke status dekho.";
  if (!err?.response) return "Server se connect nahi ho paya. 1 minute baad try karo.";
  return fallback;
}

function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
  });
}

function durationSeconds(start, end) {
  if (!start || !end) return null;
  const s = new Date(start).getTime();
  const e = new Date(end).getTime();
  if (Number.isNaN(s) || Number.isNaN(e) || e < s) return null;
  return Math.floor((e - s) / 1000);
}

function formatDuration(sec) {
  if (sec === null) return "—";
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  if (m < 60) return `${m}m ${sec % 60}s`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

const SEVERITY_ITEMS = [
  { key: "critical_findings", label: "Critical", color: "text-red-400" },
  { key: "high_findings", label: "High", color: "text-orange-400" },
  { key: "medium_findings", label: "Medium", color: "text-yellow-400" },
  { key: "low_findings", label: "Low", color: "text-emerald-400" },
  { key: "unknown_findings", label: "Unknown", color: "text-zinc-400" },
];

const SCANNER_ITEMS = [
  { key: "bandit_findings", label: "Bandit (Python code)" },
  { key: "osv_findings", label: "OSV (Dependencies)" },
  { key: "gitleaks_findings", label: "Gitleaks (Secrets)" },
];

function Stat({ label, value, icon: Icon, color }) {
  return (
    <div className={`${card} p-5`}>
      <div className="flex items-center justify-between">
        <p className="text-sm text-zinc-400">{label}</p>
        <Icon size={19} className={color} />
      </div>
      <p className="mt-3 text-3xl font-black text-white">{value}</p>
    </div>
  );
}

export default function Scans() {
  const [scans, setScans] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [selectedProject, setSelectedProject] = useState("");
  const [search, setSearch] = useState("");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [selectedScan, setSelectedScan] = useState(null);
  const [stats, setStats] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const projectName = useCallback(
    (id) => projects.find((p) => p.id === id)?.name || `Project #${id}`,
    [projects]
  );

  const fetchPageData = useCallback(async () => {
    try {
      setLoading(true);
      const [s, p] = await Promise.all([
        api.get("/scans/", { params: { skip: 0, limit: 100 } }),
        api.get("/projects/", { params: { skip: 0, limit: 100 } }),
      ]);
      setScans(Array.isArray(s.data) ? s.data : []);
      setProjects(Array.isArray(p.data) ? p.data : []);
    } catch (err) {
      setError(errMsg(err, "Scan data load nahi ho paya. Dobara try karo."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPageData();
  }, [fetchPageData]);

  const handleStartScan = async (e) => {
    e.preventDefault();
    if (!selectedProject) {
      setError("Pehle ek project chuno.");
      return;
    }
    try {
      setStarting(true);
      setError("");
      setMessage("");
      const { data } = await api.post(`/scans/${Number(selectedProject)}`);
      setShowForm(false);
      setSelectedProject("");
      setMessage(
        data?.status === "completed"
          ? `Scan #${data.id} khatam ho gaya. Neeche "View Details" se result dekho.`
          : `Scan #${data?.id} ka status: ${data?.status}.`
      );
      await fetchPageData();
    } catch (err) {
      setError(errMsg(err, "Scan start nahi ho paya."));
      await fetchPageData();
    } finally {
      setStarting(false);
    }
  };

  const handleViewDetails = async (scan) => {
    setSelectedScan(scan);
    setStats(null);
    setDetailsLoading(true);
    setError("");
    try {
      const { data } = await api.get(`/scans/${scan.id}/statistics`);
      setStats(data);
    } catch (err) {
      setError(errMsg(err, "Scan ki statistics load nahi ho payi."));
    } finally {
      setDetailsLoading(false);
    }
  };

  const filteredScans = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return scans;
    return scans.filter(
      (s) =>
        String(s.id).includes(q) ||
        projectName(s.project_id).toLowerCase().includes(q) ||
        String(s.scan_type || "").toLowerCase().includes(q) ||
        String(s.status || "").toLowerCase().includes(q)
    );
  }, [scans, search, projectName]);

  const count = (name) => scans.filter((s) => String(s.status).toLowerCase() === name).length;

  const detailSeconds = selectedScan
    ? durationSeconds(selectedScan.started_at, selectedScan.completed_at)
    : null;
  const suspicious =
    selectedScan?.status === "completed" &&
    stats &&
    stats.total_findings === 0 &&
    detailSeconds !== null &&
    detailSeconds < 5;

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      {/* Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm font-bold text-[#D4AF37]">
            <ScanSearch size={16} /> Security Operations
          </div>
          <h1 className="mt-2 text-2xl font-black text-white sm:text-3xl">Security Scans</h1>
          <p className="mt-2 text-sm text-zinc-500">
            Repository scan chalao aur scan history dekho. Teen scanner: Bandit, OSV, Gitleaks.
          </p>
        </div>
        <button
          onClick={() => { setShowForm(true); setError(""); setMessage(""); }}
          disabled={projects.length === 0 || starting}
          className="flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#F5D67B] to-[#D4AF37] px-5 py-3 text-sm font-black text-black transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={18} /> Start New Scan
        </button>
      </div>

      {projects.length === 0 && !loading && (
        <div className="flex items-start gap-3 rounded-lg border border-yellow-500/30 bg-yellow-500/10 px-4 py-3 text-sm text-yellow-200">
          <Info size={18} className="mt-0.5 shrink-0" />
          Scan chalane ke liye pehle Projects page par ek GitHub repository add karo.
        </div>
      )}

      {/* Scanning banner */}
      {starting && (
        <div className="flex items-center gap-3 rounded-xl border border-blue-500/30 bg-blue-500/10 px-4 py-4 text-sm text-blue-200">
          <LoaderCircle size={20} className="shrink-0 animate-spin" />
          <div>
            <p className="font-bold">Scan chal raha hai...</p>
            <p className="text-xs text-blue-300/80">
              Repository clone hoke teeno scanners chal rahe hain. 2 minute tak lag sakte hain, page band mat karo.
            </p>
          </div>
        </div>
      )}

      {message && (
        <div className="flex items-center justify-between rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
          <span>{message}</span>
          <button onClick={() => setMessage("")} aria-label="Close"><X size={16} /></button>
        </div>
      )}

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          <span>{error}</span>
          <button onClick={() => setError("")} aria-label="Close"><X size={16} /></button>
        </div>
      )}

      {/* Start form */}
      {showForm && (
        <div className={`${card} p-6`}>
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white">Start Security Scan</h2>
              <p className="mt-1 text-sm text-zinc-500">Project chuno, uski repository scan hogi.</p>
            </div>
            <button onClick={() => setShowForm(false)} className="rounded-lg p-2 text-zinc-400 hover:bg-white/5 hover:text-white" aria-label="Close">
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleStartScan} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-300">Select Project</label>
              <select
                value={selectedProject}
                onChange={(e) => setSelectedProject(e.target.value)}
                required
                className={inputCls}
              >
                <option value="">Choose a project</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => setShowForm(false)}
                className="rounded-lg border border-zinc-800 px-5 py-2.5 text-sm text-zinc-300 hover:bg-white/5">
                Cancel
              </button>
              <button type="submit" disabled={starting || !selectedProject}
                className="flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#F5D67B] to-[#D4AF37] px-5 py-2.5 text-sm font-black text-black hover:opacity-90 disabled:opacity-50">
                {starting ? <LoaderCircle size={16} className="animate-spin" /> : <ScanSearch size={16} />}
                {starting ? "Scanning..." : "Run Security Scan"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Total Scans" value={scans.length} icon={ScanSearch} color="text-[#D4AF37]" />
        <Stat label="Completed" value={count("completed")} icon={ShieldCheck} color="text-emerald-400" />
        <Stat label="Running" value={count("running")} icon={Clock3} color="text-blue-400" />
        <Stat label="Failed" value={count("failed")} icon={AlertTriangle} color="text-red-400" />
      </div>

      {/* Search */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex flex-1 items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-900 px-4">
          <Search size={18} className="text-zinc-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Scan ID, project naam ya status se dhundo..."
            className="w-full bg-transparent py-3 text-sm text-white outline-none placeholder:text-zinc-500"
          />
        </div>
        <button onClick={fetchPageData} disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-[#D4AF37]/30 px-4 py-3 text-sm text-zinc-200 transition hover:bg-[#D4AF37]/10 disabled:opacity-50">
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refresh
        </button>
      </div>

      {/* History */}
      <div className={`${card} overflow-hidden`}>
        <div className="border-b border-white/10 px-5 py-4">
          <h2 className="font-bold text-white">Scan History</h2>
          <p className="mt-1 text-xs text-zinc-500">Tumhare projects ke recent scans</p>
        </div>

        {loading ? (
          <div className="flex min-h-48 items-center justify-center">
            <LoaderCircle size={24} className="animate-spin text-[#D4AF37]" />
          </div>
        ) : filteredScans.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <ScanSearch size={40} className="mx-auto text-zinc-600" />
            <h3 className="mt-4 font-bold text-white">{search ? "Koi matching scan nahi" : "Abhi koi scan nahi"}</h3>
            <p className="mt-2 text-sm text-zinc-500">
              {search ? "Dusra search try karo." : "Start New Scan dabao, result yahan dikhega."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead className="bg-black/40 text-xs uppercase tracking-wide text-zinc-500">
                <tr>
                  <th className="px-5 py-4 font-medium">Scan</th>
                  <th className="px-5 py-4 font-medium">Project</th>
                  <th className="px-5 py-4 font-medium">Type</th>
                  <th className="px-5 py-4 font-medium">Started</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredScans.map((scan) => {
                  const st = getStatus(scan.status);
                  return (
                    <tr key={scan.id} className="transition hover:bg-white/[0.03]">
                      <td className="px-5 py-4 font-bold text-white">#{scan.id}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-sm text-zinc-300">
                          <FolderGit2 size={16} className="text-[#D4AF37]" />
                          {projectName(scan.project_id)}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm text-zinc-300">{scan.scan_type}</td>
                      <td className="px-5 py-4 text-sm text-zinc-400">{formatDate(scan.started_at)}</td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full border px-3 py-1 text-xs font-medium ${st.cls}`}>{st.label}</span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button onClick={() => handleViewDetails(scan)}
                          className="inline-flex items-center gap-2 rounded-lg border border-[#D4AF37]/30 px-3 py-2 text-xs font-medium text-[#D4AF37] transition hover:bg-[#D4AF37]/10">
                          View Details <ExternalLink size={13} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Details */}
      {selectedScan && (
        <div className={`${card} p-5`}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-[#D4AF37]">Scan Details</p>
              <h2 className="mt-2 text-lg font-bold text-white">Scan #{selectedScan.id}</h2>
              <p className="mt-1 text-sm text-zinc-500">
                {projectName(selectedScan.project_id)} · {selectedScan.scan_type}
              </p>
            </div>
            <button onClick={() => setSelectedScan(null)} className="rounded-lg p-2 text-zinc-400 hover:bg-white/5 hover:text-white" aria-label="Close">
              <X size={19} />
            </button>
          </div>

          {detailsLoading ? (
            <div className="flex min-h-28 items-center justify-center">
              <LoaderCircle size={22} className="animate-spin text-[#D4AF37]" />
            </div>
          ) : stats ? (
            <div className="mt-6 space-y-6">
              {suspicious && (
                <div className="flex items-start gap-3 rounded-lg border border-yellow-500/30 bg-yellow-500/10 px-4 py-3 text-sm text-yellow-200">
                  <Info size={18} className="mt-0.5 shrink-0" />
                  <p>
                    Scan {detailSeconds}s mein khatam hua aur 0 findings mili. Ho sakta hai repository mein scan
                    karne layak code na ho, ya koi scanner server par chala hi nahi. Pakka karne ke liye jaanbujh
                    kar kamzor code wali ek test repo scan karke dekho.
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  ["Total Findings", stats.total_findings],
                  ["Scan Status", getStatus(selectedScan.status).label],
                  ["Duration", formatDuration(detailSeconds)],
                  ["Completed At", formatDate(selectedScan.completed_at)],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-lg border border-white/10 bg-black/40 p-4">
                    <p className="text-xs text-zinc-500">{label}</p>
                    <p className="mt-2 text-xl font-bold text-white">{value}</p>
                  </div>
                ))}
              </div>

              <div>
                <div className="mb-4 flex items-center gap-2">
                  <ShieldAlert size={18} className="text-[#D4AF37]" />
                  <h3 className="font-bold text-white">Severity Breakdown</h3>
                </div>
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
                  {SEVERITY_ITEMS.map((it) => (
                    <div key={it.key} className="rounded-lg border border-white/10 bg-black/40 p-4">
                      <p className="text-xs text-zinc-500">{it.label}</p>
                      <p className={`mt-2 text-2xl font-black ${it.color}`}>{stats[it.key] ?? 0}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-4 flex items-center gap-2">
                  <Bug size={18} className="text-[#D4AF37]" />
                  <h3 className="font-bold text-white">Scanner Breakdown</h3>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {SCANNER_ITEMS.map((it) => (
                    <div key={it.key} className="rounded-lg border border-white/10 bg-black/40 p-4">
                      <p className="text-xs text-zinc-500">{it.label}</p>
                      <p className="mt-2 text-2xl font-black text-white">{stats[it.key] ?? 0}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="mt-5 text-sm text-zinc-500">Is scan ki statistics available nahi hain.</p>
          )}
        </div>
      )}
    </div>
  );
}
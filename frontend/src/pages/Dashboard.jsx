import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Plus, FolderGit2, ScanSearch, Bug, ShieldCheck,
  AlertTriangle, ChevronRight, Clock3, RefreshCw,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

// Risk score: 100 se shuru, severity ke hisaab se kam hota hai
function calcScore(s) {
  const penalty =
    (s.critical_findings || 0) * 15 +
    (s.high_findings || 0) * 8 +
    (s.medium_findings || 0) * 3 +
    (s.low_findings || 0) * 1;
  return Math.max(0, 100 - penalty);
}

function gradeOf(score) {
  if (score >= 90) return { g: "A", c: "text-emerald-400 border-emerald-500/40 bg-emerald-500/10" };
  if (score >= 75) return { g: "B", c: "text-lime-400 border-lime-500/40 bg-lime-500/10" };
  if (score >= 60) return { g: "C", c: "text-yellow-400 border-yellow-500/40 bg-yellow-500/10" };
  if (score >= 40) return { g: "D", c: "text-orange-400 border-orange-500/40 bg-orange-500/10" };
  return { g: "F", c: "text-red-400 border-red-500/40 bg-red-500/10" };
}

const SEV = [
  { key: "critical_findings", label: "Critical", bar: "bg-red-500" },
  { key: "high_findings", label: "High", bar: "bg-orange-500" },
  { key: "medium_findings", label: "Medium", bar: "bg-yellow-400" },
  { key: "low_findings", label: "Low", bar: "bg-emerald-500" },
];

const card = "rounded-2xl border border-white/10 bg-[#0D0D0D] p-5";

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [projects, setProjects] = useState([]);
  const [scans, setScans] = useState([]);
  const [stats, setStats] = useState({}); // scan_id -> statistics
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const [p, s] = await Promise.all([
        api.get("/projects/", { params: { skip: 0, limit: 100 } }),
        api.get("/scans/", { params: { skip: 0, limit: 100 } }),
      ]);
      const projList = Array.isArray(p.data) ? p.data : [];
      const scanList = Array.isArray(s.data) ? s.data : [];
      setProjects(projList);
      setScans(scanList);

      // Har project ka latest completed scan (backend newest-first deta hai)
      const latest = {};
      for (const sc of scanList) {
        if (sc.status === "completed" && !latest[sc.project_id]) latest[sc.project_id] = sc;
      }
      const targets = Object.values(latest).slice(0, 12);
      const results = await Promise.allSettled(
        targets.map((sc) => api.get(`/scans/${sc.id}/statistics`))
      );
      const map = {};
      results.forEach((r, i) => {
        if (r.status === "fulfilled") map[targets[i].id] = r.value.data;
      });
      setStats(map);
    } catch (err) {
      setError(err.response?.data?.detail || "Dashboard data load nahi ho paya. Refresh karo.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const rows = useMemo(() => {
    const latest = {};
    for (const sc of scans) {
      if (sc.status === "completed" && !latest[sc.project_id]) latest[sc.project_id] = sc;
    }
    return projects.map((p) => {
      const scan = latest[p.id];
      const st = scan ? stats[scan.id] : null;
      return { project: p, scan, st, score: st ? calcScore(st) : null };
    });
  }, [projects, scans, stats]);

  const scored = rows.filter((r) => r.score !== null);
  const avgScore = scored.length
    ? Math.round(scored.reduce((a, r) => a + r.score, 0) / scored.length)
    : null;

  const totals = useMemo(() => {
    const t = { critical_findings: 0, high_findings: 0, medium_findings: 0, low_findings: 0 };
    scored.forEach((r) => SEV.forEach((s) => (t[s.key] += r.st[s.key] || 0)));
    return t;
  }, [scored]);

  const totalFindings = SEV.reduce((a, s) => a + totals[s.key], 0);
  const worst = [...scored].sort((a, b) => a.score - b.score)[0];
  const completed = scans.filter((s) => s.status === "completed").length;
  const failed = scans.filter((s) => s.status === "failed").length;
  const name = (user?.full_name || user?.username || "there").split(" ")[0];
  const nameOf = (id) => projects.find((p) => p.id === id)?.name || `Project #${id}`;
  const overall = avgScore !== null ? gradeOf(avgScore) : null;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-white lg:text-3xl">Welcome back, {name}</h1>
          <p className="mt-1 text-sm text-zinc-500">Aapke projects ki security ka live summary.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={load} disabled={loading}
            className="flex items-center gap-2 rounded-full border border-zinc-800 px-4 py-2.5 text-sm text-zinc-300 hover:bg-white/5 disabled:opacity-50">
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
          <button onClick={() => navigate("/projects")}
            className="flex items-center gap-2 rounded-full bg-gradient-to-r from-[#F5D67B] to-[#D4AF37] px-5 py-2.5 text-sm font-black text-black">
            <Plus size={16} /> New Project
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>
      )}

      {/* Top cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className={card}>
          <FolderGit2 size={20} className="text-[#D4AF37]" />
          <p className="mt-4 text-3xl font-black">{projects.length}</p>
          <p className="text-sm text-zinc-500">Projects</p>
        </div>
        <div className={card}>
          <ScanSearch size={20} className="text-blue-400" />
          <p className="mt-4 text-3xl font-black">{scans.length}</p>
          <p className="text-sm text-zinc-500">
            Scans ({completed} done{failed ? `, ${failed} failed` : ""})
          </p>
        </div>
        <div className={card}>
          <Bug size={20} className="text-red-400" />
          <p className="mt-4 text-3xl font-black">{totalFindings}</p>
          <p className="text-sm text-zinc-500">Findings (latest scans)</p>
        </div>
        <div className={card}>
          <ShieldCheck size={20} className="text-emerald-400" />
          {overall ? (
            <p className="mt-4 text-3xl font-black">
              {avgScore}<span className="text-lg text-zinc-500">/100</span>
              <span className={`ml-2 rounded-md border px-2 py-0.5 align-middle text-sm ${overall.c}`}>{overall.g}</span>
            </p>
          ) : (
            <p className="mt-4 text-3xl font-black text-zinc-600">—</p>
          )}
          <p className="text-sm text-zinc-500">Security score</p>
        </div>
      </div>

      {/* Attention banner: sirf jab asli data ho */}
      {worst && worst.score < 75 && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-orange-500/30 bg-orange-500/5 p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 shrink-0 text-orange-400" size={22} />
            <div>
              <p className="font-bold text-white">
                {worst.project.name} ko sabse pehle dekho (score {worst.score}/100)
              </p>
              <p className="text-sm text-zinc-400">
                {worst.st.critical_findings} critical, {worst.st.high_findings} high findings mile.
              </p>
            </div>
          </div>
          <button onClick={() => navigate("/findings")}
            className="flex items-center gap-1 rounded-full bg-orange-400 px-5 py-2.5 text-sm font-black text-black">
            Findings dekho <ChevronRight size={16} />
          </button>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Severity breakdown */}
        <div className={`${card} lg:col-span-1`}>
          <h3 className="font-bold text-white">Severity breakdown</h3>
          <p className="text-xs text-zinc-500">Har project ke latest scan ka total</p>
          <div className="mt-5 space-y-4">
            {SEV.map((s) => {
              const v = totals[s.key];
              const pct = totalFindings ? Math.round((v / totalFindings) * 100) : 0;
              return (
                <div key={s.key}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="text-zinc-300">{s.label}</span>
                    <span className="font-bold text-white">{v}</span>
                  </div>
                  <div className="h-2 rounded-full bg-zinc-800">
                    <div className={`h-2 rounded-full ${s.bar}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-5 text-[11px] leading-relaxed text-zinc-600">
            Score = 100 − (Critical×15 + High×8 + Medium×3 + Low×1). Ye ek simple estimate hai, audit nahi.
          </p>
        </div>

        {/* Projects risk */}
        <div className={`${card} lg:col-span-2`}>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-bold text-white">Project risk</h3>
            <Link to="/projects" className="text-sm font-bold text-[#D4AF37]">Sab projects</Link>
          </div>

          {loading ? (
            <p className="text-sm text-zinc-500">Loading...</p>
          ) : rows.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#D4AF37]/30 p-8 text-center">
              <p className="font-bold text-white">Abhi koi project nahi</p>
              <p className="mt-1 text-sm text-zinc-500">GitHub repository add karo aur pehla scan chalao.</p>
              <button onClick={() => navigate("/projects")}
                className="mt-4 rounded-full bg-[#D4AF37] px-6 py-2.5 text-sm font-black text-black">
                + Add Project
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {rows.map(({ project, scan, st, score }) => {
                const gr = score !== null ? gradeOf(score) : null;
                return (
                  <div key={project.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/5 bg-black/40 p-4">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-white">{project.name}</p>
                      <p className="text-xs text-zinc-500">
                        {scan
                          ? `Last scan: ${new Date(scan.started_at).toLocaleDateString()} • ${st?.total_findings ?? 0} findings`
                          : "Abhi tak scan nahi hua"}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      {gr && (
                        <span className={`rounded-lg border px-3 py-1 text-sm font-black ${gr.c}`}>
                          {gr.g} · {score}
                        </span>
                      )}
                      <button onClick={() => navigate("/scans")}
                        className="rounded-lg border border-[#D4AF37]/40 px-3 py-1.5 text-xs font-bold text-[#D4AF37] hover:bg-[#D4AF37]/10">
                        {scan ? "Re-scan" : "Scan now"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent scans */}
      <div className={`${card} mb-8`}>
        <h3 className="mb-4 font-bold text-white">Recent scans</h3>
        {scans.length === 0 ? (
          <p className="text-sm text-zinc-500">Abhi koi scan nahi.</p>
        ) : (
          <div className="divide-y divide-white/5">
            {scans.slice(0, 5).map((sc) => (
              <div key={sc.id} className="flex items-center justify-between py-3 text-sm">
                <div className="flex items-center gap-3">
                  <Clock3 size={15} className="text-zinc-500" />
                  <span className="text-white">Scan #{sc.id}</span>
                  <span className="text-zinc-500">{nameOf(sc.project_id)}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="hidden text-xs text-zinc-500 sm:block">
                    {sc.started_at ? new Date(sc.started_at).toLocaleString() : ""}
                  </span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    sc.status === "completed" ? "bg-emerald-500/15 text-emerald-400"
                    : sc.status === "failed" ? "bg-red-500/15 text-red-400"
                    : "bg-blue-500/15 text-blue-400"}`}>
                    {sc.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
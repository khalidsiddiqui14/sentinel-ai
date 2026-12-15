import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  FolderGit2, GitBranch, Plus, Search, Pencil, Trash2, ExternalLink, X,
  RefreshCw, AlertCircle, ScanSearch, LoaderCircle,
} from "lucide-react";
import api from "../services/api";

const card = "rounded-2xl border border-[#D4AF37]/20 bg-[#0D0D0D]";
const inputCls =
  "w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-[#D4AF37]";

const GITHUB_URL = /^https:\/\/(www\.)?github\.com\/[A-Za-z0-9-]+\/[A-Za-z0-9._-]+\/?(\.git)?$/;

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

function errMsg(err) {
  const d = err?.response?.data?.detail;
  if (Array.isArray(d)) return d.map((x) => x.msg || JSON.stringify(x)).join(", ");
  if (typeof d === "string") return d;
  if (err?.response?.status === 404) return "Project nahi mila.";
  if (!err?.response) return "Server se connect nahi ho paya. 1 minute baad Refresh karo.";
  return "Project save nahi ho paya. Dobara try karo.";
}

function formatDate(v) {
  if (!v) return "—";
  const d = new Date(v);
  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [scans, setScans] = useState([]);
  const [stats, setStats] = useState({}); // scan_id -> statistics
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", repository_url: "" });

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchAll = useCallback(async () => {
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
      const targets = Object.values(latest).slice(0, 20);
      const results = await Promise.allSettled(
        targets.map((sc) => api.get(`/scans/${sc.id}/statistics`))
      );
      const map = {};
      results.forEach((r, i) => {
        if (r.status === "fulfilled") map[targets[i].id] = r.value.data;
      });
      setStats(map);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const latestScanOf = useMemo(() => {
    const m = {};
    for (const sc of scans) {
      if (sc.status === "completed" && !m[sc.project_id]) m[sc.project_id] = sc;
    }
    return m;
  }, [scans]);

  const resetForm = () => {
    setForm({ name: "", repository_url: "" });
    setEditing(null);
    setShowForm(false);
  };

  const openNew = () => {
    setEditing(null);
    setForm({ name: "", repository_url: "" });
    setShowForm(true);
    setError("");
    setMessage("");
  };

  const handleEdit = (project) => {
    setEditing(project);
    setForm({ name: project.name || "", repository_url: project.repository_url || "" });
    setShowForm(true);
    setError("");
    setMessage("");
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const name = form.name.trim();
    const url = form.repository_url.trim();

    if (!GITHUB_URL.test(url)) {
      setError("URL aisa hona chahiye: https://github.com/owner/repository (public GitHub repo).");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");
      const payload = { name, repository_url: url, description: `Security scan for ${name}` };
      if (editing) {
        await api.put(`/projects/${editing.id}`, payload);
        setMessage("Project update ho gaya.");
      } else {
        await api.post("/projects/", payload);
        setMessage("Project ban gaya. Ab Security Scans mein jaake scan chalao.");
      }
      resetForm();
      await fetchAll();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (project) => {
    const ok = window.confirm(
      `"${project.name}" delete karna hai? Iske saare scans aur findings bhi hat jayenge. Ye undo nahi hoga.`
    );
    if (!ok) return;
    try {
      setError("");
      setMessage("");
      await api.delete(`/projects/${project.id}`);
      setProjects((prev) => prev.filter((p) => p.id !== project.id));
      setScans((prev) => prev.filter((s) => s.project_id !== project.id));
      setMessage("Project delete ho gaya.");
    } catch (err) {
      setError(errMsg(err));
    }
  };

  const filtered = projects.filter((p) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      (p.name || "").toLowerCase().includes(q) ||
      (p.repository_url || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      {/* Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm font-bold text-[#D4AF37]">
            <FolderGit2 size={16} /> Project Management
          </div>
          <h1 className="mt-2 text-2xl font-black text-white sm:text-3xl">Projects</h1>
          <p className="mt-2 text-sm text-zinc-500">
            Apni public GitHub repositories jodo, scan chalao aur har project ka security score dekho.
          </p>
        </div>
        <button
          onClick={openNew}
          className="flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#F5D67B] to-[#D4AF37] px-5 py-3 text-sm font-black text-black transition hover:opacity-90"
        >
          <Plus size={18} /> Add Project
        </button>
      </div>

      {message && (
        <div className="flex items-center justify-between rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
          <span>{message}</span>
          <button onClick={() => setMessage("")} aria-label="Close"><X size={16} /></button>
        </div>
      )}

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          <div className="flex items-center gap-2"><AlertCircle size={17} className="shrink-0" />{error}</div>
          <button onClick={() => setError("")} aria-label="Close"><X size={16} /></button>
        </div>
      )}

      {/* Form */}
      {showForm && (
        <div className={`${card} p-6`}>
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white">{editing ? "Edit Project" : "Add New Project"}</h2>
              <p className="mt-1 text-sm text-zinc-500">Project ka naam aur public GitHub repository URL daalo.</p>
            </div>
            <button onClick={resetForm} className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/5 hover:text-white" aria-label="Close">
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-300">Project Name</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. My Backend Application"
                required
                maxLength={150}
                className={inputCls}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-300">GitHub Repository URL</label>
              <div className="flex items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-900 px-4 focus-within:border-[#D4AF37]">
                <GitBranch size={18} className="text-zinc-400" />
                <input
                  type="url"
                  name="repository_url"
                  value={form.repository_url}
                  onChange={handleChange}
                  placeholder="https://github.com/username/repository"
                  required
                  className="w-full bg-transparent py-3 text-sm text-white outline-none placeholder:text-zinc-600"
                />
              </div>
              <p className="mt-2 text-xs text-zinc-500">Sirf public github.com repositories. Private repo clone nahi hoga.</p>
            </div>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button type="button" onClick={resetForm}
                className="rounded-lg border border-zinc-800 px-5 py-2.5 text-sm font-medium text-zinc-300 transition hover:bg-white/5">
                Cancel
              </button>
              <button type="submit" disabled={saving}
                className="flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#F5D67B] to-[#D4AF37] px-5 py-2.5 text-sm font-black text-black transition hover:opacity-90 disabled:opacity-60">
                {saving && <LoaderCircle size={16} className="animate-spin" />}
                {saving ? "Saving..." : editing ? "Update Project" : "Create Project"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className={`${card} p-5`}>
          <div className="flex items-center justify-between">
            <p className="text-sm text-zinc-400">Total Projects</p>
            <FolderGit2 size={19} className="text-[#D4AF37]" />
          </div>
          <p className="mt-3 text-3xl font-black text-white">{projects.length}</p>
        </div>
        <div className={`${card} p-5`}>
          <div className="flex items-center justify-between">
            <p className="text-sm text-zinc-400">Scanned</p>
            <ScanSearch size={19} className="text-emerald-400" />
          </div>
          <p className="mt-3 text-3xl font-black text-white">{Object.keys(latestScanOf).length}</p>
        </div>
        <div className={`${card} p-5`}>
          <div className="flex items-center justify-between">
            <p className="text-sm text-zinc-400">Showing</p>
            <Search size={19} className="text-blue-400" />
          </div>
          <p className="mt-3 text-3xl font-black text-white">{filtered.length}</p>
        </div>
      </div>

      {/* Search */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex flex-1 items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-900 px-4">
          <Search size={18} className="text-zinc-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Project ya repository dhundo..."
            className="w-full bg-transparent py-3 text-sm text-white outline-none placeholder:text-zinc-500"
          />
        </div>
        <button onClick={fetchAll} disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-[#D4AF37]/30 px-4 py-3 text-sm text-zinc-200 transition hover:bg-[#D4AF37]/10 disabled:opacity-50">
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refresh
        </button>
      </div>

      {/* List */}
      {loading ? (
        <div className={`${card} flex min-h-52 items-center justify-center`}>
          <div className="text-center">
            <LoaderCircle size={25} className="mx-auto animate-spin text-[#D4AF37]" />
            <p className="mt-3 text-sm text-zinc-400">Loading projects...</p>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D4AF37]/30 px-6 py-16 text-center">
          <FolderGit2 size={42} className="mx-auto text-zinc-600" />
          <h3 className="mt-4 text-lg font-bold text-white">{search ? "Koi matching project nahi" : "Abhi koi project nahi"}</h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-zinc-500">
            {search ? "Dusra naam ya URL try karo." : "Apni pehli GitHub repository add karo aur security scan chalao."}
          </p>
          {!search && (
            <button onClick={openNew}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#F5D67B] to-[#D4AF37] px-5 py-2.5 text-sm font-black text-black">
              <Plus size={17} /> Add Your First Project
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {filtered.map((project) => {
            const scan = latestScanOf[project.id];
            const st = scan ? stats[scan.id] : null;
            const score = st ? calcScore(st) : null;
            const gr = score !== null ? gradeOf(score) : null;

            return (
              <div key={project.id} className={`${card} p-5 transition hover:border-[#D4AF37]/50`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="rounded-xl bg-[#D4AF37]/10 p-3">
                      <FolderGit2 size={23} className="text-[#D4AF37]" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate font-bold text-white">{project.name}</h3>
                      <p className="mt-1 text-xs text-zinc-500">Project #{project.id} · Added {formatDate(project.created_at)}</p>
                    </div>
                  </div>

                  {gr ? (
                    <span className={`shrink-0 rounded-lg border px-3 py-1 text-sm font-black ${gr.c}`} title="Latest scan ka score">
                      {gr.g} · {score}
                    </span>
                  ) : (
                    <span className="shrink-0 rounded-full border border-zinc-700 bg-zinc-800 px-3 py-1 text-xs font-medium text-zinc-400">
                      Not scanned
                    </span>
                  )}
                </div>

                <div className="mt-5 rounded-lg border border-white/10 bg-black/40 p-3">
                  <div className="flex items-center gap-2 text-xs text-zinc-500">
                    <GitBranch size={15} /> Repository
                  </div>
                  <a
                    href={project.repository_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 flex items-center gap-2 break-all text-sm text-[#D4AF37] transition hover:text-[#F5D67B]"
                  >
                    <span>{project.repository_url}</span>
                    <ExternalLink size={14} className="shrink-0" />
                  </a>
                </div>

                {st && (
                  <p className="mt-3 text-xs text-zinc-500">
                    Last scan: {st.total_findings} findings
                    {` (${st.critical_findings || 0} critical, ${st.high_findings || 0} high)`}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                  <Link
                    to="/scans"
                    className="flex items-center gap-2 rounded-lg bg-[#D4AF37]/15 px-3 py-2 text-xs font-bold text-[#D4AF37] transition hover:bg-[#D4AF37]/25"
                  >
                    <ScanSearch size={14} /> {scan ? "Re-scan" : "Scan now"}
                  </Link>
                  <button
                    onClick={() => handleEdit(project)}
                    className="flex items-center gap-2 rounded-lg border border-zinc-800 px-3 py-2 text-xs font-medium text-zinc-300 transition hover:border-[#D4AF37] hover:text-[#D4AF37]"
                  >
                    <Pencil size={14} /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(project)}
                    className="flex items-center gap-2 rounded-lg border border-zinc-800 px-3 py-2 text-xs font-medium text-zinc-300 transition hover:border-red-500 hover:text-red-400"
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users, FolderGit2, ScanSearch, Bug, Crown, RefreshCw, LoaderCircle,
  UserCheck, UserX, ShieldCheck, AlertCircle,
} from "lucide-react";
import api from "../services/api";

const card = "rounded-2xl border border-[#D4AF37]/20 bg-[#0D0D0D] p-5";

const SEVERITY = [
  { key: "critical_severity", label: "Critical", bar: "bg-red-500" },
  { key: "high_severity", label: "High", bar: "bg-orange-500" },
  { key: "medium_severity", label: "Medium", bar: "bg-yellow-400" },
  { key: "low_severity", label: "Low", bar: "bg-emerald-500" },
  { key: "unknown_severity", label: "Unknown", bar: "bg-zinc-500" },
];

const SCANNERS = [
  { key: "bandit_findings", label: "Bandit" },
  { key: "osv_findings", label: "OSV" },
  { key: "gitleaks_findings", label: "Gitleaks" },
];

function Stat({ label, value, icon: Icon, color, onClick, hint }) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag onClick={onClick} className={`${card} text-left ${onClick ? "transition hover:border-[#D4AF37]/60" : ""}`}>
      <div className="flex items-center justify-between">
        <p className="text-sm text-zinc-400">{label}</p>
        <Icon size={20} className={color} />
      </div>
      <p className="mt-3 text-3xl font-black text-white">{value ?? "—"}</p>
      {hint && <p className="mt-2 text-xs text-[#D4AF37]">{hint}</p>}
    </Tag>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await api.get("/dashboard/admin-summary");
      setData(res.data);
    } catch (err) {
      const d = err?.response?.data?.detail;
      setError(
        typeof d === "string"
          ? d
          : err?.response
          ? `Error ${err.response.status}`
          : "Server se connect nahi ho paya. 1 minute baad try karo."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const totalFindings = data?.total_findings || 0;

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 rounded-2xl border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-5 py-4">
          <Crown size={24} className="text-[#D4AF37]" />
          <div>
            <h1 className="text-xl font-black text-white">Admin Dashboard</h1>
            <p className="text-sm text-zinc-400">Poore platform ka overview (sabhi users ka data).</p>
          </div>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-[#D4AF37]/30 px-4 py-2.5 text-sm text-zinc-200 transition hover:bg-[#D4AF37]/10 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refresh
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {loading && !data ? (
        <div className="flex min-h-52 items-center justify-center">
          <LoaderCircle size={26} className="animate-spin text-[#D4AF37]" />
        </div>
      ) : (
        data && (
          <>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <Stat label="Total Users" value={data.total_users} icon={Users} color="text-[#D4AF37]"
                onClick={() => navigate("/admin/users")} hint="Manage Users →" />
              <Stat label="Active Users" value={data.active_users} icon={UserCheck} color="text-emerald-400" />
              <Stat label="Blocked Users" value={data.blocked_users} icon={UserX} color="text-red-400" />
              <Stat label="Admins" value={data.admin_users} icon={ShieldCheck} color="text-violet-400" />
            </div>

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <Stat label="Total Projects" value={data.total_projects} icon={FolderGit2} color="text-[#D4AF37]" />
              <Stat label="Total Scans" value={data.total_scans} icon={ScanSearch} color="text-blue-400" />
              <Stat label="Completed Scans" value={data.completed_scans} icon={ShieldCheck} color="text-emerald-400" />
              <Stat label="Failed Scans" value={data.failed_scans} icon={AlertCircle} color="text-red-400" />
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div className={card}>
                <h3 className="flex items-center gap-2 font-bold text-white">
                  <Bug size={18} className="text-[#D4AF37]" /> Findings by severity
                  <span className="ml-auto text-sm font-normal text-zinc-500">{totalFindings} total</span>
                </h3>
                <div className="mt-5 space-y-4">
                  {SEVERITY.map((s) => {
                    const v = data[s.key] || 0;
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
              </div>

              <div className={card}>
                <h3 className="font-bold text-white">Findings by scanner</h3>
                <div className="mt-5 grid grid-cols-3 gap-3">
                  {SCANNERS.map((s) => (
                    <div key={s.key} className="rounded-xl border border-white/10 bg-black/40 p-4 text-center">
                      <p className="text-xs text-zinc-500">{s.label}</p>
                      <p className="mt-2 text-2xl font-black text-white">{data[s.key] || 0}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-5 text-xs leading-relaxed text-zinc-600">
                  Ye numbers sabhi users ke combined hain. Kisi user ka personal data (code, findings ki detail)
                  admin panel mein nahi dikhaya jaata.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <button onClick={() => navigate("/admin/users")}
                className="rounded-2xl border border-[#D4AF37]/20 bg-[#0D0D0D] p-6 text-left transition hover:border-[#D4AF37]/60">
                <Users size={24} className="text-[#D4AF37]" />
                <h3 className="mt-3 font-bold text-white">Manage Users</h3>
                <p className="mt-1 text-sm text-zinc-500">Block / unblock karo, role badlo, users dhundo.</p>
              </button>
              <button onClick={() => navigate("/projects")}
                className="rounded-2xl border border-[#D4AF37]/20 bg-[#0D0D0D] p-6 text-left transition hover:border-[#D4AF37]/60">
                <FolderGit2 size={24} className="text-[#D4AF37]" />
                <h3 className="mt-3 font-bold text-white">Mere Projects</h3>
                <p className="mt-1 text-sm text-zinc-500">Apne (admin account ke) projects aur scans.</p>
              </button>
            </div>
          </>
        )
      )}
    </div>
  );
}
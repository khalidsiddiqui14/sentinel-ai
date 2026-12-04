import { useEffect, useState } from "react";
import { Users, FolderGit2, ScanSearch, ShieldAlert, Crown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

export default function AdminDashboard() {
  const [stats, setStats] = useState({ users: 0, projects: 0, scans: 0 });
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const [u, p, s] = await Promise.all([
          api.get("/users/"),
          api.get("/projects/?skip=0&limit=100"),
          api.get("/scans/?skip=0&limit=100"),
        ]);
        setStats({
          users: Array.isArray(u.data) ? u.data.length : u.data?.items?.length || 0,
          projects: Array.isArray(p.data) ? p.data.length : p.data?.items?.length || 0,
          scans: Array.isArray(s.data) ? s.data.length : s.data?.items?.length || 0,
        });
      } catch {}
    };
    load();
  }, []);

  return (
    <div className="space-y-7">
      <div className="flex items-center gap-3 rounded-xl border border-yellow-500/20 bg-yellow-500/10 p-4">
        <Crown size={22} className="text-yellow-400" />
        <div>
          <h1 className="text-xl font-bold text-white">Admin Dashboard</h1>
          <p className="text-sm text-slate-400">You have full control - Users, Projects, Scans, Everything.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-[#0a0a0a] p-5">
          <div className="flex justify-between"><p className="text-sm text-slate-400">Total Users</p><Users size={20} className="text-blue-400" /></div>
          <p className="mt-3 text-3xl font-bold text-white">{stats.users}</p>
          <button onClick={() => navigate("/admin/users")} className="mt-3 text-sm text-blue-400">Manage Users →</button>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#0a0a0a] p-5">
          <div className="flex justify-between"><p className="text-sm text-slate-400">Total Projects</p><FolderGit2 size={20} className="text-purple-400" /></div>
          <p className="mt-3 text-3xl font-bold text-white">{stats.projects}</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#0a0a0a] p-5">
          <div className="flex justify-between"><p className="text-sm text-slate-400">Total Scans</p><ScanSearch size={20} className="text-emerald-400" /></div>
          <p className="mt-3 text-3xl font-bold text-white">{stats.scans}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <button onClick={() => navigate("/admin/users")} className="rounded-xl border border-slate-800 bg-[#0a0a0a] p-6 text-left hover:border-blue-500">
          <Users size={24} className="text-blue-400" />
          <h3 className="mt-3 font-semibold text-white">Manage Users</h3>
          <p className="mt-1 text-sm text-slate-400">View, Block, Delete users. Make someone Admin.</p>
        </button>
        <button onClick={() => navigate("/projects")} className="rounded-xl border border-slate-800 bg-[#0a0a0a] p-6 text-left hover:border-purple-500">
          <ShieldAlert size={24} className="text-purple-400" />
          <h3 className="mt-3 font-semibold text-white">All Projects</h3>
          <p className="mt-1 text-sm text-slate-400">See all users projects and scans.</p>
        </button>
      </div>
    </div>
  );
}
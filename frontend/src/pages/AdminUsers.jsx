import { useEffect, useState } from "react";
import { Users, Trash2, Shield, RefreshCw, Ban } from "lucide-react";
import api from "../services/api";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      setLoading(true);
      const res = await api.get("/users/");
      setUsers(Array.isArray(res.data) ? res.data : res.data?.items || []);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white flex gap-2 items-center"><Users size={24} className="text-blue-400" /> Manage Users</h1>
          <p className="text-sm text-slate-400 mt-1">Only Admin can see this page.</p>
        </div>
        <button onClick={load} className="flex gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white"><RefreshCw size={16} /> Refresh</button>
      </div>

      {loading ? <p className="text-slate-400">Loading...</p> : users.length === 0 ? <p className="text-slate-400">No users found.</p> : (
        <div className="grid grid-cols-1 gap-4">
          {users.map((u) => (
            <div key={u.id} className="flex justify-between items-center rounded-xl border border-slate-800 bg-[#0a0a0a] p-4">
              <div>
                <p className="font-semibold text-white">{u.full_name || u.username} <span className={`ml-2 rounded-full px-2 py-0.5 text-xs ${u.role === "admin" ? "bg-yellow-500/10 text-yellow-400" : "bg-blue-500/10 text-blue-400"}`}>{u.role}</span></p>
                <p className="text-sm text-slate-400">{u.email} • ID: {u.id}</p>
              </div>
              <div className="flex gap-2">
                <span className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 flex gap-1 items-center"><Shield size={14} /> {u.role}</span>
                <span className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 flex gap-1 items-center"><Ban size={14} /> {u.is_active ? "Active" : "Blocked"}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
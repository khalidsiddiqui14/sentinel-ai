import { useEffect, useMemo, useState } from "react";
import { Users, Trash2, Shield, RefreshCw, Ban, CheckCircle, Search } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function errMsg(err) {
  const d = err.response?.data?.detail;
  if (typeof d === "string") return d;
  if (!err.response) return "Server se connect nahi ho paya. Thodi der baad try karo.";
  return `Error ${err.response.status}`;
}

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [query, setQuery] = useState("");

  const load = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await api.get("/users/?limit=200");
      setUsers(Array.isArray(res.data) ? res.data : res.data?.items || []);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.email?.toLowerCase().includes(q) ||
        u.username?.toLowerCase().includes(q) ||
        u.full_name?.toLowerCase().includes(q)
    );
  }, [users, query]);

  const update = async (u, payload, okText) => {
    try {
      setBusyId(u.id);
      setError("");
      setNotice("");
      const res = await api.patch(`/users/${u.id}`, payload);
      setUsers((list) => list.map((x) => (x.id === u.id ? res.data : x)));
      setNotice(okText);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusyId(null);
    }
  };

  const toggleBlock = (u) =>
    update(
      u,
      { is_active: !u.is_active },
      u.is_active ? `${u.email} block ho gaya.` : `${u.email} unblock ho gaya.`
    );

  const toggleRole = (u) => {
    const next = u.role === "admin" ? "user" : "admin";
    if (!window.confirm(`${u.email} ko "${next}" banana hai?`)) return;
    update(u, { role: next }, `${u.email} ab ${next} hai.`);
  };

  const remove = async (u) => {
    if (!window.confirm(`${u.email} ko permanently delete karna hai? Ye undo nahi hoga.`)) return;
    try {
      setBusyId(u.id);
      setError("");
      setNotice("");
      await api.delete(`/users/${u.id}`);
      setUsers((list) => list.filter((x) => x.id !== u.id));
      setNotice(`${u.email} delete ho gaya.`);
    } catch (err) {
      setError(
        errMsg(err) +
          " (Agar user ke projects/scans hain to delete ki jagah Block use karo.)"
      );
    } finally {
      setBusyId(null);
    }
  };

  const btn =
    "flex items-center gap-1 rounded-lg border px-3 py-2 text-xs transition disabled:opacity-40";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-white">
            <Users size={24} className="text-blue-400" /> Manage Users
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Only Admin can see this page. Total: {users.length}
          </p>
        </div>
        <button
          onClick={load}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-500"
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#0a0a0a] px-3">
        <Search size={16} className="text-slate-500" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Name, username ya email se dhundo"
          className="w-full bg-transparent py-2.5 text-sm text-white outline-none placeholder:text-slate-600"
        />
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          {notice}
        </div>
      )}

      {loading ? (
        <p className="text-slate-400">Loading...</p>
      ) : filtered.length === 0 ? (
        <p className="text-slate-400">No users found.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filtered.map((u) => {
            const isMe = me?.id === u.id;
            const busy = busyId === u.id;
            return (
              <div
                key={u.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#0a0a0a] p-4"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-white">
                    {u.full_name || u.username}
                    <span
                      className={`ml-2 rounded-full px-2 py-0.5 text-xs ${
                        u.role === "admin"
                          ? "bg-yellow-500/10 text-yellow-400"
                          : "bg-blue-500/10 text-blue-400"
                      }`}
                    >
                      {u.role}
                    </span>
                    {!u.is_active && (
                      <span className="ml-2 rounded-full bg-red-500/10 px-2 py-0.5 text-xs text-red-400">
                        blocked
                      </span>
                    )}
                    {isMe && <span className="ml-2 text-xs text-slate-500">(you)</span>}
                  </p>
                  <p className="truncate text-sm text-slate-400">
                    {u.email} • ID: {u.id}
                  </p>
                  <p className="text-xs text-slate-600">
                    Last login:{" "}
                    {u.last_login ? new Date(u.last_login).toLocaleString() : "never"}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    disabled={busy || isMe}
                    onClick={() => toggleRole(u)}
                    className={`${btn} border-slate-700 text-slate-300 hover:bg-white/5`}
                    title={isMe ? "Apna role nahi badal sakte" : "Role badlo"}
                  >
                    <Shield size={14} /> {u.role === "admin" ? "Make user" : "Make admin"}
                  </button>

                  <button
                    disabled={busy || isMe}
                    onClick={() => toggleBlock(u)}
                    className={`${btn} ${
                      u.is_active
                        ? "border-orange-500/40 text-orange-300 hover:bg-orange-500/10"
                        : "border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10"
                    }`}
                  >
                    {u.is_active ? <Ban size={14} /> : <CheckCircle size={14} />}
                    {u.is_active ? "Block" : "Unblock"}
                  </button>

                  <button
                    disabled={busy || isMe}
                    onClick={() => remove(u)}
                    className={`${btn} border-red-500/40 text-red-300 hover:bg-red-500/10`}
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
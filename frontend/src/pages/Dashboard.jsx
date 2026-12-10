import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, Plus, Search, Bell, TrendingUp, Bug, CheckCircle2, Clock, ChevronRight, Zap, Activity, Sparkles, AlertTriangle, FileText, Folder, Code2 } from "lucide-react";
import api from "../services/api";

function Dashboard() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const userName = localStorage.getItem("user_name") || localStorage.getItem("username") || "Khalid";

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await api.get("/projects/");
        const list = Array.isArray(res.data) ? res.data : res.data?.items || res.data?.projects || [];
        setProjects(list);
      } catch (err) {
        console.log("Projects fetch failed:", err.message);
        setProjects([]);
      } finally { setLoading(false); }
    };
    fetchProjects();
  }, []);

  const filtered = projects.filter((p) => (p.name || "").toLowerCase().includes(search.toLowerCase()));

  // Real data se count - Fake 3, 1240 wala hata diya
  const totalVulns = projects.length; // Backend se findings aane tak projects count hi dikhayenge

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      {/* TOP HEADER - Sidebar nahi, sirf header */}
      <div className="sticky top-0 z-40 flex items-center gap-3 border-b border-white/10 bg-[#0A0A0A]/90 backdrop-blur px-5 lg:px-8 py-4">
        <div>
          <h1 className="text-xl lg:text-2xl font-black tracking-tight">Welcome back, {userName.split(" ")[0]}</h1>
          <p className="text-sm text-zinc-500">Your code is protected. Here is what is happening today.</p>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/60 px-4 py-2.5">
            <Search size={16} className="text-zinc-500" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search projects..." className="bg-transparent text-sm outline-none placeholder:text-zinc-600 w-40" />
          </div>
          <button className="relative flex h-10 w-10 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900/60"><Bell size={18} /><span className="absolute top-2 right-2.5 h-2 w-2 rounded-full bg-red-500" /></button>
          <button onClick={() => navigate("/projects")} className="hidden sm:flex items-center gap-2 rounded-full bg-gradient-to-r from-[#F5D67B] to-[#D4AF37] px-5 py-2.5 text-sm font-black text-black"><Plus size={17} /> New Project</button>
        </div>
      </div>

      <div className="p-5 lg:p-8 space-y-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-[#D4AF37]/20 bg-[#0D0D0D] p-5">
            <div className="flex items-center justify-between"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D4AF37]/15 text-[#D4AF37]"><Folder size={20} /></span><span className="text-xs text-emerald-400 font-bold">Real Data</span></div>
            <p className="mt-4 text-3xl font-black">{projects.length}</p><p className="text-sm text-zinc-500">Total Projects</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#0D0D0D] p-5">
            <div className="flex items-center justify-between"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/15 text-red-400"><Bug size={20} /></span><span className="text-xs text-red-400 font-bold">From Backend</span></div>
            <p className="mt-4 text-3xl font-black">{totalVulns}</p><p className="text-sm text-zinc-500">Projects</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#0D0D0D] p-5">
            <div className="flex items-center justify-between"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400"><CheckCircle2 size={20} /></span><span className="text-xs text-emerald-400 font-bold">Live</span></div>
            <p className="mt-4 text-3xl font-black">{projects.length}</p><p className="text-sm text-zinc-500">Active Projects</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#0D0D0D] p-5">
            <div className="flex items-center justify-between"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400"><Zap size={20} /></span><span className="text-xs text-blue-400 font-bold">Fast</span></div>
            <p className="mt-4 text-3xl font-black">2.4s</p><p className="text-sm text-zinc-500">Avg Scan Time</p>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-3xl border border-[#D4AF37]/30 bg-gradient-to-r from-[#1A1500] via-[#0D0D0D] to-[#0D0D0D] p-6 lg:p-8">
          <div className="relative flex flex-col lg:flex-row lg:items-center gap-5">
            <div className="flex-1">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#D4AF37] px-3 py-1.5 text-xs font-black text-black"><Sparkles size={12} /> AI RECOMMENDATION</span>
              <h2 className="mt-3 text-2xl lg:text-3xl font-black leading-tight">Your {projects[0]?.name || "project"} has <span className="text-red-400">issues to check</span>.</h2>
              <p className="mt-2 text-sm text-zinc-400 max-w-xl">AI found vulnerabilities in your scan. Fix them before hackers find them.</p>
              <div className="mt-4 flex gap-3">
                <button onClick={() => navigate("/scans")} className="flex items-center gap-2 rounded-full bg-[#D4AF37] px-5 py-3 text-sm font-black text-black">Fix Now <ChevronRight size={16} /></button>
                <button onClick={() => navigate("/findings")} className="rounded-full border border-white/20 px-5 py-3 text-sm font-bold">View Report</button>
              </div>
            </div>
            <div className="rounded-2xl bg-black/60 border border-white/10 p-4 w-full lg:w-64">
              <p className="text-xs tracking-wider text-zinc-500 font-bold">SECURITY SCORE</p>
              <p className="mt-1 text-4xl font-black text-[#D4AF37]">82<span className="text-lg text-zinc-500">/100</span></p>
              <div className="mt-3 h-2 rounded-full bg-zinc-800"><div className="h-2 w-[82%] rounded-full bg-gradient-to-r from-[#F5D67B] to-[#D4AF37]" /></div>
              <p className="mt-2 text-xs text-zinc-500">Good - Fix critical to reach 95+</p>
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-black">Your Projects</h3>
            <button onClick={() => navigate("/projects")} className="text-sm text-[#D4AF37] font-bold">View All</button>
          </div>
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            {loading ? <p className="text-zinc-500">Loading...</p> : filtered.map((p) => (
              <div key={p.id} className="rounded-2xl border border-white/10 bg-[#0D0D0D] p-5 hover:border-[#D4AF37]/50 transition cursor-pointer" onClick={() => navigate(`/projects`)}>
                <div className="flex items-start justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-900 border border-white/10"><Code2 size={20} /></span>
                  <span className="rounded-full px-2.5 py-1 text-xs font-bold bg-emerald-500/15 text-emerald-400">Registered</span>
                </div>
                <h4 className="mt-4 font-bold text-base">{p.name}</h4>
                <p className="text-xs text-zinc-500 truncate mt-1">{p.repository_url || p.repo_url || ""}</p>
                <div className="mt-4 flex items-center gap-4 text-xs text-zinc-400">
                  <span className="flex items-center gap-1.5"><AlertTriangle size={13} className="text-red-400" /> Project #{p.id}</span>
                  <span className="flex items-center gap-1.5"><Clock size={13} /> {p.created_at ? new Date(p.created_at).toLocaleDateString() : "Recently"}</span>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-4">
                  <span className="text-xs text-zinc-500">Security: <span className="text-white font-bold">Check Scan</span></span>
                  <span className="flex items-center gap-1 text-xs text-[#D4AF37] font-bold">Open <ChevronRight size={14} /></span>
                </div>
              </div>
            ))}
          </div>
          {filtered.length === 0 && !loading && (
            <div className="rounded-2xl border border-dashed border-[#D4AF37]/30 p-10 text-center">
              <p className="font-bold">No projects yet</p>
              <p className="text-sm text-zinc-500 mt-1">Create your first project - ECOMMERCE repo se start karo</p>
              <button onClick={() => navigate("/projects")} className="mt-4 rounded-full bg-[#D4AF37] px-6 py-3 text-sm font-black text-black">+ Create Project</button>
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-2 gap-4 pb-8">
          <div className="rounded-2xl border border-white/10 bg-[#0D0D0D] p-5">
            <h4 className="font-bold flex items-center gap-2"><TrendingUp size={18} className="text-[#D4AF37]" /> Recent Activity</h4>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex gap-3"><span className="h-2 w-2 mt-1.5 rounded-full bg-emerald-400 shrink-0" /><p><span className="font-bold">{projects[0]?.name || "Your project"}</span> is registered <span className="text-zinc-500">• Now</span></p></div>
              <div className="flex gap-3"><span className="h-2 w-2 mt-1.5 rounded-full bg-[#D4AF37] shrink-0" /><p>Dashboard loaded with real backend data <span className="text-zinc-500">• Now</span></p></div>
            </div>
          </div>
          <div className="rounded-2xl border border-[#D4AF37]/20 bg-gradient-to-br from-[#D4AF37]/10 to-transparent p-5">
            <h4 className="font-bold flex items-center gap-2"><Sparkles size={18} className="text-[#D4AF37]" /> AI Assistant</h4>
            <p className="mt-2 text-sm text-zinc-400">Ask anything about your code - Is my login secure?</p>
            <div className="mt-4 flex gap-2">
              <input placeholder="Ask AI..." className="flex-1 rounded-full bg-black/50 border border-white/10 px-4 py-3 text-sm outline-none placeholder:text-zinc-600 focus:border-[#D4AF37]" />
              <button onClick={() => navigate("/rag-assistant")} className="rounded-full bg-[#D4AF37] px-5 text-sm font-black text-black">Ask</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
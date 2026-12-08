import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, Plus, Search, Bell, Crown, TrendingUp, Bug, CheckCircle2, Clock, ChevronRight, Zap, Activity, Sparkles, AlertTriangle, FileText, LogOut, Menu, X, Folder, Code2 } from "lucide-react";
import api from "../services/api";

function Dashboard() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const userName = localStorage.getItem("user_name") || "Khalid";
  const userEmail = localStorage.getItem("user_email") || "admin@sentinel.ai";

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await api.get("/projects");
        setProjects(res.data || []);
      } catch (err) {
        console.log("Projects fetch failed, showing demo:", err.message);
        setProjects([
          { id: 1, name: "ECOMMERCE", repo_url: "github.com/khalidsiddiqui14/ECOMMERCE", status: "Completed", vulns: 3, critical: 1, last_scan: "2 min ago" },
          { id: 2, name: "SentinelAI", repo_url: "github.com/khalidsiddiqui14/sentinel-ai", status: "Completed", vulns: 0, critical: 0, last_scan: "1 hour ago" },
          { id: 3, name: "Portfolio Website", repo_url: "github.com/khalidsiddiqui14/portfolio", status: "Scanning", vulns: 0, critical: 0, last_scan: "Scanning..." },
        ]);
      } finally { setLoading(false); }
    };
    fetchProjects();
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const filtered = projects.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  const menuItems = [
    { icon: Activity, label: "Dashboard", active: true, badge: null },
    { icon: Folder, label: "My Projects", active: false, badge: null },
    { icon: Bug, label: "Vulnerabilities", active: false, badge: "3" },
    { icon: Sparkles, label: "AI Assistant", active: false, badge: null },
    { icon: FileText, label: "Reports", active: false, badge: null },
  ];

  return (
    <div className="flex min-h-screen bg-[#0A0A0A] text-white">
      {/* SIDEBAR */}
      <div className={`fixed lg:static z-50 h-screen w- shrink-0 border-r border-[#D4AF37]/20 bg-[#0D0D0D] flex flex-col transition-transform ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="flex items-center justify-between p-5 border-b border-[#D4AF37]/10">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#F5D67B] via-[#D4AF37] to-[#8C6A00] text-black"><Shield size={22} /></div>
            <div>
              <p className="font-black tracking-wider leading-none">SENTINEL<span className="text-[#D4AF37]">AI</span></p>
              <p className="text- tracking-[0.3em] text-[#D4AF37]/70 mt-1">PREMIUM EDITION</p>
            </div>
          </div>
          <button className="lg:hidden" onClick={() => setSidebarOpen(false)}><X size={20} /></button>
        </div>

        <div className="p-4 space-y-1.5 flex-1 overflow-y-auto">
          <p className="px-3 py-2 text- tracking-[0.25em] text-zinc-600 font-bold">MENU</p>
          {menuItems.map((item) => (
            <button key={item.label} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${item.active ? "bg-gradient-to-r from-[#F5D67B] to-[#D4AF37] text-black font-bold" : "text-zinc-400 hover:bg-white/5 hover:text-white"}`}>
              <item.icon size={18} /> {item.label}
              {item.badge && <span className="ml-auto rounded-full bg-red-500 text-white px-2 py-0.5 text- font-bold">{item.badge}</span>}
            </button>
          ))}

          <p className="px-3 pt-5 pb-2 text- tracking-[0.25em] text-zinc-600 font-bold">PREMIUM</p>
          <div className="rounded-2xl border border-[#D4AF37]/30 bg-gradient-to-br from-[#D4AF37]/15 to-transparent p-4">
            <div className="flex items-center gap-2 text-[#F5D67B] font-bold text-sm"><Crown size={16} /> Premium Plan</div>
            <p className="mt-2 text- text-zinc-400 leading-relaxed">Unlimited scans, AI Auto-Fix & Priority Support.</p>
            <button className="mt-3 w-full rounded-lg bg-[#D4AF37] py-2.5 text-xs font-black text-black">UPGRADE NOW</button>
          </div>
        </div>

        <div className="p-4 border-t border-[#D4AF37]/10">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#F5D67B] to-[#8C6A00] text-black text-xs font-black">KS</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold truncate">{userName}</p>
              <p className="text- text-zinc-500 truncate">{userEmail}</p>
            </div>
            <button onClick={handleLogout} className="text-zinc-500 hover:text-red-400"><LogOut size={18} /></button>
          </div>
        </div>
      </div>

      {/* MAIN */}
      <div className="flex-1 min-w-0">
        <div className="sticky top-0 z-40 flex items-center gap-3 border-b border-white/10 bg-[#0A0A0A]/90 backdrop-blur px-5 lg:px-8 py-4">
          <button className="lg:hidden" onClick={() => setSidebarOpen(true)}><Menu size={22} /></button>
          <div>
            <h1 className="text-xl lg:text-2xl font-black tracking-tight">Welcome back, {userName.split(" ")[0]}</h1>
            <p className="text- text-zinc-500">Your code is protected. Here is what is happening today.</p>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/60 px-4 py-2.5">
              <Search size={16} className="text-zinc-500" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search projects..." className="bg-transparent text-sm outline-none placeholder:text-zinc-600 w-" />
            </div>
            <button className="relative flex h-10 w-10 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900/60"><Bell size={18} /><span className="absolute top-2 right-2.5 h-2 w-2 rounded-full bg-red-500" /></button>
            <button onClick={() => navigate("/projects/new")} className="hidden sm:flex items-center gap-2 rounded-full bg-gradient-to-r from-[#F5D67B] to-[#D4AF37] px-5 py-2.5 text-sm font-black text-black"><Plus size={17} /> New Project</button>
          </div>
        </div>

        <div className="p-5 lg:p-8 space-y-6 max-w- mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-[#D4AF37]/20 bg-[#0D0D0D] p-5">
              <div className="flex items-center justify-between"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D4AF37]/15 text-[#D4AF37]"><Folder size={20} /></span><span className="text- text-emerald-400 font-bold">+2 this week</span></div>
              <p className="mt-4 text-3xl font-black">{projects.length}</p><p className="text- text-zinc-500">Total Projects</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#0D0D0D] p-5">
              <div className="flex items-center justify-between"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/15 text-red-400"><Bug size={20} /></span><span className="text- text-red-400 font-bold">1 Critical</span></div>
              <p className="mt-4 text-3xl font-black">3</p><p className="text- text-zinc-500">Vulnerabilities</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#0D0D0D] p-5">
              <div className="flex items-center justify-between"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400"><CheckCircle2 size={20} /></span><span className="text- text-emerald-400 font-bold">99.9%</span></div>
              <p className="mt-4 text-3xl font-black">1,240+</p><p className="text- text-zinc-500">Issues Fixed</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#0D0D0D] p-5">
              <div className="flex items-center justify-between"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400"><Zap size={20} /></span><span className="text- text-blue-400 font-bold">Fast</span></div>
              <p className="mt-4 text-3xl font-black">2.4s</p><p className="text- text-zinc-500">Avg Scan Time</p>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-3xl border border-[#D4AF37]/30 bg-gradient-to-r from-[#1A1500] via-[#0D0D0D] to-[#0D0D0D] p-6 lg:p-8">
            <div className="relative flex flex-col lg:flex-row lg:items-center gap-5">
              <div className="flex-1">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#D4AF37] px-3 py-1.5 text- font-black text-black"><Sparkles size={12} /> AI RECOMMENDATION</span>
                <h2 className="mt-3 text-2xl lg:text-3xl font-black leading-tight">Your ECOMMERCE project has <span className="text-red-400">1 Critical</span> issue.</h2>
                <p className="mt-2 text-sm text-zinc-400 max-w-">AI found a SQL Injection vulnerability. Fix it in 1 click before hackers find it.</p>
                <div className="mt-4 flex gap-3">
                  <button className="flex items-center gap-2 rounded-full bg-[#D4AF37] px-5 py-3 text-sm font-black text-black">Fix Now <ChevronRight size={16} /></button>
                  <button className="rounded-full border border-white/20 px-5 py-3 text-sm font-bold">View Report</button>
                </div>
              </div>
              <div className="rounded-2xl bg-black/60 border border-white/10 p-4 w-full lg:w-">
                <p className="text- tracking-wider text-zinc-500 font-bold">SECURITY SCORE</p>
                <p className="mt-1 text-4xl font-black text-[#D4AF37]">82<span className="text-lg text-zinc-500">/100</span></p>
                <div className="mt-3 h-2 rounded-full bg-zinc-800"><div className="h-2 w-[82%] rounded-full bg-gradient-to-r from-[#F5D67B] to-[#D4AF37]" /></div>
                <p className="mt-2 text- text-zinc-500">Good - Fix 1 critical to reach 95+</p>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-black">Your Projects</h3>
              <button className="text-sm text-[#D4AF37] font-bold">View All</button>
            </div>
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
              {loading ? <p className="text-zinc-500">Loading...</p> : filtered.map((p) => (
                <div key={p.id} className="rounded-2xl border border-white/10 bg-[#0D0D0D] p-5 hover:border-[#D4AF37]/50 transition cursor-pointer" onClick={() => navigate(`/projects/${p.id}`)}>
                  <div className="flex items-start justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-900 border border-white/10"><Code2 size={20} /></span>
                    <span className={`rounded-full px-2.5 py-1 text- font-bold ${p.status === "Completed" ? "bg-emerald-500/15 text-emerald-400" : "bg-yellow-500/15 text-yellow-400"}`}>{p.status}</span>
                  </div>
                  <h4 className="mt-4 font-bold text-">{p.name}</h4>
                  <p className="text- text-zinc-500 truncate mt-1">{p.repo_url}</p>
                  <div className="mt-4 flex items-center gap-4 text- text-zinc-400">
                    <span className="flex items-center gap-1.5"><AlertTriangle size={13} className="text-red-400" /> {p.vulns} Vulns</span>
                    <span className="flex items-center gap-1.5"><Clock size={13} /> {p.last_scan}</span>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-4">
                    <span className="text- text-zinc-500">Security: <span className="text-white font-bold">{p.critical > 0 ? "82/100" : "98/100"}</span></span>
                    <span className="flex items-center gap-1 text- text-[#D4AF37] font-bold">Scan <ChevronRight size={14} /></span>
                  </div>
                </div>
              ))}
            </div>
            {filtered.length === 0 && !loading && (
              <div className="rounded-2xl border border-dashed border-[#D4AF37]/30 p-10 text-center">
                <p className="font-bold">No projects yet</p>
                <p className="text-sm text-zinc-500 mt-1">Create your first project - ECOMMERCE repo se start karo</p>
                <button onClick={() => navigate("/projects/new")} className="mt-4 rounded-full bg-[#D4AF37] px-6 py-3 text-sm font-black text-black">+ Create Project</button>
              </div>
            )}
          </div>

          <div className="grid lg:grid-cols-2 gap-4 pb-8">
            <div className="rounded-2xl border border-white/10 bg-[#0D0D0D] p-5">
              <h4 className="font-bold flex items-center gap-2"><TrendingUp size={18} className="text-[#D4AF37]" /> Recent Activity</h4>
              <div className="mt-4 space-y-3 text-sm">
                <div className="flex gap-3"><span className="h-2 w-2 mt-1.5 rounded-full bg-emerald-400 shrink-0" /><p><span className="font-bold">ECOMMERCE</span> scan completed - 3 issues found <span className="text-zinc-500">• 2 min ago</span></p></div>
                <div className="flex gap-3"><span className="h-2 w-2 mt-1.5 rounded-full bg-[#D4AF37] shrink-0" /><p><span className="font-bold">SentinelAI</span> scan completed - 0 issues, fully secure <span className="text-zinc-500">• 1 hr ago</span></p></div>
                <div className="flex gap-3"><span className="h-2 w-2 mt-1.5 rounded-full bg-blue-400 shrink-0" /><p>AI Assistant answered 12 questions <span className="text-zinc-500">• 3 hrs ago</span></p></div>
              </div>
            </div>
            <div className="rounded-2xl border border-[#D4AF37]/20 bg-gradient-to-br from-[#D4AF37]/10 to-transparent p-5">
              <h4 className="font-bold flex items-center gap-2"><Sparkles size={18} className="text-[#D4AF37]" /> AI Assistant</h4>
              <p className="mt-2 text-sm text-zinc-400">Ask anything about your code - Is my login secure?</p>
              <div className="mt-4 flex gap-2">
                <input placeholder="Ask AI..." className="flex-1 rounded-full bg-black/50 border border-white/10 px-4 py-3 text-sm outline-none placeholder:text-zinc-600 focus:border-[#D4AF37]" />
                <button className="rounded-full bg-[#D4AF37] px-5 text-sm font-black text-black">Ask</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
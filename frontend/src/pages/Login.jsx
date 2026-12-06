import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Shield, Mail, Lock, User, Sparkles, CheckCircle2, ArrowRight } from "lucide-react";
import api from "../services/api";

function getErrorMessage(err) {
  // Backend so raha hai - Render Free
  if (!err.response) {
    return "Backend is waking up (Render Free - 50 sec lagta hai). 1 min ruk ke dobara try karo.";
  }
  const detail = err.response?.data?.detail;
  if (!detail) return `Server Error ${err.response.status} - Try again.`;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) return detail.map((d) => `${d.loc ? d.loc.join(" > ") : ""}: ${d.msg}`).join(" | ");
  if (typeof detail === "object") return JSON.stringify(detail);
  return String(detail);
}

function Login() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true); setError(""); setSuccess("");
      if (mode === "login") {
        const res = await api.post("/auth/login", { email: form.email, password: form.password });
        const token = res.data.access_token || res.data.token;
        const role = res.data.role || "user";
        localStorage.setItem("access_token", token);
        localStorage.setItem("user_role", role);
        localStorage.setItem("user_email", form.email);
        localStorage.setItem("user_name", res.data.full_name || res.data.username || form.email);
        if (role === "admin") navigate("/admin"); else navigate("/");
      } else if (mode === "register") {
        // FIX: Sirf wahi bhej jo Backend mangta hai - extra 'name' mat bhej
        const username = form.name.replace(/\s+/g, "").toLowerCase() || "user";
        await api.post("/auth/register", {
          username: username,
          full_name: form.name,
          email: form.email,
          password: form.password,
        });
        setSuccess("Account created! Now login.");
        setForm({ name: "", email: form.email, password: "" });
        setMode("login");
      } else {
        await api.post("/auth/forgot-password", { email: form.email });
        setSuccess("Reset link sent to your email.");
      }
    } catch (err) {
      console.log("LOGIN ERROR:", err.response?.data || err.message);
      setError(getErrorMessage(err));
    } finally { setLoading(false); }
  };

  return (
    <div className="flex min-h-screen bg-black text-white overflow-hidden">
      {/* LEFT - IMPRESSIVE BRANDING */}
      <div className="relative hidden w-[54%] overflow-hidden lg:flex flex-col justify-between p-10 xl:p-12 bg-[#050810] border-r border-white/10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(59,130,246,0.4),transparent_50%),radial-gradient(circle_at_85%_85%,rgba(139,92,246,0.4),transparent_50%)]" />
        <div className="absolute inset-0 opacity-[0.12] bg-[linear-gradient(to_right,#ffffff12_1px,transparent_1px),linear-gradient(to_bottom,#ffffff12_1px,transparent_1px)] bg-[size:42px_42px]" />
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-black shadow-[0_0_50px_rgba(255,255,255,0.5)]"><Shield size={24} /></div>
            <div>
              <p className="text-xl font-bold tracking-tight">SentinelAI</p>
              <p className="text- tracking-[0.28em] text-zinc-400">AI SECURITY • RAG • LANGGRAPH</p>
            </div>
          </div>
          <span className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" /> System Live
          </span>
        </div>
        <div className="relative">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-zinc-300 backdrop-blur">
            <Sparkles size={13} className="text-yellow-400" /> #1 AI Security Platform • 2026
          </div>
          <h1 className="mt-6 text- xl:text- font-bold leading-[1.02] tracking-tight">
            Secure your code<br />
            <span className="bg-gradient-to-r from-blue-400 via-violet-400 to-cyan-300 bg-clip-text text-transparent">before hackers do.</span>
          </h1>
          <p className="mt-5 max-w- text- leading-relaxed text-zinc-400">
            Agentic AI scans, analyzes & fixes vulnerabilities automatically. Scan → Analyze → Fix - sab kuch ek jagah, bina manual review ke.
          </p>
          <div className="mt-8 space-y-3">
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.05] p-4 backdrop-blur">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400"><CheckCircle2 size={20} /></div>
              <div><p className="text-sm font-semibold">AI Security Analysis</p><p className="text-xs text-zinc-500">Deep scan with LLM agents - 2.4s me complete</p></div>
              <span className="ml-auto rounded-full bg-emerald-500/10 px-2 py-1 text- text-emerald-400">Active</span>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.05] p-4 backdrop-blur">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-500/15 text-blue-400"><CheckCircle2 size={20} /></div>
              <div><p className="text-sm font-semibold">RAG Security Assistant</p><p className="text-xs text-zinc-500">Apne code ke baare me kuch bhi pucho</p></div>
              <span className="ml-auto rounded-full bg-blue-500/10 px-2 py-1 text- text-blue-400">AI Chat</span>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.05] p-4 backdrop-blur">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-500/15 text-violet-400"><CheckCircle2 size={20} /></div>
              <div><p className="text-sm font-semibold">LangGraph Agent Reports</p><p className="text-xs text-zinc-500">Auto-generated fix reports with code</p></div>
              <span className="ml-auto rounded-full bg-violet-500/10 px-2 py-1 text- text-violet-400">Auto</span>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-white/10 bg-black/50 p-4 backdrop-blur"><p className="text-2xl font-bold">2.4s</p><p className="text- text-zinc-500">Avg Scan Time</p><div className="mt-2 h-1 rounded-full bg-zinc-800"><div className="h-1 w-[90%] rounded-full bg-blue-500" /></div></div>
            <div className="rounded-2xl border border-white/10 bg-black/50 p-4 backdrop-blur"><p className="text-2xl font-bold">1,240+</p><p className="text- text-zinc-500">Vulns Fixed</p><div className="mt-2 h-1 rounded-full bg-zinc-800"><div className="h-1 w-[75%] rounded-full bg-emerald-500" /></div></div>
            <div className="rounded-2xl border border-white/10 bg-black/50 p-4 backdrop-blur"><p className="text-2xl font-bold">99.9%</p><p className="text- text-zinc-500">Accuracy</p><div className="mt-2 h-1 rounded-full bg-zinc-800"><div className="h-1 w-[99%] rounded-full bg-violet-500" /></div></div>
          </div>
        </div>
        <div className="relative flex items-center gap-3">
          <div className="flex -space-x-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-black bg-zinc-700 text-xs font-bold">KS</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-black bg-zinc-600 text-xs font-bold">AD</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-black bg-zinc-500 text-xs font-bold">+2k</span>
          </div>
          <div><p className="text-sm">Loved by <span className="font-semibold text-white">2,000+ developers</span></p><p className="text-xs text-zinc-500">★★★★★ 4.9/5 rating • Trusted Worldwide</p></div>
        </div>
      </div>

      {/* RIGHT - FORM */}
      <div className="flex w-full items-center justify-center p-6 lg:w-[46%] bg-black">
        <div className="w-full max-w-">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-black"><Shield size={20} /></div>
            <span className="font-bold text-lg">SentinelAI</span>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 w-fit text-xs text-zinc-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" /> Secure Login • Encrypted • 256-bit SSL
          </div>
          <h2 className="mt-4 text- font-bold tracking-tight leading-none">{mode === "login" ? "Welcome back" : mode === "register" ? "Create account" : "Reset password"}</h2>
          <p className="mt-2 text-sm text-zinc-500">{mode === "login" ? "Sign in to access your security workspace." : mode === "register" ? "Start securing your code in 30 seconds - Free." : "Enter your email, we will send a reset link."}</p>
          <div className="mt-6 flex rounded-full bg-zinc-900 p-1 border border-white/10">
            <button onClick={() => { setMode("login"); setError(""); setSuccess(""); }} className={`flex-1 rounded-full py-2.5 text-sm font-medium transition ${mode === "login" ? "bg-white text-black shadow" : "text-zinc-400 hover:text-white"}`}>Sign In</button>
            <button onClick={() => { setMode("register"); setError(""); setSuccess(""); }} className={`flex-1 rounded-full py-2.5 text-sm font-medium transition ${mode === "register" ? "bg-white text-black shadow" : "text-zinc-400 hover:text-white"}`}>Create Account</button>
          </div>
          {error && <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
          {success && <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{success}</div>}
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === "register" && (
              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-300">Full Name</label>
                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-zinc-900/50 px-4 focus-within:border-white/40 focus-within:ring-2 focus-within:ring-white/10">
                  <User size={18} className="text-zinc-500 shrink-0" /><input name="name" value={form.name} onChange={handleChange} placeholder="Khalid Siddiqui" required className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-zinc-600" />
                </div>
              </div>
            )}
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-300">Email Address</label>
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-zinc-900/50 px-4 focus-within:border-white/40 focus-within:ring-2 focus-within:ring-white/10">
                <Mail size={18} className="text-zinc-500 shrink-0" /><input name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@company.com" required className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-zinc-600" />
              </div>
            </div>
            {mode !== "forgot" && (
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-medium text-zinc-300">Password</label>
                  {mode === "login" && <button type="button" onClick={() => setMode("forgot")} className="text-sm text-white underline underline-offset-4 decoration-zinc-700 hover:decoration-white">Forgot password?</button>}
                </div>
                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-zinc-900/50 px-4 focus-within:border-white/40 focus-within:ring-2 focus-within:ring-white/10">
                  <Lock size={18} className="text-zinc-500 shrink-0" /><input name="password" type={showPassword ? "text" : "password"} value={form.password} onChange={handleChange} placeholder="Enter your password" required className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-zinc-600" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-zinc-500 hover:text-white shrink-0">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
                </div>
                {mode === "register" && <div className="mt-2 flex items-center gap-2"><div className="h-1 flex-1 rounded-full bg-emerald-500" /><div className="h-1 flex-1 rounded-full bg-emerald-500" /><div className="h-1 flex-1 rounded-full bg-zinc-800" /><span className="text-xs text-zinc-500">Strong password</span></div>}
              </div>
            )}
            {mode === "login" && (
              <label className="flex items-center gap-2.5 text-sm text-zinc-400 cursor-pointer"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 rounded accent-white" /> Remember me for 30 days</label>
            )}
            <button type="submit" disabled={loading} className="group flex w-full items-center justify-center gap-2 rounded-xl bg-white py-3.5 text-sm font-semibold text-black hover:bg-zinc-200 hover:shadow-[0_0_30px_rgba(255,255,255,0.3)] disabled:opacity-60 transition">
              {loading ? "Please wait..." : mode === "login" ? "Continue to Dashboard" : mode === "register" ? "Create My Account" : "Send Reset Link"} {!loading && <ArrowRight size={16} className="group-hover:translate-x-1 transition" />}
            </button>
          </form>
          <div className="my-6 flex items-center gap-3"><div className="h-px flex-1 bg-white/10" /><span className="text- tracking-wider text-zinc-600">TRUSTED & SECURE</span><div className="h-px flex-1 bg-white/10" /></div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl border border-white/10 bg-white/[0.03] py-3"><p className="text-sm font-bold">256-bit</p><p className="text- text-zinc-500">Encryption</p></div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] py-3"><p className="text-sm font-bold">SOC 2</p><p className="text- text-zinc-500">Certified</p></div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] py-3"><p className="text-sm font-bold">24/7</p><p className="text- text-zinc-500">Protection</p></div>
          </div>
          <p className="mt-6 text-center text-xs text-zinc-600">By continuing, you agree to our <span className="text-zinc-300 underline">Terms</span> & <span className="text-zinc-300 underline">Privacy Policy</span>.</p>
          <div className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs text-zinc-400"><Sparkles size={14} className="text-yellow-400 shrink-0" /> Demo: admin@sentinel.ai / admin123 - Try Now</div>
        </div>
      </div>
    </div>
  );
}

export default Login;
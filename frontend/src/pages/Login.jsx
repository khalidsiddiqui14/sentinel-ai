import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Shield, Mail, Lock, User, Terminal, Zap, Activity, ChevronRight, Cpu, Bug, Fingerprint } from "lucide-react";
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

  const handleDemoLogin = () => {
    setForm({ name: "", email: "admin@sentinel.ai", password: "admin123" });
    setMode("login");
  };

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

  const passwordStrength = form.password.length >= 12 ? 3 : form.password.length >= 8 ? 2 : form.password.length > 0 ? 1 : 0;

  return (
    <div className="flex min-h-screen bg-[#020806] text-white overflow-hidden font-mono">
      {/* LEFT - CYBER NEON */}
      <div className="relative hidden w-[55%] overflow-hidden lg:flex flex-col justify-between p-10 xl:p-12 bg-[#020806] border-r border-emerald-500/20">
        {/* Grid + Glow */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(16,185,129,0.25),transparent_45%),radial-gradient(circle_at_85%_85%,rgba(34,211,238,0.25),transparent_45%)]" />
        <div className="absolute inset-0 opacity-[0.12] bg-[linear-gradient(to_right,#10b98122_1px,transparent_1px),linear-gradient(to_bottom,#10b98122_1px,transparent_1px)] bg-[size:36px_36px]" />
        <div className="absolute top-[20%] left-[10%] h-40 w-40 rounded-full bg-emerald-500/20 blur- animate-pulse" />
        <div className="absolute bottom-[15%] right-[10%] h-40 w-40 rounded-full bg-cyan-500/20 blur- animate-pulse" />

        {/* Top Bar */}
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400 text-black shadow-[0_0_40px_rgba(16,185,129,0.7)]"><Shield size={24} /></div>
            <div>
              <p className="text-xl font-black tracking-wider">SENTINEL<span className="text-emerald-400">AI</span></p>
              <p className="text- tracking-[0.3em] text-emerald-400/70">SECURE // SCAN // PROTECT</p>
            </div>
          </div>
          <span className="flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text- text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_10px_rgba(16,185,129,1)]" /> SYSTEM ONLINE
          </span>
        </div>

        {/* Hero */}
        <div className="relative">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/5 px-3 py-1.5 text-xs text-emerald-300">
            <Terminal size={13} /> root@sentinel:~$ ./scan --deep --ai
          </div>
          <h1 className="mt-6 text-5xl xl:text-6xl font-black leading-[1.02] tracking-tight">
            HACKERS<br />
            <span className="text-emerald-400 drop-shadow-[0_0_20px_rgba(16,185,129,0.6)]">STOP HERE.</span><br />
            <span className="text-2xl xl:text-3xl text-zinc-400 font-bold">We scan. We fix. We protect.</span>
          </h1>
          <p className="mt-4 max-w- text- leading-relaxed text-zinc-400 font-sans">
            AI-powered security engine that finds vulnerabilities before attackers do. Real-time threat detection, auto-fix & RAG assistant - all in one terminal.
          </p>

          {/* Terminal Card */}
          <div className="mt-7 rounded-xl border border-emerald-500/20 bg-black/70 overflow-hidden shadow-[0_0_40px_rgba(16,185,129,0.1)]">
            <div className="flex items-center gap-2 border-b border-emerald-500/10 bg-emerald-500/5 px-4 py-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
              <span className="h-2.5 w-2.5 rounded-full bg-yellow-500" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              <span className="ml-2 text- text-zinc-500">sentinel — zsh — 80×24</span>
              <span className="ml-auto text- text-emerald-400">● LIVE SCAN</span>
            </div>
            <div className="p-4 space-y-2 text- leading-relaxed">
              <p><span className="text-emerald-400">➜ ~</span> <span className="text-zinc-300">sentinel scan --repo github.com/khalidsiddiqui14/ECOMMERCE</span></p>
              <p className="text-zinc-500">[✓] Cloning repository... done</p>
              <p className="text-zinc-500">[✓] Bandit scan... 12 files checked</p>
              <p className="text-yellow-400">[!] 3 vulnerabilities found - 1 CRITICAL</p>
              <p><span className="text-emerald-400">➜ ~</span> <span className="text-zinc-300">sentinel fix --auto</span></p>
              <p className="text-emerald-400">[✓] All fixes applied in 2.4s</p>
              <p className="text-zinc-500">_ <span className="animate-pulse">▊</span></p>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-5 grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-emerald-500/20 bg-black/60 p-4"><p className="text-2xl font-black text-emerald-400">2.4s</p><p className="text- text-zinc-500">Avg Scan Time</p><div className="mt-2 h-1 rounded-full bg-zinc-800"><div className="h-1 w-[90%] rounded-full bg-emerald-400" /></div></div>
            <div className="rounded-xl border border-emerald-500/20 bg-black/60 p-4"><p className="text-2xl font-black text-cyan-400">1,240+</p><p className="text- text-zinc-500">Vulns Fixed</p><div className="mt-2 h-1 rounded-full bg-zinc-800"><div className="h-1 w-[75%] rounded-full bg-cyan-400" /></div></div>
            <div className="rounded-xl border border-emerald-500/20 bg-black/60 p-4"><p className="text-2xl font-black text-white">99.9%</p><p className="text- text-zinc-500">Accuracy</p><div className="mt-2 h-1 rounded-full bg-zinc-800"><div className="h-1 w-[99%] rounded-full bg-white" /></div></div>
          </div>
        </div>

        <div className="relative flex items-center gap-3 text- text-zinc-500">
          <span className="flex items-center gap-1.5"><Cpu size={13} className="text-emerald-400" /> LLM: llama3.2:3b</span>
          <span className="flex items-center gap-1.5"><Bug size={13} className="text-cyan-400" /> Engine: Bandit + OSV + Gitleaks</span>
          <span className="ml-auto flex items-center gap-1.5"><Fingerprint size={13} /> SOC 2 • 256-bit</span>
        </div>
      </div>

      {/* RIGHT - FORM - CYBER */}
      <div className="flex w-full items-center justify-center p-6 lg:w-[45%] bg-[#020806] relative">
        <div className="absolute inset-0 opacity-[0.06] bg-[linear-gradient(to_right,#10b98122_1px,transparent_1px),linear-gradient(to_bottom,#10b98122_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />
        <div className="w-full max-w- relative">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400 text-black"><Shield size={22} /></div>
            <span className="font-black text-xl">SENTINEL<span className="text-emerald-400">AI</span></span>
          </div>

          <div className="flex items-center gap-2 text- text-emerald-400 tracking-wider">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" /> SECURE ACCESS // ENCRYPTED
          </div>
          <h2 className="mt-3 text- font-black tracking-tight leading-none">{mode === "login" ? "Welcome back," : mode === "register" ? "Create account" : "Reset password"}</h2>
          <p className="mt-2 text- text-zinc-500 font-sans">{mode === "login" ? "Log in to access your security terminal." : mode === "register" ? "Join the defense. Start in 30 seconds - Free." : "Enter your email, we will send a reset link."}</p>

          {/* Tabs */}
          <div className="mt-6 flex rounded-lg bg-zinc-900/80 p-1 border border-emerald-500/20">
            <button onClick={() => { setMode("login"); setError(""); setSuccess(""); }} className={`flex-1 rounded-md py-2.5 text-sm font-bold transition ${mode === "login" ? "bg-emerald-400 text-black shadow-[0_0_20px_rgba(16,185,129,0.5)]" : "text-zinc-400 hover:text-white"}`}>SIGN IN</button>
            <button onClick={() => { setMode("register"); setError(""); setSuccess(""); }} className={`flex-1 rounded-md py-2.5 text-sm font-bold transition ${mode === "register" ? "bg-emerald-400 text-black shadow-[0_0_20px_rgba(16,185,129,0.5)]" : "text-zinc-400 hover:text-white"}`}>CREATE ACCOUNT</button>
          </div>

          {error && <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
          {success && <div className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{success}</div>}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === "register" && (
              <div>
                <label className="mb-2 block text- font-bold tracking-wider text-zinc-300">FULL NAME</label>
                <div className="flex items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-900/70 px-4 focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-400/20 focus-within:shadow-[0_0_20px_rgba(16,185,129,0.2)] transition">
                  <User size={17} className="text-emerald-400 shrink-0" /><input name="name" value={form.name} onChange={handleChange} placeholder="Khalid Siddiqui" required className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-zinc-600" />
                </div>
              </div>
            )}
            <div>
              <label className="mb-2 block text- font-bold tracking-wider text-zinc-300">EMAIL ADDRESS</label>
              <div className="flex items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-900/70 px-4 focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-400/20 transition">
                <Mail size={17} className="text-emerald-400 shrink-0" /><input name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@company.com" required className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-zinc-600" />
              </div>
            </div>
            {mode !== "forgot" && (
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text- font-bold tracking-wider text-zinc-300">PASSWORD</label>
                  {mode === "login" && <button type="button" onClick={() => setMode("forgot")} className="text- text-emerald-400 underline underline-offset-4">Forgot password?</button>}
                </div>
                <div className="flex items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-900/70 px-4 focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-400/20 transition">
                  <Lock size={17} className="text-emerald-400 shrink-0" /><input name="password" type={showPassword ? "text" : "password"} value={form.password} onChange={handleChange} placeholder="••••••••" required className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-zinc-600" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-zinc-500 hover:text-emerald-400 shrink-0">{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
                </div>
                {mode === "register" && form.password && (
                  <div className="mt-2.5 flex items-center gap-2">
                    <div className={`h-1 flex-1 rounded-full ${passwordStrength >= 1 ? "bg-red-500" : "bg-zinc-800"}`} />
                    <div className={`h-1 flex-1 rounded-full ${passwordStrength >= 2 ? "bg-yellow-400" : "bg-zinc-800"}`} />
                    <div className={`h-1 flex-1 rounded-full ${passwordStrength >= 3 ? "bg-emerald-400" : "bg-zinc-800"}`} />
                    <span className="text- text-zinc-500">{passwordStrength === 3 ? "STRONG" : passwordStrength === 2 ? "GOOD" : "WEAK"}</span>
                  </div>
                )}
              </div>
            )}
            {mode === "login" && (
              <label className="flex items-center gap-2.5 text- text-zinc-400 cursor-pointer"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 rounded accent-emerald-400" /> Remember me for 30 days</label>
            )}
            <button type="submit" disabled={loading} className="group flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-400 py-4 text- font-black tracking-wider text-black hover:bg-emerald-300 hover:shadow-[0_0_35px_rgba(16,185,129,0.5)] active:scale-[0.99] disabled:opacity-60 transition">
              {loading ? "PLEASE WAIT..." : mode === "login" ? "ACCESS TERMINAL" : mode === "register" ? "CREATE MY ACCOUNT" : "SEND RESET LINK"} {!loading && <ChevronRight size={17} className="group-hover:translate-x-1 transition" />}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3"><div className="h-px flex-1 bg-emerald-500/20" /><span className="text- tracking-[0.2em] text-zinc-600 font-bold">TRUSTED & SECURE</span><div className="h-px flex-1 bg-emerald-500/20" /></div>
          <div className="grid grid-cols-3 gap-2 text-center font-sans">
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 py-3"><p className="text-sm font-bold flex items-center justify-center gap-1"><Zap size={13} className="text-emerald-400" /> 256-bit</p><p className="text- text-zinc-500">Encryption</p></div>
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 py-3"><p className="text-sm font-bold flex items-center justify-center gap-1"><Shield size={13} className="text-emerald-400" /> SOC 2</p><p className="text- text-zinc-500">Certified</p></div>
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 py-3"><p className="text-sm font-bold flex items-center justify-center gap-1"><Activity size={13} className="text-emerald-400" /> 24/7</p><p className="text- text-zinc-500">Protection</p></div>
          </div>

          <p className="mt-5 text-center text- text-zinc-600 font-sans">By continuing, you agree to our <span className="text-zinc-300 underline">Terms</span> & <span className="text-zinc-300 underline">Privacy Policy</span>.</p>
          <button onClick={handleDemoLogin} className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/5 px-4 py-3.5 text-xs text-zinc-300 hover:bg-emerald-500/10 hover:border-emerald-500/40 transition"><Terminal size={14} className="text-emerald-400 shrink-0" /> Demo: admin@sentinel.ai / admin123 - Click to auto-fill</button>
          <p className="mt-4 text-center text- text-zinc-700 tracking-wider">SENTINELAI v1.0 • BUILD 2026 • MADE FOR DEVELOPERS</p>
        </div>
      </div>
    </div>
  );
}

export default Login;
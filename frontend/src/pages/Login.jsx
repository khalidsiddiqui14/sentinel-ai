import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Shield, Mail, Lock, User, ChevronRight, Sparkles, Crown, Gem, Star, TrendingUp, Award, LockKeyhole } from "lucide-react";
import api from "../services/api";

function getErrorMessage(err) {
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
    <div className="flex min-h-screen bg-[#0A0A0A] text-white overflow-hidden">
      {/* LEFT - LUXURY GOLD */}
      <div className="relative hidden w-[56%] overflow-hidden lg:flex flex-col justify-between p-10 xl:p-14 bg-[#0A0A0A] border-r border-[#D4AF37]/20">
        {/* Gold Glow */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(212,175,55,0.22),transparent_45%),radial-gradient(circle_at_80%_80%,rgba(212,175,55,0.12),transparent_45%)]" />
        <div className="absolute top-[10%] right-[10%] h- w- rounded-full bg-[#D4AF37]/10 blur-" />
        <div className="absolute bottom-[0%] left-[0%] h- w- rounded-full bg-[#D4AF37]/10 blur-" />

        {/* Top */}
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F5D67B] via-[#D4AF37] to-[#8C6A00] text-black shadow-[0_0_50px_rgba(212,175,55,0.5)]"><Shield size={26} /></div>
            <div>
              <p className="text- font-black tracking-[0.08em] leading-none">SENTINEL<span className="text-[#D4AF37]">AI</span></p>
              <p className="text- tracking-[0.35em] text-[#D4AF37]/80 mt-1">PREMIUM • SECURE • ELITE</p>
            </div>
          </div>
          <span className="flex items-center gap-2 rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-4 py-2 text- font-medium text-[#F5D67B]">
            <Crown size={13} /> PREMIUM EDITION
          </span>
        </div>

        {/* Hero */}
        <div className="relative">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/5 px-4 py-2 text-xs text-[#F5D67B]">
            <Sparkles size={13} /> ★ Rated #1 Security Platform • 2026
          </div>
          <h1 className="mt-7 text- xl:text- font-black leading-[0.95] tracking-tight">
            Secure your<br />
            <span className="bg-gradient-to-r from-[#F5D67B] via-[#D4AF37] to-[#B8962E] bg-clip-text text-transparent">code.</span><br />
            <span className="text-white">Protect your</span><br />
            <span className="bg-gradient-to-r from-[#F5D67B] via-[#D4AF37] to-[#B8962E] bg-clip-text text-transparent">empire.</span>
          </h1>
          <p className="mt-5 max-w- text- leading-relaxed text-zinc-400">
            The most premium AI security platform. Trusted by elite teams worldwide. Scan, fix & protect - with luxury experience.
          </p>

          {/* Premium Cards */}
          <div className="mt-8 grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-[#D4AF37]/20 bg-white/[0.03] backdrop-blur p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D4AF37]/15 text-[#D4AF37]"><TrendingUp size={20} /></div>
              <p className="mt-3 text-2xl font-black">2.4s</p>
              <p className="text- text-zinc-500 mt-0.5">Lightning Scan</p>
            </div>
            <div className="rounded-2xl border border-[#D4AF37]/20 bg-white/[0.03] backdrop-blur p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D4AF37]/15 text-[#D4AF37]"><Gem size={20} /></div>
              <p className="mt-3 text-2xl font-black">1,240+</p>
              <p className="text- text-zinc-500 mt-0.5">Vulns Fixed</p>
            </div>
            <div className="rounded-2xl border border-[#D4AF37]/20 bg-white/[0.03] backdrop-blur p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D4AF37]/15 text-[#D4AF37]"><Award size={20} /></div>
              <p className="mt-3 text-2xl font-black">99.9%</p>
              <p className="text- text-zinc-500 mt-0.5">Accuracy</p>
            </div>
          </div>

          {/* Testimonial */}
          <div className="mt-5 rounded-2xl border border-[#D4AF37]/20 bg-gradient-to-r from-[#D4AF37]/10 to-transparent p-5">
            <div className="flex gap-1 text-[#D4AF37] text-sm">★★★★★</div>
            <p className="mt-2 text- leading-relaxed text-zinc-300 italic">"The most premium security tool I have ever used. It feels like a luxury product, not just a tool."</p>
            <div className="mt-3 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#F5D67B] to-[#8C6A00] text-black text-xs font-black">KS</span>
              <div><p className="text- font-bold">Khalid Siddiqui</p><p className="text- text-zinc-500">Founder & CEO, SentinelAI</p></div>
              <span className="ml-auto rounded-full bg-[#D4AF37] text-black px-3 py-1 text- font-black">VERIFIED</span>
            </div>
          </div>
        </div>

        <div className="relative flex items-center gap-2 text- text-zinc-500">
          <Star size={13} className="text-[#D4AF37]" /> Trusted by 2,000+ Elite Developers • SOC 2 Certified • 256-bit Encryption
        </div>
      </div>

      {/* RIGHT - FORM - GOLD LUXURY */}
      <div className="flex w-full items-center justify-center p-6 lg:w-[44%] bg-[#0A0A0A] relative">
        <div className="w-full max-w- relative">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#F5D67B] to-[#8C6A00] text-black"><Shield size={22} /></div>
            <span className="font-black text-xl">SENTINEL<span className="text-[#D4AF37]">AI</span></span>
          </div>

          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#D4AF37]/15 text-[#D4AF37]"><LockKeyhole size={15} /></span>
            <span className="text- tracking-[0.25em] text-[#D4AF37] font-bold">SECURE • ENCRYPTED • PREMIUM</span>
          </div>
          <h2 className="mt-4 text- font-black tracking-tight leading-none">{mode === "login" ? "Welcome back," : mode === "register" ? "Join the Elite" : "Reset password"}</h2>
          <p className="mt-2 text- text-zinc-500">{mode === "login" ? "Sign in to your premium workspace." : mode === "register" ? "Create your elite account - Free for 30 days." : "Enter your email, we will send a reset link."}</p>

          {/* Tabs */}
          <div className="mt-7 flex rounded-full bg-zinc-900/80 p-1.5 border border-[#D4AF37]/20">
            <button onClick={() => { setMode("login"); setError(""); setSuccess(""); }} className={`flex-1 rounded-full py-3 text-sm font-bold transition ${mode === "login" ? "bg-gradient-to-r from-[#F5D67B] to-[#D4AF37] text-black shadow-[0_0_25px_rgba(212,175,55,0.4)]" : "text-zinc-400 hover:text-white"}`}>Sign In</button>
            <button onClick={() => { setMode("register"); setError(""); setSuccess(""); }} className={`flex-1 rounded-full py-3 text-sm font-bold transition ${mode === "register" ? "bg-gradient-to-r from-[#F5D67B] to-[#D4AF37] text-black shadow-[0_0_25px_rgba(212,175,55,0.4)]" : "text-zinc-400 hover:text-white"}`}>Create Account</button>
          </div>

          {error && <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
          {success && <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{success}</div>}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === "register" && (
              <div>
                <label className="mb-2 block text- font-bold tracking-wider text-zinc-300">FULL NAME</label>
                <div className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 focus-within:border-[#D4AF37] focus-within:ring-2 focus-within:ring-[#D4AF37]/20 focus-within:shadow-[0_0_25px_rgba(212,175,55,0.15)] transition">
                  <User size={17} className="text-[#D4AF37] shrink-0" /><input name="name" value={form.name} onChange={handleChange} placeholder="Khalid Siddiqui" required className="w-full bg-transparent py-4 text-sm outline-none placeholder:text-zinc-600" />
                </div>
              </div>
            )}
            <div>
              <label className="mb-2 block text- font-bold tracking-wider text-zinc-300">EMAIL ADDRESS</label>
              <div className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 focus-within:border-[#D4AF37] focus-within:ring-2 focus-within:ring-[#D4AF37]/20 transition">
                <Mail size={17} className="text-[#D4AF37] shrink-0" /><input name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@company.com" required className="w-full bg-transparent py-4 text-sm outline-none placeholder:text-zinc-600" />
              </div>
            </div>
            {mode !== "forgot" && (
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text- font-bold tracking-wider text-zinc-300">PASSWORD</label>
                  {mode === "login" && <button type="button" onClick={() => setMode("forgot")} className="text- text-[#D4AF37] underline underline-offset-4">Forgot password?</button>}
                </div>
                <div className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 focus-within:border-[#D4AF37] focus-within:ring-2 focus-within:ring-[#D4AF37]/20 transition">
                  <Lock size={17} className="text-[#D4AF37] shrink-0" /><input name="password" type={showPassword ? "text" : "password"} value={form.password} onChange={handleChange} placeholder="••••••••" required className="w-full bg-transparent py-4 text-sm outline-none placeholder:text-zinc-600" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-zinc-500 hover:text-[#D4AF37] shrink-0">{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
                </div>
                {mode === "register" && form.password && (
                  <div className="mt-2.5 flex items-center gap-2">
                    <div className={`h-1 flex-1 rounded-full ${passwordStrength >= 1 ? "bg-red-500" : "bg-zinc-800"}`} />
                    <div className={`h-1 flex-1 rounded-full ${passwordStrength >= 2 ? "bg-yellow-400" : "bg-zinc-800"}`} />
                    <div className={`h-1 flex-1 rounded-full ${passwordStrength >= 3 ? "bg-[#D4AF37]" : "bg-zinc-800"}`} />
                    <span className="text- text-zinc-500">{passwordStrength === 3 ? "STRONG" : passwordStrength === 2 ? "GOOD" : "WEAK"}</span>
                  </div>
                )}
              </div>
            )}
            {mode === "login" && (
              <label className="flex items-center gap-2.5 text- text-zinc-400 cursor-pointer"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 rounded accent-[#D4AF37]" /> Remember me for 30 days</label>
            )}
            <button type="submit" disabled={loading} className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F5D67B] via-[#D4AF37] to-[#B8962E] py-4 text- font-black tracking-wider text-black hover:shadow-[0_0_35px_rgba(212,175,55,0.5)] active:scale-[0.99] disabled:opacity-60 transition">
              {loading ? "PLEASE WAIT..." : mode === "login" ? "ENTER PREMIUM" : mode === "register" ? "CREATE ELITE ACCOUNT" : "SEND RESET LINK"} {!loading && <ChevronRight size={17} className="group-hover:translate-x-1 transition" />}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3"><div className="h-px flex-1 bg-[#D4AF37]/20" /><span className="text- tracking-[0.25em] text-zinc-600 font-bold">TRUSTED & SECURE</span><div className="h-px flex-1 bg-[#D4AF37]/20" /></div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl border border-[#D4AF37]/15 bg-white/[0.02] py-3.5"><p className="text-sm font-bold text-[#F5D67B]">256-bit</p><p className="text- text-zinc-500">Encryption</p></div>
            <div className="rounded-xl border border-[#D4AF37]/15 bg-white/[0.02] py-3.5"><p className="text-sm font-bold text-[#F5D67B]">SOC 2</p><p className="text- text-zinc-500">Certified</p></div>
            <div className="rounded-xl border border-[#D4AF37]/15 bg-white/[0.02] py-3.5"><p className="text-sm font-bold text-[#F5D67B]">24/7</p><p className="text- text-zinc-500">Protection</p></div>
          </div>

          <p className="mt-5 text-center text- text-zinc-600">By continuing, you agree to our <span className="text-zinc-300 underline">Terms</span> & <span className="text-zinc-300 underline">Privacy Policy</span>.</p>
          <button onClick={handleDemoLogin} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/25 bg-[#D4AF37]/5 px-4 py-3.5 text-xs text-zinc-300 hover:bg-[#D4AF37]/10 hover:border-[#D4AF37]/50 transition"><Crown size={14} className="text-[#D4AF37] shrink-0" /> Demo: admin@sentinel.ai / admin123 - Click to auto-fill</button>
          <p className="mt-4 text-center text- text-zinc-700 tracking-[0.2em]">SENTINELAI PREMIUM • v2.0 • LUXURY EDITION</p>
        </div>
      </div>
    </div>
  );
}

export default Login;
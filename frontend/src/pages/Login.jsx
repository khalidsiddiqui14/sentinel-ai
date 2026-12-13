import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Eye, EyeOff, Shield, Mail, Lock, User, Terminal,
  ChevronRight, Bug, KeyRound, PackageSearch,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function getErrorMessage(err) {
  if (!err.response) {
    return "Server abhi jag raha hai (Render Free mein ~50 sec lagte hain). 1 minute ruk ke dobara try karo.";
  }
  const detail = err.response?.data?.detail;
  if (!detail) return `Server error ${err.response.status}. Dobara try karo.`;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((d) => `${d.loc ? d.loc.slice(1).join(" > ") : ""}: ${d.msg}`)
      .join(" | ");
  }
  return JSON.stringify(detail);
}

// Email ke pehle hisse se username banao (min 3 characters)
function makeUsername(email) {
  let base = email.split("@")[0].toLowerCase().replace(/[^a-z0-9._-]/g, "");
  if (base.length < 3) base = (base + "user").slice(0, 8);
  return base.slice(0, 100);
}

function Login() {
  const navigate = useNavigate();
  const { login, token, loading: authLoading } = useAuth();

  const [mode, setMode] = useState("login"); // login | register | forgot
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  // Pehle se login hai to seedha dashboard
  useEffect(() => {
    if (token && !authLoading) navigate("/", { replace: true });
  }, [token, authLoading, navigate]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const switchMode = (m) => {
    setMode(m);
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (mode === "forgot") {
      setError("Forgot password abhi available nahi hai. Admin se contact karo.");
      return;
    }

    const email = form.email.trim().toLowerCase();

    try {
      setLoading(true);

      if (mode === "login") {
        const res = await api.post("/auth/login", { email, password: form.password });
        const accessToken = res.data.access_token;
        if (!accessToken) throw new Error("No token received");
        login(accessToken); // AuthContext token save karke /auth/me se user load karega
        navigate("/", { replace: true });
      } else {
        await api.post("/auth/register", {
          username: makeUsername(email),
          full_name: form.name.trim(),
          email,
          password: form.password,
        });
        setSuccess("Account ban gaya! Ab same email aur password se login karo.");
        setForm({ name: "", email, password: "" });
        setMode("login");
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const passwordStrength =
    form.password.length >= 12 ? 3 : form.password.length >= 8 ? 2 : form.password.length > 0 ? 1 : 0;

  const inputBox =
    "flex items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-900/70 px-4 transition focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-400/20";
  const labelCls = "mb-2 block text-[11px] font-bold tracking-wider text-zinc-300";

  return (
    <div className="flex min-h-screen overflow-hidden bg-[#020806] font-mono text-white">
      {/* LEFT PANEL */}
      <div className="relative hidden w-[55%] flex-col justify-between overflow-hidden border-r border-emerald-500/20 bg-[#020806] p-10 lg:flex xl:p-12">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(16,185,129,0.25),transparent_45%),radial-gradient(circle_at_85%_85%,rgba(34,211,238,0.25),transparent_45%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#10b98122_1px,transparent_1px),linear-gradient(to_bottom,#10b98122_1px,transparent_1px)] bg-[size:36px_36px] opacity-[0.12]" />

        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400 text-black shadow-[0_0_40px_rgba(16,185,129,0.7)]">
              <Shield size={24} />
            </div>
            <div>
              <p className="text-xl font-black tracking-wider">
                SENTINEL<span className="text-emerald-400">AI</span>
              </p>
              <p className="text-[10px] tracking-[0.3em] text-emerald-400/70">
                SCAN // ANALYZE // PROTECT
              </p>
            </div>
          </div>
        </div>

        <div className="relative">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/5 px-3 py-1.5 text-xs text-emerald-300">
            <Terminal size={13} /> sentinel scan --repo your-project
          </div>
          <h1 className="mt-6 text-5xl font-black leading-[1.02] tracking-tight xl:text-6xl">
            FIND BUGS<br />
            <span className="text-emerald-400 drop-shadow-[0_0_20px_rgba(16,185,129,0.6)]">
              BEFORE ATTACKERS.
            </span>
          </h1>
          <p className="mt-4 max-w-md font-sans text-sm leading-relaxed text-zinc-400">
            Apna GitHub repository scan karo: code ki vulnerabilities, purani risky
            dependencies aur leaked secrets, sab ek jagah.
          </p>

          <div className="mt-7 grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-emerald-500/20 bg-black/60 p-4">
              <Bug size={20} className="text-emerald-400" />
              <p className="mt-2 text-sm font-bold">Bandit</p>
              <p className="text-[11px] text-zinc-500">Python code security</p>
            </div>
            <div className="rounded-xl border border-emerald-500/20 bg-black/60 p-4">
              <PackageSearch size={20} className="text-cyan-400" />
              <p className="mt-2 text-sm font-bold">OSV</p>
              <p className="text-[11px] text-zinc-500">Dependency vulnerabilities</p>
            </div>
            <div className="rounded-xl border border-emerald-500/20 bg-black/60 p-4">
              <KeyRound size={20} className="text-yellow-400" />
              <p className="mt-2 text-sm font-bold">Gitleaks</p>
              <p className="text-[11px] text-zinc-500">Secret detection</p>
            </div>
          </div>
        </div>

        <p className="relative text-[11px] text-zinc-600">SENTINELAI</p>
      </div>

      {/* RIGHT PANEL */}
      <div className="relative flex w-full items-center justify-center bg-[#020806] p-6 lg:w-[45%]">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#10b98122_1px,transparent_1px),linear-gradient(to_bottom,#10b98122_1px,transparent_1px)] bg-[size:32px_32px] opacity-[0.06]" />

        <div className="relative w-full max-w-md">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400 text-black">
              <Shield size={22} />
            </div>
            <span className="text-xl font-black">
              SENTINEL<span className="text-emerald-400">AI</span>
            </span>
          </div>

          <h2 className="text-3xl font-black leading-none tracking-tight">
            {mode === "login" ? "Welcome back" : mode === "register" ? "Create account" : "Reset password"}
          </h2>
          <p className="mt-2 font-sans text-sm text-zinc-500">
            {mode === "login"
              ? "Apne account mein login karo."
              : mode === "register"
              ? "Free account banao, 30 second mein."
              : "Forgot password abhi available nahi hai."}
          </p>

          <div className="mt-6 flex rounded-lg border border-emerald-500/20 bg-zinc-900/80 p-1">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`flex-1 rounded-md py-2.5 text-sm font-bold transition ${
                mode === "login" ? "bg-emerald-400 text-black" : "text-zinc-400 hover:text-white"
              }`}
            >
              SIGN IN
            </button>
            <button
              type="button"
              onClick={() => switchMode("register")}
              className={`flex-1 rounded-md py-2.5 text-sm font-bold transition ${
                mode === "register" ? "bg-emerald-400 text-black" : "text-zinc-400 hover:text-white"
              }`}
            >
              CREATE ACCOUNT
            </button>
          </div>

          {error && (
            <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}
          {success && (
            <div className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === "register" && (
              <div>
                <label className={labelCls}>FULL NAME</label>
                <div className={inputBox}>
                  <User size={17} className="shrink-0 text-emerald-400" />
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Your full name"
                    autoComplete="name"
                    required
                    className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-zinc-600"
                  />
                </div>
              </div>
            )}

            <div>
              <label className={labelCls}>EMAIL ADDRESS</label>
              <div className={inputBox}>
                <Mail size={17} className="shrink-0 text-emerald-400" />
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@company.com"
                  autoComplete="email"
                  required
                  className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-zinc-600"
                />
              </div>
            </div>

            {mode !== "forgot" && (
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-[11px] font-bold tracking-wider text-zinc-300">PASSWORD</label>
                  {mode === "login" && (
                    <button
                      type="button"
                      onClick={() => switchMode("forgot")}
                      className="text-[11px] text-emerald-400 underline underline-offset-4"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className={inputBox}>
                  <Lock size={17} className="shrink-0 text-emerald-400" />
                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    minLength={mode === "register" ? 8 : undefined}
                    required
                    className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-zinc-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="shrink-0 text-zinc-500 hover:text-emerald-400"
                    aria-label="Show or hide password"
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>

                {mode === "register" && form.password && (
                  <div className="mt-2.5 flex items-center gap-2">
                    <div className={`h-1 flex-1 rounded-full ${passwordStrength >= 1 ? "bg-red-500" : "bg-zinc-800"}`} />
                    <div className={`h-1 flex-1 rounded-full ${passwordStrength >= 2 ? "bg-yellow-400" : "bg-zinc-800"}`} />
                    <div className={`h-1 flex-1 rounded-full ${passwordStrength >= 3 ? "bg-emerald-400" : "bg-zinc-800"}`} />
                    <span className="text-[11px] text-zinc-500">
                      {passwordStrength === 3 ? "STRONG" : passwordStrength === 2 ? "GOOD" : "WEAK (min 8)"}
                    </span>
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="group flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-400 py-4 text-sm font-black tracking-wider text-black transition hover:bg-emerald-300 disabled:opacity-60"
            >
              {loading
                ? "PLEASE WAIT..."
                : mode === "login"
                ? "LOGIN"
                : mode === "register"
                ? "CREATE MY ACCOUNT"
                : "BACK TO LOGIN"}
              {!loading && <ChevronRight size={17} className="transition group-hover:translate-x-1" />}
            </button>

            {mode === "forgot" && (
              <button
                type="button"
                onClick={() => switchMode("login")}
                className="w-full text-center text-xs text-zinc-400 underline"
              >
                Login pe wapas jao
              </button>
            )}
          </form>

          {loading && mode === "login" && (
            <p className="mt-3 text-center text-[11px] text-zinc-500">
              Pehli baar server jagne mein ~50 sec lag sakte hain...
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Login;
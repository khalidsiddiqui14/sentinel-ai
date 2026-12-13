import { useRef, useState } from "react";
import { Camera, Trash2, Save, KeyRound } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function errMsg(err) {
  const d = err.response?.data?.detail;
  if (typeof d === "string") return d;
  if (Array.isArray(d)) return d.map((x) => x.msg).join(" | ");
  if (!err.response) return "Server se connect nahi ho paya.";
  return `Error ${err.response.status}`;
}

// Image ko 256x256 JPEG mein badalta hai
function resizeImage(file, size = 256) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const s = Math.min(img.width, img.height);
      const sx = (img.width - s) / 2;
      const sy = (img.height - s) / 2;
      canvas.getContext("2d").drawImage(img, sx, sy, s, s, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => reject(new Error("Image padh nahi payi"));
    img.src = url;
  });
}

const input =
  "w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2.5 text-sm text-white outline-none focus:border-[#D4AF37]";
const card = "rounded-xl border border-[#D4AF37]/20 bg-[#0D0D0D] p-6";

export default function Profile() {
  const { user, setUser } = useAuth();
  const fileRef = useRef(null);

  const [fullName, setFullName] = useState(user?.full_name || "");
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [saving, setSaving] = useState(false);

  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwMsg, setPwMsg] = useState({ type: "", text: "" });
  const [pwSaving, setPwSaving] = useState(false);

  const showMsg = (type, text) => setMsg({ type, text });

  const saveProfile = async (payload) => {
    try {
      setSaving(true);
      setMsg({ type: "", text: "" });
      const { data } = await api.put("/users/me", payload);
      setUser(data);
      showMsg("ok", "Profile update ho gaya.");
    } catch (err) {
      showMsg("err", errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  const onPickImage = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return showMsg("err", "Sirf image file chuno.");
    try {
      const dataUrl = await resizeImage(file);
      await saveProfile({ avatar: dataUrl });
    } catch (err) {
      showMsg("err", err.message);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPwMsg({ type: "", text: "" });
    if (pw.next.length < 8) return setPwMsg({ type: "err", text: "Naya password kam se kam 8 characters ka ho." });
    if (pw.next !== pw.confirm) return setPwMsg({ type: "err", text: "Naya password aur confirm match nahi karte." });
    try {
      setPwSaving(true);
      await api.post("/users/me/password", {
        current_password: pw.current,
        new_password: pw.next,
      });
      setPw({ current: "", next: "", confirm: "" });
      setPwMsg({ type: "ok", text: "Password change ho gaya." });
    } catch (err) {
      setPwMsg({ type: "err", text: errMsg(err) });
    } finally {
      setPwSaving(false);
    }
  };

  const banner = (m) =>
    m.text && (
      <div className={`mt-4 rounded-lg border px-4 py-3 text-sm ${
        m.type === "ok"
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
          : "border-red-500/30 bg-red-500/10 text-red-300"
      }`}>
        {m.text}
      </div>
    );

  if (!user) return null;
  const initials = (user.full_name || user.username || "U").slice(0, 2).toUpperCase();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-3xl font-bold text-white">My Profile</h1>

      <div className={card}>
        <div className="flex items-center gap-5">
          {user.avatar ? (
            <img src={user.avatar} alt="Profile" className="h-24 w-24 rounded-full object-cover" />
          ) : (
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#D4AF37] text-3xl font-black text-black">
              {initials}
            </div>
          )}
          <div className="space-y-2">
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp"
              onChange={onPickImage} className="hidden" />
            <button onClick={() => fileRef.current?.click()} disabled={saving}
              className="flex items-center gap-2 rounded-lg border border-[#D4AF37]/40 px-4 py-2 text-sm text-[#D4AF37] hover:bg-[#D4AF37]/10 disabled:opacity-50">
              <Camera size={16} /> Change picture
            </button>
            {user.avatar && (
              <button onClick={() => saveProfile({ avatar: "" })} disabled={saving}
                className="flex items-center gap-2 text-xs text-zinc-400 hover:text-red-400">
                <Trash2 size={14} /> Remove picture
              </button>
            )}
          </div>
        </div>

        <div className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold tracking-wider text-zinc-400">FULL NAME</label>
            <input value={fullName} onChange={(e) => setFullName(e.target.value)} className={input} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold tracking-wider text-zinc-400">EMAIL</label>
              <input value={user.email} disabled className={`${input} opacity-60`} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold tracking-wider text-zinc-400">ROLE</label>
              <input value={user.role} disabled className={`${input} capitalize opacity-60`} />
            </div>
          </div>
          <button onClick={() => saveProfile({ full_name: fullName })} disabled={saving}
            className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#F5D67B] to-[#D4AF37] px-5 py-2.5 text-sm font-bold text-black disabled:opacity-50">
            <Save size={16} /> {saving ? "Saving..." : "Save changes"}
          </button>
        </div>
        {banner(msg)}
      </div>

      <form onSubmit={changePassword} className={card}>
        <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold text-white">
          <KeyRound size={20} className="text-[#D4AF37]" /> Change password
        </h2>
        <div className="space-y-3">
          <input type="password" placeholder="Current password" value={pw.current}
            onChange={(e) => setPw({ ...pw, current: e.target.value })} required className={input} autoComplete="current-password" />
          <input type="password" placeholder="New password (min 8)" value={pw.next}
            onChange={(e) => setPw({ ...pw, next: e.target.value })} required className={input} autoComplete="new-password" />
          <input type="password" placeholder="Confirm new password" value={pw.confirm}
            onChange={(e) => setPw({ ...pw, confirm: e.target.value })} required className={input} autoComplete="new-password" />
        </div>
        <button type="submit" disabled={pwSaving}
          className="mt-4 rounded-lg border border-[#D4AF37]/40 px-5 py-2.5 text-sm font-bold text-[#D4AF37] hover:bg-[#D4AF37]/10 disabled:opacity-50">
          {pwSaving ? "Updating..." : "Update password"}
        </button>
        {banner(pwMsg)}
      </form>
    </div>
  );
}
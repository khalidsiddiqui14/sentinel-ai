import { useState } from "react";
import { Link } from "react-router-dom";

const DEFAULTS = {
  llmProvider: "ollama",
  temperature: 0.7,
  chunkSize: 1000,
  chunkOverlap: 200,
  topK: 5,
  agentEnabled: true,
  autoScan: false,
};

function loadSettings() {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem("sentinel-settings") || "{}") };
  } catch {
    return DEFAULTS;
  }
}

const card = "rounded-xl border border-[#D4AF37]/20 bg-[#0D0D0D] p-5";
const input =
  "w-full rounded-lg border border-zinc-800 bg-zinc-900 p-2.5 text-sm text-white outline-none focus:border-[#D4AF37]";

export default function Settings() {
  const [settings, setSettings] = useState(loadSettings);
  const [saved, setSaved] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSaved(false);
    setSettings((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : type === "number" || type === "range" ? Number(value) : value,
    }));
  };

  const handleSave = () => {
    localStorage.setItem("sentinel-settings", JSON.stringify(settings));
    setSaved(true);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Settings</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Account ke liye <Link to="/profile" className="text-[#D4AF37] underline">My Profile</Link> kholo.
        </p>
      </div>

      <div className="rounded-lg border border-yellow-500/30 bg-yellow-500/10 px-4 py-3 text-sm text-yellow-200">
        Ye settings abhi sirf is browser mein save hoti hain. Backend ke AI/RAG par inka asar
        abhi nahi hota, ye aage jodna baaki hai.
      </div>

      <div className={card}>
        <h2 className="mb-4 text-xl font-semibold text-white">LLM</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm text-zinc-300">Provider</label>
            <select name="llmProvider" value={settings.llmProvider} onChange={handleChange} className={input}>
              <option value="ollama">Ollama (Local)</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm text-zinc-300">Temperature: {settings.temperature}</label>
            <input type="range" name="temperature" min="0" max="1" step="0.1"
              value={settings.temperature} onChange={handleChange} className="w-full" />
          </div>
        </div>
      </div>

      <div className={card}>
        <h2 className="mb-4 text-xl font-semibold text-white">RAG Pipeline</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            ["chunkSize", "Chunk Size"],
            ["chunkOverlap", "Chunk Overlap"],
            ["topK", "Top K Retrieval"],
          ].map(([name, label]) => (
            <div key={name}>
              <label className="mb-1 block text-sm text-zinc-300">{label}</label>
              <input type="number" name={name} value={settings[name]} onChange={handleChange} className={input} />
            </div>
          ))}
        </div>
      </div>

      <div className={card}>
        <h2 className="mb-4 text-xl font-semibold text-white">Agent</h2>
        <div className="space-y-3 text-sm text-zinc-300">
          <label className="flex cursor-pointer items-center gap-3">
            <input type="checkbox" name="agentEnabled" checked={settings.agentEnabled} onChange={handleChange} />
            Enable Agent Reports
          </label>
          <label className="flex cursor-pointer items-center gap-3">
            <input type="checkbox" name="autoScan" checked={settings.autoScan} onChange={handleChange} />
            Auto Scan on New Project
          </label>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button onClick={handleSave}
          className="rounded-lg bg-gradient-to-r from-[#F5D67B] to-[#D4AF37] px-6 py-2.5 font-bold text-black hover:opacity-90">
          Save Settings
        </button>
        {saved && <span className="text-sm text-emerald-400">Saved (is browser mein)</span>}
      </div>
    </div>
  );
}
import { useEffect, useState } from "react";
import { Brain, ShieldAlert, RefreshCw, AlertCircle, Sparkles, Search } from "lucide-react";
import api from "../services/api";

function AIAnalysis() {
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

  const fetchAnalyses = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await api.get("/ai/analyses", { params: { skip: 0, limit: 100 } });
      const list = Array.isArray(res.data) ? res.data : res.data?.items || res.data?.analyses || [];
      setAnalyses(list);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to load AI analysis. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalyses();
  }, []);

  const filtered = analyses.filter((item) => {
    const q = search.toLowerCase();
    return (
      (item.title || "").toLowerCase().includes(q) ||
      (item.summary || item.analysis || "").toLowerCase().includes(q) ||
      (item.severity || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm text-blue-400">
            <Brain size={16} />
            <span>AI Security Analysis</span>
          </div>
          <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">AI Analysis</h1>
          <p className="mt-2 text-sm text-slate-400">
            Understand security findings with explanations and recommendations from the AI model.
          </p>
        </div>
        <button
          onClick={fetchAnalyses}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      <div className="flex items-center gap-3 rounded-lg border border-slate-800 bg-[#111c2e] px-4">
        <Search size={18} className="text-slate-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search analysis..."
          className="w-full bg-transparent py-3 text-sm text-white outline-none placeholder:text-slate-500"
        />
      </div>

      {loading ? (
        <div className="flex min-h-52 items-center justify-center rounded-xl border border-slate-800 bg-[#111c2e]">
          <p className="text-sm text-slate-400">Loading AI analysis...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-700 bg-[#111c2e] px-6 py-16 text-center">
          <Sparkles size={42} className="mx-auto text-slate-600" />
          <h3 className="mt-4 text-lg font-semibold text-white">No AI analysis yet</h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
            Run a scan first, then AI will generate explanation and fix recommendations here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {filtered.map((item) => (
            <div key={item.id} className="rounded-xl border border-slate-800 bg-[#111c2e] p-5 hover:border-slate-600">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-purple-500/10 p-3">
                    <Brain size={22} className="text-purple-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">{item.title || `Analysis #${item.id}`}</h3>
                    <p className="mt-1 text-xs text-slate-500">{item.created_at ? new Date(item.created_at).toLocaleDateString() : ""}</p>
                  </div>
                </div>
                {item.severity && (
                  <span className="rounded-full bg-red-500/10 px-3 py-1 text-xs text-red-400">{item.severity}</span>
                )}
              </div>
              <p className="mt-4 line-clamp-3 text-sm text-slate-400">
                {item.summary || item.analysis || item.explanation || "No summary available."}
              </p>
              <button
                onClick={() => setSelected(item)}
                className="mt-4 text-sm font-medium text-blue-400 hover:text-blue-300"
              >
                View Full Analysis →
              </button>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setSelected(null)}>
            <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-700 bg-[#111c2e] p-6" onClick={(e) => e.stopPropagation()}> 
            <div className="flex items-start justify-between">
              <h2 className="text-lg font-semibold text-white">{selected.title || `Analysis #${selected.id}`}</h2>
              <button onClick={() => setSelected(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>
            <div className="mt-4 space-y-4 text-sm text-slate-300">
              <div>
                <p className="font-semibold text-white">Summary</p>
                <p className="mt-1">{selected.summary || "No summary"}</p>
              </div>
              <div>
                <p className="font-semibold text-white">AI Explanation</p>
                <p className="mt-1 whitespace-pre-wrap">{selected.analysis || selected.explanation || selected.recommendation || "No details"}</p>
              </div>
              {selected.recommendation && (
                <div>
                  <p className="font-semibold text-white">Recommendation</p>
                  <p className="mt-1">{selected.recommendation}</p>
                </div>
              )}
              {selected.impact && (
  <div>
    <p className="font-semibold text-white">Potential Impact</p>
    <p className="mt-1 whitespace-pre-wrap">{selected.impact}</p>
  </div>
)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AIAnalysis;
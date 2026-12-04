import { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, RefreshCw, AlertCircle, Bot, User, BookOpen, Sparkles } from "lucide-react";
import api from "../services/api";

const SUGGESTIONS = [
  "What is SQL injection and how to prevent it?",
  "Explain XSS attack with example",
  "What are OWASP Top 10 vulnerabilities?",
  "How to secure a JWT token?",
];

function RAGAssistant() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hi! I am SentinelAI RAG Assistant. Ask me anything about software security - SQL Injection, XSS, OWASP, JWT, secure coding, etc.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleAsk = async (e, customQuestion) => {
    if (e) e.preventDefault();
    const question = (customQuestion || input).trim();
    if (!question || loading) return;

    setError("");
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: question }]);
    setLoading(true);

    try {
      const res = await api.post("/rag/ask", { question: question });
      const answer = res.data?.answer || res.data?.response || res.data?.result || "No answer received.";
      const sources = res.data?.sources || res.data?.context || [];
      setMessages((prev) => [...prev, { role: "assistant", text: answer, sources }]);
    } catch (err) {
      const msg = err.response?.data?.detail || "Unable to get answer. Check if backend RAG is running.";
      setError(msg);
      setMessages((prev) => [...prev, { role: "assistant", text: "Sorry, I could not fetch answer. " + msg }]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setMessages([
      {
        role: "assistant",
        text: "Chat cleared. Ask me anything about software security!",
      },
    ]);
    setError("");
  };

  return (
    <div className="flex h-[calc(100vh-120px)] flex-col space-y-4">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm text-blue-400">
            <MessageSquare size={16} />
            <span>RAG + LLM</span>
          </div>
          <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">RAG Security Assistant</h1>
          <p className="mt-1 text-sm text-slate-400">
            Ask questions about software security using SentinelAI&apos;s knowledge base.
          </p>
        </div>
        <button
          onClick={handleClear}
          className="flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800"
        >
          <RefreshCw size={15} />
          Clear Chat
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => handleAsk(null, s)}
            className="rounded-full border border-slate-700 bg-[#111c2e] px-4 py-2 text-xs text-slate-300 hover:border-blue-500 hover:text-blue-400"
          >
            {s}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto rounded-xl border border-slate-800 bg-[#111c2e] p-5 space-y-4">
        {messages.map((m, i) => (
          <div key={i} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
            <div className={`shrink-0 rounded-full p-2 ${m.role === "user" ? "bg-blue-600" : "bg-purple-500/20"}`}>
              {m.role === "user" ? <User size={16} className="text-white" /> : <Bot size={16} className="text-purple-400" />}
            </div>
            <div className={`max-w-[80%] rounded-xl px-4 py-3 text-sm leading-relaxed ${m.role === "user" ? "bg-blue-600 text-white" : "bg-[#0b1120] text-slate-200 border border-slate-800"}`}>
              <p className="whitespace-pre-wrap">{m.text}</p>
              {m.sources && m.sources.length > 0 && (
                <div className="mt-3 border-t border-slate-700 pt-2">
                  <p className="flex items-center gap-1 text-xs text-slate-400"><BookOpen size={13} /> Sources:</p>
                  <ul className="mt-1 list-disc pl-4 text-xs text-slate-400">
                    {m.sources.slice(0, 3).map((src, idx) => (
                      <li key={idx}>{typeof src === "string" ? src : src.source || src.title || JSON.stringify(src).slice(0, 100)}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-3">
            <div className="rounded-full bg-purple-500/20 p-2"><Bot size={16} className="text-purple-400" /></div>
            <div className="rounded-xl border border-slate-800 bg-[#0b1120] px-4 py-3 text-sm text-slate-400 flex items-center gap-2">
              <RefreshCw size={14} className="animate-spin" /> Thinking...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleAsk} className="flex gap-3 rounded-xl border border-slate-800 bg-[#111c2e] p-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about SQL injection, XSS, OWASP..."
          className="flex-1 bg-transparent px-3 py-2 text-sm text-white outline-none placeholder:text-slate-500"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
        >
          <Send size={16} />
          Ask
        </button>
      </form>

      <p className="flex items-center gap-1 text-center text-xs text-slate-500 justify-center">
        <Sparkles size={13} /> Powered by RAG + LLM • Answers from SentinelAI knowledge base
      </p>
    </div>
  );
}

export default RAGAssistant;
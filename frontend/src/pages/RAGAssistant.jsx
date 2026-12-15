import { useEffect, useRef, useState } from "react";
import {
  MessageSquare, Send, RefreshCw, Bot, User, BookOpen, Sparkles, LoaderCircle, Trash2,
} from "lucide-react";
import api from "../services/api";

const STORAGE_KEY = "sentinel-rag-chat";

const SUGGESTIONS = [
  "Mere project ka sabse khatarnak bug kaunsa hai?",
  "Mere findings ko kis order mein fix karun?",
  "SQL injection kya hai aur kaise roke?",
  "JWT token ko secure kaise karein?",
  "Hardcoded secret mil jaye to kya karein?",
];

const WELCOME = {
  role: "assistant",
  text:
    "Hi! Main SentinelAI Assistant hoon. Security ke sawal pucho (SQL injection, XSS, JWT, secrets), " +
    "ya apne scan ke findings ke baare mein pucho, jaise \"mera sabse khatarnak bug kaunsa hai?\".",
};

function loadChat() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "null");
    if (Array.isArray(saved) && saved.length) return saved;
  } catch {
    /* ignore */
  }
  return [WELCOME];
}

function errText(err) {
  const d = err?.response?.data?.detail;
  if (typeof d === "string") return d;
  if (err?.code === "ECONNABORTED") return "Jawab aane mein bahut der lagi. Dobara try karo.";
  if (!err?.response) return "Server se connect nahi ho paya. 1 minute baad try karo.";
  return `Error ${err.response.status}. Dobara try karo.`;
}

function sourceLabel(src) {
  if (typeof src === "string") return src;
  const name = src?.source || src?.title || "";
  return String(name).split("/").pop() || "source";
}

export default function RAGAssistant() {
  const [messages, setMessages] = useState(loadChat);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-40)));
    } catch {
      /* ignore */
    }
  }, [messages, loading]);

  const ask = async (customQuestion) => {
    const question = (customQuestion ?? input).trim();
    if (question.length < 3 || loading) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: question }]);
    setLoading(true);

    try {
      const { data } = await api.post("/rag/ask", { question });
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data?.answer || "Koi jawab nahi mila.",
          sources: Array.isArray(data?.sources) ? data.sources : [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: "assistant", text: errText(err), isError: true }]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([WELCOME]);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-130px)] max-w-5xl flex-col gap-4">
      {/* Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm font-bold text-[#D4AF37]">
            <MessageSquare size={16} /> RAG + LLM
          </div>
          <h1 className="mt-2 text-2xl font-black text-white sm:text-3xl">Security Assistant</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Security knowledge base aur tumhare apne scan findings se jawab.
          </p>
        </div>
        <button
          onClick={clearChat}
          className="flex items-center justify-center gap-2 rounded-lg border border-[#D4AF37]/30 px-4 py-2.5 text-sm text-zinc-200 transition hover:bg-[#D4AF37]/10"
        >
          <Trash2 size={15} /> Clear Chat
        </button>
      </div>

      {/* Suggestions */}
      <div className="flex flex-wrap gap-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => ask(s)}
            disabled={loading}
            className="rounded-full border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs text-zinc-300 transition hover:border-[#D4AF37] hover:text-[#D4AF37] disabled:opacity-50"
          >
            {s}
          </button>
        ))}
      </div>

      {/* Chat */}
      <div className="flex-1 space-y-4 overflow-y-auto rounded-2xl border border-[#D4AF37]/20 bg-[#0D0D0D] p-5">
        {messages.map((m, i) => {
          const isUser = m.role === "user";
          return (
            <div key={i} className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
              <div className={`h-9 w-9 shrink-0 rounded-full p-2 ${isUser ? "bg-[#D4AF37]" : "bg-zinc-800"}`}>
                {isUser ? <User size={20} className="text-black" /> : <Bot size={20} className="text-[#D4AF37]" />}
              </div>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  isUser
                    ? "bg-gradient-to-r from-[#F5D67B] to-[#D4AF37] font-medium text-black"
                    : m.isError
                    ? "border border-red-500/30 bg-red-500/10 text-red-300"
                    : "border border-white/10 bg-black/50 text-zinc-200"
                }`}
              >
                <p className="whitespace-pre-wrap">{m.text}</p>
                {m.sources?.length > 0 && (
                  <div className="mt-3 border-t border-white/10 pt-2">
                    <p className="flex items-center gap-1 text-xs text-zinc-500">
                      <BookOpen size={13} /> Sources
                    </p>
                    <div className="mt-1 flex flex-wrap gap-2">
                      {m.sources.slice(0, 4).map((src, idx) => (
                        <span key={idx} className="rounded-md bg-zinc-800 px-2 py-0.5 text-xs text-zinc-300">
                          {sourceLabel(src)}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex gap-3">
            <div className="h-9 w-9 shrink-0 rounded-full bg-zinc-800 p-2">
              <Bot size={20} className="text-[#D4AF37]" />
            </div>
            <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-zinc-400">
              <LoaderCircle size={14} className="animate-spin" /> Soch raha hoon...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask();
        }}
        className="flex gap-3 rounded-2xl border border-[#D4AF37]/20 bg-[#0D0D0D] p-3"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={2000}
          placeholder="Security ya apne findings ke baare mein pucho..."
          className="flex-1 bg-transparent px-3 py-2 text-sm text-white outline-none placeholder:text-zinc-500"
        />
        <button
          type="submit"
          disabled={loading || input.trim().length < 3}
          className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#F5D67B] to-[#D4AF37] px-5 py-2.5 text-sm font-black text-black transition hover:opacity-90 disabled:opacity-50"
        >
          {loading ? <RefreshCw size={16} className="animate-spin" /> : <Send size={16} />}
          Ask
        </button>
      </form>

      <p className="flex items-center justify-center gap-1 text-center text-xs text-zinc-600">
        <Sparkles size={13} /> AI ke jawab galat ho sakte hain. Zaroori cheezein khud verify karo.
      </p>
    </div>
  );
}
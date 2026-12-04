import { useState } from "react";

export default function Settings() {
  const [settings, setSettings] = useState({
    llmProvider: "openai",
    model: "gpt-4o-mini",
    temperature: 0.7,
    chunkSize: 1000,
    chunkOverlap: 200,
    topK: 5,
    agentEnabled: true,
    autoScan: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSave = () => {
    localStorage.setItem("sentinel-settings", JSON.stringify(settings));
    alert("Settings saved successfully!");
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-gray-500 mt-1">Configure LLM, RAG Pipeline & LangGraph Agent</p>
      </div>

      {/* LLM Settings */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow border">
        <h2 className="text-xl font-semibold mb-4">LLM Configuration</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">LLM Provider</label>
            <select
              name="llmProvider"
              value={settings.llmProvider}
              onChange={handleChange}
              className="w-full border rounded-lg p-2.5 bg-transparent"
            >
              <option value="openai">OpenAI</option>
              <option value="groq">Groq</option>
              <option value="gemini">Gemini</option>
              <option value="ollama">Ollama (Local)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Model</label>
            <select
              name="model"
              value={settings.model}
              onChange={handleChange}
              className="w-full border rounded-lg p-2.5 bg-transparent"
            >
              <option value="gpt-4o-mini">gpt-4o-mini</option>
              <option value="gpt-4o">gpt-4o</option>
              <option value="llama-3.3-70b-versatile">llama-3.3-70b-versatile</option>
              <option value="gemini-1.5-flash">gemini-1.5-flash</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-1">
              Temperature: {settings.temperature}
            </label>
            <input
              type="range"
              name="temperature"
              min="0"
              max="1"
              step="0.1"
              value={settings.temperature}
              onChange={handleChange}
              className="w-full"
            />
          </div>
        </div>
      </div>

      {/* RAG Settings */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow border">
        <h2 className="text-xl font-semibold mb-4">RAG Pipeline</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Chunk Size</label>
            <input
              type="number"
              name="chunkSize"
              value={settings.chunkSize}
              onChange={handleChange}
              className="w-full border rounded-lg p-2.5 bg-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Chunk Overlap</label>
            <input
              type="number"
              name="chunkOverlap"
              value={settings.chunkOverlap}
              onChange={handleChange}
              className="w-full border rounded-lg p-2.5 bg-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Top K Retrieval</label>
            <input
              type="number"
              name="topK"
              value={settings.topK}
              onChange={handleChange}
              className="w-full border rounded-lg p-2.5 bg-transparent"
            />
          </div>
        </div>
      </div>

      {/* LangGraph Agent */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow border">
        <h2 className="text-xl font-semibold mb-4">LangGraph Agent</h2>
        <div className="space-y-3">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              name="agentEnabled"
              checked={settings.agentEnabled}
              onChange={handleChange}
              className="w-4 h-4"
            />
            Enable LangGraph Agent Reports
          </label>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              name="autoScan"
              checked={settings.autoScan}
              onChange={handleChange}
              className="w-4 h-4"
            />
            Auto Scan on New Project
          </label>
        </div>
      </div>

      <button
        onClick={handleSave}
        className="bg-black text-white px-6 py-2.5 rounded-lg hover:opacity-90 font-medium"
      >
        Save Settings
      </button>
    </div>
  );
}
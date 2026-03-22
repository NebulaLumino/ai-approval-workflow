"use client";

import { useState } from "react";

const REQUEST_TYPES = ["PTO / Leave Request", "Expense Reimbursement", "Purchase Request", "Access Request", "Budget Approval", "Contract Approval", "Policy Exception"];
const SLA_OPTIONS = ["1 business day", "2 business days", "3 business days", "5 business days", "1 week", "2 weeks"];

function renderMarkdown(text: string) {
  return text.split("\n").map((line, i) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("### ")) return <h3 key={i} className="text-lg font-bold text-white mt-6 mb-2">{trimmed.replace("### ","")}</h3>;
    if (trimmed.startsWith("## ")) return <h2 key={i} className="text-xl font-bold text-amber-300 mt-7 mb-3">{trimmed.replace("## ","")}</h2>;
    if (trimmed.startsWith("# ")) return <h1 key={i} className="text-2xl font-bold text-white mt-6 mb-4">{trimmed.replace("# ","")}</h1>;
    if (trimmed.startsWith("- ")) return <li key={i} className="text-slate-300 text-sm ml-4 mb-1 list-disc">{trimmed.replace("- ","")}</li>;
    if (/^\d+\.\s/.test(trimmed)) return <li key={i} className="text-slate-300 text-sm ml-4 mb-1">{trimmed.replace(/^\d+\.\s/,"")}</li>;
    if (trimmed.startsWith("```")) return <div key={i} className="bg-slate-800 rounded p-3 my-2 text-xs text-green-400 font-mono overflow-x-auto whitespace-pre">{trimmed}</div>;
    if (trimmed === "") return <div key={i} className="h-2" />;
    return <p key={i} className="text-slate-300 text-sm leading-relaxed mb-1">{trimmed}</p>;
  });
}

export default function Home() {
  const [requestType, setRequestType] = useState(REQUEST_TYPES[0]);
  const [description, setDescription] = useState("");
  const [approverChain, setApproverChain] = useState("");
  const [conditions, setConditions] = useState("");
  const [sla, setSla] = useState(SLA_OPTIONS[2]);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const generate = async () => {
    if (!description.trim()) { setError("Please enter a workflow description."); return; }
    setLoading(true);
    setError("");
    setResult("");
    setDone(false);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestType, description, approverChain, conditions, sla }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Generation failed."); return; }
      setResult(data.result);
      setDone(true);
    } catch { setError("Failed to connect."); }
    finally { setLoading(false); }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950">
      <header className="border-b border-white/10 sticky top-0 z-10 bg-slate-950/80 backdrop-blur">
        <div className="max-w-4xl mx-auto px-6 py-5 flex items-center gap-3">
          <span className="text-3xl">🔀</span>
          <div>
            <h1 className="text-xl font-bold text-white">AI Approval Workflow Builder</h1>
            <p className="text-xs text-slate-400">Multi-step approval flows · Animated flowcharts · DeepSeek</p>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-10 space-y-6">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Workflow Configuration</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Request Type</label>
              <select value={requestType} onChange={e => setRequestType(e.target.value)}
                className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                {REQUEST_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Target SLA</label>
              <select value={sla} onChange={e => setSla(e.target.value)}
                className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                {SLA_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Workflow Description / Objective</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3}
              placeholder="Describe the workflow purpose, what needs to be approved, and the business context..."
              className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-slate-500 resize-none" />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Approver Chain <span className="text-slate-500">(optional)</span></label>
            <input value={approverChain} onChange={e => setApproverChain(e.target.value)}
              placeholder="e.g., Manager → Department Head → VP → CFO"
              className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-slate-500" />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Conditions & Rules <span className="text-slate-500">(optional)</span></label>
            <textarea value={conditions} onChange={e => setConditions(e.target.value)} rows={2}
              placeholder="e.g., Auto-approve under $500, escalate if budget exceeded..."
              className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-slate-500 resize-none" />
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <button onClick={generate} disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white font-semibold py-3 rounded-xl transition-colors text-sm">
            {loading ? "⚙️ Generating Workflow..." : "🔀 Build Approval Workflow"}
          </button>
        </div>

        {done && (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Generated Workflow</h2>
              <button onClick={() => navigator.clipboard.writeText(result)}
                className="text-xs text-indigo-400 hover:text-indigo-300 border border-indigo-500/30 px-3 py-1 rounded-lg transition-colors">
                📋 Copy
              </button>
            </div>
            <div className="space-y-1">{renderMarkdown(result)}</div>
          </div>
        )}
      </div>
    </main>
  );
}

import { useState } from "react";
import { Spinner } from "../components/Spinner.jsx";
import { insight } from "../lib/api.js";

export function InsightPanel({ policyText, setError }) {
  const [age, setAge] = useState("");
  const [condition, setCondition] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");

  async function run() {
    if (!policyText?.trim() || !age) {
      setError("Upload/paste a policy and enter your age.");
      return;
    }
    setError("");
    setLoading(true);
    setResult("");
    try {
      const res = await insight({
        policy_text: policyText,
        age: Number(age),
        health_condition: condition || "",
      });
      setResult(res.insight || "");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl bg-gradient-to-br from-emerald-500/10 via-slate-900/60 to-indigo-500/10 p-6 ring-1 ring-white/10 backdrop-blur-md shadow-xl relative overflow-hidden group">
      {/* Glow effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-slate-100 tracking-wide flex items-center gap-2">
            <span className="text-emerald-400">✨</span> Personalized insight
          </div>
          <div className="mt-1 text-sm text-slate-400">Optional: tailor advice to your profile.</div>
        </div>
        <button type="button" className="pp-btn-primary shadow-emerald-500/20 hover:shadow-emerald-500/40" onClick={() => void run()} disabled={loading}>
          {loading ? <Spinner className="h-4 w-4" label="Generating" /> : "Get insight"}
        </button>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <input
          type="number"
          value={age}
          onChange={(e) => setAge(e.target.value)}
          placeholder="Age"
          className="pp-input"
        />
        <input
          value={condition}
          onChange={(e) => setCondition(e.target.value)}
          placeholder="Health condition (optional)"
          className="pp-input md:col-span-2"
        />
      </div>

      {result ? (
        <div className="relative mt-4 rounded-2xl bg-slate-900/80 p-5 text-sm leading-relaxed text-slate-300 ring-1 ring-white/10 shadow-inner">
          {result}
        </div>
      ) : null}
    </div>
  );
}


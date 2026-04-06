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
    <div className="rounded-2xl bg-gradient-to-r from-emerald-50 to-indigo-50 p-5 ring-1 ring-slate-200">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-slate-900">Personalized insight</div>
          <div className="mt-1 text-sm text-slate-600">Optional: tailor advice to your profile.</div>
        </div>
        <button type="button" className="pp-btn-primary" onClick={() => void run()} disabled={loading}>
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
        <div className="mt-4 rounded-2xl bg-white p-4 text-sm leading-relaxed text-slate-800 ring-1 ring-slate-200">
          {result}
        </div>
      ) : null}
    </div>
  );
}


import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardHeader } from "../components/Card.jsx";
import { Spinner } from "../components/Spinner.jsx";
import { compare } from "../lib/api.js";

export function CompareTab({ policyText, setError }) {
  const [policy2, setPolicy2] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");

  async function run() {
    if (!policyText?.trim() || !policy2.trim()) {
      setError("Paste both policies to compare.");
      return;
    }
    setError("");
    setLoading(true);
    setResult("");
    try {
      const res = await compare({ policy1: policyText, policy2 });
      setResult(res.comparison || "");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="grid gap-6"
    >
      <Card>
        <CardHeader
          title="Compare"
          subtitle="Side-by-side comparison of two policy texts."
          right={
            <button type="button" className="pp-btn-primary" disabled={loading} onClick={() => void run()}>
              {loading ? <Spinner className="h-4 w-4" label="Comparing" /> : "Compare"}
            </button>
          }
        />

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <div className="mb-2 text-sm font-semibold text-slate-100">Policy 1</div>
            <textarea
              rows={10}
              readOnly
              value={policyText || ""}
              className="pp-textarea !bg-slate-900/40 !text-slate-400"
              placeholder="Upload/paste Policy 1 first…"
            />
          </div>
          <div>
            <div className="mb-2 text-sm font-semibold text-slate-100">Policy 2</div>
            <textarea
              rows={10}
              value={policy2}
              onChange={(e) => setPolicy2(e.target.value)}
              className="pp-textarea"
              placeholder="Paste Policy 2 here…"
            />
          </div>
        </div>

        {result ? (
          <div className="mt-6 rounded-2xl bg-slate-900/60 p-5 text-sm leading-relaxed text-slate-300 ring-1 ring-white/10">
            <div className="mb-2 text-xs font-semibold text-slate-500">Result</div>
            <div className="whitespace-pre-wrap">{result}</div>
          </div>
        ) : null}
      </Card>
    </motion.div>
  );
}


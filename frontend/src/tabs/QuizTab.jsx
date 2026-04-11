import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardHeader } from "../components/Card.jsx";
import { Spinner } from "../components/Spinner.jsx";
import { quiz } from "../lib/api.js";

export function QuizTab({ policyText, setError }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const score = useMemo(() => {
    if (!data || !submitted) return null;
    return data.questions.filter((q, i) => answers[i] === q.answer).length;
  }, [data, submitted, answers]);

  async function generate() {
    if (!policyText?.trim()) {
      setError("Upload or paste a policy first.");
      return;
    }
    setError("");
    setLoading(true);
    setData(null);
    setAnswers({});
    setSubmitted(false);
    try {
      const res = await quiz(policyText);
      setData(res);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  const answeredCount = Object.keys(answers).length;
  const total = data?.questions?.length || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="grid gap-6"
    >
      <Card>
        <CardHeader
          title="Quiz"
          subtitle="Test your understanding of the policy."
          right={
            <button type="button" className="pp-btn-primary" onClick={() => void generate()} disabled={loading}>
              {loading ? <Spinner className="h-4 w-4" label="Generating" /> : "Generate"}
            </button>
          }
        />

        {!data && !loading ? (
          <div className="grid place-items-center rounded-2xl bg-slate-900/60 p-10 ring-1 ring-white/10">
            <div className="text-3xl" aria-hidden="true">
              📝
            </div>
            <div className="mt-3 text-sm font-semibold text-slate-100">Generate a 5-question quiz</div>
            <div className="mt-1 text-sm text-slate-400">Powered by the backend (no browser API keys).</div>
          </div>
        ) : null}

        {loading ? (
          <div className="grid place-items-center rounded-2xl bg-slate-900/60 p-10 ring-1 ring-white/10">
            <div className="rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white">
              <Spinner className="h-4 w-4" label="Reading policy…" />
            </div>
          </div>
        ) : null}

        {data ? (
          <div className="grid gap-4">
            {data.questions.map((q, qi) => (
              <div key={qi} className="rounded-2xl border border-white/10 bg-slate-900/40 p-5">
                <div className="text-xs font-semibold text-slate-400">Question {qi + 1}</div>
                <div className="mt-1 text-sm font-semibold text-slate-100">{q.question}</div>
                <div className="mt-4 grid gap-2">
                  {q.options.map((opt, oi) => {
                    const letter = opt.charAt(0);
                    const picked = answers[qi] === letter;
                    const isCorrect = submitted && letter === q.answer;
                    const isWrongPick = submitted && picked && letter !== q.answer;
                    const base =
                      "w-full rounded-xl border px-4 py-3 text-left text-sm font-semibold transition";
                    const cls = isCorrect
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                      : isWrongPick
                        ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
                        : picked
                          ? "border-indigo-500/30 bg-indigo-500/10 text-indigo-300"
                          : "border-white/10 bg-slate-900/60 text-slate-300 hover:bg-slate-800";
                    return (
                      <button
                        key={oi}
                        type="button"
                        className={`${base} ${cls}`}
                        onClick={() => !submitted && setAnswers((a) => ({ ...a, [qi]: letter }))}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {submitted ? (
                  <div className="mt-3 rounded-xl bg-slate-900/60 p-3 text-sm text-slate-300 ring-1 ring-white/10">
                    <span className="font-semibold">Explanation:</span> {q.explanation}
                  </div>
                ) : null}
              </div>
            ))}

            {!submitted ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm text-slate-400">
                  Answered: <span className="font-semibold">{answeredCount}</span> / {total}
                </div>
                <button
                  type="button"
                  className="pp-btn-primary"
                  disabled={answeredCount < total}
                  onClick={() => setSubmitted(true)}
                >
                  Submit
                </button>
              </div>
            ) : (
              <div className="rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-white">
                <div className="text-sm font-semibold text-white/80">Your score</div>
                <div className="mt-1 text-2xl font-bold">
                  {score} / {total}
                </div>
                <div className="mt-4 flex gap-3">
                  <button
                    type="button"
                    className="pp-btn-ghost"
                    onClick={() => {
                      setData(null);
                      setSubmitted(false);
                      setAnswers({});
                    }}
                  >
                    Try again
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : null}
      </Card>
    </motion.div>
  );
}


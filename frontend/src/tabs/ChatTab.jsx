import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardHeader } from "../components/Card.jsx";
import { Spinner } from "../components/Spinner.jsx";
import { chat } from "../lib/api.js";

function Bubble({ role, children }) {
  const isUser = role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={[
          "max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed",
          isUser
            ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-sm"
            : "bg-white text-slate-800 ring-1 ring-slate-200",
        ].join(" ")}
      >
        {children}
      </div>
    </div>
  );
}

export function ChatTab({ policyText, setError }) {
  const [history, setHistory] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  const canAsk = useMemo(() => input.trim().length > 0 && !loading, [input, loading]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history, loading]);

  async function send() {
    const q = input.trim();
    if (!q) return;
    setError("");
    setInput("");
    const nextHistory = [...history, { role: "user", content: q }];
    setHistory(nextHistory);
    setLoading(true);
    try {
      const res = await chat({ policy_text: policyText || "", question: q, history: nextHistory });
      setHistory((h) => [...h, { role: "assistant", content: res.answer }]);
    } catch (e) {
      setHistory((h) => [...h, { role: "assistant", content: `❌ ${e.message}` }]);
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
          title="Chat"
          subtitle="Ask questions based on your uploaded/pasted policy."
          right={
            <div className="hidden md:flex gap-2">
              {["Waiting period?", "Is dental covered?", "How to claim?"].map((q) => (
                <button
                  key={q}
                  type="button"
                  className="rounded-full bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-white"
                  onClick={() => setInput(q)}
                >
                  {q}
                </button>
              ))}
            </div>
          }
        />

        <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200">
          <div className="h-[420px] overflow-y-auto rounded-2xl bg-white p-4 ring-1 ring-slate-200">
            <div className="grid gap-3">
              {history.length === 0 ? (
                <div className="grid place-items-center py-16 text-center">
                  <div className="text-3xl" aria-hidden="true">
                    🤖
                  </div>
                  <div className="mt-3 text-sm font-semibold text-slate-900">Ask anything about your policy</div>
                  <div className="mt-1 text-sm text-slate-500">
                    Upload or paste your policy first for best results.
                  </div>
                </div>
              ) : null}

              {history.map((m, i) => (
                <Bubble key={i} role={m.role}>
                  {m.content}
                </Bubble>
              ))}

              {loading ? (
                <div className="flex justify-start">
                  <div className="inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm text-slate-700 ring-1 ring-slate-200">
                    <span className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
                      <Spinner className="h-3.5 w-3.5" /> Thinking…
                    </span>
                  </div>
                </div>
              ) : null}
              <div ref={endRef} />
            </div>
          </div>

          <div className="mt-4 flex gap-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && canAsk && void send()}
              placeholder="Ask about coverage, exclusions, waiting periods…"
              className="pp-input"
            />
            <button
              type="button"
              className="pp-btn-primary shrink-0"
              onClick={() => void send()}
              disabled={!canAsk}
            >
              Send
            </button>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}


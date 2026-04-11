import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardHeader } from "../components/Card.jsx";
import { dictionary } from "../lib/api.js";

export function DictionaryTab({ setError }) {
  const [terms, setTerms] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    void (async () => {
      try {
        const res = await dictionary();
        if (alive) setTerms(res.terms || []);
      } catch (e) {
        if (alive) setError(e.message);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [setError]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="grid gap-6"
    >
      <Card>
        <CardHeader
          title="Dictionary"
          subtitle="Plain-English definitions for common insurance terms."
          right={
            loading ? (
              <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
                Loading…
              </span>
            ) : null
          }
        />

        <div className="grid gap-4 md:grid-cols-2">
          {terms.map((t) => (
            <div key={t.term} className="rounded-2xl bg-slate-900/60 p-5 ring-1 ring-white/10">
              <div className="text-sm font-semibold text-slate-100">{t.term}</div>
              <div className="mt-2 text-sm leading-relaxed text-slate-400">{t.definition}</div>
            </div>
          ))}
        </div>
      </Card>
    </motion.div>
  );
}


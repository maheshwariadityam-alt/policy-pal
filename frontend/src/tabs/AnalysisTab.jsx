import { motion } from "framer-motion";
import { Card, CardHeader } from "../components/Card.jsx";
import { Badge } from "../components/Badge.jsx";

function RiskBadge({ level }) {
  if (level === "red") return <Badge color="red">High risk</Badge>;
  if (level === "yellow") return <Badge color="yellow">Caution</Badge>;
  return <Badge color="green">OK</Badge>;
}

function List({ items }) {
  const safe = Array.isArray(items) ? items : [];
  return (
    <ul className="ml-5 list-disc space-y-2 text-sm text-slate-300">
      {safe.map((x, i) => (
        <li key={i}>{x}</li>
      ))}
    </ul>
  );
}

export function AnalysisTab({ analysis }) {
  if (!analysis) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="grid gap-6"
    >
      <div className="rounded-3xl bg-gradient-to-r from-indigo-600 to-purple-600 p-8 text-white shadow-lg shadow-indigo-200/60">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-sm font-semibold text-white/80">Summary</div>
            <h2 className="mt-1 text-2xl font-bold leading-tight">Your policy, simplified</h2>
          </div>
          {analysis.ai === false ? (
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold ring-1 ring-white/20">
              Fallback mode
            </span>
          ) : null}
        </div>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-white/95">
          {analysis.summary}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <Card>
          <CardHeader title="Coverage" right={<Badge color="green">What’s covered</Badge>} />
          <List items={analysis.coverage} />
        </Card>
        <Card>
          <CardHeader title="Exclusions" right={<Badge color="red">Not covered</Badge>} />
          <List items={analysis.exclusions} />
        </Card>
        <Card>
          <CardHeader title="Conditions" right={<Badge color="yellow">Important clauses</Badge>} />
          <List items={analysis.conditions} />
        </Card>
      </div>

      <Card>
        <CardHeader title="Risk flags" subtitle="Clauses that may impact claims and out-of-pocket costs." />
        <div className="grid gap-3">
          {(analysis.flags || []).map((f, i) => (
            <div
              key={i}
              className="rounded-2xl border border-white/10 bg-slate-900/60 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-semibold text-slate-100">{f.clause}</div>
                <RiskBadge level={f.level} />
              </div>
              <div className="mt-2 text-sm text-slate-400">{f.explanation}</div>
            </div>
          ))}
        </div>
      </Card>
    </motion.div>
  );
}


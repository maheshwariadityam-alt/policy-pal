const STYLES = {
  green: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  yellow: "bg-amber-50 text-amber-800 ring-amber-200",
  red: "bg-rose-50 text-rose-700 ring-rose-200",
  slate: "bg-slate-800/60 text-slate-300 ring-white/10",
  indigo: "bg-indigo-50 text-indigo-700 ring-indigo-200",
};

export function Badge({ color = "slate", children }) {
  return <span className={`pp-pill ${STYLES[color] || STYLES.slate}`}>{children}</span>;
}


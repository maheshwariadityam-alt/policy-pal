import { motion } from "framer-motion";

const TAB_META = {
  upload: { label: "Upload", icon: "📄" },
  analysis: { label: "Analysis", icon: "🔍" },
  chat: { label: "Chat", icon: "💬" },
  quiz: { label: "Quiz", icon: "🧪" },
  compare: { label: "Compare", icon: "📊" },
  dictionary: { label: "Dictionary", icon: "📚" },
};

export function Tabs({ value, onChange, disabled = {} }) {
  return (
    <div className="inline-flex flex-wrap gap-2 rounded-2xl bg-slate-900/60 p-2 ring-1 ring-white/10 backdrop-blur-xl shadow-lg border border-white/5">
      {Object.entries(TAB_META).map(([id, meta]) => {
        const isActive = value === id;
        const isDisabled = Boolean(disabled[id]);
        return (
          <button
            key={id}
            type="button"
            onClick={() => !isDisabled && onChange(id)}
            disabled={isDisabled}
            className={[
              "relative inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors duration-300",
              isDisabled ? "opacity-30 cursor-not-allowed" : "hover:text-white",
              isActive ? "text-white" : "text-slate-400",
            ].join(" ")}
          >
            {isActive && (
              <motion.div
                layoutId="active-tab"
                className="absolute inset-0 rounded-xl bg-white/10 ring-1 ring-white/20 shadow-md"
                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
              />
            )}
            <span aria-hidden="true" className="relative z-10">{meta.icon}</span>
            <span className="relative z-10 tracking-wide">{meta.label}</span>
          </button>
        );
      })}
    </div>
  );
}

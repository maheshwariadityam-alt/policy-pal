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
    <div className="inline-flex flex-wrap gap-2 rounded-2xl bg-white/70 p-2 ring-1 ring-white/40 backdrop-blur">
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
              "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition",
              isDisabled ? "opacity-40" : "hover:bg-slate-50",
              isActive
                ? "bg-slate-900 text-white shadow-sm"
                : "bg-transparent text-slate-700",
            ].join(" ")}
          >
            <span aria-hidden="true">{meta.icon}</span>
            {meta.label}
          </button>
        );
      })}
    </div>
  );
}


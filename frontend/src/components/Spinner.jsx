export function Spinner({ className = "h-4 w-4", label }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        className={`${className} animate-spin rounded-full border-2 border-white/30 border-t-white`}
        aria-hidden="true"
      />
      {label ? <span className="text-sm text-white/90">{label}</span> : null}
    </span>
  );
}


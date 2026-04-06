export function Navbar() {
  return (
    <div className="sticky top-0 z-20 border-b border-white/20 bg-gradient-to-r from-indigo-700 via-indigo-700 to-purple-700">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-white/10 ring-1 ring-white/20">
            <span className="text-xl" aria-hidden="true">
              🛡️
            </span>
          </div>
          <div>
            <div className="text-lg font-bold text-white">PolicyPal</div>
            <div className="text-xs font-medium text-white/70">
              AI-powered policy clarity
            </div>
          </div>
        </div>
        <div className="hidden text-sm text-white/70 md:block">
          Local API: <span className="font-semibold text-white/90">localhost:8000</span>
        </div>
      </div>
    </div>
  );
}


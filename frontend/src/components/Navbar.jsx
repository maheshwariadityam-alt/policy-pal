import { motion } from "framer-motion";

export function Navbar() {
  return (
    <div className="sticky top-4 z-20 mx-4 md:mx-auto max-w-6xl">
      <div className="rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-xl shadow-lg shadow-indigo-950/20 px-4 py-3 transition-all duration-300 hover:border-white/20 hover:bg-slate-900/70">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.div 
              whileHover={{ rotate: 10, scale: 1.05 }}
              className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 ring-1 ring-white/20 shadow-inner"
            >
              <span className="text-xl" aria-hidden="true">
                🛡️
              </span>
            </motion.div>
            <div>
              <div className="text-lg font-bold text-white tracking-wide">
                PolicyPal <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-pink-400">AI</span>
              </div>
              <div className="text-xs font-medium text-slate-400">
                AI-powered policy clarity
              </div>
            </div>
          </div>
          <div className="hidden text-sm text-slate-400 md:block flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)] mr-2 animate-pulse"></span>
            API: <span className="font-semibold text-slate-200 bg-white/5 px-2 py-1 rounded-md border border-white/5">{import.meta.env.VITE_API_BASE_URL || 'localhost:8000'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}


import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Navbar } from "./components/Navbar.jsx";
import { Tabs } from "./components/Tabs.jsx";
import { Spinner } from "./components/Spinner.jsx";
import { UploadTab } from "./tabs/UploadTab.jsx";
import { AnalysisTab } from "./tabs/AnalysisTab.jsx";
import { ChatTab } from "./tabs/ChatTab.jsx";
import { QuizTab } from "./tabs/QuizTab.jsx";
import { CompareTab } from "./tabs/CompareTab.jsx";
import { DictionaryTab } from "./tabs/DictionaryTab.jsx";
import { InsightPanel } from "./tabs/InsightPanel.jsx";
import { analyzePolicyId, analyzeText } from "./lib/api.js";

export default function App() {
  const [tab, setTab] = useState("upload");

  const [policyId, setPolicyId] = useState(null);
  const [policyText, setPolicyText] = useState("");
  const [pasteText, setPasteText] = useState("");
  const [fileName, setFileName] = useState("");

  const [analysis, setAnalysis] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");

  const effectivePolicyText = useMemo(() => (policyText || pasteText || "").trim(), [policyText, pasteText]);

  async function runAnalyze() {
    if (!effectivePolicyText || effectivePolicyText.length < 50) {
      setError("Please upload a policy or paste at least 50 characters.");
      return;
    }
    setError("");
    setAnalyzing(true);
    setAnalysis(null);
    try {
      const res = policyId ? await analyzePolicyId(policyId) : await analyzeText(effectivePolicyText);
      setAnalysis(res);
      setTab("analysis");
    } catch (e) {
      setError(`Analysis failed: ${e.message}`);
    } finally {
      setAnalyzing(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 relative overflow-x-hidden">
      {/* Dynamic Background Elements */}
      <div className="absolute -top-32 -left-32 w-[600px] h-[600px] bg-indigo-600/10 rounded-full mix-blend-screen filter blur-[100px] animate-blob pointer-events-none" />
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-purple-600/10 rounded-full mix-blend-screen filter blur-[100px] animate-blob pointer-events-none" style={{ animationDelay: '2s' }} />
      <div className="absolute -bottom-32 left-1/3 w-[600px] h-[600px] bg-pink-600/10 rounded-full mix-blend-screen filter blur-[100px] animate-blob pointer-events-none" style={{ animationDelay: '4s' }} />
      
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />

        <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex flex-wrap items-center justify-between gap-6 pt-4 pb-2"
          >
            <div className="max-w-2xl">
              <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-4 leading-tight">
                Make your insurance <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">readable</span>
              </h1>
              <p className="text-lg text-slate-400">
                Upload a policy PDF or paste text. Get structured analysis, chat, quiz, and comparisons.
              </p>
            </div>
            <div className="flex items-center gap-3 mt-2 md:mt-0">
              <button type="button" className="pp-btn-primary px-8 py-4 text-lg shadow-xl shadow-indigo-500/20" disabled={analyzing} onClick={() => void runAnalyze()}>
                {analyzing ? <Spinner className="h-5 w-5" label="Analyzing" /> : "Analyze Policy"}
              </button>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-8 mb-6 flex justify-start"
          >
            <Tabs value={tab} onChange={setTab} disabled={{ analysis: !analysis }} />
          </motion.div>

          <AnimatePresence>
            {error ? (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="mt-6 mb-6 rounded-2xl bg-rose-500/10 p-4 text-sm text-rose-200 ring-1 ring-rose-500/20 backdrop-blur-md"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="font-semibold text-rose-300">Something went wrong</div>
                    <div className="mt-1">{error}</div>
                  </div>
                  <button
                    type="button"
                    className="rounded-xl bg-rose-500/20 px-3 py-1 text-xs font-semibold text-rose-200 ring-1 ring-rose-500/20 hover:bg-rose-500/30 transition cursor-pointer"
                    onClick={() => setError("")}
                  >
                    Dismiss
                  </button>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>

          <div className="mt-6 grid gap-6">
            {tab === "upload" ? (
              <>
                <UploadTab
                  pasteText={pasteText}
                  setPasteText={setPasteText}
                  policyText={policyText}
                  setPolicyText={setPolicyText}
                  setPolicyId={setPolicyId}
                  fileName={fileName}
                  setFileName={setFileName}
                  setError={setError}
                />
                <InsightPanel policyText={effectivePolicyText} setError={setError} />
              </>
            ) : null}

            {tab === "analysis" ? <AnalysisTab analysis={analysis} /> : null}
            {tab === "chat" ? <ChatTab policyText={effectivePolicyText} setError={setError} /> : null}
            {tab === "quiz" ? <QuizTab policyText={effectivePolicyText} setError={setError} /> : null}
            {tab === "compare" ? <CompareTab policyText={effectivePolicyText} setError={setError} /> : null}
            {tab === "dictionary" ? <DictionaryTab setError={setError} /> : null}
          </div>

          <div className="mt-16 border-t border-white/10 pt-8 text-center text-xs text-slate-500 pb-8">
            PolicyPal is for informational purposes only. Always verify important clauses in the official policy document.
          </div>
        </main>
      </div>
    </div>
  );
}


import { useMemo, useState } from "react";
import { motion } from "framer-motion";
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
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Make your insurance readable</h1>
            <p className="mt-1 text-sm text-slate-600">
              Upload a policy PDF or paste text. Get structured analysis, chat, quiz, and comparisons.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" className="pp-btn-primary" disabled={analyzing} onClick={() => void runAnalyze()}>
              {analyzing ? <Spinner className="h-4 w-4" label="Analyzing" /> : "Analyze"}
            </button>
          </div>
        </div>

        <div className="mt-6">
          <Tabs value={tab} onChange={setTab} disabled={{ analysis: !analysis }} />
        </div>

        {error ? (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 rounded-2xl bg-rose-50 p-4 text-sm text-rose-900 ring-1 ring-rose-200"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-semibold">Something went wrong</div>
                <div className="mt-1 text-rose-800">{error}</div>
              </div>
              <button
                type="button"
                className="rounded-xl bg-white px-3 py-1 text-xs font-semibold text-rose-900 ring-1 ring-rose-200 hover:bg-rose-50"
                onClick={() => setError("")}
              >
                Dismiss
              </button>
            </div>
          </motion.div>
        ) : null}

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

        <div className="mt-10 border-t border-slate-200 pt-6 text-center text-xs text-slate-500">
          PolicyPal is for informational purposes only. Always verify important clauses in the official policy document.
        </div>
      </div>
    </div>
  );
}

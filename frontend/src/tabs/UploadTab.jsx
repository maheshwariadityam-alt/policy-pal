import { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardHeader } from "../components/Card.jsx";
import { Spinner } from "../components/Spinner.jsx";
import { uploadPolicy } from "../lib/api.js";

const SAMPLE_TEXT =
  "This health insurance covers hospitalization up to ₹5 lakhs/year. Pre-existing diseases covered after 3 years. Maternity benefits after 9 months. Exclusions: cosmetic surgery, dental, self-inflicted injuries. Co-pay: 10% on all claims.";

export function UploadTab({
  pasteText,
  setPasteText,
  policyText,
  setPolicyText,
  setPolicyId,
  fileName,
  setFileName,
  setError,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const stats = useMemo(() => {
    const t = (policyText || pasteText || "").trim();
    return { chars: t.length, lines: t ? t.split("\n").length : 0 };
  }, [policyText, pasteText]);

  async function handleFile(file) {
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const data = await uploadPolicy(file);
      setFileName(data.filename || file.name);
      setPolicyId(data.policy_id);
      setPolicyText(data.text || "");
      if (!data.text || data.text.trim().length < 50) {
        setError("Could not extract enough text from the file. Try a text-based PDF or paste the policy text.");
      }
    } catch (e) {
      setError(e.message || "Upload failed.");
    } finally {
      setUploading(false);
      setIsDragging(false);
    }
  }

  function onDrop(e) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    void handleFile(file);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="grid gap-6"
    >
      <Card>
        <CardHeader
          title="Upload your policy"
          subtitle="PDF or TXT. We’ll extract the text and prepare it for analysis."
        />

        <div
          role="button"
          tabIndex={0}
          onClick={() => fileRef.current?.click()}
          onKeyDown={(e) => e.key === "Enter" && fileRef.current?.click()}
          onDrop={onDrop}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          className={[
            "relative group grid cursor-pointer place-items-center rounded-2xl border-2 border-dashed p-10 text-center transition-all duration-300",
            isDragging ? "border-indigo-400 bg-indigo-500/10 shadow-lg shadow-indigo-500/20" : "border-white/10 bg-slate-950/40 hover:bg-slate-900/60 hover:border-white/20",
          ].join(" ")}
        >
          <input
            ref={fileRef}
            type="file"
            accept=".pdf,.txt"
            className="hidden"
            onChange={(e) => void handleFile(e.target.files?.[0])}
          />

          <div className="grid gap-2">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-slate-900/80 shadow-inner ring-1 ring-white/10 group-hover:scale-110 transition-transform duration-300">
              <span className="text-xl" aria-hidden="true">
                📂
              </span>
            </div>
            <div className="text-sm font-semibold text-slate-200">
              {fileName ? `Uploaded: ${fileName}` : "Drag & drop your file here"}
            </div>
            <div className="text-xs text-slate-500">or click to browse</div>
            {uploading ? (
              <div className="mt-2 inline-flex items-center justify-center">
                <span className="inline-flex items-center gap-2 rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold text-white ring-1 ring-white/10 shadow-lg">
                  <Spinner className="h-3.5 w-3.5" /> Uploading…
                </span>
              </div>
            ) : null}
          </div>
        </div>

        <div className="mt-6 grid gap-3">
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold text-slate-200">Or paste policy text</div>
            <div className="text-xs text-slate-500">
              {stats.chars.toLocaleString()} chars • {stats.lines.toLocaleString()} lines
            </div>
          </div>
          <textarea
            rows={8}
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            placeholder="Paste your policy text here…"
            className="pp-textarea"
          />

          <div className="rounded-2xl bg-amber-500/10 p-4 text-sm text-amber-200 ring-1 ring-amber-500/20 backdrop-blur-sm">
            <div className="font-semibold text-amber-400">No policy handy?</div>
            <div className="mt-1 text-amber-200/80">
              Use the sample:
              <button
                type="button"
                className="ml-2 inline-flex items-center rounded-xl bg-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-100 ring-1 ring-amber-500/30 hover:bg-amber-500/30 transition cursor-pointer"
                onClick={() => setPasteText(SAMPLE_TEXT)}
              >
                Paste sample
              </button>
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}


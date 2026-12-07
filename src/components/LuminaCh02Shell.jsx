import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, X, RotateCcw, CheckCircle2, FileJson } from "lucide-react";
import "katex/dist/katex.min.css";
import "./Physics/luminaDark.css";

import { useLuminaData } from "../utils/normalizeLuminaData";
import {
  LuminaSystemProvider,
  useLuminaSystem,
} from "../context/LuminaSystemContext";
import { SystemMissionHeader } from "./navigation/SystemMissionHeader";
import { CommandPalette } from "./navigation/CommandPalette";
import { QuickPeekDrawer } from "./navigation/QuickPeekDrawer";
import { DiagnosticWizardModal } from "./onboarding/DiagnosticWizardModal";
import { LevelUpModal } from "./onboarding/LevelUpModal";
import { LuminaChapterDeck } from "./views/LuminaChapterDeck";

function LuminaWorkspaceInner({ onOpenJsonImporter }) {
  const { setIsCommandPaletteOpen } = useLuminaSystem();

  // Global keyboard shortcuts: Cmd+K / Ctrl+K or '/' (when not focused in an input)
  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      const isTyping =
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        document.activeElement?.isContentEditable;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      } else if (!isTyping && e.key === "/") {
        e.preventDefault();
        setIsCommandPaletteOpen(true);
      }
    };

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, [setIsCommandPaletteOpen]);

  return (
    <div className="lumina-dark min-h-screen text-[#ecebe6] font-sans selection:bg-[#8fcab5]/20 selection:text-[#8fcab5] relative overflow-x-hidden">
      <SystemMissionHeader onOpenJsonImporter={onOpenJsonImporter} />

      <main className="relative z-10">
        <LuminaChapterDeck />
      </main>

      {/* Modals & Slide-Over Drawers */}
      <CommandPalette />
      <QuickPeekDrawer />
      <DiagnosticWizardModal />
      <LevelUpModal />
    </div>
  );
}

export function LuminaCh02Shell({ initialModule = "cheatbook" }) {
  const [customBatches, setCustomBatches] = useState({});
  const [jsonModalOpen, setJsonModalOpen] = useState(false);
  const [importTarget, setImportTarget] = useState("cheatbook");
  const [jsonInputText, setJsonInputText] = useState("");
  const [importStatus, setImportStatus] = useState(null);

  const normalizedData = useLuminaData(customBatches);

  const handleImportJson = () => {
    try {
      const parsed = JSON.parse(jsonInputText);
      setCustomBatches((prev) => ({
        ...prev,
        [importTarget]: parsed,
      }));
      setImportStatus({
        ok: true,
        msg: `Merged custom ${importTarget}.json batch into relational memory!`,
      });
      setJsonInputText("");
    } catch (err) {
      setImportStatus({
        ok: false,
        msg: `Invalid JSON syntax: ${err.message}`,
      });
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setJsonInputText(String(ev.target?.result || ""));
    };
    reader.readAsText(file);
  };

  return (
    <LuminaSystemProvider data={normalizedData} initialModule={initialModule}>
      <LuminaWorkspaceInner
        onOpenJsonImporter={() => {
          setImportStatus(null);
          setJsonModalOpen(true);
        }}
      />

      {/* Custom JSON Batch Importer Modal */}
      <AnimatePresence>
        {jsonModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#080a0c]/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setJsonModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl bg-[#12161a] text-[#ecebe6] rounded-3xl border border-white/10 shadow-2xl overflow-hidden"
            >
              <div className="px-5 py-4 bg-[#161b21] border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileJson className="w-4 h-4 text-[#a3bdea]" />
                  <h3 className="text-sm font-bold text-[#ecebe6]">
                    Lumina Relational JSON Batch Loader
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setJsonModalOpen(false)}
                  className="p-1.5 rounded-xl bg-white/[0.05] border border-white/10 text-[#b5bcba] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <p className="text-xs text-[#b5bcba] leading-relaxed">
                  All 4 Chapter 2 databases (Cheatbook, Derivations, Graphs,
                  Questions) are pre-loaded and normalized. You can also
                  hot-load or override any JSON batch below:
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: "cheatbook", label: "cheatbook.json" },
                    { id: "derivations", label: "derivations.json" },
                    { id: "graphs", label: "graphs.json" },
                    { id: "questions", label: "questions.json" },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setImportTarget(t.id)}
                      className={`px-3 py-1.5 rounded-xl font-mono text-xs font-semibold border cursor-pointer ${
                        importTarget === t.id
                          ? "bg-[#8fcab5] text-[#0b1512] border-[#8fcab5]"
                          : "bg-[#161b21] text-[#b5bcba] border-white/10"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#a3bdea]/15 text-[#a3bdea] border border-[#a3bdea]/30 text-xs font-semibold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Choose .json File</span>
                    <input
                      type="file"
                      accept=".json,application/json"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>

                  {Object.keys(customBatches).length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setCustomBatches({});
                        setImportStatus({
                          ok: true,
                          msg: "Restored default built-in Chapter 2 databases.",
                        });
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#eba198] hover:underline cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Restore Default Databases</span>
                    </button>
                  )}
                </div>

                <textarea
                  rows={6}
                  value={jsonInputText}
                  onChange={(e) => setJsonInputText(e.target.value)}
                  placeholder={`Paste raw JSON array or object for ${importTarget}.json...`}
                  className="w-full p-3 rounded-xl bg-[#161b21] border border-white/10 font-mono text-xs text-[#ecebe6] focus:outline-none focus:border-[#8fcab5]"
                />

                {importStatus && (
                  <div
                    className={`p-3 rounded-xl text-xs font-medium flex items-center gap-2 ${
                      importStatus.ok
                        ? "bg-[#8fcab5]/15 text-[#8fcab5] border border-[#8fcab5]/30"
                        : "bg-[#eba198]/15 text-[#eba198] border border-[#eba198]/30"
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{importStatus.msg}</span>
                  </div>
                )}

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setJsonModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-white/12 text-xs font-semibold text-[#b5bcba] hover:text-white cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    disabled={!jsonInputText.trim()}
                    onClick={handleImportJson}
                    className="px-4 py-2 rounded-xl bg-[#8fcab5] text-[#0b1512] text-xs font-bold disabled:opacity-40 cursor-pointer"
                  >
                    Normalize & Load JSON
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </LuminaSystemProvider>
  );
}

export default LuminaCh02Shell;

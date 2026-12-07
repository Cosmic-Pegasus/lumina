import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Trophy,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  X,
  Unlock,
} from "lucide-react";
import { useLuminaSystem } from "../../context/LuminaSystemContext";
import { InlineMathText } from "../shared/MathBlock";

export function LevelUpModal() {
  const { levelUpModalData, confirmLevelUp, dismissLevelUp } =
    useLuminaSystem();

  return (
    <AnimatePresence>
      {levelUpModalData && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={dismissLevelUp}
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: 16 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-[#12161a] rounded-3xl border border-white/10 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] overflow-hidden text-[#ecebe6]"
          >
            {/* Celebratory Top Banner */}
            <div className="p-6 bg-gradient-to-br from-[#171d22] via-[#1b232a] to-[#141b21] border-b border-white/10 text-white relative overflow-hidden">
              <button
                type="button"
                onClick={dismissLevelUp}
                className="absolute top-4 right-4 p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[#8c9692] hover:text-white cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#e6c17a]/15 border border-[#e6c17a]/30 text-[#e6c17a] font-mono text-xs font-semibold mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                100% TIER CHECKLIST MASTERED
              </div>

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#e6c17a]/20 border border-[#e6c17a]/30 flex items-center justify-center shrink-0 shadow-md">
                  <Trophy className="w-6 h-6 text-[#e6c17a]" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-[#ecebe6]">
                    {levelUpModalData.toTier
                      ? "Tier Graduated! Level Up Unlocked"
                      : "70/70 Topper Mastery Achieved!"}
                  </h2>
                  <p className="text-xs text-[#8c9692] mt-0.5">
                    Plan{" "}
                    <span className="font-mono font-semibold text-[#8fcab5]">
                      {levelUpModalData.planId}
                    </span>{" "}
                    completed
                  </p>
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 space-y-4">
              {levelUpModalData.graduationMessage && (
                <div className="p-4 rounded-2xl bg-[#8fcab5]/10 border border-[#8fcab5]/20 text-xs sm:text-sm text-[#ecebe6] leading-relaxed">
                  <div className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-[#8fcab5] mb-1">
                    <CheckCircle2 className="w-4 h-4 text-[#8fcab5]" />
                    Milestone Unlocked
                  </div>
                  <InlineMathText text={levelUpModalData.graduationMessage} />
                </div>
              )}

              {levelUpModalData.toTier && (
                <div className="p-4 rounded-2xl bg-[#171d22] border border-white/5 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-[#a3bdea]">
                    <Unlock className="w-3.5 h-3.5" />
                    Adaptive Progression Upgrade
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-semibold">
                    <span className="px-3 py-1.5 rounded-xl bg-[#1e252c] border border-white/10 text-[#8c9692]">
                      {levelUpModalData.fromTier}
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#8fcab5] shrink-0" />
                    <span className="px-3 py-1.5 rounded-xl bg-[#8fcab5] text-[#0c0f12] font-bold shadow-sm">
                      {levelUpModalData.toTier}
                    </span>
                  </div>
                  <p className="text-xs text-[#737c78] pt-1">
                    Advancing updates your checklist with deeper derivations, subtle perturbation matrices, and killer board traps.
                  </p>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={dismissLevelUp}
                  className="px-4 py-2.5 rounded-xl border border-white/10 hover:bg-[#1e252c] text-xs font-semibold text-[#8c9692] hover:text-[#ecebe6] cursor-pointer transition-colors"
                >
                  Stay on Current Tier
                </button>
                {levelUpModalData.toTier && (
                  <button
                    type="button"
                    onClick={confirmLevelUp}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#8fcab5] hover:bg-[#a1d7c4] text-[#0c0f12] text-xs font-bold shadow-md cursor-pointer transition-all active:scale-98"
                  >
                    <span>Advance to {levelUpModalData.toTier}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default LevelUpModal;

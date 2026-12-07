import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ArrowRight,
  CheckCircle2,
  Shield,
  Rocket,
  Crown,
  Zap,
  Calendar,
  Trophy,
  RotateCcw,
  Sparkles,
  Layers,
  Clock,
  Target,
} from "lucide-react";
import {
  useLuminaSystem,
  normalizeDaysBucket,
  normalizeTierString,
} from "../../context/LuminaSystemContext";
import { InlineMathText } from "../shared/MathBlock";

const DAYS_OPTIONS = [
  {
    value: "1-2 Days",
    emoji: "⚡",
    title: "1–2 Days (Urgent Crunch)",
    subtitle: "Focus on 6 Pareto topics capturing 78% of board marks.",
    badge: "Fastest Pass Route",
    icon: Zap,
    activeBorder: "border-[#e6c17a] bg-[#e6c17a]/10 text-[#ecebe6]",
    tagColor: "text-[#e6c17a] bg-[#e6c17a]/15 border-[#e6c17a]/30",
  },
  {
    value: "3-5 Days",
    emoji: "📅",
    title: "3–5 Days (Standard Pace)",
    subtitle: "Complete chapter coverage with balanced derivations, graphs & PYQs.",
    badge: "Recommended",
    icon: Calendar,
    activeBorder: "border-[#a3bdea] bg-[#a3bdea]/10 text-[#ecebe6]",
    tagColor: "text-[#a3bdea] bg-[#a3bdea]/15 border-[#a3bdea]/30",
  },
  {
    value: "6+ Days",
    emoji: "🏆",
    title: "6+ Days (Full 70/70 Mastery)",
    subtitle: "Every topic, every proof variation, killer traps, and topper numericals.",
    badge: "Zero Blindspots",
    icon: Trophy,
    activeBorder: "border-[#8fcab5] bg-[#8fcab5]/10 text-[#ecebe6]",
    tagColor: "text-[#8fcab5] bg-[#8fcab5]/15 border-[#8fcab5]/30",
  },
];

const TIER_OPTIONS = [
  {
    value: "Tier 1: Weak",
    emoji: "🛡️",
    title: "Tier 1: Foundational (Target 35+/70 Pass Guarantee)",
    subtitle:
      "Core Intuition, 0.5-Mark Diagrams & direct formula substitution without silly mistakes.",
    icon: Shield,
    badgeText: "Pass Guarantee",
    activeBorder: "border-[#8fcab5] bg-[#8fcab5]/10",
    badgeColor: "bg-[#8fcab5]/15 text-[#8fcab5] border-[#8fcab5]/30",
  },
  {
    value: "Tier 2: Moderate",
    emoji: "🚀",
    title: "Tier 2: Score Booster (Target 55+/70)",
    subtitle:
      "What-If Perturbations, constant-Q vs constant-V dielectrics, and 3M/4M twists.",
    icon: Rocket,
    badgeText: "Score Booster",
    activeBorder: "border-[#a3bdea] bg-[#a3bdea]/10",
    badgeColor: "bg-[#a3bdea]/15 text-[#a3bdea] border-[#a3bdea]/30",
  },
  {
    value: "Tier 3: Strong",
    emoji: "👑",
    title: "Tier 3: Topper Mastery (Target 70/70)",
    subtitle:
      "Tricky MCQ/Assertion-Reason traps, multi-concept couplings, and capacitor networks.",
    icon: Crown,
    badgeText: "Topper Immunity",
    activeBorder: "border-[#e6c17a] bg-[#e6c17a]/10",
    badgeColor: "bg-[#e6c17a]/15 text-[#e6c17a] border-[#e6c17a]/30",
  },
];

export function DiagnosticWizardModal() {
  const {
    data,
    daysLeft,
    activeTier,
    isDiagnosticOpen,
    setIsDiagnosticOpen,
    configureDiagnosticPlan,
    resetProgress,
  } = useLuminaSystem();

  const [selectedDays, setSelectedDays] = useState(daysLeft || "1-2 Days");
  const [selectedTier, setSelectedTier] = useState(
    activeTier || "Tier 1: Weak"
  );

  useEffect(() => {
    if (isDiagnosticOpen) {
      if (daysLeft) setSelectedDays(daysLeft);
      if (activeTier) setSelectedTier(activeTier);
    }
  }, [isDiagnosticOpen, daysLeft, activeTier]);

  const routingMatrix = useMemo(() => {
    return (
      data?.cheatbook?.chapter_gameplan?.adaptive_progression_engine
        ?.routing_matrix || []
    );
  }, [data]);

  const previewPlan = useMemo(() => {
    const matched = routingMatrix.find(
      (p) =>
        normalizeDaysBucket(p.days_left_bucket) === selectedDays &&
        normalizeTierString(p.starting_tier) === selectedTier
    );
    return matched || routingMatrix[0] || null;
  }, [routingMatrix, selectedDays, selectedTier]);

  const handleConfirm = () => {
    configureDiagnosticPlan(selectedDays, selectedTier);
  };

  return (
    <AnimatePresence>
      {isDiagnosticOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
          onClick={() => setIsDiagnosticOpen(false)}
        >
          <motion.div
            initial={{ scale: 0.96, opacity: 0, y: 14 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0, y: 14 }}
            transition={{ type: "spring", stiffness: 340, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl bg-[#12161a] rounded-3xl border border-white/10 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col max-h-[92vh] text-[#ecebe6]"
          >
            {/* Header */}
            <div className="px-5 sm:px-7 py-4 bg-[#171d22] border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-[#8fcab5]/15 text-[#8fcab5] border border-[#8fcab5]/30 font-mono text-xs font-bold">
                  CH 02
                </span>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-[#ecebe6]">
                    Personalized 2027 Board Gameplan
                  </h2>
                  <p className="text-xs text-[#8c9692]">
                    Answer 2 quick questions to lock your tailored progression roadmap.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={resetProgress}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-[#8c9692] hover:text-[#eba198] hover:bg-[#eba198]/10 border border-transparent hover:border-[#eba198]/20 transition-colors cursor-pointer"
                  title="Reset all saved checkmarks for Chapter 2"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Reset Checklists</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsDiagnosticOpen(false)}
                  className="p-1.5 rounded-xl bg-[#1e252c] hover:bg-[#252e37] border border-white/10 text-[#8c9692] hover:text-[#ecebe6] cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-5 sm:p-7 overflow-y-auto space-y-6">
              {/* Question 1: Days Left */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#8fcab5] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    Question 1 · Time Budget
                  </span>
                  <span className="text-xs text-[#8c9692]">
                    How many days left before your exam?
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {DAYS_OPTIONS.map((opt) => {
                    const isSelected = selectedDays === opt.value;
                    const Icon = opt.icon;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setSelectedDays(opt.value)}
                        className={`p-4 rounded-2xl border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between gap-3 ${
                          isSelected
                            ? opt.activeBorder + " shadow-md"
                            : "bg-[#171d22]/80 hover:bg-[#1a2127] border-white/5 text-[#8c9692]"
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="text-lg">{opt.emoji}</span>
                            <span
                              className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded border ${
                                isSelected
                                  ? opt.tagColor
                                  : "text-[#737c78] bg-white/5 border-white/5"
                              }`}
                            >
                              {opt.badge}
                            </span>
                          </div>
                          <h3
                            className={`text-sm font-bold ${
                              isSelected ? "text-[#ecebe6]" : "text-[#b5bcba]"
                            }`}
                          >
                            {opt.title}
                          </h3>
                          <p className="text-xs text-[#737c78] leading-relaxed">
                            {opt.subtitle}
                          </p>
                        </div>

                        <div className="flex items-center justify-end">
                          <div
                            className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                              isSelected
                                ? "border-[#ecebe6] bg-[#ecebe6]"
                                : "border-white/20"
                            }`}
                          >
                            {isSelected && (
                              <div className="w-1.5 h-1.5 rounded-full bg-[#0c0f12]" />
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Question 2: Student Tier */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#a3bdea] flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5" />
                    Question 2 · Target Objective
                  </span>
                  <span className="text-xs text-[#8c9692]">
                    Which preparation tier fits your goal?
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {TIER_OPTIONS.map((opt) => {
                    const isSelected = selectedTier === opt.value;
                    const Icon = opt.icon;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setSelectedTier(opt.value)}
                        className={`p-4 rounded-2xl border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between gap-3 ${
                          isSelected
                            ? opt.activeBorder + " shadow-md"
                            : "bg-[#171d22]/80 hover:bg-[#1a2127] border-white/5 text-[#8c9692]"
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="text-lg">{opt.emoji}</span>
                            <span
                              className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded border ${
                                isSelected
                                  ? opt.badgeColor
                                  : "text-[#737c78] bg-white/5 border-white/5"
                              }`}
                            >
                              {opt.badgeText}
                            </span>
                          </div>
                          <h3
                            className={`text-sm font-bold ${
                              isSelected ? "text-[#ecebe6]" : "text-[#b5bcba]"
                            }`}
                          >
                            {opt.title}
                          </h3>
                          <p className="text-xs text-[#737c78] leading-relaxed">
                            {opt.subtitle}
                          </p>
                        </div>

                        <div className="flex items-center justify-end">
                          <div
                            className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                              isSelected
                                ? "border-[#ecebe6] bg-[#ecebe6]"
                                : "border-white/20"
                            }`}
                          >
                            {isSelected && (
                              <div className="w-1.5 h-1.5 rounded-full bg-[#0c0f12]" />
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Live Gameplan Preview */}
              {previewPlan && (
                <div className="p-4 sm:p-5 rounded-2xl bg-[#171d22] border border-white/10 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#8fcab5]/15 text-[#8fcab5] border border-[#8fcab5]/30">
                        {previewPlan.plan_id}
                      </span>
                      <span className="text-xs font-semibold text-[#ecebe6]">
                        Target Score Band: {previewPlan.target_score_band || previewPlan.goal}
                      </span>
                    </div>

                    <span className="text-xs text-[#8c9692]">
                      Structured CBSE 2027 Syllabus Matrix
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-[#1e252c] border border-white/5">
                      <span className="text-[10px] font-mono uppercase text-[#737c78] block">
                        Assigned Topics
                      </span>
                      <span className="text-sm font-bold text-[#ecebe6] font-mono">
                        {previewPlan.assigned_topic_ids_in_order?.length || 6}
                      </span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-[#1e252c] border border-white/5">
                      <span className="text-[10px] font-mono uppercase text-[#737c78] block">
                        Core Derivations
                      </span>
                      <span className="text-sm font-bold text-[#ecebe6] font-mono">
                        {previewPlan.assigned_deriv_ids?.length || 6}
                      </span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-[#1e252c] border border-white/5">
                      <span className="text-[10px] font-mono uppercase text-[#737c78] block">
                        Linked Graphs
                      </span>
                      <span className="text-sm font-bold text-[#ecebe6] font-mono">
                        {previewPlan.assigned_graph_ids?.length || 6}
                      </span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-[#1e252c] border border-white/5">
                      <span className="text-[10px] font-mono uppercase text-[#737c78] block">
                        Board Questions
                      </span>
                      <span className="text-sm font-bold text-[#ecebe6] font-mono">
                        {previewPlan.assigned_question_ids?.length || 14}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#12161a] border border-white/5 text-xs text-[#8c9692] flex items-start gap-2">
                    <Sparkles className="w-4 h-4 text-[#e6c17a] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-[#ecebe6]">Graduation Requirement: </strong>
                      {previewPlan.level_up_graduation_gate?.completion_requirement ||
                        previewPlan.level_up_rule ||
                        "Complete 100% of assigned tasks to unlock next tier."}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Buttons */}
            <div className="px-5 sm:px-7 py-4 bg-[#171d22] border-t border-white/10 flex items-center justify-between gap-3 shrink-0">
              <span className="text-xs text-[#737c78] hidden sm:inline">
                You can recalibrate your plan at any time from the top bar.
              </span>

              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={() => setIsDiagnosticOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-white/10 hover:bg-[#1e252c] text-xs font-semibold text-[#8c9692] hover:text-[#ecebe6] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirm}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#8fcab5] hover:bg-[#a1d7c4] text-[#0c0f12] text-xs font-bold tracking-wide shadow-md transition-all duration-200 cursor-pointer active:scale-98"
                >
                  <span>Lock in & Start My Plan</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default DiagnosticWizardModal;

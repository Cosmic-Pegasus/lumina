import React, { useState } from 'react';
import { ChapterTopic } from '../../utils/normalizeChapterData';
import RichMathText from './RichMathText';
import MathDisplayBlock from './MathDisplayBlock';
import {
  Calculator,
  ExternalLink,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Flame,
  Zap,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  HelpCircle
} from 'lucide-react';

interface L1Step3FormulasDrillsProps {
  topic: ChapterTopic;
  onOpenVault: (targetId: string) => void;
}

export const L1Step3FormulasDrills: React.FC<L1Step3FormulasDrillsProps> = ({
  topic,
  onOpenVault
}) => {
  const formulas = topic.level_1_pass_guarantee.formulas_and_examples || [];
  const [selectedFormulaIdx, setSelectedFormulaIdx] = useState(0);

  // Trap and Solution reveals per formula index
  const [revealedTraps, setRevealedTraps] = useState<Record<number, boolean>>({});
  const [revealedSolutions, setRevealedSolutions] = useState<Record<number, boolean>>({});

  const currentFormula = formulas[selectedFormulaIdx] || formulas[0];

  if (!currentFormula) {
    return (
      <div className="rounded-2xl border border-white/[0.08] bg-[#11131A] p-8 text-center text-[#8E929F] max-w-5xl mx-auto">
        <HelpCircle className="h-8 w-8 mx-auto mb-2 text-amber-400/60" />
        <p className="font-sans text-sm">No formulas listed for this topic.</p>
      </div>
    );
  }

  const isTrapRevealed = !!revealedTraps[selectedFormulaIdx];
  const isSolutionRevealed = !!revealedSolutions[selectedFormulaIdx];

  const toggleTrap = () => {
    setRevealedTraps((prev) => ({
      ...prev,
      [selectedFormulaIdx]: !prev[selectedFormulaIdx]
    }));
  };

  const toggleSolution = () => {
    setRevealedSolutions((prev) => ({
      ...prev,
      [selectedFormulaIdx]: !prev[selectedFormulaIdx]
    }));
  };

  const drill = currentFormula.quick_board_example;

  // Split variables & SI units into clean individual items
  const rawVarText = currentFormula.symbol_meanings_and_si_unit || '';
  // Split on comma or semicolon unless inside parentheses or LaTeX
  const variableChips = rawVarText
    .split(/[,;]\s*(?=[a-zA-Z\\])/g)
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.06] pb-4">
        <div>
          <span className="font-mono text-xs font-bold text-amber-400 uppercase tracking-wider block mb-1">
            Step 1.3 · Formulas &amp; Real Board Micro-Drills
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#F4F4F6] font-normal tracking-tight">
            Single-Formula Deep Focus
          </h2>
        </div>

        {/* Card Switcher Controls */}
        <div className="flex items-center gap-2 self-start sm:self-auto bg-[#11131A] border border-white/[0.08] p-1.5 rounded-2xl">
          <button
            onClick={() => setSelectedFormulaIdx((p) => Math.max(0, p - 1))}
            disabled={selectedFormulaIdx === 0}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-white/10 hover:border-white/20 text-xs font-mono text-[#D4D4D8] hover:text-white transition-all disabled:opacity-30 disabled:pointer-events-none"
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Prev</span>
          </button>

          <span className="font-mono text-xs font-bold text-amber-400 px-2">
            Formula {selectedFormulaIdx + 1} of {formulas.length}
          </span>

          <button
            onClick={() => setSelectedFormulaIdx((p) => Math.min(formulas.length - 1, p + 1))}
            disabled={selectedFormulaIdx === formulas.length - 1}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-white/10 hover:border-white/20 text-xs font-mono text-[#D4D4D8] hover:text-white transition-all disabled:opacity-30 disabled:pointer-events-none"
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* FULL-SPACE FORMULA CARD */}
      <div className="w-full rounded-2xl border border-white/[0.08] bg-[#11131A] p-6 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.4)] space-y-6">
        {/* Title & Cross-Links */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.06] pb-4">
          <div className="flex items-center gap-2.5">
            <span className="h-7 w-7 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-400 font-mono font-bold text-xs flex items-center justify-center">
              F{selectedFormulaIdx + 1}
            </span>
            <h3 className="font-sans text-lg sm:text-xl font-bold text-[#F4F4F6]">
              {currentFormula.formula_name}
            </h3>
          </div>

          {/* Cross-Link Vault Pills */}
          {currentFormula.related_links && currentFormula.related_links.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-mono text-[#8E929F] mr-1">Vault Links:</span>
              {currentFormula.related_links.map((linkId) => (
                <button
                  key={linkId}
                  onClick={() => onOpenVault(linkId)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-amber-500/10 border border-white/10 hover:border-amber-500/30 text-xs font-mono text-[#D4D4D8] hover:text-amber-300 transition-all"
                >
                  <ExternalLink className="h-3 w-3" />
                  <span>{linkId}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Large Centered Formula Display */}
        <div className="rounded-2xl border border-amber-500/20 bg-[#0B0D13] p-6 text-center">
          <span className="text-[11px] font-mono font-bold text-amber-400 uppercase tracking-wider block mb-2">
            Mathematical Law
          </span>
          <MathDisplayBlock
            latex={currentFormula.formula_latex}
            className="border-0 bg-transparent p-0"
          />
        </div>

        {/* Clean Variables & SI Units Grid */}
        <div className="space-y-3">
          <span className="text-xs font-mono font-bold text-[#8E929F] uppercase tracking-wider block">
            Variable Meanings &amp; SI Units:
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {variableChips.map((chip, cIdx) => (
              <div
                key={cIdx}
                className="p-3.5 rounded-xl border border-white/[0.06] bg-[#0B0D13] text-xs sm:text-sm text-[#D4D4D8] leading-relaxed flex items-center gap-2"
              >
                <span className="h-2 w-2 rounded-full bg-amber-400/80 shrink-0" />
                <span className="min-w-0">
                  <RichMathText text={chip} />
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Dimensional Formula & Vector/Scalar Direction Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {/* Dimensional Formula */}
          <div className="p-4 rounded-xl border border-white/[0.06] bg-[#0B0D13]">
            <span className="text-[11px] font-mono font-bold text-amber-400 uppercase tracking-wider block mb-1.5">
              Dimensional Formula
            </span>
            <div className="font-mono text-sm text-[#F4F4F6]">
              <RichMathText text={currentFormula.dimensional_formula || 'Dimensionless'} />
            </div>
          </div>

          {/* Scalar / Vector & Direction */}
          <div className="p-4 rounded-xl border border-white/[0.06] bg-[#0B0D13]">
            <span className="text-[11px] font-mono font-bold text-sky-400 uppercase tracking-wider block mb-1.5">
              Scalar / Vector &amp; Direction Rule
            </span>
            <div className="text-sm text-[#D4D4D8] leading-relaxed">
              <RichMathText text={currentFormula.scalar_or_vector_and_direction} />
            </div>
          </div>
        </div>
      </div>

      {/* FULL-SPACE MICRO-DRILL SECTION */}
      {drill && (
        <div className="w-full rounded-2xl border border-white/[0.08] bg-[#11131A] p-6 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.4)] space-y-5">
          <div className="border-b border-white/[0.06] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-mono font-bold text-emerald-400 uppercase tracking-wider block mb-1">
                Real Board Micro-Drill
              </span>
              <h4 className="font-serif text-xl sm:text-2xl text-[#F4F4F6] font-normal">
                Test Your Instincts on a 1-Mark Question
              </h4>
            </div>

            {drill.asked_in_year && (
              <span className="inline-flex items-center gap-1 font-mono text-xs text-[#A1A1AA] bg-white/5 border border-white/10 px-3 py-1 rounded-xl self-start sm:self-auto">
                <Flame className="h-3 w-3 text-amber-400" />
                <span>{drill.asked_in_year}</span>
              </span>
            )}
          </div>

          {/* Real Board Question in Serif */}
          <div className="p-5 rounded-xl border border-white/[0.06] bg-[#0B0D13]">
            <span className="text-[11px] font-mono text-[#8E929F] uppercase tracking-wider block mb-2">
              Question:
            </span>
            <p className="font-serif italic text-lg sm:text-xl text-[#F4F4F6] leading-relaxed">
              "<RichMathText text={drill.real_board_question} />"
            </p>
          </div>

          {/* 2 Interactive Reveal Toggles */}
          <div className="space-y-4 pt-2">
            {/* Reveal 1: Spot the Exam Trap */}
            <div>
              <button
                onClick={toggleTrap}
                className={`w-full p-4 rounded-xl border flex items-center justify-between gap-3 transition-all ${
                  isTrapRevealed
                    ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                    : 'border-white/10 bg-white/[0.02] hover:bg-white/[0.05] text-[#D4D4D8]'
                }`}
              >
                <div className="flex items-center gap-2.5 text-xs font-mono font-bold uppercase tracking-wider">
                  <AlertCircle className="h-4 w-4 text-rose-400" />
                  <span>⚠️ Step 1: Spot the Board Exam Trap</span>
                </div>
                <span className="text-xs font-mono text-amber-400">
                  {isTrapRevealed ? 'Hide Trap' : 'Reveal Trap →'}
                </span>
              </button>

              {isTrapRevealed && (
                <div className="mt-2.5 p-4 rounded-xl border border-rose-500/25 bg-rose-500/[0.05] animate-fade-in text-sm sm:text-base text-rose-100/90 leading-relaxed">
                  <RichMathText text={drill.watch_out_for_this_trap} asPoints={true} bulletColor="rose" />
                </div>
              )}
            </div>

            {/* Reveal 2: Show 1-Line Solution */}
            <div>
              <button
                onClick={toggleSolution}
                className={`w-full p-4 rounded-xl border flex items-center justify-between gap-3 transition-all ${
                  isSolutionRevealed
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                    : 'border-white/10 bg-white/[0.02] hover:bg-white/[0.05] text-[#D4D4D8]'
                }`}
              >
                <div className="flex items-center gap-2.5 text-xs font-mono font-bold uppercase tracking-wider">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span>✓ Step 2: Show Examiner 1-Line Solution</span>
                </div>
                <span className="text-xs font-mono text-emerald-400">
                  {isSolutionRevealed ? 'Hide Solution' : 'Reveal 1-Line Solution →'}
                </span>
              </button>

              {isSolutionRevealed && (
                <div className="mt-2.5 p-5 rounded-xl border border-emerald-500/25 bg-[#0B0D13] animate-fade-in overflow-hidden">
                  <span className="text-[11px] font-mono font-bold text-emerald-400 uppercase tracking-wider block mb-2">
                    Direct Solution:
                  </span>
                  <MathDisplayBlock
                    latex={drill.one_line_solution_latex}
                    caption="Full Marks in 1 Step"
                    className="border-0 bg-transparent p-0"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default L1Step3FormulasDrills;

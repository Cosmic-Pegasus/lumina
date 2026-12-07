import React from "react";
import { motion } from "framer-motion";
import {
  PenTool,
  LineChart,
  Search,
  SlidersHorizontal,
  Sparkles,
  ArrowLeft,
  ArrowUpRight,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useLuminaSystem, getTierShortLabel } from "../../context/LuminaSystemContext";

function getTierBadgeStyle(tier) {
  const s = String(tier || "");
  if (s.includes("Tier 1") || s.includes("Weak")) {
    return "text-[#8fcab5] bg-[#8fcab5]/10 border-[#8fcab5]/25 hover:bg-[#8fcab5]/15";
  }
  if (s.includes("Tier 2") || s.includes("Moderate")) {
    return "text-[#a3bdea] bg-[#a3bdea]/10 border-[#a3bdea]/25 hover:bg-[#a3bdea]/15";
  }
  if (s.includes("Tier 3") || s.includes("Strong")) {
    return "text-[#c4b5fd] bg-[#c4b5fd]/10 border-[#c4b5fd]/25 hover:bg-[#c4b5fd]/15";
  }
  return "text-[#b5bcba] bg-white/5 border-white/10 hover:bg-white/10";
}

function getNextTierTargetLabel(tier) {
  const s = String(tier || "");
  if (s.includes("Tier 1") || s.includes("Weak")) return "to Moderate Mode";
  if (s.includes("Tier 2") || s.includes("Moderate")) return "to Topper Mode";
  return "Topper Mastery";
}

export function SystemMissionHeader({ onOpenJsonImporter }) {
  const {
    daysLeft,
    activeTier,
    moduleCounters,
    tierProgressPercent,
    setIsDiagnosticOpen,
    setIsCommandPaletteOpen,
  } = useLuminaSystem();

  const daysLabel = daysLeft || "1-2 Days";
  const shortTier = getTierShortLabel(activeTier);
  const nextTargetText = getNextTierTargetLabel(activeTier);

  return (
    <header className="h-14 sticky top-0 z-40 bg-[#12161a]/90 backdrop-blur-md border-b border-white/8 px-3 sm:px-5 flex items-center justify-between gap-2 text-[#ecebe6]">
      {/* Left: Back / Chapter Switcher + Active Plan Pill */}
      <div className="flex items-center gap-2 min-w-0">
        <Link
          to="/subjects/physics"
          className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-[#b5bcba] hover:text-[#ecebe6] transition-colors shrink-0"
          title="All Physics Chapters"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>

        <div className="flex items-center gap-1.5 min-w-0">
          <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-white/10 text-white border border-white/15 shrink-0">
            CH_02
          </span>
          <span className="hidden xl:inline text-xs font-semibold text-[#ecebe6] truncate max-w-[180px]">
            Potential & Capacitance
          </span>
          <span className="hidden 2xl:inline-flex items-center gap-1 font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#8fcab5]/10 text-[#8fcab5] border border-[#8fcab5]/20 shrink-0">
            2027 CBSE
          </span>
        </div>

        <button
          type="button"
          onClick={() => setIsDiagnosticOpen(true)}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium transition-all cursor-pointer shrink-0 ${getTierBadgeStyle(
            activeTier
          )}`}
          title="Click to reconfigure Diagnostic Pace & Tier"
        >
          <span className="text-[11px]">⚡</span>
          <span className="truncate max-w-[140px] sm:max-w-none">
            {daysLabel} • {shortTier}
          </span>
          <SlidersHorizontal className="w-3 h-3 opacity-70 shrink-0" />
        </button>
      </div>

      {/* Center: Canonical Links to Dedicated Standalone Derivation & Graph Studios */}
      <nav className="hidden md:flex items-center gap-2">
        <Link
          to="/subjects/physics/chapters/electrostatic-potential/derivations"
          className="group px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-[#ecebe6] transition-all flex items-center gap-1.5 cursor-pointer"
          title="Open Dedicated Fullscreen Derivations Studio"
        >
          <PenTool className="w-3.5 h-3.5 text-[#a3bdea]" />
          <span>Derivations Studio</span>
          <span className="font-mono text-[11px] px-1.5 py-0.2 rounded-md bg-white/10 text-[#a3bdea] font-semibold">
            {moduleCounters.derivations.done}/{moduleCounters.derivations.total}
          </span>
          <ArrowUpRight className="w-3 h-3 text-[#737c78] group-hover:text-[#ecebe6] transition-colors" />
        </Link>

        <Link
          to="/subjects/physics/chapters/electrostatic-potential/graphs"
          className="group px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-[#ecebe6] transition-all flex items-center gap-1.5 cursor-pointer"
          title="Open Dedicated Fullscreen Graphs Studio"
        >
          <LineChart className="w-3.5 h-3.5 text-[#e6c17a]" />
          <span>Graphs Studio</span>
          <span className="font-mono text-[11px] px-1.5 py-0.2 rounded-md bg-white/10 text-[#e6c17a] font-semibold">
            {moduleCounters.graphs.done}/{moduleCounters.graphs.total}
          </span>
          <ArrowUpRight className="w-3 h-3 text-[#737c78] group-hover:text-[#ecebe6] transition-colors" />
        </Link>
      </nav>

      {/* Right: Animated Tier Mastery Progress + Cmd+K Search */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Tier Mastery Progress Pill */}
        <button
          type="button"
          onClick={() => setIsDiagnosticOpen(true)}
          className="flex items-center gap-2.5 px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
          title="Your current Tier Mastery completion — reach 100% to auto-level up!"
        >
          <div className="flex flex-col items-end">
            <div className="flex items-center gap-1 text-[11px] font-semibold text-[#ecebe6]">
              <Sparkles className="w-3 h-3 text-[#e6c17a]" />
              <span className="font-mono">{tierProgressPercent}%</span>
              <span className="hidden lg:inline text-[#737c78] font-normal">
                {nextTargetText}
              </span>
            </div>
            <div className="w-16 sm:w-24 lg:w-28 h-1.5 bg-white/10 rounded-full overflow-hidden mt-0.5">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${tierProgressPercent}%` }}
                transition={{ type: "spring", stiffness: 260, damping: 28 }}
                className="h-full bg-gradient-to-r from-[#8fcab5] via-[#a3bdea] to-[#c4b5fd] rounded-full"
              />
            </div>
          </div>
        </button>

        {/* Cmd+K Universal Physics Spotlight Trigger */}
        <button
          type="button"
          onClick={() => setIsCommandPaletteOpen(true)}
          className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-[#b5bcba] hover:text-[#ecebe6] transition-colors cursor-pointer"
          title="Universal Physics Spotlight (Cmd+K or /)"
        >
          <Search className="w-3.5 h-3.5 text-[#737c78]" />
          <span className="hidden lg:inline">Search ID / Topic</span>
          <kbd className="hidden sm:inline-block font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded bg-white/10 border border-white/15 text-[#b5bcba]">
            ⌘K
          </kbd>
        </button>
      </div>
    </header>
  );
}

export default SystemMissionHeader;


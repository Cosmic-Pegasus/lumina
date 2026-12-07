import React, { useState, useMemo, useId } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Compass,
  ChevronDown,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  Tag,
  Sparkles,
} from "lucide-react";
import { InlineMathText } from "./MathBlock";

const SUBSCRIPT_MAP = {
  "₀": "0",
  "₁": "1",
  "₂": "2",
  "₃": "3",
  "₄": "4",
  "₅": "5",
  "₆": "6",
  "₇": "7",
  "₈": "8",
  "₉": "9",
  "₊": "+",
  "₋": "-",
  "₌": "=",
  "₍": "(",
  "₎": ")",
  "ₐ": "a",
  "ₑ": "e",
  "ₒ": "o",
  "ₓ": "x",
  "ₔ": "e",
  "ₕ": "h",
  "ₖ": "k",
  "ₗ": "l",
  "ₘ": "m",
  "ₙ": "n",
  "ₚ": "p",
  "ᵣ": "r",
  "ₛ": "s",
  "ₜ": "t",
  "ᵢ": "i",
  "ⱼ": "j",
  "ᵤ": "u",
  "ᵥ": "v",
};

function adaptSvgForDarkBlueprint(rawSvg, instancePrefix) {
  if (!rawSvg || typeof rawSvg !== "string") return "";
  let svg = rawSvg.trim();

  // 1. Scope internal IDs so multiple SVGs on the page never collide
  const idRegex = /\bid=['"]([^'"]+)['"]/g;
  const foundIds = new Set();
  let match;
  while ((match = idRegex.exec(svg)) !== null) {
    foundIds.add(match[1]);
  }

  foundIds.forEach((origId) => {
    const scopedId = `${instancePrefix}_${origId}`;
    const escaped = origId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    svg = svg.replace(
      new RegExp(`\\bid=(['"])${escaped}\\1`, "g"),
      `id=$1${scopedId}$1`
    );
    svg = svg.replace(
      new RegExp(`url\\(#${escaped}\\)`, "g"),
      `url(#${scopedId})`
    );
    svg = svg.replace(
      new RegExp(`href=(['"])#${escaped}\\1`, "g"),
      `href=$1#${scopedId}$1`
    );
  });

  // 2. Replace Unicode combining vector arrows & subscripts inside <text> so no tofu boxes ever render
  svg = svg.replace(/([A-Za-z])\u20d7/g, "$1\u0305");
  svg = svg.replace(/\u20d7/g, "");
  svg = svg.replace(
    /[₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₒₓₔₕₖₗₘₙₚᵣₛₜᵢⱼᵤᵥ]+/g,
    (subSeq) => {
      const ascii = Array.from(subSeq)
        .map((ch) => SUBSCRIPT_MAP[ch] || ch)
        .join("");
      return `<tspan baseline-shift="sub" font-size="76%">${ascii}</tspan>`;
    }
  );

  // 3. Adapt light backgrounds on <rect>, <ellipse>, <path>, <polygon>, <circle> to dark blueprint tones
  svg = svg.replace(
    /<(rect|ellipse|path|polygon)([^>]*?)\bfill=(['"])(#ffffff|#fff|#f8fafc|#f9fafb|#f1f5f9|#fafafa|white)\3/gi,
    "<$1$2fill=$3#13181e$3"
  );
  svg = svg.replace(
    /<(rect|ellipse|path|polygon|circle)([^>]*?)\bfill=(['"])(#f3f4f6|#e5e7eb|#e2e8f0|#edf2f7|#eff6ff|#eef2ff|#f0fdf4|#fef3c7|#fee2e2)\3/gi,
    "<$1$2fill=$3#1c242e$3"
  );

  // 4. Remap dark slate/black strokes & text fills to luminous off-white for dark canvas contrast
  svg = svg.replace(
    /\b(stroke|fill)=(['"])(#111827|#0f172a|#1e293b|#1f2937|#000000|#09090b|black)\2/gi,
    "$1=$2#e5e9f0$2"
  );
  svg = svg.replace(
    /\b(stroke|fill)=(['"])(#334155|#374151|#475569|#4b5563)\2/gi,
    "$1=$2#cbd5e1$2"
  );
  svg = svg.replace(
    /\b(stroke|fill)=(['"])(#64748b|#6b7280|#9ca3af|#94a3b8)\2/gi,
    "$1=$2#7c8998$2"
  );
  svg = svg.replace(
    /\b(stroke|fill)=(['"])(#cbd5e1|#d1d5db|#e2e8f0|#e5e7eb)\2/gi,
    "$1=$2#334155$2"
  );

  // 5. Harmonize accent colors for dark mode legibility
  svg = svg.replace(
    /\b(stroke|fill)=(['"])(#2563eb|#1d4ed8|#1e40af|#3b82f6)\2/gi,
    "$1=$2#60a5fa$2"
  );
  svg = svg.replace(
    /\b(stroke|fill)=(['"])(#0284c7|#0369a1|#0ea5e9)\2/gi,
    "$1=$2#38bdf8$2"
  );
  svg = svg.replace(
    /\b(stroke|fill)=(['"])(#16a34a|#15803d|#059669|#047857)\2/gi,
    "$1=$2#34d399$2"
  );
  svg = svg.replace(
    /\b(stroke|fill)=(['"])(#7c3aed|#6d28d9|#4f46e5|#4338ca)\2/gi,
    "$1=$2#a78bfa$2"
  );
  svg = svg.replace(
    /\b(stroke|fill)=(['"])(#d97706|#b45309|#ca8a04)\2/gi,
    "$1=$2#fbbf24$2"
  );

  // Ensure crisp font stack on SVG text
  svg = svg.replace(
    /font-family=(['"])sans-serif\1/gi,
    'font-family="\'Plus Jakarta Sans\', \'Segoe UI Symbol\', sans-serif"'
  );

  return svg;
}

export function SvgBlueprintCard({
  diagram,
  badgeLabel = "0.5 Mark Diagram",
  defaultOpenGuide = false,
  compact = false,
  className = "",
}) {
  const [guideOpen, setGuideOpen] = useState(defaultOpenGuide);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [checkedLabels, setCheckedLabels] = useState({});

  const rawId = useId();
  const safePrefix = useMemo(
    () => `svg_${rawId.replace(/[^a-zA-Z0-9]/g, "")}`,
    [rawId]
  );

  const svgContent = diagram?.svg || "";
  const scopedSvg = useMemo(
    () => adaptSvgForDarkBlueprint(svgContent, safePrefix),
    [svgContent, safePrefix]
  );

  if (!diagram || !svgContent) return null;

  const title =
    diagram.diagram_title ||
    diagram.title ||
    diagram.caption ||
    "CBSE Standard Schematic Blueprint";
  const whatToDraw = diagram.what_to_draw || "";
  const mistakeToAvoid = diagram.angle_or_direction_mistake_to_avoid || "";
  const halfMarkRule = diagram.how_not_to_lose_half_mark || "";
  const requiredLabels = Array.isArray(diagram.required_labels_drawn)
    ? diagram.required_labels_drawn
    : Array.isArray(diagram.must_label_for_full_marks)
    ? diagram.must_label_for_full_marks
    : [];

  const hasExaminerGuide = Boolean(
    whatToDraw || mistakeToAvoid || halfMarkRule || requiredLabels.length > 0
  );

  const toggleLabel = (idx) => {
    setCheckedLabels((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <>
      <div
        className={`rounded-2xl border border-white/[0.08] bg-[#12161a] overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.28)] my-2.5 ${className}`}
      >
        {/* Blueprint Header Bar */}
        <div className="flex items-center justify-between gap-2 px-4 py-2.5 bg-[#161b21] border-b border-white/[0.07]">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#a3bdea]/12 text-[#a3bdea] border border-[#a3bdea]/25 font-mono text-[11px] font-semibold shrink-0">
              <Compass className="w-3 h-3" />
              {badgeLabel}
            </span>
            <h4 className="text-xs sm:text-sm font-semibold text-[#ecebe6] truncate">
              <InlineMathText text={title} />
            </h4>
          </div>

          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setLightboxOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium text-[#b5bcba] hover:text-white bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 transition-colors shrink-0 cursor-pointer"
            title="Expand blueprint to full-screen zoomable view"
          >
            <Maximize2 className="w-3.5 h-3.5 text-[#a3bdea]" />
            <span>Expand</span>
          </button>
        </div>

        {/* Dark Blueprint Frame */}
        <div className="px-3.5 pt-3 pb-2.5 bg-[#0f1317]">
          <div
            onClick={() => {
              setZoom(1);
              setLightboxOpen(true);
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setZoom(1);
                setLightboxOpen(true);
              }
            }}
            className={`bg-[#13181e] border border-white/[0.07] rounded-xl p-3.5 flex flex-col items-center justify-center [&_svg]:w-full [&_svg]:h-auto ${
              compact ? "[&_svg]:max-h-[200px]" : "[&_svg]:max-h-[250px]"
            } cursor-zoom-in transition-all hover:border-[#a3bdea]/30`}
            style={{
              backgroundImage:
                "radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1px)",
              backgroundSize: "18px 18px",
            }}
          >
            <div
              className="w-full flex items-center justify-center overflow-x-auto"
              dangerouslySetInnerHTML={{ __html: scopedSvg }}
            />
          </div>
        </div>

        {/* Collapsible Examiner 0.5-Mark Drawing Guide Pill & Panel */}
        {hasExaminerGuide && (
          <div className="border-t border-white/[0.07] bg-[#151a20]">
            <button
              type="button"
              onClick={() => setGuideOpen((v) => !v)}
              className="w-full flex items-center justify-between gap-2 px-4 py-2 text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#d5dcd9]">
                  <span>📐 Examiner 0.5-Mark Drawing Guide</span>
                </span>
                {requiredLabels.length > 0 && (
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-[#8fcab5]/12 text-[#8fcab5] border border-[#8fcab5]/25">
                    {requiredLabels.length} Mandatory Labels
                  </span>
                )}
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#b5bcba]">
                <span>{guideOpen ? "Hide Guide" : "Inspect Checklist"}</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    guideOpen ? "rotate-180" : ""
                  }`}
                />
              </span>
            </button>

            <AnimatePresence initial={false}>
              {guideOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="overflow-hidden"
                >
                  <div className="px-4 pb-3.5 pt-2 space-y-3 border-t border-white/[0.06] bg-[#12161a]">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                      {whatToDraw && (
                        <div className="p-3 rounded-xl bg-[#161b21] border border-white/[0.07]">
                          <div className="flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider text-[#a3bdea] mb-1">
                            <Sparkles className="w-3.5 h-3.5 text-[#a3bdea]" />
                            What to Draw in Exam
                          </div>
                          <p className="text-xs text-[#d5dcd9] leading-relaxed">
                            <InlineMathText text={whatToDraw} />
                          </p>
                        </div>
                      )}

                      {mistakeToAvoid && (
                        <div className="p-3 rounded-xl bg-[#eba198]/[0.07] border border-[#eba198]/20">
                          <div className="flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider text-[#eba198] mb-1">
                            <AlertTriangle className="w-3.5 h-3.5 text-[#eba198]" />
                            Angle / Arrow Trap
                          </div>
                          <p className="text-xs text-[#ecebe6] leading-relaxed">
                            <InlineMathText text={mistakeToAvoid} />
                          </p>
                        </div>
                      )}

                      {halfMarkRule && (
                        <div className="p-3 rounded-xl bg-[#e6c17a]/[0.07] border border-[#e6c17a]/20">
                          <div className="flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider text-[#e6c17a] mb-1">
                            <ShieldCheck className="w-3.5 h-3.5 text-[#e6c17a]" />
                            Save Your 0.5 Mark
                          </div>
                          <p className="text-xs text-[#ecebe6] leading-relaxed">
                            <InlineMathText text={halfMarkRule} />
                          </p>
                        </div>
                      )}
                    </div>

                    {requiredLabels.length > 0 && (
                      <div className="pt-1">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold uppercase tracking-wider text-[#889290]">
                            <Tag className="w-3 h-3 text-[#8fcab5]" />
                            Required Labels Drawn (Tap to verify on your sheet)
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {requiredLabels.map((lbl, idx) => {
                            const checked = Boolean(checkedLabels[idx]);
                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => toggleLabel(idx)}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono transition-all cursor-pointer border ${
                                  checked
                                    ? "bg-[#8fcab5]/15 text-[#8fcab5] border-[#8fcab5]/40"
                                    : "bg-[#171d22] text-[#d5dcd9] border-white/10 hover:border-white/20"
                                }`}
                              >
                                <CheckCircle2
                                  className={`w-3.5 h-3.5 ${
                                    checked
                                      ? "text-[#8fcab5]"
                                      : "text-[#6e7775]"
                                  }`}
                                />
                                <InlineMathText text={String(lbl)} />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Full-Screen Zoomable Blueprint Lightbox Modal */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#080a0c]/85 backdrop-blur-md flex flex-col items-center justify-center p-3 sm:p-6"
            onClick={() => setLightboxOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: "spring", stiffness: 360, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-5xl max-h-[92vh] bg-[#12161a] rounded-2xl border border-white/12 shadow-2xl flex flex-col overflow-hidden"
            >
              {/* Lightbox Top Bar */}
              <div className="flex items-center justify-between gap-3 px-4 py-3 bg-[#161b21] border-b border-white/10">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="px-2 py-0.5 rounded bg-[#a3bdea]/15 text-[#a3bdea] border border-[#a3bdea]/30 font-mono text-xs font-semibold shrink-0">
                    {badgeLabel}
                  </span>
                  <h3 className="text-sm font-semibold text-[#ecebe6] truncate">
                    <InlineMathText text={title} />
                  </h3>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setZoom((z) =>
                        Math.max(0.75, Number((z - 0.25).toFixed(2)))
                      )
                    }
                    className="p-1.5 rounded-lg bg-[#1d242c] border border-white/10 text-[#d5dcd9] hover:text-white cursor-pointer"
                    title="Zoom Out"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <span className="font-mono text-xs font-semibold text-[#ecebe6] px-2">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setZoom((z) =>
                        Math.min(2.5, Number((z + 0.25).toFixed(2)))
                      )
                    }
                    className="p-1.5 rounded-lg bg-[#1d242c] border border-white/10 text-[#d5dcd9] hover:text-white cursor-pointer"
                    title="Zoom In"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom(1)}
                    className="p-1.5 rounded-lg bg-[#1d242c] border border-white/10 text-[#d5dcd9] hover:text-white cursor-pointer"
                    title="Reset Zoom"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(false)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#8fcab5] text-[#0b1512] text-xs font-bold hover:bg-[#9fd6c2] ml-1 cursor-pointer"
                  >
                    <Minimize2 className="w-3.5 h-3.5" />
                    <span>Close</span>
                  </button>
                </div>
              </div>

              {/* Zoomable SVG Canvas */}
              <div
                className="flex-1 overflow-auto p-6 flex items-center justify-center bg-[#13181e]"
                style={{
                  backgroundImage:
                    "radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)",
                  backgroundSize: "20px 20px",
                }}
              >
                <div
                  style={{
                    transform: `scale(${zoom})`,
                    transformOrigin: "center center",
                  }}
                  className="w-full max-w-3xl transition-transform duration-150 [&_svg]:w-full [&_svg]:h-auto"
                  dangerouslySetInnerHTML={{ __html: scopedSvg }}
                />
              </div>

              {/* Bottom Quick Summary in Lightbox */}
              {hasExaminerGuide && (
                <div className="px-4 py-3 bg-[#161b21] border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="text-[#d5dcd9]">
                    {halfMarkRule ? (
                      <>
                        <span className="font-semibold text-[#e6c17a]">
                          0.5M Rule:{" "}
                        </span>
                        <InlineMathText text={halfMarkRule} />
                      </>
                    ) : (
                      whatToDraw && <InlineMathText text={whatToDraw} />
                    )}
                  </div>
                  {requiredLabels.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {requiredLabels.map((lbl, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded bg-[#1d242c] border border-white/10 font-mono text-[11px] text-[#d5dcd9]"
                        >
                          <InlineMathText text={String(lbl)} />
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default SvgBlueprintCard;

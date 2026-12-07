// src/components/shared/MathBlock.jsx
import React, { useMemo, useState } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import { Check, Copy, ArrowUpRight } from "lucide-react";
import { cleanId, cleanText } from "../../utils/normalizeLuminaData";

/**
 * Strips outer $ or $$ delimiters from a LaTeX string.
 */
export function stripMathDelimiters(str = "") {
  let s = String(str).trim();
  if (s.startsWith("$$") && s.endsWith("$$")) {
    return s.slice(2, -2).trim();
  }
  if (s.startsWith("\\[") && s.endsWith("\\]")) {
    return s.slice(2, -2).trim();
  }
  if (s.startsWith("$") && s.endsWith("$") && s.slice(1, -1).indexOf("$") === -1) {
    return s.slice(1, -1).trim();
  }
  return s;
}

export function renderKatexToHtml(latexStr, displayMode = true) {
  if (!latexStr) return "";
  const raw = stripMathDelimiters(cleanText(String(latexStr)));
  if (!raw) return "";
  try {
    return katex.renderToString(raw, {
      displayMode,
      throwOnError: false,
      strict: "ignore",
      trust: false,
    });
  } catch {
    return `<code>${raw}</code>`;
  }
}

/**
 * Standalone display equation block with left accent border and copy button.
 */
export function MathBlock({
  latex,
  variant = "indigo", // "indigo" | "emerald" | "amber" | "purple" | "neutral"
  showCopy = true,
  blurred = false,
  onReveal,
  className = "",
}) {
  const [copied, setCopied] = useState(false);

  const html = useMemo(() => renderKatexToHtml(latex, true), [latex]);
  if (!latex) return null;

  const variantClasses = {
    indigo:
      "bg-[#161b22] border border-white/[0.07] border-l-2 border-l-[#a3bdea] text-[#ecebe6]",
    emerald:
      "bg-[#141d1b] border border-white/[0.07] border-l-2 border-l-[#8fcab5] text-[#ecebe6]",
    amber:
      "bg-[#1d1a14] border border-white/[0.07] border-l-2 border-l-[#e6c17a] text-[#ecebe6]",
    purple:
      "bg-[#191622] border border-white/[0.07] border-l-2 border-l-[#c4b5fd] text-[#ecebe6]",
    neutral:
      "bg-[#15191d] border border-white/[0.07] border-l-2 border-l-white/30 text-[#ecebe6]",
  };

  const handleCopy = (e) => {
    e.stopPropagation();
    try {
      navigator.clipboard?.writeText(stripMathDelimiters(latex));
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      // ignore
    }
  };

  return (
    <div
      onClick={() => {
        if (blurred && onReveal) onReveal();
      }}
      className={`group relative px-4 py-2.5 rounded-xl my-1.5 overflow-x-auto transition-all ${
        variantClasses[variant] || variantClasses.indigo
      } ${blurred ? "cursor-pointer select-none" : ""} ${className}`}
    >
      <div
        style={blurred ? { filter: "blur(6px)" } : undefined}
        className="py-0.5 text-[15px] leading-relaxed transition-all duration-200 [&_.katex-display]:!my-1 [&_.katex-display]:!text-left [&_.katex]:text-[#ecebe6]"
        dangerouslySetInnerHTML={{ __html: html }}
      />
      {blurred && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0c0f12]/60 backdrop-blur-[2px]">
          <span className="px-3 py-1 rounded-full bg-[#171d22] border border-white/15 text-[#ecebe6] font-mono text-xs font-semibold shadow-sm">
            Tap to Reveal Equation
          </span>
        </div>
      )}
      {showCopy && !blurred && (
        <button
          type="button"
          onClick={handleCopy}
          title="Copy LaTeX"
          aria-label="Copy LaTeX"
          className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity absolute top-2 right-2 p-1.5 rounded-lg bg-[#1d242c] border border-white/10 text-[#b5bcba] hover:text-white shadow-sm cursor-pointer"
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-[#8fcab5]" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
        </button>
      )}
    </div>
  );
}

export default MathBlock;

/**
 * Pure inline KaTeX span for variable symbols, units, or short formulas.
 */
export function InlineLatex({ latex, className = "" }) {
  const html = useMemo(() => renderKatexToHtml(latex, false), [latex]);
  if (!latex) return null;
  return (
    <span
      className={`inline-block align-baseline [&_.katex]:text-[0.98em] ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/**
 * Converts Unicode combining vector arrows (e.g. E⃗, F⃗ₑₓₜ, F⃗ₑ, u⃗ₓ) and rare Unicode subscript letters
 * in plain text into inline $...$ KaTeX or clean ASCII subscripts so no font ever renders a missing-glyph tofu box.
 */
function normalizeUnicodeVectorsInText(str) {
  if (!str) return str;
  let out = str;
  if (out.includes("\u20d7")) {
    out = out
      .replace(/F\u20d7ₑₓₜ/g, "$\\vec{F}_{\\text{ext}}$")
      .replace(/F\u20d7_B/g, "$\\vec{F}_B$")
      .replace(/F\u20d7ₑ/g, "$\\vec{F}_e$")
      .replace(/u\u20d7ₓ/g, "$\\vec{u}_x$")
      .replace(/d\s*l\u20d7/g, "$d\\vec{l}$")
      .replace(/d\s*r\u20d7/g, "$d\\vec{r}$")
      .replace(/([A-Za-z])\u20d7/g, "$\\vec{$1}$")
      .replace(/\u20d7/g, "");
  }
  out = out
    .replace(/Wₑₓₜ/g, "$W_{\\text{ext}}$")
    .replace(/Fₑₓₜ/g, "$F_{\\text{ext}}$")
    .replace(/Vₚ/g, "$V_P$")
    .replace(/Vᵣ/g, "$V_R$")
    .replace(/V∞/g, "$V_\\infty$")
    .replace(/n̂/g, "$\\hat{n}$")
    .replace(/r̂/g, "$\\hat{r}$");
  return out;
}

/**
 * Renders bold markdown `**...**` and inline `$...$` / `$$...$$` KaTeX inside prose text.
 * Parses outer `**...**` first so bold spans containing `$math$` render cleanly without raw asterisks.
 */
function renderInlineSegments(rawLine) {
  if (!rawLine) return null;
  const line = normalizeUnicodeVectorsInText(String(rawLine));

  // 1. Parse **bold** segments FIRST (even if they wrap $...$ math)
  if (line.includes("**")) {
    const boldParts = line.split(/(\*\*[\s\S]+?\*\*)/g);
    if (boldParts.length > 1) {
      return boldParts.map((bPart, bIdx) => {
        if (!bPart) return null;
        if (bPart.startsWith("**") && bPart.endsWith("**") && bPart.length > 4) {
          const innerBold = bPart.slice(2, -2);
          return (
            <strong key={bIdx} className="font-semibold text-[#ecebe6]">
              {renderInlineSegments(innerBold)}
            </strong>
          );
        }
        return (
          <React.Fragment key={bIdx}>
            {renderInlineSegments(bPart.replace(/\*\*/g, ""))}
          </React.Fragment>
        );
      });
    }
  }

  // 2. If the string has no `$` at all, check if it is a raw LaTeX expression
  if (!line.includes("$")) {
    const looksLikePureLatex =
      /\\(dfrac|frac|vec|hat|int|oint|sum|sqrt|implies|propto|times|epsilon|varepsilon|sigma|theta|pi|Delta|nabla|lvert|rvert|left|right|text|boxed)/.test(
        line
      );

    if (looksLikePureLatex) {
      return <InlineLatex latex={line} />;
    }
  }

  // 3. Split by $$...$$ or $...$
  const mathParts = line.split(/(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/g);

  return mathParts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith("$$") && part.endsWith("$$")) {
      const inner = part.slice(2, -2);
      return <InlineLatex key={idx} latex={inner} className="mx-0.5" />;
    }
    if (part.startsWith("$") && part.endsWith("$") && part.length > 2) {
      const inner = part.slice(1, -1);
      return <InlineLatex key={idx} latex={inner} className="mx-0.5" />;
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function RichMathText({ text, className = "" }) {
  if (!text) return null;
  const cleaned = cleanText(String(text));
  const lines = cleaned.split("\n");

  if (lines.length === 1) {
    return <span className={className}>{renderInlineSegments(cleaned)}</span>;
  }

  return (
    <span className={`block space-y-2 ${className}`}>
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return null;
        const isAssertion = /^Assertion\s*\(A\)\s*:/i.test(trimmed);
        const isReason = /^Reason\s*\(R\)\s*:/i.test(trimmed);
        if (isAssertion || isReason) {
          const colonIdx = trimmed.indexOf(":");
          const prefix = trimmed.slice(0, colonIdx + 1);
          const rest = trimmed.slice(colonIdx + 1).trim();
          return (
            <span
              key={idx}
              className="block p-3 rounded-xl bg-[#161b21] border border-white/10 text-[#ecebe6]"
            >
              <strong className="font-semibold text-[#a3bdea] mr-1.5">
                {prefix}
              </strong>
              {renderInlineSegments(rest)}
            </span>
          );
        }
        return (
          <span key={idx} className="block">
            {renderInlineSegments(trimmed)}
          </span>
        );
      })}
    </span>
  );
}

export const InlineMathText = RichMathText;

/**
 * Universal Foreign-Key Badge (`DERIV_08`, `GRAPH_11`, `Q_59`, `FORM_10_02`, `TOPIC_05`, `ARCH_Q12`)
 * Clicking opens the right-hand Instant Peek Drawer without losing scroll position.
 */
export function ForeignKeyBadge({
  id,
  onPeek,
  onClick,
  size = "sm",
  className = "",
}) {
  const cleaned = cleanId(id);
  if (!cleaned) return null;

  const upper = cleaned.toUpperCase();
  let tone =
    "bg-white/[0.06] text-[#d5dcd9] border-white/12 hover:bg-white/[0.12]";
  if (upper.startsWith("DERIV_")) {
    tone =
      "bg-[#a3bdea]/12 text-[#a3bdea] border-[#a3bdea]/25 hover:bg-[#a3bdea]/20";
  } else if (upper.startsWith("GRAPH_")) {
    tone =
      "bg-[#8fcab5]/12 text-[#8fcab5] border-[#8fcab5]/25 hover:bg-[#8fcab5]/20";
  } else if (upper.startsWith("Q_")) {
    tone =
      "bg-[#c4b5fd]/12 text-[#c4b5fd] border-[#c4b5fd]/25 hover:bg-[#c4b5fd]/20";
  } else if (upper.startsWith("FORM_")) {
    tone =
      "bg-[#e6c17a]/12 text-[#e6c17a] border-[#e6c17a]/25 hover:bg-[#e6c17a]/20";
  } else if (upper.startsWith("TOPIC_")) {
    tone =
      "bg-sky-400/12 text-sky-300 border-sky-400/25 hover:bg-sky-400/20";
  } else if (upper.startsWith("ARCH_")) {
    tone =
      "bg-[#eba198]/12 text-[#eba198] border-[#eba198]/25 hover:bg-[#eba198]/20";
  }

  const sizeClass =
    size === "xs"
      ? "px-1.5 py-0.5 text-[10px]"
      : "px-2 py-0.5 text-[11px]";

  const handler = onPeek || onClick;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        if (handler) handler(cleaned);
      }}
      title={`Instant Peek: ${cleaned}`}
      className={`inline-flex items-center gap-1 font-mono font-semibold rounded-md border transition-all cursor-pointer ${tone} ${sizeClass} ${className}`}
    >
      <span>{cleaned}</span>
      <ArrowUpRight className="w-2.5 h-2.5 opacity-70" />
    </button>
  );
}

import React, { useMemo, useState } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { Check, Copy } from 'lucide-react';
import LatexText from '../../components/LatexText';
import { cleanText } from './normalizeQuestions';

function stripOuterMathDelimiters(str = '') {
  let s = String(str).trim();
  if (s.startsWith('$$') && s.endsWith('$$')) {
    return s.slice(2, -2).trim();
  }
  if (s.startsWith('$') && s.endsWith('$')) {
    return s.slice(1, -1).trim();
  }
  return s;
}

export function renderDisplayMathHtml(latexStr) {
  if (!latexStr) return '';
  const clean = stripOuterMathDelimiters(cleanText(latexStr));
  try {
    return katex.renderToString(clean, {
      displayMode: true,
      throwOnError: false,
      strict: 'ignore',
      trust: false,
    });
  } catch {
    return `<code>${clean}</code>`;
  }
}

/**
 * Standalone equation block with generous vertical breathing room for `\dfrac` fractions.
 */
export default function MathBlock({
  latex,
  variant = 'indigo', // 'indigo' | 'emerald' | 'amber'
  showCopy = true,
  className = '',
}) {
  const [copied, setCopied] = useState(false);

  const html = useMemo(() => renderDisplayMathHtml(latex), [latex]);
  if (!latex) return null;

  const variantClasses = {
    indigo: 'bg-slate-50/90 border-l-2 border-indigo-500 text-slate-900',
    emerald: 'bg-emerald-50/70 border-l-2 border-emerald-600 text-slate-900',
    amber: 'bg-amber-50/60 border-l-2 border-amber-500 text-slate-900',
  };

  const handleCopy = (e) => {
    e.stopPropagation();
    try {
      navigator.clipboard?.writeText(stripOuterMathDelimiters(latex));
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      /* ignore */
    }
  };

  return (
    <div
      className={`group relative px-4 py-2.5 rounded-r-lg my-1.5 overflow-x-auto transition-colors ${
        variantClasses[variant] || variantClasses.indigo
      } ${className}`}
    >
      <div
        className="py-1 text-[15px] leading-relaxed [&_.katex-display]:!my-1 [&_.katex-display]:!text-left [&_.katex]:text-slate-900"
        dangerouslySetInnerHTML={{ __html: html }}
      />
      {showCopy && (
        <button
          type="button"
          onClick={handleCopy}
          title="Copy LaTeX equation"
          aria-label="Copy LaTeX equation"
          className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity absolute top-2 right-2 p-1.5 rounded-md bg-white/90 border border-slate-200 text-slate-500 hover:text-slate-800 shadow-sm cursor-pointer"
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-emerald-600" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
        </button>
      )}
    </div>
  );
}

/**
 * Renders text with inline `$...$` KaTeX math and preserves line breaks
 * (important for Assertion-Reason questions with `\nAssertion (A): ... \nReason (R): ...`).
 */
export function InlineMathText({ text, className = '' }) {
  if (!text) return null;
  const cleaned = cleanText(text);
  const lines = cleaned.split('\n');

  if (lines.length === 1) {
    return <LatexText text={cleaned} className={className} />;
  }

  return (
    <span className={`block space-y-2 ${className}`}>
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return null;
        const isAssertion = /^Assertion\s*\(A\)\s*:/i.test(trimmed);
        const isReason = /^Reason\s*\(R\)\s*:/i.test(trimmed);
        if (isAssertion || isReason) {
          const colonIdx = trimmed.indexOf(':');
          const prefix = trimmed.slice(0, colonIdx + 1);
          const rest = trimmed.slice(colonIdx + 1).trim();
          return (
            <span
              key={idx}
              className="block p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-slate-800"
            >
              <strong className="font-semibold text-indigo-700 mr-1.5">
                {prefix}
              </strong>
              <LatexText text={rest} />
            </span>
          );
        }
        return (
          <span key={idx} className="block">
            <LatexText text={trimmed} />
          </span>
        );
      })}
    </span>
  );
}

import React from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

/**
 * Safely renders string with embedded $inline LaTeX$
 */
function renderWithInlineLatex(str) {
  if (!str || typeof str !== 'string') return null;
  const tokens = str.split(/(\$[^$]+?\$)/g);

  return tokens.map((token, idx) => {
    if (token.startsWith('$') && token.endsWith('$') && token.length > 2) {
      let math = token.slice(1, -1).trim();
      // Fix common markdown bold artifacts: *{2} -> _{2}
      math = math.replace(/\*\{/g, '_{');
      try {
        const html = katex.renderToString(math, {
          displayMode: false,
          throwOnError: false,
        });
        return (
          <span
            key={idx}
            className="inline-block px-0.5 align-baseline text-current"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      } catch {
        return <span key={idx}>{token}</span>;
      }
    }
    return <span key={idx}>{token}</span>;
  });
}

/**
 * Highlights **keyword** tokens inside text as high-contrast CBSE examiner pills,
 * and seamlessly renders embedded $inline LaTeX$ mathematics/chemistry.
 */
export function FormatKeywords({ text, variant = 'emerald' }) {
  if (!text || typeof text !== 'string') return null;

  // Split on bold markdown **...**
  const parts = text.split(/(\*\*.*?\*\*)/g);

  return (
    <span>
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          const content = part.slice(2, -2);
          if (variant === 'blue') {
            return (
              <span
                key={i}
                className="inline-block mx-0.5 px-2 py-0.5 rounded-md font-medium text-sky-200 bg-sky-500/10 border border-sky-500/20 text-[12px] tracking-wide"
              >
                {renderWithInlineLatex(content)}
              </span>
            );
          }
          if (variant === 'amber') {
            return (
              <span
                key={i}
                className="inline-block mx-0.5 px-2 py-0.5 rounded-md font-medium text-amber-200 bg-amber-500/10 border border-amber-500/20 text-[12px] tracking-wide"
              >
                {renderWithInlineLatex(content)}
              </span>
            );
          }
          // Default Emerald
          return (
            <span
              key={i}
              className="inline-block mx-0.5 px-2 py-0.5 rounded-md font-medium text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 text-[12px] tracking-wide"
            >
              {renderWithInlineLatex(content)}
            </span>
          );
        }
        return <span key={i}>{renderWithInlineLatex(part)}</span>;
      })}
    </span>
  );
}

export default FormatKeywords;

import React, { useState } from 'react';
import { SafeBlockMath } from '../LatexText';
import { normalizeLatex } from '../../utils/textUtils';
import { Copy, Check } from 'lucide-react';

interface MathDisplayBlockProps {
  latex: string;
  label?: string;
  caption?: string;
  className?: string;
  copyable?: boolean;
}

export const MathDisplayBlock: React.FC<MathDisplayBlockProps> = ({
  latex,
  label,
  caption,
  className = '',
  copyable = true
}) => {
  const [copied, setCopied] = useState(false);

  if (!latex) return null;

  // Clean raw LaTeX
  let cleanLatex = normalizeLatex(latex).trim();
  if (cleanLatex.startsWith('$$') && cleanLatex.endsWith('$$')) {
    cleanLatex = cleanLatex.slice(2, -2).trim();
  } else if (cleanLatex.startsWith('$') && cleanLatex.endsWith('$')) {
    cleanLatex = cleanLatex.slice(1, -1).trim();
  }

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(cleanLatex);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={`relative my-2 rounded-2xl border border-white/[0.08] bg-[#0B0D13] p-4 sm:p-5 transition-all duration-200 hover:border-amber-500/30 group ${className}`}
    >
      {(label || caption) && (
        <div className="mb-2 flex items-center justify-between text-xs font-mono font-bold tracking-wider text-amber-400 uppercase">
          <span>{label || caption}</span>
        </div>
      )}

      {/* Copy button */}
      {copyable && (
        <button
          onClick={handleCopy}
          className="absolute top-3 right-3 flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[11px] font-mono text-[#8E929F] opacity-0 transition-opacity duration-200 hover:border-amber-500/40 hover:text-white group-hover:opacity-100 focus:opacity-100"
          title="Copy LaTeX"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-emerald-400" />
              <span className="text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      )}

      {/* Math container */}
      <div className="w-full text-center py-1 overflow-x-auto text-amber-100">
        <SafeBlockMath math={cleanLatex} />
      </div>
    </div>
  );
};

export default MathDisplayBlock;

import React, { useState, useMemo } from 'react';
import { SafeInlineMath, SafeBlockMath } from '../LatexText';
import { splitIntoSentences, normalizeLatex } from '../../utils/textUtils';

interface RichMathTextProps {
  text?: string | null;
  recallMode?: boolean;
  asPoints?: boolean;
  className?: string;
  pillClassName?: string;
  bulletColor?: 'amber' | 'emerald' | 'rose' | 'sky' | 'teal';
}

interface MathToken {
  type: 'text' | 'inlineMath' | 'blockMath';
  content: string;
}

interface TextSegment {
  isKeyword: boolean;
  tokens: MathToken[];
}

/**
 * Checks if a word contains LaTeX syntax or commands
 */
const isMathTrigger = (word: string) => /[\\_^={}]/.test(word);

const isPotentialMathContinuation = (word: string) =>
  /[\\_^={}]/.test(word) ||
  /^[+\-<>*/=]$/.test(word.trim()) ||
  /^[A-Za-z]$/.test(word) ||
  /^\d+(\.\d+)?$/.test(word) ||
  /^[()\[\].,;:]$/.test(word);

/**
 * Groups raw text that contains un-delimited LaTeX (e.g. \vec{E} = (10x+5)\hat{i})
 */
function groupImplicitMathTokens(text: string): MathToken[] {
  if (!text) return [];

  // If text already has no backslashes or triggers, return plain text
  if (!isMathTrigger(text)) {
    return [{ type: 'text', content: text }];
  }

  const words = text.split(/(\s+)/);
  const grouped: MathToken[] = [];
  let currentMath: string | null = null;

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const isSpace = /^\s+$/.test(word);

    if (isSpace) {
      if (currentMath !== null) {
        currentMath += word;
      } else {
        grouped.push({ type: 'text', content: word });
      }
      continue;
    }

    const triggered = isMathTrigger(word);

    if (currentMath !== null) {
      if (triggered || isPotentialMathContinuation(word)) {
        currentMath += word;
      } else {
        const trailingSpaces = currentMath.match(/\s+$/);
        if (trailingSpaces) {
          currentMath = currentMath.slice(0, currentMath.length - trailingSpaces[0].length);
          grouped.push({ type: 'inlineMath', content: currentMath });
          grouped.push({ type: 'text', content: trailingSpaces[0] });
        } else {
          grouped.push({ type: 'inlineMath', content: currentMath });
        }
        currentMath = null;
        grouped.push({ type: 'text', content: word });
      }
    } else {
      if (triggered) {
        currentMath = word;
      } else {
        grouped.push({ type: 'text', content: word });
      }
    }
  }

  if (currentMath !== null) {
    const trailingSpaces = currentMath.match(/\s+$/);
    if (trailingSpaces) {
      currentMath = currentMath.slice(0, currentMath.length - trailingSpaces[0].length);
      grouped.push({ type: 'inlineMath', content: currentMath });
      grouped.push({ type: 'text', content: trailingSpaces[0] });
    } else {
      grouped.push({ type: 'inlineMath', content: currentMath });
    }
  }

  return grouped;
}

/**
 * Tokenizes text by explicit math ($$, $) and implicit LaTeX syntax
 */
function tokenizeMathAndText(input: string): MathToken[] {
  if (!input) return [];

  // If the entire input is already pure LaTeX without $ delimiters
  const trimmed = input.trim();
  if (
    !trimmed.includes('$') &&
    (trimmed.startsWith('\\') || (isMathTrigger(trimmed) && trimmed.includes('=')))
  ) {
    // Check if it's primarily an equation
    return [{ type: 'inlineMath', content: trimmed }];
  }

  const mathRegex = /(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/g;
  const tokens: MathToken[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = mathRegex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      const rawText = input.slice(lastIndex, match.index);
      // Group implicit math inside the non-delimited text segment
      tokens.push(...groupImplicitMathTokens(rawText));
    }

    const token = match[0];
    if (token.startsWith('$$') && token.endsWith('$$')) {
      tokens.push({
        type: 'blockMath',
        content: token.slice(2, -2).trim()
      });
    } else if (token.startsWith('$') && token.endsWith('$')) {
      tokens.push({
        type: 'inlineMath',
        content: token.slice(1, -1).trim()
      });
    }

    lastIndex = mathRegex.lastIndex;
  }

  if (lastIndex < input.length) {
    const rawText = input.slice(lastIndex);
    tokens.push(...groupImplicitMathTokens(rawText));
  }

  return tokens;
}

/**
 * Individual Keyword Pill with Tap-To-Reveal support in Active Recall Mode
 */
const KeywordPill: React.FC<{
  tokens: MathToken[];
  recallMode: boolean;
  className?: string;
}> = ({ tokens, recallMode, className = '' }) => {
  const [isRevealed, setIsRevealed] = useState(false);

  const showText = !recallMode || isRevealed;

  const handleClick = (e: React.MouseEvent) => {
    if (recallMode && !isRevealed) {
      e.stopPropagation();
      setIsRevealed(true);
    }
  };

  const renderedContent = tokens.map((token, tokIdx) => {
    if (token.type === 'blockMath') {
      return (
        <span key={tokIdx} className="block my-1 overflow-x-auto max-w-full">
          <SafeBlockMath math={token.content} />
        </span>
      );
    }
    if (token.type === 'inlineMath') {
      return <SafeInlineMath key={tokIdx} math={token.content} />;
    }
    return <span key={tokIdx}>{token.content}</span>;
  });

  if (recallMode && !showText) {
    return (
      <span
        onClick={handleClick}
        className="inline-flex items-center gap-1 mx-1 px-2 py-0.5 rounded-md cursor-pointer select-none bg-amber-500/20 border border-amber-500/40 text-amber-300 font-mono text-xs transition-all duration-200 hover:bg-amber-500/30 hover:border-amber-400 group shadow-xs shadow-amber-500/10"
        title="Active Recall: Tap to reveal CBSE keyword"
      >
        <span className="blur-[5px] group-hover:blur-[2px] transition-all">
          {renderedContent}
        </span>
        <span className="text-[10px] uppercase tracking-wider text-amber-400/90 font-bold ml-0.5">
          [Tap to Reveal]
        </span>
      </span>
    );
  }

  return (
    <span
      onClick={handleClick}
      className={`inline-block my-0.5 px-1.5 py-0.5 rounded-md font-medium text-xs sm:text-sm tracking-wide bg-amber-500/15 text-amber-200 border border-amber-500/30 transition-all ${
        recallMode && isRevealed ? 'ring-1 ring-amber-400/50 bg-amber-500/25' : ''
      } ${className}`}
      title="CBSE Board Marking Scheme Keyword"
    >
      {renderedContent}
    </span>
  );
};

/**
 * Renders a single sentence segment
 */
const SingleSegmentRenderer: React.FC<{
  text: string;
  recallMode: boolean;
  pillClassName?: string;
}> = ({ text, recallMode, pillClassName }) => {
  const normalized = normalizeLatex(text);
  const parts = normalized.split(/\*\*([\s\S]+?)\*\*/g);

  const segments: TextSegment[] = parts.map((part, index) => {
    const isKeyword = index % 2 === 1;
    return {
      isKeyword,
      tokens: tokenizeMathAndText(part)
    };
  });

  return (
    <>
      {segments.map((segment, segIdx) => {
        if (segment.isKeyword) {
          return (
            <KeywordPill
              key={segIdx}
              tokens={segment.tokens}
              recallMode={recallMode}
              className={pillClassName}
            />
          );
        }

        return (
          <span key={segIdx}>
            {segment.tokens.map((token, tokIdx) => {
              if (token.type === 'blockMath') {
                return (
                  <span key={tokIdx} className="block my-2 overflow-x-auto max-w-full">
                    <SafeBlockMath math={token.content} />
                  </span>
                );
              }
              if (token.type === 'inlineMath') {
                return <SafeInlineMath key={tokIdx} math={token.content} />;
              }
              return <span key={tokIdx}>{token.content}</span>;
            })}
          </span>
        );
      })}
    </>
  );
};

const bulletDotStyles = {
  amber: 'bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.5)]',
  emerald: 'bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.5)]',
  rose: 'bg-rose-400 shadow-[0_0_8px_rgba(244,63,94,0.5)]',
  sky: 'bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.5)]',
  teal: 'bg-teal-400 shadow-[0_0_8px_rgba(20,184,166,0.5)]',
};

export const RichMathText: React.FC<RichMathTextProps> = ({
  text,
  recallMode = false,
  asPoints = false,
  className = '',
  pillClassName = '',
  bulletColor = 'amber'
}) => {
  if (!text) return null;

  // If point-wise requested, split sentences into distinct points
  if (asPoints) {
    const points = splitIntoSentences(text);
    if (points.length === 0) return null;

    const dotStyle = bulletDotStyles[bulletColor] || bulletDotStyles.amber;

    return (
      <ul className={`list-none m-0 p-0 space-y-3 ${className}`}>
        {points.map((point, idx) => (
          <li key={idx} className="flex items-start gap-3 group/point">
            <span
              className={`w-1.5 h-1.5 rounded-full mt-2.5 shrink-0 ${dotStyle} group-hover/point:scale-125 transition-transform duration-200`}
              aria-hidden="true"
            />
            <span className="flex-1 leading-relaxed text-[#D4D4D8] text-[15px] sm:text-[16px]">
              <SingleSegmentRenderer
                text={point}
                recallMode={recallMode}
                pillClassName={pillClassName}
              />
            </span>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <span className={`leading-relaxed text-[#D4D4D8] ${className}`}>
      <SingleSegmentRenderer
        text={text}
        recallMode={recallMode}
        pillClassName={pillClassName}
      />
    </span>
  );
};

export default RichMathText;

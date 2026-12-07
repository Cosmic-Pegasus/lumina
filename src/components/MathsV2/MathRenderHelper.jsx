import React from 'react';
import { InlineMath, BlockMath } from 'react-katex';
import 'katex/dist/katex.min.css';

/**
 * Safe wrapper for InlineMath with error fallback
 */
export const SafeInlineMath = ({ math, className = '' }) => {
    if (!math) return null;
    const clean = math.trim();
    return (
        <span className={`inline-block align-middle mx-0.5 [&_.katex]:!text-[1em] ${className}`}>
            <InlineMath
                math={clean}
                renderError={(error) => (
                    <code className="text-amber-400 text-xs px-1 rounded bg-amber-500/10 font-mono" title={error.message}>
                        {clean}
                    </code>
                )}
            />
        </span>
    );
};

/**
 * Safe wrapper for BlockMath with error fallback
 */
export const SafeBlockMath = ({ math, className = '' }) => {
    if (!math) return null;
    const clean = math.trim();
    return (
        <div className={`my-2 overflow-x-auto py-2 px-3 rounded-xl bg-white/[0.02] border border-white/[0.06] text-center [&_.katex]:!text-[1.08em] shadow-[inset_0_0_15px_rgba(255,255,255,0.01)] ${className}`}>
            <BlockMath
                math={clean}
                renderError={(error) => (
                    <code className="text-amber-400 text-xs px-2 py-1 rounded bg-amber-500/10 font-mono block text-left" title={error.message}>
                        {clean}
                    </code>
                )}
            />
        </div>
    );
};

/**
 * Renders mixed text with inline/block LaTeX and preserved line breaks
 */
export const renderFormattedMathText = (text, options = {}) => {
    if (!text) return null;
    if (typeof text !== 'string') return text;

    // Check if entire text is a raw math command without delimiters
    const trimmed = text.trim();
    if ((trimmed.startsWith('\\') || trimmed.startsWith('-\\') || trimmed.startsWith('+\\')) && !trimmed.includes(' ') && !trimmed.startsWith('$')) {
        return <SafeInlineMath math={trimmed} />;
    }

    // Split text by lines first to preserve intentional paragraph / option linebreaks
    const lines = text.split('\n');

    return (
        <span className={options.className || ''}>
            {lines.map((line, lineIdx) => {
                // Split each line by LaTeX delimiters: \[, \], $$, $, \(, \)
                const parts = line.split(/(\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\$\$[\s\S]*?\$\$|\$[^$\n]+?\$)/g);

                return (
                    <React.Fragment key={lineIdx}>
                        {parts.map((part, partIdx) => {
                            if (!part) return null;

                            if (part.startsWith('\\[') && part.endsWith('\\]')) {
                                return <SafeBlockMath key={partIdx} math={part.slice(2, -2)} />;
                            } else if (part.startsWith('$$') && part.endsWith('$$')) {
                                return <SafeBlockMath key={partIdx} math={part.slice(2, -2)} />;
                            } else if (part.startsWith('\\(') && part.endsWith('\\)')) {
                                return <SafeInlineMath key={partIdx} math={part.slice(2, -2)} />;
                            } else if (part.startsWith('$') && part.endsWith('$')) {
                                return <SafeInlineMath key={partIdx} math={part.slice(1, -1)} />;
                            }

                            return <span key={partIdx}>{part}</span>;
                        })}
                        {lineIdx < lines.length - 1 && <br className="my-1" />}
                    </React.Fragment>
                );
            })}
        </span>
    );
};

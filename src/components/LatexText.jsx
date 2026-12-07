import React, { useMemo } from 'react';
import { InlineMath, BlockMath } from 'react-katex';
import 'katex/dist/katex.min.css';
import { delimitMath } from '../utils/mathDelimit';

// Dictionary of known plain-text math terms with unbraced subscripts
const plainSubstitutions = [
    [/\bI_rms\b/g, '$I_{\\text{rms}}$'],
    [/\bV_rms\b/g, '$V_{\\text{rms}}$'],
    [/\bE_eq\b/g, '$E_{\\text{eq}}$'],
    [/\br_eq\b/g, '$r_{\\text{eq}}$'],
    [/\bR_eq\b/g, '$R_{\\text{eq}}$'],
    [/\bT_half\b/g, '$T_{1/2}$'],
    [/\bt_half\b/g, '$t_{1/2}$'],
    [/\bdB_perp\b/g, '$dB_{\\perp}$'],
    [/\bB_perp\b/g, '$B_{\\perp}$'],
    [/\bB_ba\b/g, '$B_{ba}$'],
    [/\bF_ba\b/g, '$F_{ba}$'],
    [/\bI_dc\b/g, '$I_{\\text{dc}}$'],
    [/\bI_a\b/g, '$I_{a}$'],
    [/\bI_b\b/g, '$I_{b}$'],
    [/\bV_net\b/g, '$V_{\\text{net}}$'],
    [/\bE_net\b/g, '$E_{\\text{net}}$'],
    [/\bC_eq\b/g, '$C_{\\text{eq}}$']
];

// Nested brace pattern matching up to 1 level of nested curly braces: e.g. _{S_{1}} or _{\text{axial}}
const BRACED = '\\{[^{}]*(?:\\{[^{}]*\\}[^{}]*)*\\}';

export const SafeInlineMath = ({ math }) => {
    if (!math) return null;
    let clean = typeof math === 'string' ? math.trim() : String(math);
    if (clean.startsWith('$') && clean.endsWith('$')) {
        clean = clean.slice(1, -1);
    }
    return (
        <InlineMath
            math={clean}
            renderError={(error) => (
                <span className="font-mono text-cyan-300 font-medium px-0.5 inline-block" title={error.message}>
                    {clean}
                </span>
            )}
        />
    );
};

export const SafeBlockMath = ({ math, className = '' }) => {
    if (!math) return null;
    let clean = typeof math === 'string' ? math.trim() : String(math);
    if (clean.startsWith('$$') && clean.endsWith('$$')) {
        clean = clean.slice(2, -2);
    } else if (clean.startsWith('$') && clean.endsWith('$')) {
        clean = clean.slice(1, -1);
    }
    return (
        <div className={`overflow-x-auto my-1 py-1 max-w-full text-center ${className}`}>
            <BlockMath
                math={clean}
                renderError={(error) => (
                    <span className="font-mono text-cyan-300 font-medium px-2 py-1 block text-center" title={error.message}>
                        {clean}
                    </span>
                )}
            />
        </div>
    );
};

const preprocessText = (raw) => {
    if (!raw || typeof raw !== 'string') return '';
    let res = delimitMath(raw);

    for (const [pattern, repl] of plainSubstitutions) {
        res = res.replace(pattern, repl);
    }
    return res;
};

const tokenizeText = (text) => {
    const processed = preprocessText(text);

    // Dynamic pattern matching:
    // 1. Explicit display/inline math: $$...$$ or $...$
    // 2. Any LaTeX command with nested braces & optional sub/superscripts: \cmd{...}_{...}^{...}
    // 3. Variables with sub/superscript: [a-zA-Z]+(?:_{...}|_{alnum}|...)+
    // 4. Primed variables: [a-zA-Z]+'+
    // 5. Explicit degrees: \d+^{\circ}
    // 6. Charges: [+-][qQ]
    const pattern = new RegExp(
        '(\\$\\$[\\s\\S]+?\\$\\$|\\$[^\\$]+?\\$|' +
        '\\\\[a-zA-Z]+(?:' + BRACED + ')*(?:_' + BRACED + '|_\\w+|\\^' + BRACED + '|\\^\\w+)*|' +
        '\\b[a-zA-Z]+(?:_' + BRACED + '|\\^' + BRACED + '|_[a-zA-Z0-9]+|\\^[a-zA-Z0-9]+)+|' +
        '\\b[a-zA-Z]+\'+\\b|' +
        '[+-][qQ]\\b|' +
        '\\d+\\^?(?:\\\\circ|\\{\\\\circ\\}))',
        'g'
    );

    const tokens = [];
    let lastIndex = 0;
    let match;

    while ((match = pattern.exec(processed)) !== null) {
        if (match.index > lastIndex) {
            tokens.push({ type: 'text', content: processed.slice(lastIndex, match.index) });
        }
        tokens.push({ type: 'math', content: match[0] });
        lastIndex = pattern.lastIndex;
    }

    if (lastIndex < processed.length) {
        tokens.push({ type: 'text', content: processed.slice(lastIndex) });
    }

    return tokens;
};

const LatexText = ({ text, children, className = '' }) => {
    const content = text || children;
    if (!content) return null;

    if (typeof content !== 'string') {
        return <span className={className}>{content}</span>;
    }

    const tokens = useMemo(() => tokenizeText(content), [content]);

    return (
        <span className={className}>
            {tokens.map((tok, idx) => {
                if (tok.type === 'text') {
                    return <span key={idx}>{tok.content}</span>;
                }
                const expr = tok.content;
                if (expr.startsWith('$$') && expr.endsWith('$$')) {
                    return <SafeBlockMath key={idx} math={expr} />;
                }
                return <SafeInlineMath key={idx} math={expr} />;
            })}
        </span>
    );
};

export default LatexText;

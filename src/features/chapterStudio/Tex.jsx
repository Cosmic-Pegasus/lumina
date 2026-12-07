// Lightweight renderer for the mixed prose + LaTeX used across the chapter data.
import { memo, useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

const MATH = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\$[^$\n]+?\$)/g;
const MARK = /(\[\s*\d+(?:\.\d+)?\s*(?:Marks?|M)\s*\])/g;

// Unicode vectors like "F⃗ₑₓₜ" use a combining arrow most UI fonts can't draw.
// Turn them into real maths so the arrow always sits on its letter.
const SUBS = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9', 'ₐ': 'a', 'ₑ': 'e', 'ₒ': 'o', 'ₓ': 'x', 'ₕ': 'h', 'ₖ': 'k', 'ₗ': 'l', 'ₘ': 'm', 'ₙ': 'n', 'ₚ': 'p', 'ₛ': 's', 'ₜ': 't' };
const VECTOR = /([A-Za-z])⃗([₀-ₜ]*)/g;
function fixVectors(text) {
    return text.replace(VECTOR, (_, base, sub) => {
        const s = [...sub].map((c) => SUBS[c] || '').join('');
        return `$\\vec{${base}}${s ? `_{\\text{${s}}}` : ''}$`;
    });
}

function renderMath(src, display) {
    try {
        return katex.renderToString(src, { displayMode: display, throwOnError: false, strict: 'ignore', trust: false });
    } catch {
        return src;
    }
}

function tokenize(raw) {
    const text = fixVectors(raw);
    const out = [];
    let bold = false;
    text.split(MATH).forEach((p) => {
        if (!p) return;
        let m = null;
        if (p.startsWith('$$') || p.startsWith('\\[')) m = renderMath(p.slice(2, -2), true);
        else if (p.startsWith('\\(')) m = renderMath(p.slice(2, -2), false);
        else if (p.startsWith('$') && p.length > 2 && p.endsWith('$')) m = renderMath(p.slice(1, -1), false);
        if (m != null) { out.push({ m, bold }); return; }
        // Bold markers may open before a maths span and close after it.
        p.split('**').forEach((chunk, i) => {
            if (i > 0) bold = !bold;
            if (!chunk) return;
            chunk.split(MARK).forEach((c) => {
                if (!c) return;
                const mark = c.match(/^\[\s*(\d+(?:\.\d+)?)\s*(?:Marks?|M)\s*\]$/);
                out.push(mark ? { mark: Number(mark[1]) } : { t: c, bold });
            });
        });
    });
    return out;
}

/** Text with inline `$...$` maths, **bold** and [0.5 Mark] pills. */
export const Tex = memo(function Tex({ children, as: Tag = 'span', className }) {
    const text = typeof children === 'string' ? children : '';
    const parts = useMemo(() => (text ? tokenize(text) : []), [text]);
    if (!text) return null;
    return (
        <Tag className={className}>
            {parts.map((p, i) => {
                if (p.mark != null) return <span key={i} className="cs-mark">{p.mark}m</span>;
                const node = p.m != null ? <span dangerouslySetInnerHTML={{ __html: p.m }} /> : p.t;
                return p.bold ? <strong key={i}>{node}</strong> : <span key={i}>{node}</span>;
            })}
        </Tag>
    );
});

/** A standalone equation (the string is pure LaTeX, no delimiters). */
export const Eq = memo(function Eq({ children, inline = false, className = '' }) {
    const src = typeof children === 'string' ? children.replace(/^\$+|\$+$/g, '') : '';
    // Block equations are typeset in display style but laid out inline, so long
    // chains like "W = -W = ΔU = q(V_B - V_A)" wrap at = signs on a phone
    // instead of scrolling sideways.
    const html = useMemo(() => (inline ? renderMath(src, false) : renderMath(`\\displaystyle ${src}`, false)), [src, inline]);
    if (!src) return null;
    if (inline) return <span className={`cs-eq-inline ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
    return <div className={`cs-eq ${className}`} data-lenis-prevent dangerouslySetInnerHTML={{ __html: html }} />;
});

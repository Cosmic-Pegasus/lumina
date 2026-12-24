/** Physics text: words with maths in them, set the way a book sets them. */
import React from 'react';
import { Fit } from '../chemistry/ChemBits';
import { SafeInlineMath } from '../../components/LatexText';
import { proseBlocks, readableInline, toSegments } from './mathText';

/* ── Math helpers ─────────────────────────────────────────────────────── */

/**
 * Board lines often wrap whole sentences in \text{…}. KaTeX can't wrap those, so on a phone
 * they'd scroll sideways. Turn top-level \text{…} into prose and keep the rest as inline math.
 */
export function latexToMixed(latex) {
  const s = String(latex || '');
  let out = '';
  let math = '';
  let textChars = 0;
  const flushMath = () => {
    // Spacing commands (\ , \, \;) at the edge of a maths run would show as a stray backslash
    const m = math.replace(/^\s*(?:\\[ ,;:!]\s*)+|(?:\s*\\[ ,;:!])+\s*$/g, '').trim();
    if (m) out += ` $${m}$ `;
    math = '';
  };
  let i = 0;
  let depth = 0;
  while (i < s.length) {
    if (depth === 0 && s.startsWith('\\text{', i)) {
      let j = i + 6;
      let d = 1;
      while (j < s.length && d > 0) {
        if (s[j] === '{') d += 1;
        else if (s[j] === '}') d -= 1;
        j += 1;
      }
      const inner = s.slice(i + 6, j - 1);
      // Nested math inside \text{… $x$ …} is rare; strip stray braces
      flushMath();
      out += inner.replace(/\\,/g, ' ');
      textChars += inner.trim().length;
      i = j;
      continue;
    }
    const ch = s[i];
    if (ch === '{') depth += 1;
    if (ch === '}') depth = Math.max(0, depth - 1);
    math += ch;
    i += 1;
  }
  flushMath();
  return { mixed: out.replace(/\s{2,}/g, ' ').trim(), textChars };
}

/** Display maths for one equation line (aligned chains stack at "="). */
function EqLine({ latex, aligned = false }) {
  if (!latex) return null;
  return (
    <Fit least={0.62} className={`ph-eqline${aligned ? ' is-aligned' : ''}`}>
      <SafeInlineMath math={`\\displaystyle ${latex}`} />
    </Fit>
  );
}

/** Consecutive equations share one panel, so a chain of working reads as one block. */
function groupBlocks(blocks) {
  const out = [];
  blocks.forEach((b) => {
    const last = out[out.length - 1];
    if (b.type === 'eq' && last && last.type === 'eqs') last.lines.push(b);
    else out.push(b.type === 'eq' ? { type: 'eqs', lines: [b] } : b);
  });
  return out;
}

function EqGroup({ lines }) {
  return (
    <div className="ph-eqgroup">
      {lines.map((l, i) => (
        <EqLine key={i} latex={l.latex} aligned={l.aligned} />
      ))}
    </div>
  );
}

/** Split a LaTeX string at top-level \quad / \qquad separators (never inside braces). */
export function splitEquationChain(latex) {
  const s = String(latex || '');
  const out = [];
  let depth = 0;
  let cur = '';
  for (let i = 0; i < s.length; i += 1) {
    const ch = s[i];
    if (ch === '{') depth += 1;
    if (ch === '}') depth = Math.max(0, depth - 1);
    if (depth === 0 && ch === '\\' && /^\\q?quad(?![a-zA-Z])/.test(s.slice(i))) {
      out.push(cur);
      cur = '';
      i += s.startsWith('\\qquad', i) ? 5 : 4;
      continue;
    }
    // "a = b;\ c = d" or "a = b,\ c = d": separate statements, so separate lines
    const sep = depth === 0 && (ch === ';' || ch === ',') ? s.slice(i + 1).match(/^\s*\\[ ;]/) : null;
    if (sep && (ch === ';' || cur.includes('='))) {
      out.push(cur);
      cur = '';
      i += sep[0].length;
      continue;
    }
    cur += ch;
  }
  out.push(cur);
  return out
    .map((p) => p.replace(/^[\s,;]+|(?:\\[,;:!]|[\s,;])+$/g, '').trim())
    .filter(Boolean);
}

/* ── Text: real $…$ maths as KaTeX, plain ASCII physics tidied into symbols ── */

const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻', '+': '⁺' };
const SUB = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉' };
const toSup = (x) => String(x).split('').map((c) => SUP[c] || c).join('');
const toSub = (x) => String(x).split('').map((c) => SUB[c] || c).join('');

export function tidyPhysics(raw) {
  let t = String(raw || '');
  t = t.replace(/\b([a-zA-Z])_hat(?:_(\d+))?\b/g, (_, l, d) => `${l}̂${d ? toSub(d) : ''}`);
  t = t.replace(/\b(e0|eps0|epsilon_0|epsilon0)\b/g, 'ε₀');
  t = t.replace(/\bsigma\b/g, 'σ').replace(/\blambda\b/g, 'λ').replace(/\btheta\b/g, 'θ');
  t = t.replace(/\bphi\b/g, 'φ').replace(/\btau\b/g, 'τ').replace(/\brho\b/g, 'ρ').replace(/\bpi\b/g, 'π');
  t = t.replace(/\buC\b/g, 'µC');
  t = t.replace(/(\d)\s*deg\b/gi, '$1°');
  t = t.replace(/sqrt\((\d+)\)/g, '√$1');
  t = t.replace(/([A-Za-z0-9)\]])\^\(?(-?\d+)\)?/g, (_, b, e) => `${b}${toSup(e)}`);
  t = t.replace(/\s+x\s+10/g, ' × 10');
  t = t.replace(/(\S)\*(?=\S)/g, '$1·');
  t = t.replace(/>=/g, '≥').replace(/<=/g, '≤').replace(/!=/g, '≠').replace(/->/g, '→').replace(/>>/g, '≫');
  return t;
}

const textAt = (segs, i) => (segs[i] && segs[i].type !== 'math' ? String(segs[i].value) : '');

function MathRun({ seg }) {
  return <span className="ph-im"><SafeInlineMath math={readableInline(seg.value)} /></span>;
}

/**
 * Plain-language text. Real $…$ maths and plain-text maths ("sigma/(2 e0)", "1.6 x 10^-19 C",
 * "q_enc") both render as typeset maths: fractions stacked, powers raised, subscripts lowered.
 */
export function PhysicsText({ text }) {
  if (text === null || text === undefined || text === '') return null;
  const segs = toSegments(text);
  return (
    <>
      {segs.map((seg, i) => {
        if (seg.type === 'math') {
          const [, before = ''] = /([([“]+)$/.exec(textAt(segs, i - 1)) || [];
          const [after = ''] = /^[.,;:)\]?!”%-][^\s]{0,8}(?=\s|$)|^[.,;:)?!]+/.exec(textAt(segs, i + 1)) || [];
          if ((!before && !after) || seg.value.length > 60) return <MathRun key={i} seg={seg} />;
          return <span key={i} className="ph-glue">{before}<MathRun seg={seg} />{after}</span>;
        }
        let t = seg.value;
        if (segs[i - 1]?.type === 'math' && segs[i - 1].value.length <= 60) t = t.replace(/^[.,;:)\]?!”%-][^\s]{0,8}(?=\s|$)|^[.,;:)?!]+/, '');
        if (segs[i + 1]?.type === 'math' && segs[i + 1].value.length <= 60) t = t.replace(/[([“]+$/, '');
        return <React.Fragment key={i}>{t}</React.Fragment>;
      })}
    </>
  );
}

/** Readable physics prose. A long equation written mid-sentence moves onto its own line. */
export function Prose({ text, className = '', as: Tag = 'p' }) {
  if (text === null || text === undefined || text === '') return null;
  const blocks = proseBlocks(text);
  if (!blocks.some((b) => b.type === 'eq')) {
    return (
      <Tag className={`ph-prose ${className}`}>
        <PhysicsText text={text} />
      </Tag>
    );
  }
  return (
    <div className={`ph-prose ph-prose-blocks ${className}`}>
      {groupBlocks(blocks).map((b, i) =>
        b.type === 'eqs' ? (
          <EqGroup key={i} lines={b.lines} />
        ) : (
          <p key={i} className="ph-prose-p">
            {b.segments.map((seg, k) =>
              seg.type === 'math' ? <MathRun key={k} seg={seg} /> : <React.Fragment key={k}>{seg.value}</React.Fragment>
            )}
          </p>
        )
      )}
    </div>
  );
}

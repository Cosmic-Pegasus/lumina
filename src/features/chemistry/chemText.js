/**
 * Chemistry text → clean segments and display lines. Pure functions, no React.
 *
 * The chapter files mix real LaTeX ($\Delta T_f$), Unicode (x₂, p₁°) and shorthand
 * (K_H, ΔT_b, "->", "(0.5M)"). Everything a student reads goes through this file, so the
 * same symbol always looks the same.
 */

import { joinNames } from './compounds';

const MATH_SPLIT = /(\$[^$]+\$)/g;

/* ── LaTeX hygiene ────────────────────────────────────────────────────── */

export function cleanLatex(latex) {
  return String(latex ?? '')
    .replace(/\t(?=(?:ext|imes|o)\b)/g, '\\t') // "\text" that lost its backslash to a JSON tab
    .replace(/(\^\{?[-−]?\d\}?)(?=\\text\{)/g, '$1\\,') // K^{-1}mol^{-1} → K⁻¹ mol⁻¹
    .replace(/\s*\\to\s*/g, ' \\to ')
    .trim();
}

/* ── Plain text → symbols ─────────────────────────────────────────────── */

const SUB_DIGITS = { '₀': 0, '₁': 1, '₂': 2, '₃': 3, '₄': 4, '₅': 5, '₆': 6, '₇': 7, '₈': 8, '₉': 9 };
const unsub = (s) => s.replace(/[₀-₉]/g, (c) => SUB_DIGITS[c]);

const subscript = (sub) => (sub.length > 1 && /[a-z]{2,}/i.test(sub) ? `_{\\text{${sub}}}` : `_{${sub}}`);

/** K_H, T_b°, ΔT_f, p_total, x₂, p₁°, Kf, x1 — written in plain text, shown as real symbols. */
const SYMBOL_RE =
  /(?<![A-Za-z0-9₀-₉_])(?:(Δ)?([A-Za-zΠ])_([A-Za-z]+|\d)(°?)|(Δ)?([pxynwMTVC])([₀-₉]+)(°?)|(K)([fb])|([xy])([12]))(?![A-Za-z0-9₀-₉_])/g;

/** Words the source shouts. Emphasis is kept, the capitals are not. */
const SHOUT_RE =
  /\b(LOWEST|LOWER|HIGHEST|HIGHER|NOT|NEVER|ALWAYS|ONLY|SAME|UPWARD|DOWNWARD|UP|DOWN|LESS|MORE|INTO|OUT|IN|BOTH|ABOVE|BELOW|SOLVENT|SOLUTE|WARMS|COOLS|LARGEST|BIGGEST|EXACT|TOTAL|TO|BY|DOES|AND|OR)\b/g;

function tidyWords(text) {
  return text
    .replace(/`/g, '')
    .replace(/\s*->\s*/g, ' → ')
    .replace(/>=/g, '≥')
    .replace(/<=/g, '≤')
    .replace(/\bPi\b(?= in)/g, 'Π')
    .replace(/\s*\[(Line [IVX]+)\]/g, ' ($1)')
    .replace(/\b0\.5M formula mark\b/g, '½ mark for the formula')
    .replace(/\b([1-5])M(?= (?:['‘“"]|Assertion))/g, '$1-mark')
    .replace(/\b(\d(?:\.\d)?)M(?= (?:MCQ|conceptual|numerical|question|case|cleanly|immediately|answer|derivation))/g, '$1-mark')
    .replace(/\(loses (\d?\.?\d+)M\)/g, (_, n) => `(costs ${marksText(Number(n))})`)
    .replace(/\b(\d(?:\.\d)?)-mark (cleanly|immediately)/g, (_, n, w) => `${marksText(Number(n))} ${w}`)
    .replace(/(?<![\d.])(0\.5|1\.5|[1-5])M\b(?! [A-Z(])/g, (_, n) => marksText(Number(n)))
    .replace(/ {2,}/g, ' ');
}

/** Words another file marked as emphasis (see chemInorganic.js) become strong, the rest is read as usual. */
const MARKED = /\uE000([^\uE001]*)\uE001/;
function plainSegments(raw) {
  if (MARKED.test(raw)) return raw.split(MARKED).flatMap((t, i) => (!t ? [] : i % 2 ? [{ type: 'strong', value: t }] : plainSegments(t)));
  const text = tidyWords(raw);
  const out = [];
  const pushText = (t) => {
    let last = 0;
    t.replace(SHOUT_RE, (word, _w, at) => {
      // Acronym company ("AND/OR" in a list, "IN RCB") is unlikely here; a lone capital word is emphasis
      if (at > last) out.push({ type: 'text', value: t.slice(last, at) });
      const before = (out.map((s) => s.value).join('') || '').trimEnd();
      const starts = (!before && at === 0) || /[.!?:]$/.test(before);
      out.push({ type: 'strong', value: starts ? word[0] + word.slice(1).toLowerCase() : word.toLowerCase() });
      last = at + word.length;
      return word;
    });
    if (last < t.length) out.push({ type: 'text', value: t.slice(last) });
  };
  let last = 0;
  text.replace(SYMBOL_RE, (m, d1, base1, sub1, deg1, d2, base2, sub2, deg2, k, kSub, xy, xySub, at) => {
    if (at > last) pushText(text.slice(last, at));
    const delta = d1 || d2 ? '\\Delta ' : '';
    const base = (base1 || base2 || k || xy).replace('Π', '\\Pi');
    const sub = sub1 ? subscript(sub1) : sub2 ? `_{${unsub(sub2)}}` : `_{${kSub || xySub}}`;
    out.push({ type: 'math', value: `${delta}${base}${sub}${deg1 || deg2 ? '^\\circ' : ''}` });
    last = at + m.length;
    return m;
  });
  if (last < text.length) pushText(text.slice(last));
  // "T_b - T_b°": a lone hyphen between two symbols is a minus sign
  return out.map((s, i) =>
    s.type === 'text' && out[i + 1]?.type === 'math'
      ? { ...s, value: s.value.replace(/ - $/, ' − ') }
      : s
  );
}

/** Text → [{ type: 'text' | 'strong' | 'math', value }]. */
export function segments(text) {
  if (text === null || text === undefined || text === '') return [];
  return joinNames(String(text))
    .split(MATH_SPLIT)
    .flatMap((part, i) => {
      if (!part) return [];
      return i % 2 === 1 ? [{ type: 'math', value: cleanLatex(part.slice(1, -1)) }] : plainSegments(part);
    });
}

/* ── Marks, tags, titles ──────────────────────────────────────────────── */

export function marksText(n) {
  if (!Number.isFinite(n) || n <= 0) return '';
  const whole = Math.floor(n);
  const half = n - whole >= 0.5 ? '½' : '';
  return `${whole || ''}${half} mark${n > 1 ? 's' : ''}`;
}

/** "… = 144 g$ (0.5M)." → { text, marks: 0.5 } ; "(-1M)" → { text, lost: 1 } */
export function takeMarks(raw) {
  const s = String(raw ?? '');
  const m = /\s*\(\s*([-−]?)\s*(\d*\.?\d+)\s*M\s*\)\s*\.?\s*$/.exec(s);
  if (!m) return { text: s, marks: null, lost: null };
  const n = Number(m[2]);
  return { text: s.slice(0, m.index), marks: m[1] ? null : n, lost: m[1] ? n : null };
}

/** "NCERT Back Ex 1.15 / CBSE PYQ 2025 [56/1/1 Q22] Pattern (2M)" → "NCERT Back Ex 1.15, CBSE PYQ 2025 pattern" */
export function sourceLabel(raw) {
  return takeMarks(raw)
    .text.replace(/\s*\[[^\]]*\]/g, '')
    .replace(/\s*\(Sanitized Boundary\)/i, '')
    .replace(/\s*\/\s*Topper Pattern/i, '')
    .replace(/\bPattern\b/g, 'pattern')
    .replace(/\s+\/\s+(?=\d{4})/g, ' and ')
    .replace(/\s+\/\s+/g, ', ')
    .replace(/\s*&\s*/g, ' and ')
    .trim();
}

export const cleanTitle = (raw) => takeMarks(raw).text.replace(/^(Before|After):\s*/, '').trim();

const GREEK = { alpha: 'α', Delta: 'Δ', Pi: 'Π', mu: 'μ', kappa: 'κ', Lambda: 'Λ', rho: 'ρ', lambda: 'λ', Omega: 'Ω' };
/** A short plain-text version for aria labels, toasts and length checks. */
export function plainText(str) {
  return segments(str)
    .map((s) =>
      s.type !== 'math'
        ? s.value
        : s.value
            .replace(/\\text\{([^}]*)\}/g, '$1')
            .replace(/\^\\circ/g, '°')
            .replace(/\\([A-Za-z]+)/g, (_, w) => GREEK[w] || '')
            .replace(/\\[,;:! ]/g, ' ')
            .replace(/\\%/g, '%')
            .replace(/[{}_^]/g, '')
    )
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
}

/* ── Display maths ────────────────────────────────────────────────────── */

const UNIT_WORDS = /^(?:mol|atm|bar|kbar|torr|ppm|kPa|min|kcal|normal|obs|total|sol)$/;

/** Is this \text{…} an English phrase (goes to prose) rather than a unit or a formula? */
function isPhrase(inner) {
  const words = inner.match(/[A-Za-z]+/g) || [];
  return words.some((w) => /^[A-Z]?[a-z]{2,}$/.test(w) && w.length > 2 && !UNIT_WORDS.test(w)) || /^\s+\w+\s+$/.test(inner);
}

function braceEnd(s, open) {
  let d = 0;
  for (let i = open; i < s.length; i += 1) {
    if (s[i] === '{') d += 1;
    if (s[i] === '}') {
      d -= 1;
      if (d === 0) return i;
    }
  }
  return s.length;
}

/** Split at top level only: never inside {…}, (…) or \left…\right. */
function splitTop(s, matcher) {
  const out = [];
  let depth = 0;
  let cur = '';
  for (let i = 0; i < s.length; ) {
    if (depth === 0) {
      const len = matcher(s, i);
      if (len) {
        out.push(cur);
        cur = '';
        i += len;
        continue;
      }
    }
    // a command is copied whole, so "\{" or "\;" is never read as a bracket or separator
    if (s[i] === '\\') {
      const cmd = /^\\(?:[A-Za-z]+|.)/.exec(s.slice(i))[0];
      cur += cmd;
      i += cmd.length;
      continue;
    }
    if ('{(['.includes(s[i])) depth += 1;
    if ('})]'.includes(s[i])) depth = Math.max(0, depth - 1);
    cur += s[i];
    i += 1;
  }
  out.push(cur);
  return out;
}

const trimSpace = (p) => p.replace(/^(?:\s|\\[ ,;:!]|\\q?quad(?![A-Za-z]))+|(?:\s|\\[ ,;:!]|\\q?quad(?![A-Za-z])|[,;](?<!\\[,;]))+$/g, '').trim();

const STATEMENT = (s, i) => {
  const m = /^(?:[,;]\s*)?\\q?quad(?![A-Za-z])|^;\s*(?:\\[;, ]\s*)*/.exec(s.slice(i));
  return m ? m[0].length : 0;
};
const COMMA = (s, i) => {
  const m = /^,\s*\\[;, ]\s*/.exec(s.slice(i));
  return m ? m[0].length : 0;
};
const IMPLIES = (s, i) => {
  const m = /^\\(?:implies|Rightarrow)(?![A-Za-z])/.exec(s.slice(i));
  return m ? m[0].length : 0;
};
const EQUALS = (s, i) => (s[i] === '=' ? 1 : 0);

/** "K_H = …,\; p = …" → one entry per given value. */
export const splitGiven = (latex) => splitTop(cleanLatex(latex), COMMA).map(trimSpace).filter(Boolean);

/** One statement with English inside → mixed segments the browser can wrap. */
function mixedSegments(latex) {
  const out = [];
  let math = '';
  const flush = (more) => {
    // a bracket whose partner sits in the words belongs with the words
    let m = trimSpace(math);
    const stop = more && m ? /([,;:])(?:\s|\\[ ,;:!])*$/.exec(math) : null;
    let before = '';
    let after = '';
    const lone = () => (m.match(/\(/g) || []).length - (m.match(/\)/g) || []).length;
    while (lone() > 0 && /\($/.test(m)) {
      after = `(${after}`;
      m = trimSpace(m.slice(0, -1));
    }
    while (lone() > 0 && /^\(/.test(m)) {
      before += '(';
      m = trimSpace(m.slice(1));
    }
    while (lone() < 0 && /\)$/.test(m)) {
      after = `)${after}`;
      m = trimSpace(m.slice(0, -1));
    }
    if (stop && m.endsWith(stop[1])) m = trimSpace(m.slice(0, -1));
    if (before) out.push({ type: 'text', value: before });
    // "(ethanol) + KCl": a sign beside words keeps its breathing space
    if (m) out.push({ type: 'math', value: m.replace(/^(?=[+=<>])/, '{}').replace(/([+=<>])$/, '$1{}') });
    if (after) out.push({ type: 'text', value: after === '(' ? ' (' : after });
    if (stop && !/\\$/.test(math.slice(0, stop.index))) out.push({ type: 'text', value: stop[1] });
    math = '';
  };
  let depth = 0;
  for (let i = 0; i < latex.length; ) {
    if (depth === 0 && latex.startsWith('\\text{', i)) {
      const end = braceEnd(latex, i + 5);
      const inner = latex.slice(i + 6, end).replace(/\\([%&])/g, '$1');
      if (isPhrase(inner) && !/^[_^]/.test(latex.slice(end + 1))) {
        flush(true);
        const glued = /\($/.test(out[out.length - 1]?.value || '');
        const closes = /^\s*(?:\\[;, ]\s*)*\)/.test(latex.slice(end + 1));
        out.push({ type: 'text', value: `${out.length && !glued ? ' ' : ''}${inner.trim()}${closes || /\($/.test(inner.trim()) ? '' : ' '}` });
        i = end + 1;
        continue;
      }
    }
    if (latex[i] === '\\') {
      const cmd = /^\\(?:[A-Za-z]+|.)/.exec(latex.slice(i))[0];
      math += cmd;
      i += cmd.length;
      continue;
    }
    if (latex[i] === '{') depth += 1;
    if (latex[i] === '}') depth -= 1;
    math += latex[i];
    i += 1;
  }
  flush();
  return out;
}

const hasPhrase = (latex) => mixedSegments(latex).some((s) => s.type === 'text');

/** Rough printed width of a formula, in characters. */
export function printedLength(latex) {
  return String(latex)
    .replace(/\\d?frac\{((?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*)\}\{((?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*)\}/g, (_, a, b) => (a.length > b.length ? a : b))
    .replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\\[A-Za-z]+/g, 'x')
    .replace(/\\.|[{}_^\s]/g, '').length;
}

/**
 * One board line → what to print, one statement per row:
 *   { type: 'eq', latex }  or  { type: 'mixed', segments }
 * "a = b = c" chains stack at the equals sign; "⟹" starts a new row.
 */
export function displayRows(latex) {
  const rows = [];
  splitTop(cleanLatex(latex), STATEMENT)
    // "Positive deviation, ΔH > 0, minimum-boiling azeotrope" is three answers, one per row
    .flatMap((s) => (/^\s*\\text\{[^}:]*\}\s*,/.test(s) ? splitTop(s, COMMA) : [s]))
    .map(trimSpace)
    .filter(Boolean)
    .forEach((statement) => {
      splitTop(statement, IMPLIES).forEach((part, k) => {
        const body = trimSpace(part);
        if (!body) return;
        const lead = k > 0 ? '\\Rightarrow\\; ' : '';
        if (hasPhrase(body)) {
          rows.push({ type: 'mixed', segments: mixedSegments(`${lead}${body}`) });
          return;
        }
        const chain = splitTop(body, EQUALS).map((x) => x.trim());
        if (chain.length >= 3 && printedLength(body) > 22) {
          const [first, second, ...rest] = chain;
          // a long name on the left would push every line off a phone, so it stands on a line of its own
          const lines = printedLength(first) > 18 ? [`&${lead}${first}`, `&\\quad= ${second}`, ...rest.map((r) => `&\\quad= ${r}`)] : [`${lead}${first} &= ${second}`, ...rest.map((r) => `&= ${r}`)];
          rows.push({ type: 'eq', latex: `\\begin{aligned}${lines.join(' \\\\[8pt] ').replace(/\\frac(?![A-Za-z])/g, '\\dfrac')}\\end{aligned}` });
        } else {
          rows.push({ type: 'eq', latex: `${lead}${body}` });
        }
      });
    });
  return rows;
}

/** Working lines ("Substitute and solve: $…$") put the maths on its own row, like a board copy. */
export function proseBlocks(text) {
  const segs = segments(text);
  const blocks = [];
  let para = [];
  const flush = () => {
    if (para.some((s) => s.type === 'math' || /[^\s.,;:]/.test(s.value))) blocks.push({ type: 'para', segments: para });
    para = [];
  };
  let open = 0;
  segs.forEach((seg, i) => {
    if (seg.type !== 'math') {
      open += (seg.value.match(/\(/g) || []).length - (seg.value.match(/\)/g) || []).length;
      para.push(seg);
      return;
    }
    const prev = segs[i - 1]?.value || '';
    const next = segs[i + 1]?.value || '';
    const size = printedLength(seg.value);
    const relation = /[=<>]|\\(?:approx|propto|implies|rightleftharpoons)/.test(seg.value);
    const endsHere = !next.trim() || /^\s*[.;]/.test(next);
    const afterColon = /:\s*$/.test(prev) || (i === 0 && endsHere);
    const heavy = /\\implies/.test(seg.value) || (/\\frac/.test(seg.value) && size > 26);
    if (open <= 0 && relation && endsHere && ((afterColon && size > 12) || heavy)) {
      flush();
      blocks.push({ type: 'eq', rows: displayRows(seg.value) });
    } else {
      para.push(seg);
    }
  });
  flush();
  blocks.forEach((b, i) => {
    if (b.type === 'para' && i > 0 && b.segments[0].type === 'text') {
      b.segments[0] = { ...b.segments[0], value: b.segments[0].value.replace(/^\s*[.,;:]\s*/, '') };
    }
  });
  return blocks.filter((b) => b.type === 'eq' || b.segments.some((s) => /\S/.test(s.value)));
}

/** "MCQ: … (a) x (b) y (c) z (d) w." → { stem, options } ; null when it isn't one. */
export function splitMcq(raw) {
  const s = String(raw || '').replace(/^MCQ:\s*/, '');
  const parts = s.split(/\s*\(([a-d])\)\s*/);
  if (parts.length < 7) return null;
  const options = [];
  for (let i = 1; i < parts.length; i += 2) options.push({ key: parts[i], text: parts[i + 1].replace(/\.\s*$/, '') });
  return { stem: parts[0].replace(/\s+is$/, ' is:'), options };
}

/** "A: … R: …" → { assertion, reason, rest } */
export function splitAssertion(raw) {
  const m = /^A:\s*([\s\S]+?)\s+R:\s*([\s\S]+?)(?:\s*\((Both[^)]*)\)\.?)?\s*$/.exec(String(raw || ''));
  return m ? { assertion: m[1], reason: m[2], verdict: m[3] || null } : null;
}

/** "Kelvin Lock: always …" → { name, text } */
export function splitNamed(raw) {
  const s = String(raw || '');
  const m = /^([^:$]{3,60}):\s+([\s\S]+)$/.exec(s);
  if (!m) return { name: null, text: s };
  const body = m[2];
  return { name: m[1].replace(/\s+Lock$/, ''), text: body[0].toUpperCase() + body.slice(1) };
}

/* ── Past papers: typed answers → symbols ─────────────────────────────── */

const ELEMENT = '(?:Na|Mg|Al|Cl|Ca|Br|He|[HCNOFSKIAB])';
const FORMULA_RE = new RegExp(`(?<![A-Za-z$_\\\\])((?:${ELEMENT}\\d*){1,6})(\\^\\{?(\\d?[+-])\\}?|[+-](?=[\\s,.)]))?(?![A-Za-z0-9])`, 'g');

/** "p1^0", "K2SO4", "1.67 x 10^8", "ΔTb" typed on a keyboard → the same symbols the chapter uses. */
export function typeset(raw) {
  return String(raw ?? '')
    .replace(/\$>\\text\{C\}(\s*)=(\s*)\\text\{O\}\$/g, '$$\\text{C}{=}\\text{O}$$')
    .split(MATH_SPLIT)
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/\*\*|`/g, '')
            .replace(/=>/g, '⇒')
            .replace(/\b0\.5 marks?\b/gi, '½ mark')
            .replace(/\b1\.5 marks?\b/gi, '1½ marks')
            .replace(/\b(\d) Mark\b/g, '$1 mark')
            .replace(/alpha\b/g, 'α')
            .replace(/(?<=[\d)]) ?[*x] ?10\^(?:\((-?\d+)\)|(-?\d+))/g, (_, a, b) => ` $\\times 10^{${a || b}}$`)
            .replace(/ \* /g, ' × ')
            .replace(/(?<=[\d)\]A-Za-z₀-₉]) - (?=[\d([]|Δ|p_)/g, ' − ')
            .replace(/\(n-1\)/g, '(n − 1)')
            .replace(/(Δ)?\b(KH|Kb|Kf|(?<=Δ)Tb|Tb(?= ?[=&−-] ?\d)|Tf|[pnxmw][12])(?:\^0)?(?![A-Za-z0-9])|ΔT([bf])(?![A-Za-z])/g, (m, d, s, t) => {
              const name = s || `T${t}`;
              return `$${d || t ? '\\Delta ' : ''}${name[0]}_{${name[1]}}${/\^0/.test(m) ? '^\\circ' : ''}$`;
            })
            .replace(/\b([pP])_([a-zA-Z0-9])\^0/g, '$$$1_{$2}^\\circ$$')
            .replace(/\bp\^0/g, '$p^\\circ$')
            .split(MATH_SPLIT)
            .map((t, k) =>
              k % 2
                ? t
                : t.replace(FORMULA_RE, (m, body, tail, charge) => {
                    if (!/\d/.test(body) && !tail) return m;
                    const c = charge || (tail ? tail : '');
                    return `$\\mathrm{${body.replace(/(\d+)/g, '_{$1}')}}${c ? `^{${c.replace('-', '−').replace('−', '-')}}` : ''}$`;
                  })
            )
            .join('')
    )
    .join('');
}

/* ── SVG labels: "H_{2}O", "Na^{+}", "p₁°" → tspans ───────────────────── */

export function svgRuns(label) {
  const t = String(label ?? '')
    .replace(/\\Delta\s*/g, 'Δ')
    .replace(/[₀-₉]+/g, (m) => `_{${unsub(m)}}`)
    .replace(/[⁰¹²³⁴-⁹⁺⁻]+/g, (m) => `^{${[...m].map((c) => '0123456789+−'['⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻'.indexOf(c)]).join('')}}`);
  const runs = [];
  const re = /([_^])(\{[^}]*\}|[A-Za-z0-9+−-])/g;
  let last = 0;
  let m;
  while ((m = re.exec(t))) {
    if (m.index > last) runs.push({ text: t.slice(last, m.index), shift: null });
    runs.push({ text: m[2].replace(/[{}]/g, ''), shift: m[1] === '_' ? 'sub' : 'super' });
    last = m.index + m[0].length;
  }
  if (last < t.length) runs.push({ text: t.slice(last), shift: null });
  return runs;
}

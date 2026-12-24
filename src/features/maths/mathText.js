/**
 * Maths text → the form the shared text components read. Pure functions, no React.
 *
 * The chapter file mixes real LaTeX ($\frac{1}{a}$), code marks (`dt = g'(x)dx`), typed maths
 * (sin^-1, x^2 + 1, pi/2) and ids (F14, FORM05, 0.5M). Everything a student reads passes through
 * tidy() once, so the same symbol always looks the same.
 */
import { marksText } from '../chemistry/chemText';

/* A formula number a student can tap: carried through the text as REF_OPEN + "F09-F14" + REF_CLOSE. */
const REF = (from, to) => `\uE002${from}${to ? `-${to}` : ''}\uE003`;
const STRONG = (w) => `\uE000${w}\uE001`;

/* ── Typed maths → LaTeX ──────────────────────────────────────────────── */

const FN = '(?:arc)?(?:sin|cos|tan|sec|csc|cosec|cot|log)';

/** Index of the bracket that closes the one at `open`. */
function closing(s, open) {
  const pairs = { '(': ')', '[': ']', '{': '}' };
  const end = pairs[s[open]];
  let depth = 0;
  for (let i = open; i < s.length; i += 1) {
    if (s[i] === s[open]) depth += 1;
    if (s[i] === end) depth -= 1;
    if (!depth) return i;
  }
  return -1;
}

function toTex(raw) {
  let s = String(raw).trim();
  // sqrt( … ) and ^( … ) first, because they decide the grouping
  for (let m = /sqrt\s*\(/.exec(s); m; m = /sqrt\s*\(/.exec(s)) {
    const open = m.index + m[0].length - 1;
    const end = closing(s, open);
    if (end < 0) break;
    s = `${s.slice(0, m.index)}\\SQ{${toTex(s.slice(open + 1, end))}}${s.slice(end + 1)}`;
  }
  for (let m = /\^\(/.exec(s); m; m = /\^\(/.exec(s)) {
    const end = closing(s, m.index + 1);
    if (end < 0) break;
    s = `${s.slice(0, m.index)}^{${toTex(s.slice(m.index + 2, end))}}${s.slice(end + 1)}`;
  }
  return s
    .replace(/\\SQ/g, '\\sqrt')
    .replace(/(?<!\\)\bsqrt\b/g, '\\sqrt{\\;\\;}')
    .replace(/\*\*/g, '^')
    .replace(/\^\{?-(\d)\}?/g, '^{-$1}')
    .replace(/\^-([a-z])/g, '^{-$1}')
    .replace(/\^(\d{2,})/g, '^{$1}')
    .replace(/\bint_(\S+?)\^(\S+)/g, '\\int_{$1}^{$2} ')
    .replace(/\bint\s*\((\S+) to (\S+)\)/g, '\\int_{$1}^{$2}')
    .replace(/(?<![\\A-Za-z])int(?![A-Za-z])/g, '\\int ')
    .replace(new RegExp(`(?<![\\\\A-Za-z])(${FN})(?![A-Za-z])`, 'gi'), (_, f) => `\\${f.toLowerCase()} `)
    .replace(/\\(sin|cos|tan|sec|csc|cot|log) \^/g, '\\$1^')
    .replace(/(?<![\\A-Za-z])pi(?![A-Za-z])/g, '\\pi ')
    .replace(/\+\/-/g, '\\pm ')
    .replace(/\s*->\s*/g, ' \\to ')
    .replace(/>=/g, '\\ge ')
    .replace(/<=/g, '\\le ')
    .replace(/!=/g, '\\ne ')
    .replace(/\*/g, '\\cdot ')
    .replace(/\b([yIPV])([0-9])\b/g, '$1_$2')
    .replace(/(?<=[\w)}\]]) ?\b(d[xtyu])\b/g, '\\,$1')
    .replace(/\.\.\./g, '\\dots ')
    .replace(/\\int /g, '\\int ')
    .replace(/ {2,}/g, ' ')
    .trim();
}

/** One maths token at a time. Words that only look like maths are left for the reader. */
const TOKEN = new RegExp(
  [
    '(?<space>\\s+)',
    '(?<year>\\b20\\d\\d\\b)',
    '(?<sqrt>sqrt(?=\\s*\\())',
    '(?<int>int_[^\\s^]+\\^[^\\s(.]+|int\\([^)]* to [^)]*\\)|\\bint(?=\\s+(?:[uv]\\b|\\[|e\\^|1/)))',
    `(?<fn>${FN}(?:\\^\\{?-?\\d\\}?)?(?=\\s*\\(|\\s*\\|| (?:[a-z0-9]\\b|\\d*x\\b|bx\\b|pi\\b|[A-Z] |sin|cos|log))|${FN}\\^\\{?-\\d\\}?)`,
    "(?<atom>\\d+(?:\\.\\d+)?(?:pi|[abk]x|dx|[a-zA-Z])?'?(?![A-Za-z0-9])|\\bpi(?![A-Za-z])|\\bd[xtyu]\\b|\\b[abkmnp]x\\b|\\b[yIPV]\\d\\b|\\bLHS\\b|\\bRHS\\b|\\b[A-Za-z]'?(?![A-Za-z0-9'’]))",
    '(?<op>\\+/-|->|>=|<=|!=|\\*\\*|\\.\\.\\.|[-+*/=<>^_|])',
    '(?<open>[(\\[{])',
    '(?<close>[)\\]}])',
    '(?<comma>,)',
    '(?<word>[^\\s]+?(?=[\\s(\\[{)\\]},]|$))',
  ].join('|'),
  'giy'
);

function lex(text) {
  const out = [];
  TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex < text.length) {
    const at = TOKEN.lastIndex;
    const m = TOKEN.exec(text);
    if (!m) {
      out.push({ k: 'word', v: text[at] });
      TOKEN.lastIndex = at + 1;
      continue;
    }
    const k = Object.keys(m.groups).find((g) => m.groups[g] !== undefined);
    out.push({ k: k === 'year' ? 'word' : k, v: m[0] });
  }
  return out;
}

const LONE = /^(?:[xtuvykbcnBCI]|2I|[IyV]\d|[abkmn]x|d[xtyu]|\d+[xtI]|[uvft]')$/;
const CALL = /^[A-Za-z]'?\([a-z0]\)$/;
const NAMED = /^(?:Lane|Case|Map|Panel|Part|Section|Eq|Option|Both)$/;
const isWordy = (t) => t && t.k === 'word';

/** Is this stretch really maths, or a hyphen between two English words? */
function worthy(tokens, before, after) {
  const core = tokens.filter((t) => t.k !== 'space');
  if (!core.length) return false;
  if (core.length === 1) {
    const { k, v } = core[0];
    if (NAMED.test(before || '')) return false;
    if (k === 'fn') return true;
    if (v === 'a') return !after || /^(?:to|and|or|carefully|first)$/.test(after) || /^[.,;:)(]/.test(after);
    if (v === 'f') return /^(?:continuous|integrable|even|odd)/.test(after || '');
    if (v === 'A') return /^(?:and|first|times|,|&|\()/.test(after || '') || /(?:of|for|solve)$/.test(before || '');
    return LONE.test(v);
  }
  if (CALL.test(text(tokens).trim())) return true;
  if (core.some((t) => t.k === 'fn' || t.k === 'sqrt' || t.k === 'int')) return true;
  const operands = core.filter((t) => t.k === 'atom').length;
  const signs = core.filter((t) => t.k === 'op').length;
  if (operands && signs) return true;
  if (/^\d?[a-z]? ?d[xtyu]$/.test(text(tokens).trim())) return true;
  return operands > 1 && core.some((t) => t.k === 'comma') && core.some((t) => t.k === 'open');
}

/** Drop brackets, commas and signs from the ends that have no partner inside the stretch. */
function trimRun(run) {
  const head = [];
  const tail = [];
  const lone = (t) => t && (t.k === 'space' || t.k === 'comma');
  let again = true;
  while (again && run.length) {
    again = false;
    const first = run[0];
    const last = run[run.length - 1];
    if (lone(first) || first.k === 'close' || (first.k === 'op' && /^[/*=<>^_]|^->|^>=|^<=/.test(first.v))) {
      head.push(run.shift());
      again = true;
      continue;
    }
    if (lone(last) || last.k === 'open' || (last.k === 'op' && last.v !== '|' && last.v !== '...')) {
      tail.unshift(run.pop());
      again = true;
      continue;
    }
    // unmatched brackets
    let depth = 0;
    let lowest = 0;
    run.forEach((t) => {
      if (t.k === 'open') depth += 1;
      if (t.k === 'close') depth -= 1;
      lowest = Math.min(lowest, depth);
    });
    if (depth > 0 && first.k === 'open') {
      head.push(run.shift());
      again = true;
    } else if (lowest < 0 && last.k === 'close') {
      tail.unshift(run.pop());
      again = true;
    } else {
      const bars = run.filter((t) => t.v === '|').length;
      if (bars === 1 && last.v === '|') {
        tail.unshift(run.pop());
        again = true;
      }
    }
  }
  return [head, run, tail];
}

const text = (tokens) => tokens.map((t) => t.v).join('');
const wrapped = (run) => run.length > 2 && run[0].k === 'open' && run[0].v === '(' && closing(text(run), 0) === text(run).length - 1;

/** "|x + 2| (x^2 + 1" → two stretches, cut at the bracket that never closes here. */
function cut(run) {
  const stack = [];
  for (let i = 0; i < run.length; i += 1) {
    if (run[i].k === 'open') stack.push(i);
    if (run[i].k === 'close') {
      if (!stack.length) return [run.slice(0, i), run.slice(i)].filter((x) => x.length);
      stack.pop();
    }
  }
  return stack.length && stack[0] > 0 ? [run.slice(0, stack[0]), run.slice(stack[0])] : [run];
}

/** "Swap x with (pi/2 - x)" → "Swap $x$ with $(\pi/2 - x)$" */
function mathify(plain) {
  if (!/[\^=/_|*<>+]|\b(?:sin|cos|tan|sec|csc|cot|sqrt|log|pi|int)\b|\b[xtuvykbcnBCIaAPf]\d?\b|\d[xtI]\b|\[\d|[A-Z]\(0/i.test(plain)) return plain;
  const tokens = lex(plain);
  let out = '';
  let run = [];
  const flush = (next) => {
    const parts = run.length ? cut(run) : [];
    parts.forEach((p, i) => settle(p, parts[i + 1]?.[0] || next));
    run = [];
  };
  const settle = (piece, next) => {
    const [head, body, tail] = trimRun([...piece]);
    const before = /([A-Za-z,]+)\s*$/.exec(out + text(head))?.[1];
    const after = (text(tail).trim() || (next ? next.v : '')).trim();
    let ok = worthy(body, before, after);
    // "x-killer", "2-letter": the letter is maths, the hyphen is not
    const hyphen = tail[0]?.v === '-' && isWordy(next);
    if (hyphen && body.length === 1) ok = /^[xyt]$/.test(body[0].v);
    if (!ok) out += text(piece);
    else if (wrapped(body) && !body.some((t) => t.k === 'fn' || t.k === 'op' || t.k === 'comma')) out += text(piece);
    else out += `${text(head)}$${toTex(text(body))}$${text(tail)}`;
  };
  tokens.forEach((t, i) => {
    if (t.k === 'word') {
      flush(t);
      out += t.v;
    } else if (t.k === 'atom' && t.v === 'a' && english(tokens, i)) {
      // the English "a"
      flush(t);
      out += t.v;
    } else if (t.k === 'atom' && t.v === 'A' && !out.trim() && !run.some((r) => r.k !== 'space') && isWordy(tokens[i + 2])) {
      flush(t);
      out += t.v;
    } else run.push(t);
  });
  flush(null);
  return out;
}

/** Is this "a" the word? Yes, unless a sign stands before it or it is being pulled out of something. */
function english(tokens, i) {
  const before = tokens.slice(0, i).reverse().find((t) => t.k !== 'space');
  if (before?.k === 'op' || before?.k === 'open' || before?.k === 'fn') return false;
  if (!tokens[i + 1]) return true;
  if (tokens[i + 1].k !== 'space') return false;
  if (!tokens[i + 2]) return true;
  const next = tokens[i + 2];
  return next.k === 'atom' || next.k === 'fn' || (next.k === 'word' && !/^(?:to|and|or|carefully|first|out)$/.test(next.v));
}

/* ── Words ────────────────────────────────────────────────────────────── */

const LOUD = 'ALWAYS|NEVER|ONLY|BOTH|NOT|FIRST|SAME|DIVIDE|PLUS|MINUS|EXACT|IMMEDIATELY|ONE|ANY|BEFORE|EVERY|DO|TWICE|BOTTOM|TOP|MUST|NO|SUM';

/** What every chapter needs: bold, formula numbers a student can tap, and marks said in words. */
const marked = (s) => s
  .replace(/\bMATH\d+-CH\d+-(?=[A-Z])/g, '')
  .replace(/\*\*([^*]+)\*\*/g, (_, w) => STRONG(w))
  .replace(/\bF(\d{2})\b/g, (_, a) => REF(`F${a}`))
  .replace(/(\d(?:\.\d)?)M to (\d(?:\.\d)?)M\b/g, (_, a, b) => `${marksText(+a).replace(/ marks?/, '')} to ${marksText(+b)}`)
  .replace(/-?\b(\d(?:\.\d)?)M\b/g, (_, a) => marksText(+a));

/** The integrals file was written before maths had to be marked with $, so its text is read with more care. */
const words = (s) =>
  s
    .replace(/\bMATH\d+-CH\d+-(?=[A-Z])/g, '')
    .replace(/\s*\((?:A\d{2}(?:,\s*)?)+\)/g, '')
    .replace(/\s*\(FORM\d{2}\)/g, '')
    .replace(/\*\*I - L - A - T - E\*\*/g, STRONG('I, L, A, T, E'))
    .replace(/\*\*([^*]+)\*\*/g, (_, w) => STRONG(w))
    .replace(/\bI-L-A-T-E\b/g, 'ILATE')
    .replace(/`?\bF(\d{2})\b`?\s*(?:[-–—]|to)\s*`?F(\d{2})\b`?/g, (_, a, b) => REF(`F${a}`, `F${b}`))
    .replace(/`?\bF(\d{2})\b`?(?!\))\s*(?:,|&|or)\s*`?F(\d{2})`?(?=\))/g, (_, a, b) => `${REF(`F${a}`)}, ${REF(`F${b}`)}`)
    .replace(/(?<![\uE002-])`?\bF(\d{2})\b`?(?![-\uE003])/g, (_, a) => REF(`F${a}`))
    .replace(/\b(?:standard form|standard formulas?|formulas?) (?=\uE002)/gi, '')
    .replace(/\bL1 (?=(?:formulas?|integration|pieces?)\b)/g, '')
    .replace(/\bIBP\b/g, 'integration by parts')
    .replace(/\bFTC Part (I+)\b/g, 'the Fundamental Theorem ($1)')
    .replace(/\bFTC I & II\b/g, 'Fundamental Theorem')
    .replace(/\bFTC (I+)\b/g, 'the Fundamental Theorem ($1)')
    .replace(/Theorem \((I+)\)/g, (_, n) => `Theorem (part ${n.length})`)
    .replace(/\ban the Fundamental/g, 'a Fundamental')
    .replace(/\bA-R\b/g, 'Assertion-Reason')
    .replace(/-integral (?=e\^|1\/)/g, '-int ')
    .replace(/sqrt\(top\)/g, 'the root of the top')
    .replace(/Calculus \(I & II\)/g, 'Calculus (parts 1 and 2)')
    .replace(/\bint from\b/g, 'integral from')
    .replace(/2\*sqrt\)/g, 'double root)')
    .replace(/\bg_even\b/g, 'even function')
    .replace(/\bITF\b/g, 'inverse trig')
    .replace(/\bQs?\b(?= \d)/g, 'Q')
    .replace(/`?(-?)(\d(?:\.\d)?)M`? to `?-?(\d(?:\.\d)?)M\b`?/g, (_, m, a, b) => `${marksText(+a).replace(/ marks?/, '')} to ${marksText(+b)}`)
    .replace(/(?:\\?\(|^)?`?-(\d(?:\.\d)?)M`?\)?(?= cut|\)|\.|$)/g, (m, a) => `${m.startsWith('(') ? '(' : ''}${marksText(+a)}${m.endsWith(')') ? ')' : ''}`)
    .replace(/\b(\d(?:\.\d)?)M\/(\d)M\b/g, '$1 and $2-mark')
    .replace(/\b(\d(?:\.\d)?)M(?= (?:MCQ|trap|question|indefinite|board|boss|twist|and))/g, '$1-mark')
    .replace(/-?\b(\d(?:\.\d)?)M\b/g, (_, a) => marksText(+a))
    .replace(/\b(OR|AND|WITH|TO|IN|ON|FOR)\b/g, (w) => w.toLowerCase())
    .replace(new RegExp(`\\b(${LOUD})\\b(?!['’])`, 'g'), (w, _w, at, all) => {
      const starts = at === 0 || /[.!?:;]\s*$/.test(all.slice(0, at));
      return STRONG(starts && !/;\s*$/.test(all.slice(0, at)) ? w[0] + w.slice(1).toLowerCase() : w.toLowerCase());
    });

/** Signs left between English words. */
const leftovers = (s) =>
  s
    .replace(/\s*->\s*/g, ' → ')
    .replace(/>=/g, '≥')
    .replace(/<=/g, '≤')
    .replace(/!=/g, '≠')
    .replace(/\+\/-/g, '±')
    .replace(/\s*—\s*/g, ': ')
    .replace(/(^|[\s(])-(\d)/g, '$1−$2')
    .replace(/ {2,}/g, ' ');

/** Code marks: `dt = g'(x)dx` is maths, `Put t = g(x)` is a phrase with maths in it. */
const codeSpan = (inner) => `“${mathify(inner)}”`.replace(/^“\$([^$]+)\$”$/, '$$$1$$');

/** Does the reader see a letter, number or sign inside $…$? A mark amount such as $-0.5\text{M}$ is words. */
const mathSpan = (m) => {
  const mark = /^\$-?(\d(?:\.\d)?)\\text\{M\}\$$/.exec(m);
  return mark ? marksText(+mark[1]) : m;
};

const SPLIT = /(\$[^$]+\$|`[^`]+`(?!\s*[-–]\s*`))/g;

export function tidy(raw, guess) {
  if (typeof raw !== 'string' || !raw) return raw;
  if (!guess) return raw.split(SPLIT).map((p, i) => (i % 2 ? p : marked(p))).join('').trim();
  // ids and marks inside code marks are words; settle them before looking for maths
  const s = words(raw.replace(/`(F\d{2}|-?\d(?:\.\d)?M)`/g, '$1'))
    .split(SPLIT)
    .map((p, i) => (i % 2 ? p : p.replace(/\bP([0-7])\b/g, '$P_$1$$')))
    .join('');
  const out = s
    .split(SPLIT)
    .map((part, i) => {
      if (!part) return '';
      if (i % 2) return part[0] === '$' ? mathSpan(part) : codeSpan(part.slice(1, -1));
      return part
        .split(/(\uE002[^\uE003]*\uE003|\uE000[^\uE001]*\uE001)/)
        .map((p, k) => (k % 2 ? p : leftovers(mathify(p))))
        .join('');
    })
    .join('');
  return ruleNames(out).replace(/\$\s*\$/g, '').replace(/ ([.,;)])/g, '$1').trim();
}

/** LaTeX fields only need their ids and separators cleaned. */
function tidyLatex(raw) {
  if (typeof raw !== 'string') return raw;
  return raw
    .replace(/F0?(\d+)\s*(?:--|–|-)\s*F0?(\d+)/g, 'formulas $1 to $2')
    .replace(/\bF0?(\d{1,2}) \+ F0?(\d{1,2})\b/g, 'formula $1 and $2')
    .replace(/\\quad\s*\\cdots\s*\((\d)\)/g, '\\hspace{1.4em}($1)')
    .replace(/\\\s*\\text\{---\s*\((\d)\)\}/g, '\\hspace{1.4em}($1)')
    .replace(/\bL1 (?=(?:formulas?|integration|pieces?)\b)/g, '');
}

/** NCERT numbers the properties of definite integrals. In a sentence they go by what they do. */
const RULES = { 0: 'changing the letter', 1: 'the swap rule', 2: 'the splitting rule', 3: 'King’s property', 4: 'King’s property', 5: 'the folding rule', 6: 'the folding rule', 7: 'the even and odd rule' };
const ruleNames = (s) => s
  .replace(/(?:(?:King['’]s |Even\/odd |even\/odd )?(?:[Pp]roperty|[Rr]ule),?\s*)?\(?\$P_([0-7])(?:\/P_[0-7])?\$(?:\s*(?:\/|or|and)\s*\$P_([0-7])\$)?\)?/g, (m, a, b) => {
    const name = b && RULES[b] !== RULES[a] ? `${RULES[a]} and ${RULES[b]}` : RULES[a];
    return /^[^($]*\(/.test(m) && !/\)$/.test(m) ? m.replace(/\$P_.*$/, name) : `${name}${!/\(/.test(m) && /\)$/.test(m) ? ')' : ''}`;
  })
  .replace(/(^|[.!?]\s)(the|changing)(?= )/g, (_, b, w) => b + w[0].toUpperCase() + w.slice(1));

const KEEP = new Set(['id', 'form_id', 'choose_form_id', 'formula_ids', 'linked_formula_ids', 'visual_ref', 'visual_refs', 'form_ids', 'linked_form_ids', 'linked_archetype_ids', 'archetype_id', 'component', 'tier', 'expr', 'rule_expr', 'tone', 'side', 'light', 'style', 'sympy_expr', 'sympy_check', 'flow_type', 'type', 'kind', 'track_id', 'map_id', 'panel_id', 'signs', 'product_signs', 'sign', 'edges', 'chapter_id', 'schema_version', 'source_tag', 'ncert_ref', 'source_location', 'marks_band', 'marks_saved', 'penalty', 'pyq_freq', 'rule_id', 'sub_id']);

export function tidyDeep(o, guess, key = '') {
  if (typeof o === 'string') {
    if (KEEP.has(key)) return o;
    return /latex$|^given_extracted$/.test(key) ? (guess ? tidyLatex(o) : o) : tidy(o, guess);
  }
  if (Array.isArray(o)) return KEEP.has(key) ? o : o.map((x) => tidyDeep(x, guess, key));
  if (o && typeof o === 'object') return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, KEEP.has(k) ? v : tidyDeep(v, guess, k)]));
  return o;
}

/** "1M, 2M, 3M" → "1, 2 or 3 marks" */
export function bandText(band) {
  const n = String(band || '').match(/\d/g) || [];
  if (!n.length) return '';
  return `${n.length > 1 ? `${n.slice(0, -1).join(', ')} or ${n[n.length - 1]}` : n[0]} mark${n.length === 1 && n[0] === '1' ? '' : 's'}`;
}

/** "Title (CBSE 2025 Q33b)" → { title, source } */
export function splitSource(title) {
  const m = /^(.*?)\s*\(((?:CBSE|NCERT)[^()]*)\)\s*$/.exec(title || '');
  return m ? { title: m[1], source: m[2] } : { title, source: null };
}

const RAISED = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '−': '⁻', '-': '⁻' };

/** "One over $x^2 - a^2$" as words with small raised letters, for headings and buttons: "One over x^{2} − a^{2}". See guided/Words.jsx. */
export const sayMath = (text) => String(text || '').replace(/[\uE000-\uE003]/g, '').replace(/\$([^$]+)\$/g, (_, m) => {
  const raised = m
    .replace(/\\(?:left|right|displaystyle|textstyle)/g, '')
    .replace(/\\(?:piece|partner|text)\{([^{}]*)\}/g, '$1')
    .replace(/\^\{?\\prime\}?/g, '′').replace(/'/g, '′')
    .replace(/\\int_\{?([^\s{}]+?)\}?\^\{?([^\s{}]+)\}?/g, 'the integral from $1 to $2 of ').replace(/\\int/g, '∫')
    .replace(/\\pi/g, 'π').replace(/\\times/g, '×').replace(/\\cdot/g, '·').replace(/\\pm/g, '±').replace(/\\ne(?![a-z])/g, '≠').replace(/\\to/g, 'to')
    .replace(/\\(log|sin|cos|tan|cot|sec)\b/g, ' $1 ').replace(/\\csc\b/g, ' cosec ')
    .replace(/\\frac\s*\{([^{}]*)\}\{([^{}]*)\}/g, '$1/$2').replace(/\\frac(\d)(\d)/g, '$1/$2')
    .replace(/\\[,;! ]/g, ' ')
    .replace(/_(\w)/g, '_{$1}')
    .replace(/\^(\w)/g, '^{$1}')
    .replace(/-/g, '−')
    .replace(/\s*([−+=≠])\s*(?![^{]*\})/g, ' $1 ').replace(/^\s*−\s*/, '−');
  return raised
    .replace(/\\sqrt\{((?:[^{}]|\{[^{}]*\})*)\}/g, (all, x) => { const y = x.replace(/\s+/g, ' ').trim(); return y.replace(/[{}^]/g, '').length > 1 ? `√(${y})` : `√${y}`; })
    .replace(/([([,])\s*−\s+/g, '$1−').replace(/=\s*−\s+/g, '= −').replace(/([([])\s+/g, '$1').replace(/\s+([)\]^])/g, '$1').replace(/\^\{(\w+)\}\s*(?=[(a-z])/g, '^{$1} ')
    .replace(/\s*\/\s*/g, '/').replace(/\{\s+|\s+\}/g, (x) => x.trim()).replace(/ {2,}/g, ' ').trim();
}).replace(/ +([,.;)])/g, '$1').trim();

/** The same as one plain string, for the page title and messages. */
export const flat = (text) => sayMath(text).replace(/[_^]\{([^}]*)\}/g, (m, x) => (m[0] === '_' ? x : [...x].every((c) => RAISED[c]) ? [...x].map((c) => RAISED[c]).join('') : `^${x}`));

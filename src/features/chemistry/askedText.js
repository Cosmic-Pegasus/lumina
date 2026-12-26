/** Reads a typed question or answer and says what each line is: a part, a table row, a claim, a reading, plain words. */
import { typeset } from './chemText';

/** Runs `f` on a line with its maths hidden, so a bracket or a comma inside a formula is never taken for one in the sentence. */
function hidden(line, f) {
  const kept = [];
  const back = (s) => s.replace(/\uE000(\d+)\uE001/g, (_, i) => kept[i]);
  const out = f(line.replace(/\$[^$]*\$/g, (m) => `\uE000${kept.push(m) - 1}\uE001`));
  const open = (v) => (typeof v === 'string' ? back(v) : Array.isArray(v) ? v.map(open) : v);
  return open(out);
}

const MARKS = /\s*[([](\d(?:\.\d)?)\s*(?:M|marks?)[)\]]\s*$/;
const GIVEN = /\s*\(Given:?\s*(.+)\)\.?$/;
const NEXT = /(?:\s*[,;]\s*(?:and\s+)?|\s+and\s+|\s+)(?=\((?:ii|iii|iv|v)\)\s)/;
const FORMULA = /^\$[^$]+\$[.,]?$/;

/** "Define: (i) … (ii) …" on one line → the words before, and each part. Null when it is an ordinary sentence. */
export const bunch = (line) => hidden(line, (s) => {
  const at = /^\(i\)\s/.test(s) ? 0 : (/:\s+\(i\)\s/.exec(s)?.index ?? -2) + 1;
  if (at < 0 || !/\(ii\)\s/.test(s.slice(at + 4))) return null;
  const items = s.slice(at).trim().split(NEXT).map((x) => x.replace(/^\([ivx]+\)\s*/, ''));
  const tail = /^(.*?\?)\s+(Write .*)$/.exec(items[items.length - 1]);
  if (tail) [, items[items.length - 1]] = tail;
  return [s.slice(0, at).trim(), items, tail?.[2] || ''];
});

/** "$\kappa = 12.9$" → its name and its value. */
function cell(raw) {
  const at = raw.indexOf('=');
  const name = raw.slice(0, at).replace(/\$/g, '').trim();
  return [/[\\_^]/.test(name) ? `$${name}$` : name, raw.slice(at + 1).replace(/\$/g, '').trim()];
}
/** Readings with one heading to a column. A unit every row shares moves up into the heading. */
export function table(rows) {
  const names = rows[0].map(([n]) => n);
  const unit = names.map((_, k) => {
    const u = rows.map((r) => /\\text\{ ?[^\d].*$/.exec(r[k]?.[1] || '')?.[0]);
    return u[0] && u.every((x) => x === u[0]) ? u[0] : '';
  });
  return { heads: names.map((n, k) => [n, unit[k] && `$${unit[k].replace(/^\\text\{ /, '\\text{')}$`]), rows: rows.map((r) => r.map(([, v], k) => (/^[\dA-Z]$/.test(v) ? v : `$${unit[k] ? v.slice(0, -unit[k].length).trim() : v}$`))) };
}
/** "- Experiment 1: [A] = 0.1, Rate = 2" and "- At t = 0 s: Total pressure = 0.5 atm" → cells. */
function reading(line) {
  const m = /^-\s+(?:Experiment (\d+)(?: \((.+?)\))?|At (\$.+?\$)):\s+(.+)$/.exec(line);
  if (!m || !m[4].includes('=')) return null;
  const when = m[2] || m[3];
  return [when ? [...cell(when)].map((x, i) => (i ? x : x.replace('$t$', 'Time').replace(/^t$/, 'Time'))) : ['Experiment', m[1]], ...m[4].split(/,\s+(?=[^,]*=)/).map(cell)];
}

/** Letters typed without maths in the older sheets: "K_H", "ΔH_mix", "->". */
const typed = (raw) => typeset(raw).split(/(\$[^$]*\$)/).map((x, i) => (i % 2 ? x : x
  .replace(/(Δ?)\b([A-Za-z])_(?:([A-Za-z]{2,})|([A-Za-z0-9]))(?![A-Za-z0-9])/g, (_, d, a, word, one) => `$${d ? '\\Delta ' : ''}${a}_{${word ? `\\text{${word}}` : one}}$`)
  .replace(/ -> /g, ' → '))).join('');
/** "Explain why: (i) …" with "(ii) …" on the next line: the first part gets its own line too. */
const unpack = (lines) => lines.flatMap((l, i) => (/^\(ii\)\s/.test(lines[i + 1] || '') && /:\s+\(i\)\s/.test(l) && !/\(ii\)/.test(l) ? l.split(/\s+(?=\(i\)\s)/) : [l]));

/**
 * text → a list of blocks. `answer` keeps an answer's own numbering and headings, and never splits a sentence.
 * { text } { eq } { head } { given } { passage } { claims } { rows } { columns } { points } { or } { parts: [{ n, marks, in: [blocks] }] }
 */
export function read(raw, { answer = false } = {}) {
  const lines = unpack(typed(raw).split('\n').map((x) => x.trim()).filter(Boolean));
  const root = [];
  let letter = null;
  let roman = null;
  let passage = !answer && /^Read the passage/i.test(lines[0] || '');
  const here = () => (roman || letter)?.in || root;
  const put = (kind, value, list = here()) => {
    const last = list[list.length - 1];
    if (last?.[kind] && Array.isArray(last[kind])) last[kind].push(value);
    else list.push({ [kind]: [value] });
  };
  const part = (n, list) => { const p = { n, in: [] }; put('parts', p, list); return p; };
  const words = (line) => {
    let text = line;
    const list = here();
    const given = !answer && hidden(text, (s) => { const g = GIVEN.exec(s) || /\s+Given:\s+(.+)$/.exec(s); return g && [s.slice(0, g.index), g[1]]; });
    if (given) [text] = given;
    if (text) {
      const split = !answer && bunch(text);
      if (split) {
        if (split[0]) list.push({ text: split[0] });
        split[1].forEach((x, i) => { part(['i', 'ii', 'iii', 'iv', 'v'][i], list).in.push({ text: x }); });
        if (split[2]) list.push({ text: split[2] });
      } else if (FORMULA.test(text)) list.push({ eq: text.replace(/^\$|\$[.,]?$/g, '') });
      else if (answer && /^[^.=]{3,90}:$/.test(text)) list.push({ head: text.slice(0, -1) });
      else list.push({ text });
    }
    if (given) list.push({ given: given[1] });
  };

  lines.forEach((l, i) => {
    let line = l;
    let m;
    if (passage && i === 0) { root.push({ quiet: line.replace(/:$/, '.') }); return; }
    if (passage && !/^(?:\([a-z]+\)|\d\.|-)\s/.test(line)) { put('passage', line); return; }
    if (!/^\d\.\s.+=.+\|/.test(line) && !/^-\s/.test(line)) passage = false;
    if (/^OR$/i.test(line)) { letter = null; roman = null; root.push({ or: true }); return; }
    m = /^(Assertion|Reason) ?\([AR]\):\s*(.+)$/.exec(line);
    if (m && !answer) { put('claims', [m[1], m[2]]); return; }
    m = /^(Column I+):\s*(.+)$/.exec(line);
    if (m) { put('columns', { name: m[1], items: m[2].split(/,\s*(?=\()/) }, root); return; }
    m = /^([IVX]+\.\s.+?)\s+—\s+(\([a-z]\)\s.+)$/.exec(line);
    if (m) { put('pairs', [m[1], m[2]], root); return; }
    if (/^\d\.\s.+=.+\|.+=/.test(line)) { put('rows', line.replace(/^\d+\.\s*/, '').split(' | ').map(cell), root); return; }
    const data = !answer && reading(line);
    if (data) { put('rows', data); return; }
    if (/^\(I\)\s/.test(line)) { hidden(line, (s) => s.split(/,\s*(?=\([IVX]+\)\s)/)).forEach((x) => { const [, n, t] = /^\(([IVX]+)\)\s+(.*)$/.exec(x); part(n, root).in.push({ text: t }); }); return; }
    if (!answer && i === lines.length - 1 && /^\(?Given:/.test(line)) { root.push({ given: line.replace(/^\(?Given:\s*/, '').replace(/\)$/, '') }); return; }
    if (!answer && /^\(?Given:/.test(line) && !/:\s*$/.test(line)) {
      const mark = MARKS.exec(line);
      if (mark) { line = line.slice(0, mark.index); if (letter || roman) (roman || letter).marks = Number(mark[1]); }
      // "Given: … . Also explain why …": the second sentence is part of the question
      const [value, more] = hidden(line.replace(/^\(Given:\s*(.+)\)$/, '$1').replace(/^Given:\s*/, ''), (s) => s.split(/\.\s+(?=(?:Also|Calculate|Explain|Predict|Justify)\b)/));
      here().push({ given: value });
      if (more) here().push({ text: more });
      return;
    }
    m = /^\(([a-h])\)\s*(?!and\b)(.*)$/.exec(line);
    if (m) {
      roman = null;
      letter = part(m[1], root);
      line = m[2];
    }
    m = /^\((i|ii|iii|iv|v)\)\s+(.*)$/.exec(line);
    if (m && (answer || !bunch(line))) {
      roman = part(m[1], letter ? letter.in : root);
      line = m[2];
    }
    const marks = !answer && MARKS.exec(line);
    if (marks) {
      line = line.slice(0, marks.index);
      if (roman || letter) (roman || letter).marks = Number(marks[1]);
    }
    if (!line) return;
    m = /^[-•]\s+(.+)$/.exec(line);
    if (m) { put('points', m[1]); return; }
    m = answer && /^(\d)\.\s+(.+)$/.exec(line);
    if (m) { put('steps', [m[2]]); return; }
    m = answer && /^Step (\d):\s*(.+)$/.exec(line);
    if (m) { put('steps', [m[2]]); return; }
    const last = here()[here().length - 1];
    // a line that carries on a numbered step stays with it
    if (answer && last?.steps && /=|→|≈|here/i.test(line) && !/^(?:Conclusion|Product|Here,? the)/.test(line) && !FORMULA.test(line)) { last.steps[last.steps.length - 1].push(line); return; }
    words(line);
  });
  return root;
}

const STEP = /^Step \d+(?:\s*\(((?:[^()]|\([^()]*\))*)\))?:\s*/m;
/** "Step 1: …" or "Step 1 (Part a - the test): …" → the text of each step, its label as a heading. Empty when the answer is not written in steps. */
export function stepsOf(text) {
  const parts = String(text || '').trim().split(/\n+(?=Step \d+(?:\s*\(|:))/);
  if (parts.length < 2 || !parts.every((p) => STEP.test(p))) return [];
  return parts.map((p) => {
    const name = STEP.exec(p)[1]?.replace(/^(?:Part )?([a-e])((?:\([iv]+\))?)(?:\s*-\s*|\s+(?=[a-z])|$)/, (_, a, b) => `Part (${a})${b}, `).replace(/, $/, '');
    if (name) return `${name[0].toUpperCase()}${name.slice(1)}:\n${p.replace(STEP, '')}`.trim();
    // "Part (a) — The slow attack: the ion …" says its own label before the dash
    return p.replace(STEP, '')
      .replace(/^(?:Answer|Justify) part (\([a-e]\))/, 'Part $1')
      .replace(/^(Part \([a-e]\)[^—\n]{0,60}?) — ([^:.\n]{3,60}):\s*/, (_, a, b) => `${a}, ${b}:\n`)
      .replace(/^([A-Z][^—:.\n]{3,80}?) —\s*/, '$1:\n')
      .trim();
  });
}

const TOP = '⁰¹²³⁴⁵⁶⁷⁸⁹⁻';
const raise = (n) => [...n].map((c) => TOP['0123456789-'.indexOf(c)]).join('');
/** Marking notes typed without maths: "min^-1", "k_308", ">=". */
const tidy = (s) => String(s || '').split(/(\$[^$]*\$)/).map((x, i) => (i % 2 ? x : x
  .replace(/\bx 10\^(-?\d+)/g, (_, n) => `× 10${raise(n)}`)
  .replace(/\b(min|mol|s|L|K|g|cm)\^(-?\d)(?!\d)/g, (_, u, n) => u + raise(n))
  .replace(/\bbar\^-1\/2/g, '$\\text{bar}^{-1/2}$')
  .replace(/\]\^(-?\d)/g, (_, n) => `]${raise(n)}`)
  .replace(/(?<![A-Za-z])([kKEtpP])_(\w+)(%?)/g, (_, a, b, c) => `$${a}_{${/[a-z]{2}|[A-Z]/.test(b) ? `\\text{${b}}` : b}${c && '\\%'}}$`)
  .replace(/\bDelta (?=[GH])/g, 'Δ')
  .replace(/>=/g, '≥')
  .replace(/`/g, ''))).join('');

/** A marking note → [[marks, what for], …]. Empty when it does not follow a pattern, and then it is shown as it was typed. */
export function marksOf(text) {
  const s = tidy(text).replace(/(^|[^\w.])(\d(?:\.\d+)?) ?M\b(?=[ .:])/g, '$1$2 mark');
  const clauses = hidden(s, (t) => t.split(/\n+|;\s+(?=\d|\()|\.\s+(?=\([a-e]\)|\d(?:\.\d+)? marks?)/));
  const rows = [];
  for (const c of clauses.map((x) => x.trim().replace(/\.$/, '')).filter(Boolean)) {
    const label = /^((?:\([a-z]+\),?\s*(?:and\s+)?)+)(?=\d)/.exec(c)?.[1].trim() || '';
    const rest = label ? c.slice(c.indexOf(label) + label.length).trim() : c;
    const bits = [];
    let depth = 0;
    let from = 0;
    for (let i = 0; i < rest.length; i += 1) {
      if (rest[i] === '(') depth += 1;
      else if (rest[i] === ')') depth -= 1;
      else if (depth <= 0 && /^ \+ \d(?:\.\d+)? marks?\b/.test(rest.slice(i, i + 15))) { bits.push(rest.slice(from, i)); from = i + 3; }
    }
    bits.push(rest.slice(from));
    for (const b of bits) {
      const m = /^(\d(?:\.\d+)?) marks?\b\s*(each|per)?\s*(?:for |in )?([\s\S]*)$/i.exec(b.trim());
      if (!m) return [];
      const what = m[3].replace(/^\(([^()]*)\)$/, '$1');
      rows.push([Number(m[1]), Boolean(m[2]), [label, what && (label ? what : what[0].toUpperCase() + what.slice(1))].filter(Boolean).join(' ')]);
    }
  }
  return rows.every((r) => r[2]) ? rows : [];
}
export const tidyMarks = tidy;

/** "(a) …; (b) …" → one answer to a line. */
export function answersOf(text) {
  const labelled = /\((?:b|ii)\)/.test(text || '');
  return hidden(typed(text), (s) => s.split(labelled ? /\s*[;|.]\s+(?=\((?:[b-e]|ii|iii|iv)\))/ : /;\s+/)).map((x) => x.trim()).filter(Boolean);
}

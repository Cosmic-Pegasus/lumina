/** Compound names inside running text. The names come from scripts/organic-engine.mjs, which also draws each one. */
import NAMES from '../../content/chemistry/compoundNames.json';

/** A hyphen may be the kind that never breaks a line. */
const HYPHEN = '[-\u2011]';
const usual = (s) => s.replace(/\u2011/g, '-');
const plain = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/-/g, HYPHEN);
const ALL = Object.keys(NAMES).sort((a, b) => b.length - a.length).map(plain).join('|');
/** A whole name only: not "benzene ring", nor the end of a longer name. */
const FIND = new RegExp(`(?<![\\w)\\-\u2011]|(?:yl|\\ba) (?=benzene\\b))(${ALL})(?![\\w\\-\u2011]|\\s+rings?\\b)`, 'i');
const STARTS = new RegExp(`^(?:${ALL})(?![\\w\\-\u2011])`, 'i');

/** Prose → [text, name, text, name, …, text]. */
export const splitCompounds = (s) => s.split(FIND);
/** A name as written → the key of its drawing. */
export const compoundOf = (name) => NAMES[usual(name.toLowerCase())];

const SMALL = /\$(?:\\(?:text|textit|mathit|mathrm)\{)?\s*((?:\d|[nompN]|sec|tert)(?:,\s*(?:\d|N))*)\}?\$(?=[-\u2011])/g;
/** "$2$-methylpropan-$2$-ol" is one name, so it is set as one: "2-methylpropan-2-ol". Anything that is not a known name stays as it was. */
export function joinNames(text) {
  if (!/\$[-\u2011]/.test(text)) return text;
  const flat = (s) => usual(s.replace(SMALL, (_, x) => x.replace(/\s/g, '')));
  let out = '';
  let from = 0;
  for (const m of text.matchAll(SMALL)) {
    if (m.index < from) continue;
    // the name may open earlier than its first number: "(1-bromoethyl)benzene", "N-ethyl-N-methyl…", "methyl 2-hydroxybenzoate"
    const before = /(?:[a-z]+ |\(|[\w,]+[-\u2011])?$/.exec(text.slice(from, m.index))[0].length;
    const start = [m.index - before, m.index].find((at) => STARTS.test(flat(text.slice(at, at + 160))));
    if (start === undefined) continue;
    const [name] = STARTS.exec(flat(text.slice(start, start + 160)));
    // walk to where the name ends in the text as typed
    let end = m.index;
    while (end < text.length && flat(text.slice(start, end)) !== name) end += 1;
    if (flat(text.slice(start, end)) !== name) continue;
    out += text.slice(from, start) + name;
    from = end;
  }
  return out + text.slice(from);
}

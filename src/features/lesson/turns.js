/**
 * "∫… = A − B + C" → ["∫…", "= A", "− B + C"]: the places a line of working may turn on a narrow screen.
 * Never inside a bracket, a fraction or modulus bars, and "+ C" stays with what it follows.
 */
export function turns(latex) {
  const out = [];
  let depth = 0;
  let bars = 0;
  let from = 0;
  let last = '';
  const cut = (i) => { if (latex.slice(from, i).trim()) { out.push(latex.slice(from, i)); from = i; } };
  for (let i = 0; i < latex.length; i += 1) {
    const c = latex[i];
    if (c === '\\') {
      const word = /^\\(?:[a-zA-Z]+|.)/.exec(latex.slice(i))[0];
      if (word === '\\implies' && !depth && !bars) cut(i);
      if (word === '\\quad' && !depth && !bars) { cut(i + word.length); last = ''; }
      else if (!/^\\(?:left|right|[,;! ])$/.test(word)) last = word;
      i += word.length - 1;
      continue;
    }
    if ('{(['.includes(c)) depth += 1;
    else if ('})]'.includes(c)) depth -= 1;
    else if (c === '|') bars = 1 - bars;
    else if (c === ';' && !depth && !bars && last) { cut(i + 1); last = ''; continue; }
    else if (!depth && !bars && last && (c === '=' || ('+-'.includes(c) && !/^(?:[=+\-(<>]|\\(?:to|cdot|times|int|le|ge|ne|pm|div|implies))$/.test(last) && !/^\+ C\b/.test(latex.slice(i))))) cut(i);
    if (c !== ' ') last = c;
  }
  cut(latex.length);
  return out.length ? out : [latex];
}

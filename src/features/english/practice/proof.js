/** Finds the words of an extract that prove an answer, so they can be underlined where they stand. */
const even = (s) => String(s || '').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[\n\r]/g, ' ').toLowerCase();
const trim = (s) => even(s).replace(/\s*\/\s*/g, ' ').replace(/^[\s"'.,;:!?…]+|[\s"'.,;:!?…]+$/g, '');
const letter = /[a-z0-9]/;

function place(text, words) {
  if (words.length < 4) return null;
  for (let at = text.indexOf(words); at >= 0; at = text.indexOf(words, at + 1)) {
    if (!letter.test(text[at - 1] || '') && !letter.test(text[at + words.length] || '')) return [at, at + words.length];
  }
  return null;
}

const quoted = (s) => [...even(s).matchAll(/"([^"]+)"|(?<![a-z0-9])'((?:[^']|'(?=[a-z]))+)'(?![a-z])/g)].map((m) => trim(m[1] || m[2]));

/** The longest run of at least five words that the answer shares with the extract. */
function shared(text, answer) {
  const words = trim(answer).split(/\s+/);
  for (let size = words.length; size >= 5; size -= 1) {
    for (let i = 0; i + size <= words.length; i += 1) {
      const hit = place(text, trim(words.slice(i, i + size).join(' ')));
      if (hit) return [hit];
    }
  }
  return [];
}

const tidy = (hits) => hits.filter(Boolean).sort((a, b) => a[0] - b[0]).filter((h, i, list) => !i || h[0] >= list[i - 1][1]).slice(0, 3);

/** → [[start, end], …] in `extract` */
export function findProof(extract, { answer = '', explanation = '' }) {
  const text = even(extract);
  const bare = answer.replace(/^\s*[A-D][.)]\s+/, '');
  const own = tidy([...quoted(bare), trim(bare.replace(/\(.*?\)/g, ''))].map((w) => place(text, w)));
  if (own.length) return own;
  const near = tidy(quoted(explanation).map((w) => place(text, w)));
  return near.length ? near : shared(text, bare);
}

/** The line a hint points at. */
export const findHint = (extract, hint) => tidy(quoted(hint).map((w) => place(even(extract), w)));

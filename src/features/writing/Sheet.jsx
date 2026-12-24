import React, { useState } from 'react';
import { CopyLine } from '../guided/bits';
import { countWords, parseWordTarget } from './writingUnits';

/**
 * The answer sheet. It stays on the desk from one step to the next, and its lines move to their new places:
 *   plan    each line with its name beside the margin
 *   fill    a template: the blanks are marked, and can be written in
 *   answer  a finished answer
 */
const SIDE = { center: 'centre', right: 'right' };
const LOOK = { uppercase: 'capitals', bold: 'bold', italic: 'italic' };
const placeOf = (b) => [SIDE[b.align] || 'left', LOOK[b.style]].filter(Boolean).join(', ');
const looks = (b) => `gd-bit is-${b.align || 'left'} is-${b.style || 'normal'}`;

/** Blanks are written [like this] in the lesson files. */
const withBlanks = (text) => String(text || '').split(/(\[[^\]]+\])/g).map((t, i) => (/^\[.*\]$/s.test(t) ? <mark key={i}>{t.slice(1, -1)}</mark> : t));

const title = (key) => String(key).replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());

function Table({ table }) {
  const rows = Array.isArray(table) ? table : table?.rows;
  if (!rows?.length) return null;
  const named = rows[0] && typeof rows[0] === 'object' && !Array.isArray(rows[0]);
  const heads = named ? Object.keys(rows[0]) : table.headers;
  return (
    <div className="gd-scroll">
      {table.title && <p><b>{table.title}</b></p>}
      <table className="gd-table">
        {heads && <thead><tr>{heads.map((h) => <th key={h} scope="col">{named ? title(h) : h}</th>)}</tr></thead>}
        <tbody>{rows.map((r, i) => <tr key={i}>{(named ? heads.map((h) => r[h]) : [r].flat()).map((c, k) => <td key={k}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

/** The lines that count towards the word limit: the long ones, not the address or the name. */
function bodyLines(blocks) {
  const long = blocks.map((b, i) => ((b.text || '').length > 90 ? i : -1)).filter((i) => i >= 0);
  return long.length ? long : [blocks.reduce((best, b, i) => ((b.text || '').length > (blocks[best].text || '').length ? i : best), 0)];
}

export default function Sheet({ blocks = [], table, box, mode = 'answer', limit, words }) {
  const [own, setOwn] = useState(null); // what the student has written into a template
  const lines = own || blocks.map((b) => b.text || '');
  const target = parseWordTarget(limit);
  const count = own ? bodyLines(blocks).reduce((n, i) => n + countWords(lines[i]), 0) : 0;

  return (
    <div className="gd-desk">
      <div className={`gd-sheet is-${mode}`} data-keep="sheet">
        <div className={box ? 'is-box' : ''}>
          {blocks.map((b, i) => (
            <div key={i} className={looks(b)}>
              {mode === 'plan' && b.label && <p className="gd-label"><b>{b.label}</b> {placeOf(b)}</p>}
              {own ? (
                <textarea rows={Math.max(1, Math.ceil(lines[i].length / 58))} aria-label={`Line ${i + 1}`} value={lines[i]} onChange={(e) => setOwn(lines.map((t, k) => (k === i ? e.target.value : t)))} />
              ) : (
                <p className="gd-line-text" data-keep={`bit-${i}`}>{mode === 'fill' || mode === 'plan' ? withBlanks(b.text) : b.text}</p>
              )}
            </div>
          ))}
          <Table table={table} />
        </div>
      </div>
      <p className="gd-under" role="status">
        <span>
          {own ? `${count} words in the body. Aim for ${target.min} to ${target.max}.` : mode === 'answer' && words ? `${words} words in the body.` : ''}
          {!own && box && ' Draw the box last, with a pencil and ruler.'}
        </span>
        {mode === 'fill' && <button type="button" onClick={() => setOwn(own ? null : lines)}>{own ? 'Back to the template' : 'Fill it in here'}</button>}
        {mode !== 'plan' && <CopyLine text={lines.filter(Boolean).join('\n\n')} />}
      </p>
    </div>
  );
}

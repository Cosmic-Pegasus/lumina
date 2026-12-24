import React from 'react';
import { getLinesForRange, parseLineRange } from './normalizeEnglish';

const plain = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** Lines of the poem. Each line keeps its mark, so it can travel between the whole poem and the verse being explained. */
function Lines({ lines, quote }) {
  const said = plain(quote);
  return lines.map((l) => {
    const line = plain(l.text);
    return (
      <span key={l.line_no} className={`gd-verse ${said && line.length > 3 && said.includes(line) ? 'is-key' : ''}`}>
        <i>{l.line_no % 5 === 0 || lines.length < 9 ? l.line_no : ''}</i>
        <span data-keep={`verse-${l.line_no}`}>{l.text}</span>
      </span>
    );
  });
}

/** The lines explained in one step, with the one to remember underlined. */
export function Verse({ poem, range, quote }) {
  return <div className="gd-poem is-verse"><Lines lines={getLinesForRange(poem, range)} quote={quote} /></div>;
}

/** The whole poem. Tapping a group of lines goes to the step that explains them. */
export default function Poem({ poem, walkthrough, onPick }) {
  const groups = [];
  poem.lines.forEach((l) => {
    const scene = walkthrough.find((s) => {
      const r = parseLineRange(s.line_range);
      return r && l.line_no >= r.start && l.line_no <= r.end;
    });
    const last = groups[groups.length - 1];
    if (last && last.scene === scene) last.lines.push(l);
    else groups.push({ scene, lines: [l] });
  });
  return (
    <div className="gd-poem">
      {groups.map(({ scene, lines }) => (scene ? (
        <button key={lines[0].line_no} type="button" title={scene.title} onClick={(e) => onPick(scene.scene_id, e.currentTarget)}><Lines lines={lines} /></button>
      ) : <div key={lines[0].line_no}><Lines lines={lines} /></div>))}
      {poem.block_warning && <p className="gd-small">{poem.block_warning}</p>}
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { sheetOf } from './PeSheet';
import { Still } from './visuals/yoga/Figure';
import { bans } from './visuals/yoga/Health';
import { ILLS, POSES } from './visuals/yoga/poses';

/** Which poses help with an illness, and which of those are not safe for someone. Tap one to move through it. */
export default function PoseFinder({ data, onOpen }) {
  const [ill, setIll] = useState(null);
  const [not, setNot] = useState(null);
  const avoid = useMemo(() => bans(data.visuals.VIS20), [data]);
  const conditions = useMemo(() => [...new Set(Object.values(avoid).flat())], [avoid]);
  const places = useMemo(() => Object.fromEntries(sheetOf(data).poses.map((p) => [p.id, p])), [data]);
  const all = Object.keys(POSES);
  const fits = all.filter((id) => (!ill || POSES[id].ills.includes(ill)) && !(not && avoid[id]?.includes(not)));
  const banned = not ? all.filter((id) => (!ill || POSES[id].ills.includes(ill)) && avoid[id]?.includes(not)) : [];
  return (
    <div className="gd-wr mt-pad pe-finder">
      <div className="mt-pad-side">
        <h1>Pose finder</h1>
        <p>Choose an illness to see every pose you can write for it. Then leave out what would not be safe.</p>
        <h3>Helps with</h3>
        <div className="mt-chips" role="group" aria-label="Helps with">{[[null, 'Anything'], ...Object.entries(ILLS)].map(([c, name]) => <button key={name} type="button" aria-pressed={ill === c} onClick={() => setIll(c)}>{name}</button>)}</div>
        <h3>For someone with</h3>
        <div className="mt-chips" role="group" aria-label="For someone with">{[null, ...conditions].map((c) => <button key={c || 'none'} type="button" aria-pressed={not === c} onClick={() => setNot(c)}>{c || 'No problem'}</button>)}</div>
        <p className="mt-tip" role="status">{fits.length} {fits.length === 1 ? 'pose fits' : 'poses fit'}.{ill && fits.length >= 4 ? ' “Name any four” is a full answer here.' : ''}{banned.length ? ` Left out as unsafe: ${banned.map((id) => POSES[id].name).join(', ')}.` : ''}</p>
      </div>
      <ul className="pe-posebook">
        {fits.map((id) => (
          <motion.li key={id} layout transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}>
            <button type="button" disabled={!places[id]} onClick={(e) => onOpen(places[id], e.currentTarget.querySelector('strong'))}>
              <Still pose={POSES[id]} />
              <strong>{POSES[id].name}</strong>
              <span>{POSES[id].en}</span>
            </button>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

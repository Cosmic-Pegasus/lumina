import React from 'react';
import { Link } from 'react-router-dom';
import { LIVE_SUBJECTS } from '../data/catalogue';
import { play } from '../utils/sound';
import Glyph from './Glyph';

const SHORT = { mathematics: 'Maths', 'physical-education': 'Phys Ed' };

/** Phone only: the five subjects under the thumb. On the homepage they switch in place; elsewhere they are links. */
export default function SubjectBar({ active, onPick }) {
  return (
    <nav className="sbar" aria-label="Subjects">
      {LIVE_SUBJECTS.map((s) => {
        const inside = (
          <>
            <Glyph subject={s.id} />
            <span>{SHORT[s.id] || s.name}</span>
          </>
        );
        return onPick ? (
          <button key={s.id} type="button" aria-pressed={active === s.id} onClick={() => onPick(s.id)}>{inside}</button>
        ) : (
          <Link key={s.id} to={s.to} aria-current={active === s.id ? 'page' : undefined} onClick={() => play(s.id)}>{inside}</Link>
        );
      })}
    </nav>
  );
}

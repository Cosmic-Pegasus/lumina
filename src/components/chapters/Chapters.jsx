import React, { useState } from 'react';
import { useNavigationType } from 'react-router-dom';
import { firstLesson, syllabus } from '../../data/catalogue';
import { getRecentActivity } from '../../utils/resumeActivity';
import Bookshelf from './Bookshelf';
import Circuit from './Circuit';
import Molecule from './Molecule';
import Protractor from './Protractor';
import Track from './Track';
import './chapters.css';

/** Each subject lays out its chapters as something from its own world. */
const LAYOUTS = { english: Bookshelf, physics: Circuit, chemistry: Molecule, mathematics: Protractor, 'physical-education': Track };

/** The chapter to look at first: the one read last, or the first that is written. */
function firstOf(items, subject) {
  const last = getRecentActivity().map((r) => items.findIndex((c) => c.to === r.path)).find((i) => i >= 0);
  return last ?? Math.max(0, items.findIndex((c) => c.id === firstLesson(subject)?.id));
}

export default function Chapters({ subject }) {
  const type = useNavigationType();
  // coming back out of a chapter, everything already stands where it was left
  const [back] = useState(() => type === 'POP' && document.documentElement.classList.contains('is-going'));
  const groups = syllabus(subject);
  const items = groups.flatMap((g) => g.items);
  const Layout = LAYOUTS[subject];
  return (
    <div className={back ? 'cw-back-again' : undefined}>
      <Layout subject={subject} groups={groups} items={items} first={firstOf(items, subject)} back={back} />
    </div>
  );
}

import React from 'react';
import { PenLine, Timer } from 'lucide-react';
import { TIER_PROFILES, buildGuidedPath } from '../guidedCurriculum';
import { estimatePathMinutes, formatMinutes } from '../../lesson/path';
import { summaryPath } from '../../../data/catalogue';
import Levels from '../../guided/Levels';
import { Link } from 'react-router-dom';
import { loopRow } from '../practice/loops';
import { clock, recordingOf } from '../summary/voice';

const COPY = {
  weak: { name: 'Foundation', promise: 'The whole chapter in simple English, one scene at a time.', poem: 'The whole poem in simple English, a few lines at a time.' },
  moderate: { name: 'Board-ready', promise: 'Themes, characters and the answers that score in the board exam.', poem: 'Themes, poetic devices and the answers that score in the board exam.' },
  topper: { name: 'Topper', promise: 'Deeper insights, stronger words and full-mark long answers.' },
};

const VOICE = loopRow([5, 11, 8, 17, 12, 6], 40, 19, 12);

/** The way to the recording. Its mark is the voice itself, as the player draws it. */
const Listen = ({ to, seconds }) => (
  <Link to={to} className="gd-quick">
    <svg className="qs-scribble" width="44" height="22" viewBox="0 0 44 22" aria-hidden="true"><path pathLength="1" d={VOICE} /></svg>
    <strong>Listen to it</strong>{seconds > 0 && <span className="gd-quick-time">{clock(seconds)}</span>}
  </Link>
);

/** The first page of a chapter: what it is about, and where to begin. */
export default function ChapterStart({ data, drawing, practiceUrl, completedSteps, onSelectTier, onOpenRecap }) {
  const { meta, level1 } = data;
  const recording = recordingOf(drawing);
  const levels = Object.keys(COPY).map((id) => {
    const { levelNum } = TIER_PROFILES[id];
    const steps = buildGuidedPath(data, id).steps.filter((s) => s.levelNum === levelNum);
    return {
      id,
      name: COPY[id].name,
      promise: (data.isPoem && COPY[id].poem) || COPY[id].promise,
      time: `About ${formatMinutes(estimatePathMinutes(steps, data))}`,
      steps: steps.length,
      done: steps.filter((s) => completedSteps.includes(s.id)).length,
    };
  });
  return (
    <Levels
      title={meta.chapter_title}
      about={meta.author_or_poet}
      drawing={drawing}
      summary={summaryPath('english', drawing)}
      quick={recording && <Listen to={summaryPath('english', drawing)} seconds={recording.seconds} />}
      backTo="/subjects/english/dashboard"
      backLabel={meta.book || 'English'}
      heading="Three levels, each building on the last"
      levels={levels}
      onSelect={onSelectTier}
      actions={[
        { key: 'recap', label: 'One-minute recap', icon: Timer, onClick: onOpenRecap },
        practiceUrl && { key: 'practice', label: 'Practice', icon: PenLine, to: practiceUrl },
      ].filter(Boolean)}
    >
      <p>{level1.in_20_seconds}</p>
    </Levels>
  );
}

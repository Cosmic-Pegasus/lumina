import React from 'react';
import { Link } from 'react-router-dom';
import { Zap, PenTool } from 'lucide-react';
import { TIER_PROFILES, buildGuidedPath } from '../guidedCurriculum';
import { estimatePathMinutes, formatMinutes } from '../calmPath';
import ProsePoints from '../components/ProsePoints';
import CalmLevelPicker from '../calm/CalmLevelPicker';

const TIER_COPY = {
  weak: { name: 'Foundation', promise: 'Understand the whole chapter in simple English, scene by scene.' },
  moderate: { name: 'Board-Ready', promise: 'Themes, characters and answer formats that score in the board exam.' },
  topper: { name: 'Topper', promise: 'Deeper insights, stronger words and full-mark 5-mark answers.' },
};

export default function GuidedOnboarding({ data, practiceUrl, completedSteps = [], paperTheme, onSelectTier, onOpenLibrary }) {
  const { meta, level1 } = data;

  const levels = ['weak', 'moderate', 'topper'].map((tierId) => {
    const profile = TIER_PROFILES[tierId];
    const path = buildGuidedPath(data, tierId);
    const levelSteps = path.steps.filter((s) => s.levelNum === profile.levelNum);
    const done = levelSteps.filter((s) => completedSteps.includes(s.id)).length;
    const mins = estimatePathMinutes(levelSteps, data);
    return {
      id: tierId,
      levelNum: profile.levelNum,
      name: TIER_COPY[tierId].name,
      promise: TIER_COPY[tierId].promise,
      timeLabel: tierId === 'weak' ? `About ${formatMinutes(mins)}` : `+ about ${formatMinutes(mins)}`,
      started: done > 0,
      finished: levelSteps.length > 0 && done === levelSteps.length,
      pct: levelSteps.length ? Math.round((done / levelSteps.length) * 100) : 0,
    };
  });

  return (
    <CalmLevelPicker
      paperTheme={paperTheme}
      backTo={`/subjects/english/literature?book=${meta.book || 'Vistas'}`}
      backLabel={meta.book || 'Literature'}
      topActions={
        <>
          {practiceUrl && (
            <Link to={practiceUrl} className="ev2-practice-btn">
              <PenTool size={14} />
              <span>Practice</span>
            </Link>
          )}
          <button type="button" className="ev2-ctrl-btn" onClick={() => onOpenLibrary('revision')}>
            <Zap size={14} />
            <span>1-Min Recap</span>
          </button>
        </>
      }
      eyebrow={`${meta.book} · ${meta.author_or_poet}`}
      title={meta.chapter_title}
      hook={<ProsePoints text={level1.in_20_seconds} className="ev2-onboard-hook" />}
      intro="Three short levels, each building on the last. Start where you feel comfortable. You can switch any time, and everything you finish is saved."
      levels={levels}
      onSelect={onSelectTier}
      note="Levels 2 and 3 include everything from the levels before them, so nothing gets skipped."
    />
  );
}

import React, { useState, useEffect } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { isLensAtLeast } from '../normalizeEnglishV2';
import ProsePoints from '../components/ProsePoints';

export default function OverviewView({
  data,
  lens,
  completedScenes,
  activeFactIndex,
  onSelectFactIndex,
  onStartStory,
  onJumpToScene,
}) {
  const { meta, level1, coreThemes, walkthrough, whosWho, mustRememberFacts } = data;
  const marks = meta.marks_profile || {};

  const showThemes = isLensAtLeast(lens, 'moderate') && coreThemes.length > 0;
  const [leftTab, setLeftTab] = useState(showThemes ? 'themes' : 'whoswho');
  const [selectedThemeIdx, setSelectedThemeIdx] = useState(0);

  useEffect(() => {
    if (!showThemes && leftTab === 'themes') setLeftTab('whoswho');
  }, [showThemes, leftTab]);

  const safeFactIdx = Math.min(activeFactIndex, Math.max(0, mustRememberFacts.length - 1));
  const currentFact = mustRememberFacts[safeFactIdx];
  const currentTheme = coreThemes[Math.min(selectedThemeIdx, Math.max(0, coreThemes.length - 1))];

  const nextUnreadIdx = walkthrough.findIndex((s) => !completedScenes.includes(s.scene_id));
  const resumeIdx = nextUnreadIdx >= 0 ? nextUnreadIdx : 0;
  const resumeScene = walkthrough[resumeIdx];

  return (
    <div>
      <div className="ev2-page-head">
        <div>
          <h1 className="ev2-h1">{meta.chapter_title || 'Chapter Overview'}</h1>
          <p className="ev2-lead">
            {meta.book} · {meta.genre ? meta.genre.charAt(0).toUpperCase() + meta.genre.slice(1) : 'Prose'} · {meta.author_or_poet} · Syllabus {meta.syllabus_cycle}
          </p>
        </div>

        <button
          type="button"
          className="ev2-primary-btn"
          onClick={() => onStartStory(resumeIdx)}
        >
          <span>
            {completedScenes.length > 0 && nextUnreadIdx > 0
              ? `Continue at ${resumeScene?.scene_id}`
              : `Read ${data.isPoem ? 'Block' : 'Scene'} ${resumeScene?.scene_id || 'S1'}`}
          </span>
          <ArrowRight size={15} />
        </button>
      </div>

      {/* 20-Second Snapshot & 3-Column Strip */}
      <section className="ev2-hero-card">
        <div className="ev2-hero-top">
          <ProsePoints text={level1.in_20_seconds} className="ev2-hook-quote" />
        </div>

        <div className="ev2-divided-strip ev2-strip-2col">
          <div className="ev2-strip-cell">
            <span className="ev2-cell-label">Board Weightage Profile</span>
            <div className="ev2-marks-inline">
              <div className="ev2-mark-stat">
                <span className="ev2-mark-val">{marks.extract_marks ?? 4}M</span>
                <span className="ev2-mark-lbl">Extract</span>
              </div>
              <div className="ev2-mark-stat">
                <span className="ev2-mark-val">{marks.short_answer_marks ?? 2}M</span>
                <span className="ev2-mark-lbl">{marks.short_answer_words || '40-50 words'}</span>
              </div>
              <div className="ev2-mark-stat">
                <span className="ev2-mark-val">{marks.long_answer_marks ?? 5}M</span>
                <span className="ev2-mark-lbl">{marks.long_answer_words || '120-150 words'}</span>
              </div>
            </div>
          </div>

          <div className="ev2-strip-cell">
            <span className="ev2-cell-label">
              {data.poetryText?.applicable ? 'Setting & Form' : 'Setting & Background'}
            </span>
            <ProsePoints text={level1.setting_and_background} className="ev2-cell-body" />
            {data.poetryText?.applicable && (
              <div style={{ marginTop: 10, fontSize: 12.5, color: 'var(--accent)', fontWeight: 500 }}>
                {data.poetryText.total_lines} lines · {data.poetryText.printed_stanza_count} printed stanzas · {data.poetryText.rhyme_and_form}
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="ev2-two-col">
        {/* Left: Core Themes / Who's Who */}
        <section className="ev2-card">
          <div style={{ display: 'flex', gap: 4, background: 'var(--raised)', padding: 3, borderRadius: 8, border: '1px solid var(--border)', width: 'fit-content', marginBottom: 16 }}>
            {showThemes && (
              <button
                type="button"
                onClick={() => setLeftTab('themes')}
                style={{
                  height: 28,
                  padding: '0 12px',
                  borderRadius: 6,
                  border: 0,
                  background: leftTab === 'themes' ? 'var(--active)' : 'transparent',
                  color: leftTab === 'themes' ? 'var(--ink)' : 'var(--muted)',
                  fontSize: 12.5,
                  fontWeight: 500,
                }}
              >
                Core Themes ({coreThemes.length})
              </button>
            )}
            <button
              type="button"
              onClick={() => setLeftTab('whoswho')}
              style={{
                height: 28,
                padding: '0 12px',
                borderRadius: 6,
                border: 0,
                background: leftTab === 'whoswho' ? 'var(--active)' : 'transparent',
                color: leftTab === 'whoswho' ? 'var(--ink)' : 'var(--muted)',
                fontSize: 12.5,
                fontWeight: 500,
              }}
            >
              Who's Who ({whosWho.length})
            </button>
          </div>

          {leftTab === 'themes' && currentTheme ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {coreThemes.map((t, idx) => (
                  <button
                    key={t.theme}
                    type="button"
                    onClick={() => setSelectedThemeIdx(idx)}
                    className={`ev2-layer-pill ${idx === selectedThemeIdx ? 'is-active' : ''}`}
                  >
                    {t.theme}
                  </button>
                ))}
              </div>

              <div className="ev2-well" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <h3 style={{ fontSize: 16, fontWeight: 600 }}>{currentTheme.theme}</h3>
                <ProsePoints text={currentTheme.simple_takeaway} style={{ color: 'var(--ink)', fontSize: 14 }} />
                {currentTheme.linked_scenes?.length > 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6, paddingTop: 4 }}>
                    <span style={{ fontSize: 12, color: 'var(--faint)' }}>Scenes:</span>
                    {currentTheme.linked_scenes.map((sid) => (
                      <button
                        key={sid}
                        type="button"
                        onClick={() => onJumpToScene(sid)}
                        className="ev2-pill is-accent ev2-mono"
                      >
                        {sid} →
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {whosWho.map((w) => (
                <div key={w.figure_id} className="ev2-well" style={{ padding: '12px 14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span className="ev2-mono" style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 600 }}>{w.figure_id}</span>
                    <strong style={{ fontSize: 14 }}>{w.name}</strong>
                  </div>
                  <p style={{ fontSize: 13.5, color: 'var(--muted)', lineHeight: 1.5 }}>{w.in_one_line}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Right: Must-Remember Facts Stepper */}
        <section className="ev2-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <h2 style={{ fontSize: 16, fontWeight: 600 }}>Must-Remember Facts</h2>
          </div>

          {currentFact ? (
            <>
              <div className="ev2-well" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <span className="ev2-pill is-accent ev2-mono" style={{ width: 'fit-content' }}>
                  Fact {safeFactIdx + 1} / {mustRememberFacts.length}
                </span>
                <p style={{ fontSize: 15, fontWeight: 500, color: 'var(--ink)', lineHeight: 1.65 }}>
                  {currentFact}
                </p>
              </div>

              <div className="ev2-deck-controls" style={{ borderTop: 0, paddingTop: 4 }}>
                <div className="ev2-deck-dots">
                  {mustRememberFacts.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      aria-label={`Fact ${i + 1}`}
                      onClick={() => onSelectFactIndex(i)}
                      className={`ev2-deck-dot ${i === safeFactIdx ? 'is-active' : ''}`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>

                <div className="ev2-deck-actions">
                  <button
                    type="button"
                    className="ev2-secondary-btn"
                    disabled={safeFactIdx === 0}
                    onClick={() => onSelectFactIndex(Math.max(0, safeFactIdx - 1))}
                  >
                    <ChevronLeft size={15} />
                    <span>Prev</span>
                  </button>

                  <span className="ev2-mono" style={{ fontSize: 12, color: 'var(--faint)' }}>
                    {safeFactIdx + 1} / {mustRememberFacts.length}
                  </span>

                  <button
                    type="button"
                    className="ev2-secondary-btn"
                    disabled={safeFactIdx >= mustRememberFacts.length - 1}
                    onClick={() => onSelectFactIndex(Math.min(mustRememberFacts.length - 1, safeFactIdx + 1))}
                  >
                    <span>Next</span>
                    <ChevronRight size={15} />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <p style={{ color: 'var(--muted)' }}>No facts listed.</p>
          )}
        </section>
      </div>
    </div>
  );
}

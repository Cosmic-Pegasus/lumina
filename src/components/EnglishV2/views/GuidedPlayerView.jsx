import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  CheckSquare,
  Square,
  AlertTriangle,
  Eye,
  EyeOff,
  Copy,
  Check,
  Sparkles,
  Award,
  PenTool,
  Lock,
} from 'lucide-react';
import ProsePoints from '../components/ProsePoints';
import PoetryVerse from '../components/PoetryVerse';

export default function GuidedPlayerView({
  data,
  path,
  practiceUrl,
  stepIndex,
  completedSteps,
  checkedCriteria,
  onPrevStep,
  onJumpToStep,
  onCompleteAndNext,
  onLevelUp,
  onToggleCriterion,
  onOpenLibrary,
}) {
  const { steps, tierMeta } = path;
  const safeIdx = Math.min(Math.max(0, stepIndex), Math.max(0, steps.length - 1));
  const step = steps[safeIdx];

  const [subIdx, setSubIdx] = useState(0);
  const [revealMode, setRevealMode] = useState(false);
  const [revealedMap, setRevealedMap] = useState({});
  const [copiedKey, setCopiedKey] = useState(null);

  useEffect(() => {
    setSubIdx(0);
    setRevealMode(false);
    setRevealedMap({});
  }, [step?.id]);

  if (!step) return null;

  const isLastStep = safeIdx === steps.length - 1;
  const nextStep = !isLastStep ? steps[safeIdx + 1] : null;
  const isStepDone = completedSteps.includes(step.id);

  // Check if all prior steps in the unlocked path are finished (for gated level-up)
  const unfinishedPriorSteps = steps
    .slice(0, steps.length - 1)
    .filter((s) => !completedSteps.includes(s.id));
  const canLevelUp = unfinishedPriorSteps.length === 0;

  const handleCopy = (text, key) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const renderDeckControls = (total, labelPrefix) => {
    if (total <= 1) return null;
    const clamped = Math.min(subIdx, total - 1);
    return (
      <div className="ev2-deck-controls">
        <div className="ev2-deck-dots">
          {Array.from({ length: total }).map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setSubIdx(i)}
              aria-label={`${labelPrefix} ${i + 1}`}
              className={`ev2-deck-dot ${i === clamped ? 'is-active' : ''}`}
            >
              {i + 1}
            </button>
          ))}
        </div>

        <div className="ev2-deck-actions">
          <button
            type="button"
            className="ev2-secondary-btn"
            disabled={clamped === 0}
            onClick={() => setSubIdx(Math.max(0, clamped - 1))}
          >
            <ChevronLeft size={15} />
            <span>Prev {labelPrefix}</span>
          </button>

          <span className="ev2-mono" style={{ fontSize: 12, color: 'var(--faint)' }}>
            {clamped + 1} / {total}
          </span>

          <button
            type="button"
            className="ev2-secondary-btn"
            disabled={clamped >= total - 1}
            onClick={() => setSubIdx(Math.min(total - 1, clamped + 1))}
          >
            <span>Next {labelPrefix}</span>
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="ev2-guided-wrap">
      {/* Step Header */}
      <div className="ev2-step-head">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span className="ev2-pill is-accent ev2-mono">
            Step {safeIdx + 1} of {steps.length} · {step.stageLabel}
          </span>
          {step.newLabel && (
            <span className="ev2-pill is-warning">{step.newLabel} in {tierMeta.shortName}</span>
          )}
        </div>

        <h1 className="ev2-h1" style={{ marginTop: 10 }}>{step.title}</h1>
      </div>

      {/* Main Focused Step Card */}
      <article className="ev2-story-sheet" style={{ maxWidth: '100%' }}>
        {/* LEVEL PROMOTION BRIEFING */}
        {step.type === 'level_briefing' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {step.alreadyMastered?.length > 0 && (
              <div className="ev2-well" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div className="ev2-cell-label">Already Covered Earlier (Skipped Here)</div>
                {step.alreadyMastered.map((line, i) => (
                  <p key={i} style={{ fontSize: 13.5, color: 'var(--muted)', display: 'flex', alignItems: 'baseline', gap: 8 }}>
                    <CheckCircle2 size={13} style={{ color: 'var(--positive)', flexShrink: 0, transform: 'translateY(2px)' }} />
                    <span>{line}</span>
                  </p>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="ev2-cell-label" style={{ color: 'var(--accent)' }}>
                Newly Unlocked in {tierMeta.shortName}
              </div>
              {(step.unlockedItems || []).map((item, idx) => (
                <div
                  key={idx}
                  className="ev2-well"
                  style={{ borderColor: 'var(--accent-line)', display: 'flex', flexDirection: 'column', gap: 4 }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className="ev2-pill is-accent ev2-mono">New</span>
                    <strong style={{ fontSize: 14.5 }}>{item.label}</strong>
                  </div>
                  <p style={{ fontSize: 13.5, color: 'var(--muted)', lineHeight: 1.55, marginTop: 2 }}>
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* L1 · SNAPSHOT */}
        {step.type === 'l1_snapshot' && (() => {
          const marks = data.meta?.marks_profile || {};
          const pt = data.poetryText;
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div>
                <div className="ev2-cell-label" style={{ marginBottom: 6 }}>
                  {data.isPoem ? 'The Poem in 20 Seconds' : 'The Story in 20 Seconds'}
                </div>
                <ProsePoints text={data.level1.in_20_seconds} className="ev2-hook-quote" />
              </div>

              <div className="ev2-divided-strip ev2-strip-2col">
                <div className="ev2-strip-cell">
                  <span className="ev2-cell-label">Board Weightage</span>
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
                  <span className="ev2-cell-label">Setting & Background</span>
                  <ProsePoints text={data.level1.setting_and_background} className="ev2-cell-body" />
                </div>
              </div>

              {pt?.applicable && (
                <div className="ev2-divided-strip ev2-strip-3col">
                  <div className="ev2-strip-cell">
                    <span className="ev2-cell-label">Structure</span>
                    <div style={{ fontSize: 13.5, color: 'var(--ink)', marginTop: 4 }}>
                      {pt.total_lines} lines · {pt.printed_stanza_count} printed stanzas
                    </div>
                  </div>
                  <div className="ev2-strip-cell">
                    <span className="ev2-cell-label">Form & Rhyme</span>
                    <div style={{ fontSize: 13.5, color: 'var(--ink)', marginTop: 4 }}>
                      {pt.rhyme_and_form}
                    </div>
                  </div>
                  <div className="ev2-strip-cell">
                    <span className="ev2-cell-label">Voice</span>
                    <div style={{ fontSize: 13.5, color: 'var(--ink)', marginTop: 4 }}>
                      {pt.speaker}{pt.addressee ? ` → ${pt.addressee}` : ''}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* L1 · FULL POEM TEXT */}
        {step.type === 'l1_poem_text' && (
          <PoetryVerse
            poetryText={step.poetryText}
            walkthrough={step.walkthrough}
            showFilters
          />
        )}

        {/* L1 · STORY SCENE OR POEM BLOCK (S1..S8) */}
        {step.type === 'l1_scene' && (() => {
          const s = step.scene;
          const words = s.words_made_easy || [];
          const hasVerse = Boolean(data.poetryText?.applicable && s.line_range);
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {hasVerse ? (
                <PoetryVerse
                  poetryText={data.poetryText}
                  lineRange={s.line_range}
                  highlightQuote={s.key_ncert_quote}
                  compact
                />
              ) : (
                <blockquote className="ev2-quote-block">“{s.key_ncert_quote}”</blockquote>
              )}

              <div>
                <div className="ev2-cell-label" style={{ marginBottom: 8 }}>
                  {data.isPoem ? 'Simple Meaning' : 'Story in Simple English'}
                </div>
                <ProsePoints text={s.story_in_simple_english} className="ev2-plain-meaning" />
              </div>

              {words.length > 0 && (
                <div className="ev2-well" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div className="ev2-cell-label">Words Made Easy</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10 }}>
                    {words.map((w, idx) => (
                      <div key={idx} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 12px' }}>
                        <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--accent)' }}>{w.word}</div>
                        <div style={{ fontSize: 13, color: 'var(--ink)', marginTop: 3, lineHeight: 1.45 }}>{w.meaning}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {s.dont_miss_this && (
                <div className="ev2-well" style={{ borderColor: 'var(--accent-line)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div className="ev2-cell-label" style={{ color: 'var(--accent)' }}>Don't Miss This</div>
                  <ProsePoints text={s.dont_miss_this} style={{ fontSize: 14 }} />
                </div>
              )}
            </div>
          );
        })()}

        {/* L1 · WHO'S WHO */}
        {step.type === 'l1_whoswho' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {step.figures.map((fig) => (
              <div key={fig.figure_id} className="ev2-well" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="ev2-pill is-accent ev2-mono">{fig.figure_id}</span>
                  <strong style={{ fontSize: 15.5 }}>{fig.name}</strong>
                </div>
                <p style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.6, marginTop: 4 }}>{fig.in_one_line}</p>
              </div>
            ))}
          </div>
        )}

        {/* L1 · 5 MUST-REMEMBER FACTS */}
        {step.type === 'l1_facts' && (() => {
          const clamped = Math.min(subIdx, step.facts.length - 1);
          const fact = step.facts[clamped];
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <span className="ev2-pill is-accent ev2-mono" style={{ width: 'fit-content' }}>
                Fact {clamped + 1} of {step.facts.length}
              </span>
              <p style={{ fontSize: 16.5, fontWeight: 500, lineHeight: 1.65 }}>{fact}</p>
              {renderDeckControls(step.facts.length, 'Fact')}
            </div>
          );
        })()}

        {/* L2 · CORE THEMES */}
        {step.type === 'l2_themes' && (() => {
          const clamped = Math.min(subIdx, step.themes.length - 1);
          const t = step.themes[clamped];
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span className="ev2-pill is-accent ev2-mono">Theme {clamped + 1} of {step.themes.length}</span>
                {t.linked_scenes?.length > 0 && (
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    {t.linked_scenes.map((sid) => (
                      <span key={sid} className="ev2-pill ev2-mono">{sid}</span>
                    ))}
                  </div>
                )}
              </div>
              <h2 style={{ fontSize: 22, fontWeight: 600 }}>{t.theme}</h2>
              <div className="ev2-well">
                <ProsePoints text={t.simple_takeaway} style={{ fontSize: 15 }} />
              </div>
              {renderDeckControls(step.themes.length, 'Theme')}
            </div>
          );
        })()}

        {/* L2 · TONE & MOOD */}
        {step.type === 'l2_tone' && (() => {
          const clamped = Math.min(subIdx, step.tones.length - 1);
          const tm = step.tones[clamped];
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span className="ev2-pill is-accent ev2-mono">Tone {clamped + 1} / {step.tones.length}</span>
                {tm.scene_id && <span className="ev2-pill ev2-mono">{tm.scene_id}</span>}
              </div>

              <h2 style={{ fontSize: 22, fontWeight: 600, textTransform: 'capitalize' }}>
                {tm.tone_or_mood}
              </h2>

              <blockquote className="ev2-quote-block">“{tm.ncert_quote}”</blockquote>

              <div className="ev2-well" style={{ borderColor: 'var(--accent-line)' }}>
                <div className="ev2-cell-label" style={{ color: 'var(--accent)', marginBottom: 6 }}>
                  Why Examiners Test This
                </div>
                <ProsePoints text={tm.why_examiners_test_it} style={{ fontSize: 14.5 }} />
              </div>

              {renderDeckControls(step.tones.length, 'Tone')}
            </div>
          );
        })()}

        {/* L2 · CHARACTER MARKS CARDS */}
        {step.type === 'l2_characters' && (() => {
          const clamped = Math.min(subIdx, step.characters.length - 1);
          const c = step.characters[clamped];
          const l1Line = data.whosWhoById?.[c.figure_id]?.in_one_line;
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="ev2-pill is-accent ev2-mono">{c.figure_id}</span>
                <span className="ev2-mono" style={{ fontSize: 12, color: 'var(--faint)' }}>
                  Character {clamped + 1} / {step.characters.length}
                </span>
              </div>

              <div>
                <h2 style={{ fontSize: 22, fontWeight: 600 }}>{c.name}</h2>
                <p style={{ fontSize: 13.5, color: 'var(--muted)', marginTop: 2 }}>{c.role}</p>
                {l1Line && (
                  <p style={{ fontSize: 12.5, color: 'var(--faint)', marginTop: 6, lineHeight: 1.5 }}>
                    From Level 1: {l1Line}
                  </p>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="ev2-cell-label" style={{ color: 'var(--accent)' }}>
                  New in Level 2 · Exact Quotes & What to Write for Marks
                </div>
                {(c.exam_points || []).map((pt, i) => (
                  <div key={i} className="ev2-well" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <strong style={{ fontSize: 14, color: 'var(--accent)' }}>{pt.trait}</strong>
                    <blockquote className="ev2-quote-block" style={{ fontSize: 14 }}>“{pt.ncert_quote}”</blockquote>
                    <ProsePoints text={pt.what_to_write} style={{ fontSize: 13.5 }} />
                  </div>
                ))}
              </div>

              {renderDeckControls(step.characters.length, 'Character')}
            </div>
          );
        })()}

        {/* L2 · DEVICES & SYMBOLS */}
        {step.type === 'l2_craft' && (() => {
          const clamped = Math.min(subIdx, step.items.length - 1);
          const item = step.items[clamped];
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                  <span className="ev2-pill is-accent ev2-mono">{item.craft_id}</span>
                  <span className="ev2-pill" style={{ textTransform: 'capitalize' }}>{item.kind}</span>
                  {item.scene_id && <span className="ev2-pill ev2-mono">{item.scene_id}</span>}
                  {item.line_range && <span className="ev2-pill ev2-mono">{item.line_range}</span>}
                </div>
                <span className="ev2-mono" style={{ fontSize: 12, color: 'var(--faint)' }}>
                  {clamped + 1} / {step.items.length}
                </span>
              </div>

              <h2 style={{ fontSize: 22, fontWeight: 600 }}>{item.name}</h2>

              <blockquote className="ev2-quote-block">“{item.ncert_quote}”</blockquote>

              <div className="ev2-well">
                <div className="ev2-cell-label" style={{ marginBottom: 6 }}>What It Means</div>
                <ProsePoints text={item.simple_meaning} style={{ fontSize: 14.5 }} />
              </div>

              {item.copy_paste_exam_line && (
                <div className="ev2-well" style={{ borderColor: 'var(--accent-line)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="ev2-cell-label" style={{ color: 'var(--accent)' }}>Copy-Paste Exam Line</span>
                    <button
                      type="button"
                      className="ev2-ctrl-btn"
                      style={{ height: 26, fontSize: 11.5 }}
                      onClick={() => handleCopy(item.copy_paste_exam_line, item.craft_id)}
                    >
                      {copiedKey === item.craft_id ? <Check size={12} /> : <Copy size={12} />}
                      <span>{copiedKey === item.craft_id ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <p style={{ fontSize: 14, lineHeight: 1.6 }}>{item.copy_paste_exam_line}</p>
                </div>
              )}

              {renderDeckControls(step.items.length, 'Craft')}
            </div>
          );
        })()}

        {/* L2 · WHAT CBSE ACTUALLY ASKS */}
        {step.type === 'l2_cbse_asks' && (() => {
          const clamped = Math.min(subIdx, step.asks.length - 1);
          const q = step.asks[clamped];
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <span className="ev2-pill is-accent ev2-mono">Angle {clamped + 1} / {step.asks.length}</span>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                  {q.pyq_years?.map((yr) => (
                    <span key={yr} className="ev2-pill ev2-mono">PYQ {yr}</span>
                  ))}
                  {q.scene_id && <span className="ev2-pill ev2-mono">{q.scene_id}</span>}
                </div>
              </div>

              <h2 style={{ fontSize: 20, fontWeight: 600 }}>{q.angle}</h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="ev2-cell-label">Value Points to Hit</div>
                {(q.value_points_to_hit || []).map((vp, i) => (
                  <div key={i} className="ev2-well" style={{ display: 'flex', gap: 10, padding: '12px 14px' }}>
                    <CheckCircle2 size={15} style={{ color: 'var(--positive)', flexShrink: 0, marginTop: 2 }} />
                    <span style={{ fontSize: 14, lineHeight: 1.55 }}>{vp}</span>
                  </div>
                ))}
              </div>

              {renderDeckControls(step.asks.length, 'Angle')}
            </div>
          );
        })()}

        {/* L2 · SILLY MISTAKES TO AVOID */}
        {step.type === 'l2_traps' && (() => {
          const clamped = Math.min(subIdx, step.traps.length - 1);
          const trap = step.traps[clamped];
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="ev2-pill is-negative ev2-mono">{trap.trap_id}</span>
                <span className="ev2-mono" style={{ fontSize: 12, color: 'var(--faint)' }}>
                  Trap {clamped + 1} / {step.traps.length}
                </span>
              </div>

              <div className="ev2-well" style={{ background: 'var(--negative-bg)', borderColor: 'transparent' }}>
                <div className="ev2-cell-label" style={{ color: 'var(--negative)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <AlertTriangle size={14} />
                  <span>Don't Write</span>
                </div>
                <p style={{ fontSize: 15, fontWeight: 500, lineHeight: 1.6 }}>{trap.dont_write}</p>
              </div>

              <div className="ev2-well" style={{ background: 'var(--positive-bg)', borderColor: 'transparent' }}>
                <div className="ev2-cell-label" style={{ color: 'var(--positive)', marginBottom: 4 }}>Write Instead</div>
                <p style={{ fontSize: 14.5, fontWeight: 500, lineHeight: 1.6 }}>{trap.write_instead}</p>
              </div>

              {renderDeckControls(step.traps.length, 'Trap')}
            </div>
          );
        })()}

        {/* L2 · 2-MARK FORMULA */}
        {step.type === 'l2_formula_2m' && (() => {
          const f = step.formulaData;
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <span className="ev2-pill is-accent ev2-mono">2 Marks · {f.word_limit}</span>
                <button
                  type="button"
                  className={`ev2-ctrl-btn ${revealMode ? 'is-active' : ''}`}
                  onClick={() => setRevealMode((r) => !r)}
                >
                  {revealMode ? <Eye size={14} /> : <EyeOff size={14} />}
                  <span>{revealMode ? 'Show Model' : 'Hide Model to Practice'}</span>
                </button>
              </div>

              <div className="ev2-well">
                <div className="ev2-cell-label" style={{ marginBottom: 4 }}>The 2-Mark Rule</div>
                <p style={{ fontSize: 15, fontWeight: 500 }}>{f.rule}</p>
              </div>

              <div>
                <div className="ev2-cell-label" style={{ marginBottom: 4 }}>Sample Question</div>
                <p style={{ fontSize: 15.5, fontWeight: 600 }}>{f.sample_question}</p>
              </div>

              <div className="ev2-well" style={{ borderColor: 'var(--accent-line)' }}>
                <div className="ev2-cell-label" style={{ color: 'var(--accent)', marginBottom: 6 }}>Model Answer</div>
                <ProsePoints
                  text={f.model_answer}
                  className={revealMode ? 'ev2-blurred' : ''}
                  style={{ fontSize: 14.5 }}
                />
              </div>

              {f.points_scored?.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div className="ev2-cell-label">Why This Scores 2/2</div>
                  {f.points_scored.map((p, i) => (
                    <div key={i} className="ev2-well" style={{ fontSize: 13.5, padding: '10px 14px' }}>{p}</div>
                  ))}
                </div>
              )}
            </div>
          );
        })()}

        {/* L3 · HIDDEN INSIGHTS */}
        {step.type === 'l3_insights' && (() => {
          const clamped = Math.min(subIdx, step.insights.length - 1);
          const ins = step.insights[clamped];
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="ev2-pill is-accent ev2-mono">Insight {clamped + 1} / {step.insights.length}</span>
                {ins.scene_id && <span className="ev2-pill ev2-mono">Scene {ins.scene_id}</span>}
              </div>
              <h2 style={{ fontSize: 21, fontWeight: 600 }}>{ins.insight_title}</h2>
              <div className="ev2-well" style={{ borderColor: 'var(--accent-line)' }}>
                <div className="ev2-cell-label" style={{ color: 'var(--accent)', marginBottom: 6 }}>Why Examiners Love This</div>
                <ProsePoints text={ins.why_examiners_love_it} style={{ fontSize: 15 }} />
              </div>
              {renderDeckControls(step.insights.length, 'Insight')}
            </div>
          );
        })()}

        {/* L3 · POWER WORDS */}
        {step.type === 'l3_power_words' && (() => {
          const clamped = Math.min(subIdx, step.words.length - 1);
          const item = step.words[clamped];
          const hidden = revealMode && !revealedMap[clamped];
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="ev2-pill is-accent ev2-mono">Word {clamped + 1} / {step.words.length}</span>
                <button
                  type="button"
                  className={`ev2-ctrl-btn ${revealMode ? 'is-active' : ''}`}
                  onClick={() => {
                    setRevealMode((r) => !r);
                    setRevealedMap({});
                  }}
                >
                  {revealMode ? <EyeOff size={14} /> : <Eye size={14} />}
                  <span>{revealMode ? 'Quiz Mode On' : 'Self-Test'}</span>
                </button>
              </div>

              <h2 style={{ fontSize: 24, fontWeight: 600, textTransform: 'capitalize' }}>{item.word}</h2>

              <div
                className={`ev2-well ${hidden ? 'ev2-blurred' : ''}`}
                onClick={() => revealMode && setRevealedMap((m) => ({ ...m, [clamped]: true }))}
                style={{ cursor: revealMode ? 'pointer' : 'default', display: 'flex', flexDirection: 'column', gap: 8 }}
              >
                <p style={{ fontSize: 15, lineHeight: 1.6 }}>{item.plain_meaning}</p>
                <p className="ev2-serif" style={{ fontSize: 14, color: 'var(--accent)', fontStyle: 'italic' }}>
                  “{item.example_line}”
                </p>
              </div>

              {renderDeckControls(step.words.length, 'Word')}
            </div>
          );
        })()}

        {/* L3 · 5-MARK LONG ANSWER KIT */}
        {step.type === 'l3_kit_5m' && (() => {
          const kit = step.kit;
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <span className="ev2-pill is-accent ev2-mono">5 Marks · {kit.word_limit}</span>
                <button
                  type="button"
                  className={`ev2-ctrl-btn ${revealMode ? 'is-active' : ''}`}
                  onClick={() => setRevealMode((r) => !r)}
                >
                  {revealMode ? <Eye size={14} /> : <EyeOff size={14} />}
                  <span>{revealMode ? 'Show Model' : 'Hide Model to Practice'}</span>
                </button>
              </div>

              <div className="ev2-well">
                <div className="ev2-cell-label" style={{ marginBottom: 4 }}>5-Mark Structure Formula</div>
                <p style={{ fontSize: 14.5, fontWeight: 500 }}>{kit.formula}</p>
              </div>

              <div>
                <div className="ev2-cell-label" style={{ marginBottom: 4 }}>Sample Question</div>
                <p style={{ fontSize: 15.5, fontWeight: 600 }}>{kit.sample_question}</p>
              </div>

              {kit.power_words_used?.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: 'var(--faint)' }}>Power words used:</span>
                  {kit.power_words_used.map((pw) => (
                    <span key={pw} className="ev2-pill is-accent">{pw}</span>
                  ))}
                </div>
              )}

              <div className="ev2-well" style={{ borderColor: 'var(--accent-line)' }}>
                <div className="ev2-cell-label" style={{ color: 'var(--accent)', marginBottom: 6 }}>5/5 Model Answer</div>
                <ProsePoints
                  text={kit.model_answer}
                  className={revealMode ? 'ev2-blurred' : ''}
                  style={{ fontSize: 14.5 }}
                />
              </div>

              {kit.why_it_scores_5_of_5?.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div className="ev2-cell-label">Why It Scores 5/5</div>
                  {kit.why_it_scores_5_of_5.map((r, i) => (
                    <div key={i} className="ev2-well" style={{ fontSize: 13.5, padding: '10px 14px' }}>{r}</div>
                  ))}
                </div>
              )}
            </div>
          );
        })()}

        {/* L3 · CREATIVE FORMAT CARDS */}
        {step.type === 'l3_formats' && (() => {
          const clamped = Math.min(subIdx, step.formats.length - 1);
          const fmt = step.formats[clamped];
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontSize: 21, fontWeight: 600, textTransform: 'capitalize' }}>
                  {fmt.format.replace(/_/g, ' ')}
                </h2>
                <span className="ev2-pill is-accent ev2-mono">{clamped + 1} / {step.formats.length}</span>
              </div>

              <div className="ev2-well">
                <div className="ev2-cell-label" style={{ marginBottom: 8 }}>Must-Include Format Rules</div>
                <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {(fmt.must_include || []).map((el, i) => (
                    <li key={i} style={{ fontSize: 14, lineHeight: 1.55 }}>{el}</li>
                  ))}
                </ul>
              </div>

              <div className="ev2-well" style={{ borderColor: 'var(--accent-line)', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div>
                  <div className="ev2-cell-label" style={{ color: 'var(--accent)', marginBottom: 4 }}>Opening Line</div>
                  <p className="ev2-serif" style={{ fontSize: 14.5, lineHeight: 1.6 }}>{fmt.opening_line}</p>
                </div>
                <div style={{ borderTop: '1px solid var(--rule)', paddingTop: 10 }}>
                  <div className="ev2-cell-label" style={{ color: 'var(--accent)', marginBottom: 4 }}>Closing Line</div>
                  <p className="ev2-serif" style={{ fontSize: 14.5, lineHeight: 1.6 }}>{fmt.closing_line}</p>
                </div>
              </div>

              {renderDeckControls(step.formats.length, 'Format')}
            </div>
          );
        })()}

        {/* L3 · CROSS-CHAPTER CARDS */}
        {step.type === 'l3_cross' && (() => {
          const clamped = Math.min(subIdx, step.comparisons.length - 1);
          const item = step.comparisons[clamped];
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="ev2-pill is-accent">vs. {item.paired_chapter} ({item.paired_book})</span>
                <span className="ev2-mono" style={{ fontSize: 12, color: 'var(--faint)' }}>{clamped + 1} / {step.comparisons.length}</span>
              </div>
              <h2 style={{ fontSize: 20, fontWeight: 600 }}>{item.connection}</h2>
              <div className="ev2-well">
                <div className="ev2-cell-label" style={{ marginBottom: 4 }}>Likely 5-Mark Question</div>
                <p style={{ fontSize: 14.5, fontWeight: 500 }}>{item.likely_question}</p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {(item.glance_table || []).map((row, i) => (
                  <div key={i} className="ev2-well ev2-glance-row">
                    <strong style={{ fontSize: 12.5, color: 'var(--accent)' }}>{row.point}</strong>
                    <span style={{ fontSize: 13.5 }}>{row.this_chapter}</span>
                    <span style={{ fontSize: 13.5, color: 'var(--muted)' }}>{row.paired_chapter}</span>
                  </div>
                ))}
              </div>
              <div className="ev2-well" style={{ borderColor: 'var(--accent-line)' }}>
                <div className="ev2-cell-label" style={{ color: 'var(--accent)', marginBottom: 4 }}>Killer Closing Line</div>
                <p className="ev2-serif" style={{ fontSize: 14.5 }}>{item.killer_closing_line}</p>
              </div>
              {renderDeckControls(step.comparisons.length, 'Pairing')}
            </div>
          );
        })()}

        {/* CHECKPOINT & LEVEL UP */}
        {step.type === 'checkpoint' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Award size={18} style={{ color: 'var(--accent)' }} />
              <span style={{ fontSize: 14.5, fontWeight: 600 }}>Confirm Readiness Before Leveling Up</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {step.criteria.map((text, idx) => {
                const cid = `${step.checklistKey}-${idx}`;
                const checked = checkedCriteria.includes(cid);
                return (
                  <button
                    key={cid}
                    type="button"
                    onClick={() => onToggleCriterion(cid)}
                    className="ev2-well"
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 12,
                      textAlign: 'left',
                      borderColor: checked ? 'var(--accent-line)' : 'var(--rule)',
                    }}
                  >
                    {checked ? (
                      <CheckSquare size={17} style={{ color: 'var(--positive)', flexShrink: 0, marginTop: 2 }} />
                    ) : (
                      <Square size={17} style={{ color: 'var(--faint)', flexShrink: 0, marginTop: 2 }} />
                    )}
                    <span style={{ fontSize: 14, lineHeight: 1.55, color: checked ? 'var(--muted)' : 'var(--ink)' }}>
                      {text}
                    </span>
                  </button>
                );
              })}
            </div>

            {tierMeta.nextTier ? (
              !canLevelUp ? (
                <div className="ev2-well" style={{ borderColor: 'var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Lock size={15} style={{ color: 'var(--accent)' }} />
                      <span>{unfinishedPriorSteps.length} step{unfinishedPriorSteps.length === 1 ? '' : 's'} left to unlock {tierMeta.nextLabel}</span>
                    </div>
                    <p style={{ fontSize: 13.5, color: 'var(--muted)', marginTop: 2 }}>
                      Complete all steps in your current level first, then {tierMeta.nextLabel} unlocks right here.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="ev2-primary-btn"
                    onClick={() => onJumpToStep(unfinishedPriorSteps[0].index)}
                  >
                    <span>Go to Next Unfinished Step</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              ) : (
                <div className="ev2-well" style={{ borderColor: 'var(--accent-line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 600 }}>All steps completed — {tierMeta.nextLabel} is ready</div>
                    <p style={{ fontSize: 13.5, color: 'var(--muted)', marginTop: 2 }}>
                      Test yourself on {tierMeta.shortName} questions or move straight to what’s new in {tierMeta.nextLabel}.
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {practiceUrl && (
                      <Link
                        to={`${practiceUrl}?level=${tierMeta.id}`}
                        className="ev2-secondary-btn"
                        style={{ textDecoration: 'none' }}
                      >
                        <PenTool size={14} />
                        <span>Practice {tierMeta.shortName}</span>
                      </Link>
                    )}
                    <button type="button" className="ev2-primary-btn" onClick={() => onLevelUp(tierMeta.nextTier)}>
                      <span>Move to {tierMeta.nextLabel}</span>
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              )
            ) : (
              <div className="ev2-well" style={{ borderColor: 'var(--positive)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--positive)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Sparkles size={15} />
                    <span>All 3 Levels Completed</span>
                  </div>
                  <p style={{ fontSize: 13.5, color: 'var(--muted)', marginTop: 2 }}>
                    Try Topper Practice questions or review the 1-Minute Exam Recap.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {practiceUrl && (
                    <Link
                      to={`${practiceUrl}?level=topper`}
                      className="ev2-secondary-btn"
                      style={{ textDecoration: 'none' }}
                    >
                      <PenTool size={14} />
                      <span>Practice Topper</span>
                    </Link>
                  )}
                  <button type="button" className="ev2-primary-btn" onClick={() => onOpenLibrary('revision')}>
                    <span>Open 1-Min Recap</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </article>

      {/* Step-by-Step Navigation Footer */}
      <div className="ev2-guided-footer">
        <button
          type="button"
          className="ev2-secondary-btn"
          disabled={safeIdx === 0}
          onClick={onPrevStep}
        >
          <ChevronLeft size={16} />
          <span>Back</span>
        </button>

        <span className="ev2-mono" style={{ fontSize: 12, color: 'var(--faint)' }}>
          {safeIdx + 1} / {steps.length}
        </span>

        {!isLastStep ? (
          <button
            type="button"
            className="ev2-primary-btn"
            onClick={onCompleteAndNext}
          >
            <span>
              Next: {nextStep?.shortTitle || 'Continue'}
            </span>
            <ArrowRight size={15} />
          </button>
        ) : tierMeta.nextTier ? (
          canLevelUp ? (
            <button
              type="button"
              className="ev2-primary-btn"
              onClick={() => onLevelUp(tierMeta.nextTier)}
            >
              <span>Move to {tierMeta.nextLabel}</span>
              <ArrowRight size={15} />
            </button>
          ) : (
            <button
              type="button"
              className="ev2-secondary-btn"
              onClick={() => onJumpToStep(unfinishedPriorSteps[0].index)}
            >
              <span>{unfinishedPriorSteps.length} left · Go to Step {unfinishedPriorSteps[0].index + 1}</span>
              <ArrowRight size={15} />
            </button>
          )
        ) : (
          <button
            type="button"
            className="ev2-primary-btn"
            onClick={() => onOpenLibrary('revision')}
          >
            <span>1-Min Recap</span>
            <ArrowRight size={15} />
          </button>
        )}
      </div>
    </div>
  );
}

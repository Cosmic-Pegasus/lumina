import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  CheckCircle2,
  Check,
  Circle,
  AlertTriangle,
  Eye,
  EyeOff,
  Copy,
  Sparkles,
  Award,
  PenTool,
  Lock,
  Clock,
  Lightbulb,
} from 'lucide-react';
import ProsePoints from '../components/ProsePoints';
import PoetryVerse from '../components/PoetryVerse';
import {
  estimateStepMinutes,
  friendlyStepTitle,
  locateStep,
  stepUnitNoun,
  stripLevelPrefix,
} from '../calmPath';

/** Step types that show one card at a time, and the noun used for each card. */
const DECKS = {
  l1_facts: { key: 'facts', noun: 'Fact' },
  l2_themes: { key: 'themes', noun: 'Theme' },
  l2_tone: { key: 'tones', noun: 'Tone' },
  l2_characters: { key: 'characters', noun: 'Character' },
  l2_craft: { key: 'items', noun: 'Device' },
  l2_cbse_asks: { key: 'asks', noun: 'Question' },
  l2_traps: { key: 'traps', noun: 'Trap' },
  l3_insights: { key: 'insights', noun: 'Insight' },
  l3_power_words: { key: 'words', noun: 'Word' },
  l3_formats: { key: 'formats', noun: 'Format' },
  l3_cross: { key: 'comparisons', noun: 'Pairing' },
};

const EASE = [0.22, 1, 0.36, 1];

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
  onOpenSteps,
}) {
  const { steps, tierMeta } = path;
  const safeIdx = Math.min(Math.max(0, stepIndex), Math.max(0, steps.length - 1));
  const step = steps[safeIdx];
  const reduceMotion = useReducedMotion();

  const isStepDone = step ? completedSteps.includes(step.id) : false;

  const [subIdx, setSubIdx] = useState(0);
  const [deckDir, setDeckDir] = useState(1);
  const [revealed, setRevealed] = useState(isStepDone ? 99 : 1);
  const [quizMode, setQuizMode] = useState(false);
  const [revealedMap, setRevealedMap] = useState({});
  const [copiedKey, setCopiedKey] = useState(null);

  // Direction of travel between steps, for the slide animation
  const prevIdxRef = useRef(safeIdx);
  const stepDir = safeIdx >= prevIdxRef.current ? 1 : -1;
  useEffect(() => {
    prevIdxRef.current = safeIdx;
  }, [safeIdx]);

  const beatRefs = useRef([]);
  const userRevealRef = useRef(false);

  useEffect(() => {
    setSubIdx(0);
    setDeckDir(1);
    setRevealed(completedSteps.includes(step?.id) ? 99 : 1);
    setQuizMode(false);
    setRevealedMap({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step?.id]);

  // Gently bring a newly revealed part into view
  useEffect(() => {
    if (!userRevealRef.current) return;
    userRevealRef.current = false;
    const el = beatRefs.current[revealed - 1];
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.top > window.innerHeight * 0.55) {
      window.scrollTo({ top: rect.top + window.scrollY - 120, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  }, [revealed, reduceMotion]);

  if (!step) return null;

  const isLastStep = safeIdx === steps.length - 1;
  const nextStep = !isLastStep ? steps[safeIdx + 1] : null;
  const { stage, position, total: stageTotal } = locateStep(path, step);
  const stageName = stripLevelPrefix(stage?.label || step.stageLabel);
  const unitNoun = stepUnitNoun(step, data);
  const minutes = estimateStepMinutes(step, data);

  const unfinishedPriorSteps = steps.slice(0, steps.length - 1).filter((s) => !completedSteps.includes(s.id));
  const canLevelUp = unfinishedPriorSteps.length === 0;

  const deck = DECKS[step.type];
  const deckItems = deck ? step[deck.key] || [] : [];
  const deckTotal = deckItems.length;
  const deckIdx = Math.min(subIdx, Math.max(0, deckTotal - 1));

  const handleCopy = (text, key) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const goDeck = (nextIdx) => {
    const clamped = Math.min(Math.max(0, nextIdx), deckTotal - 1);
    if (clamped === deckIdx) return;
    setDeckDir(clamped > deckIdx ? 1 : -1);
    setSubIdx(clamped);
  };

  /* ── Card renderers for one-at-a-time decks ──────────────────────────── */

  const renderDeckCard = (item, idx) => {
    switch (step.type) {
      case 'l1_facts':
        return (
          <div className="ev2-fact-card">
            <span className="ev2-fact-num ev2-mono">{String(idx + 1).padStart(2, '0')}</span>
            <p className="ev2-fact-text">{item}</p>
          </div>
        );

      case 'l2_themes':
        return (
          <div className="ev2-stack">
            {item.linked_scenes?.length > 0 && (
              <div className="ev2-chip-row">
                <span className="ev2-chip-label">Seen in</span>
                {item.linked_scenes.map((sid) => (
                  <span key={sid} className="ev2-pill ev2-mono">{sid}</span>
                ))}
              </div>
            )}
            <h2 className="ev2-card-title">{item.theme}</h2>
            <ProsePoints text={item.simple_takeaway} className="ev2-reading" />
          </div>
        );

      case 'l2_tone':
        return (
          <div className="ev2-stack">
            {item.scene_id && <span className="ev2-pill ev2-mono" style={{ width: 'fit-content' }}>{item.scene_id}</span>}
            <h2 className="ev2-card-title" style={{ textTransform: 'capitalize' }}>{item.tone_or_mood}</h2>
            <blockquote className="ev2-quote-block">“{item.ncert_quote}”</blockquote>
            <div className="ev2-callout">
              <div className="ev2-callout-label">Why examiners test this</div>
              <ProsePoints text={item.why_examiners_test_it} />
            </div>
          </div>
        );

      case 'l2_characters': {
        const l1Line = data.whosWhoById?.[item.figure_id]?.in_one_line;
        return (
          <div className="ev2-stack">
            <div>
              <h2 className="ev2-card-title">{item.name}</h2>
              {item.role && <p className="ev2-card-sub">{item.role}</p>}
              {l1Line && <p className="ev2-recall">You met them in Level 1: {l1Line}</p>}
            </div>
            <div className="ev2-stack-tight">
              {(item.exam_points || []).map((pt, i) => (
                <div key={i} className="ev2-trait">
                  <div className="ev2-trait-name">{pt.trait}</div>
                  <blockquote className="ev2-quote-block is-small">“{pt.ncert_quote}”</blockquote>
                  <ProsePoints text={pt.what_to_write} className="ev2-reading is-small" />
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'l2_craft':
        return (
          <div className="ev2-stack">
            <div className="ev2-chip-row">
              <span className="ev2-pill" style={{ textTransform: 'capitalize' }}>{item.kind}</span>
              {item.scene_id && <span className="ev2-pill ev2-mono">{item.scene_id}</span>}
              {item.line_range && <span className="ev2-pill ev2-mono">{item.line_range}</span>}
            </div>
            <h2 className="ev2-card-title">{item.name}</h2>
            <blockquote className="ev2-quote-block">“{item.ncert_quote}”</blockquote>
            <div>
              <div className="ev2-beat-mini-label">What it means</div>
              <ProsePoints text={item.simple_meaning} className="ev2-reading" />
            </div>
            {item.copy_paste_exam_line && (
              <div className="ev2-callout">
                <div className="ev2-callout-head">
                  <span className="ev2-callout-label">Line you can use in the exam</span>
                  <button
                    type="button"
                    className="ev2-mini-btn"
                    onClick={() => handleCopy(item.copy_paste_exam_line, item.craft_id)}
                  >
                    {copiedKey === item.craft_id ? <Check size={12} /> : <Copy size={12} />}
                    <span>{copiedKey === item.craft_id ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <p className="ev2-reading">{item.copy_paste_exam_line}</p>
              </div>
            )}
          </div>
        );

      case 'l2_cbse_asks':
        return (
          <div className="ev2-stack">
            {(item.pyq_years?.length > 0 || item.scene_id) && (
              <div className="ev2-chip-row">
                {item.pyq_years?.map((yr) => (
                  <span key={yr} className="ev2-pill ev2-mono">Asked {yr}</span>
                ))}
                {item.scene_id && <span className="ev2-pill ev2-mono">{item.scene_id}</span>}
              </div>
            )}
            <h2 className="ev2-card-title">{item.angle}</h2>
            <div>
              <div className="ev2-beat-mini-label">Points that earn marks</div>
              <ul className="ev2-check-list">
                {(item.value_points_to_hit || []).map((vp, i) => (
                  <li key={i}>
                    <CheckCircle2 size={15} />
                    <span>{vp}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        );

      case 'l2_traps':
        return (
          <div className="ev2-stack">
            <div className="ev2-compare is-bad">
              <div className="ev2-compare-label">
                <AlertTriangle size={13} />
                <span>Avoid writing</span>
              </div>
              <p>{item.dont_write}</p>
            </div>
            <div className="ev2-compare is-good">
              <div className="ev2-compare-label">
                <Check size={13} />
                <span>Write this instead</span>
              </div>
              <p>{item.write_instead}</p>
            </div>
          </div>
        );

      case 'l3_insights':
        return (
          <div className="ev2-stack">
            {item.scene_id && <span className="ev2-pill ev2-mono" style={{ width: 'fit-content' }}>{item.scene_id}</span>}
            <h2 className="ev2-card-title">{item.insight_title}</h2>
            <div className="ev2-callout">
              <div className="ev2-callout-label">Why examiners love this</div>
              <ProsePoints text={item.why_examiners_love_it} />
            </div>
          </div>
        );

      case 'l3_power_words': {
        const hidden = quizMode && !revealedMap[idx];
        return (
          <div className="ev2-stack">
            <h2 className="ev2-card-title is-word">{item.word}</h2>
            <button
              type="button"
              className={`ev2-word-reveal ${hidden ? 'is-hidden' : ''}`}
              onClick={() => quizMode && setRevealedMap((m) => ({ ...m, [idx]: true }))}
              disabled={!quizMode}
            >
              <span className="ev2-word-body">
                <span className="ev2-reading">{item.plain_meaning}</span>
                <span className="ev2-word-example">“{item.example_line}”</span>
              </span>
              {hidden && <span className="ev2-word-hint">Say the meaning in your head, then tap to check</span>}
            </button>
          </div>
        );
      }

      case 'l3_formats':
        return (
          <div className="ev2-stack">
            <h2 className="ev2-card-title" style={{ textTransform: 'capitalize' }}>{String(item.format || '').replace(/_/g, ' ')}</h2>
            <div>
              <div className="ev2-beat-mini-label">Must include</div>
              <ul className="ev2-check-list">
                {(item.must_include || []).map((el, i) => (
                  <li key={i}>
                    <Circle size={8} />
                    <span>{el}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="ev2-callout">
              <div className="ev2-callout-label">Opening line</div>
              <p className="ev2-serif ev2-reading">{item.opening_line}</p>
              <div className="ev2-callout-label" style={{ marginTop: 12 }}>Closing line</div>
              <p className="ev2-serif ev2-reading">{item.closing_line}</p>
            </div>
          </div>
        );

      case 'l3_cross':
        return (
          <div className="ev2-stack">
            <span className="ev2-pill is-accent" style={{ width: 'fit-content' }}>
              With {item.paired_chapter} · {item.paired_book}
            </span>
            <h2 className="ev2-card-title">{item.connection}</h2>
            <div>
              <div className="ev2-beat-mini-label">Likely 5-mark question</div>
              <p className="ev2-reading" style={{ fontWeight: 500 }}>{item.likely_question}</p>
            </div>
            <div className="ev2-stack-tight">
              {(item.glance_table || []).map((row, i) => (
                <div key={i} className="ev2-glance-row">
                  <strong>{row.point}</strong>
                  <span>{row.this_chapter}</span>
                  <span style={{ color: 'var(--muted)' }}>{row.paired_chapter}</span>
                </div>
              ))}
            </div>
            <div className="ev2-callout">
              <div className="ev2-callout-label">Strong closing line</div>
              <p className="ev2-serif ev2-reading">{item.killer_closing_line}</p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const renderDeck = () => (
    <div className="ev2-deck">
      {step.type === 'l3_power_words' && (
        <div className="ev2-deck-tools">
          <button
            type="button"
            className={`ev2-mini-btn ${quizMode ? 'is-active' : ''}`}
            onClick={() => {
              setQuizMode((q) => !q);
              setRevealedMap({});
            }}
          >
            {quizMode ? <EyeOff size={13} /> : <Eye size={13} />}
            <span>{quizMode ? 'Self-test on' : 'Test myself'}</span>
          </button>
        </div>
      )}

      <div className="ev2-deck-stage">
        <AnimatePresence mode="wait" initial={false} custom={deckDir}>
          <motion.div
            key={`${step.id}-${deckIdx}`}
            custom={deckDir}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: deckDir * 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: deckDir * -28 }}
            transition={{ duration: 0.24, ease: EASE }}
            drag={deckTotal > 1 && !reduceMotion ? 'x' : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.18}
            onDragEnd={(_, info) => {
              if (info.offset.x < -70) goDeck(deckIdx + 1);
              else if (info.offset.x > 70) goDeck(deckIdx - 1);
            }}
            className="ev2-deck-card"
          >
            {renderDeckCard(deckItems[deckIdx], deckIdx)}
          </motion.div>
        </AnimatePresence>
      </div>

      {deckTotal > 1 && (
        <div className="ev2-deck-nav">
          <button
            type="button"
            className="ev2-round-btn"
            disabled={deckIdx === 0}
            onClick={() => goDeck(deckIdx - 1)}
            aria-label={`Previous ${deck.noun.toLowerCase()}`}
          >
            <ChevronLeft size={16} />
          </button>
          <div className="ev2-deck-pips" role="tablist" aria-label={`${deck.noun} cards`}>
            {deckItems.map((_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={i === deckIdx}
                aria-label={`${deck.noun} ${i + 1}`}
                onClick={() => goDeck(i)}
                className={`ev2-pip ${i === deckIdx ? 'is-active' : ''} ${i < deckIdx ? 'is-seen' : ''}`}
              />
            ))}
          </div>
          <span className="ev2-deck-count ev2-mono">
            {deck.noun} {deckIdx + 1} of {deckTotal}
          </span>
          <button
            type="button"
            className="ev2-round-btn"
            disabled={deckIdx >= deckTotal - 1}
            onClick={() => goDeck(deckIdx + 1)}
            aria-label={`Next ${deck.noun.toLowerCase()}`}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );

  /* ── Parts ("beats") for reading steps: revealed one at a time ───────── */

  const buildBeats = () => {
    if (deck) return [{ key: 'deck', node: renderDeck() }];

    switch (step.type) {
      case 'level_briefing':
        return [
          {
            key: 'done',
            label: 'What you already know',
            node: (
              <ul className="ev2-check-list is-done">
                {(step.alreadyMastered || []).map((line, i) => (
                  <li key={i}>
                    <CheckCircle2 size={15} />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            ),
          },
          {
            key: 'new',
            label: `What ${tierMeta.shortName} adds`,
            node: (
              <div className="ev2-unlock-list">
                {(step.unlockedItems || []).map((item, idx) => (
                  <div key={idx} className="ev2-unlock-item">
                    <span className="ev2-unlock-num ev2-mono">{idx + 1}</span>
                    <div>
                      <div className="ev2-unlock-title">{item.label}</div>
                      <p className="ev2-unlock-detail">{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            ),
          },
        ];

      case 'l1_snapshot': {
        const marks = data.meta?.marks_profile || {};
        const pt = data.poetryText;
        return [
          {
            key: 'hook',
            label: data.isPoem ? 'The poem in 20 seconds' : 'The story in 20 seconds',
            node: <ProsePoints text={data.level1.in_20_seconds} className="ev2-hook-quote" />,
          },
          data.level1.setting_and_background && {
            key: 'setting',
            label: 'Setting & background',
            node: <ProsePoints text={data.level1.setting_and_background} className="ev2-reading" />,
          },
          {
            key: 'marks',
            label: 'What it is worth in the exam',
            node: (
              <div className="ev2-stack">
                <div className="ev2-marks-row">
                  <div className="ev2-mark-tile">
                    <span className="ev2-mark-val">{marks.extract_marks ?? 4}M</span>
                    <span className="ev2-mark-lbl">Extract</span>
                  </div>
                  <div className="ev2-mark-tile">
                    <span className="ev2-mark-val">{marks.short_answer_marks ?? 2}M</span>
                    <span className="ev2-mark-lbl">{marks.short_answer_words || '40–50 words'}</span>
                  </div>
                  <div className="ev2-mark-tile">
                    <span className="ev2-mark-val">{marks.long_answer_marks ?? 5}M</span>
                    <span className="ev2-mark-lbl">{marks.long_answer_words || '120–150 words'}</span>
                  </div>
                </div>
                {pt?.applicable && (
                  <dl className="ev2-facts-dl">
                    <div>
                      <dt>Structure</dt>
                      <dd>{pt.total_lines} lines · {pt.printed_stanza_count} stanzas</dd>
                    </div>
                    <div>
                      <dt>Form & rhyme</dt>
                      <dd>{pt.rhyme_and_form}</dd>
                    </div>
                    <div>
                      <dt>Voice</dt>
                      <dd>{pt.speaker}{pt.addressee ? ` → ${pt.addressee}` : ''}</dd>
                    </div>
                  </dl>
                )}
              </div>
            ),
          },
        ].filter(Boolean);
      }

      case 'l1_poem_text':
        return [
          {
            key: 'poem',
            node: <PoetryVerse poetryText={step.poetryText} walkthrough={step.walkthrough} showFilters />,
          },
        ];

      case 'l1_scene': {
        const s = step.scene;
        const words = s.words_made_easy || [];
        const hasVerse = Boolean(data.poetryText?.applicable && s.line_range);
        return [
          {
            key: 'quote',
            label: hasVerse ? 'Read the lines' : 'The key line from the text',
            node: hasVerse ? (
              <PoetryVerse poetryText={data.poetryText} lineRange={s.line_range} highlightQuote={s.key_ncert_quote} compact />
            ) : (
              <blockquote className="ev2-quote-block">“{s.key_ncert_quote}”</blockquote>
            ),
          },
          {
            key: 'story',
            label: data.isPoem ? 'What it means' : 'What happens',
            node: <ProsePoints text={s.story_in_simple_english} className="ev2-plain-meaning" />,
          },
          words.length > 0 && {
            key: 'words',
            label: `Words made easy · ${words.length}`,
            node: (
              <dl className="ev2-wordlist">
                {words.map((w, idx) => (
                  <div key={idx} className="ev2-wordlist-row">
                    <dt>{w.word}</dt>
                    <dd>{w.meaning}</dd>
                  </div>
                ))}
              </dl>
            ),
          },
          s.dont_miss_this && {
            key: 'remember',
            label: 'Remember this for the exam',
            node: (
              <div className="ev2-callout is-remember">
                <Lightbulb size={16} className="ev2-callout-icon" />
                <ProsePoints text={s.dont_miss_this} />
              </div>
            ),
          },
        ].filter(Boolean);
      }

      case 'l1_whoswho':
        return [
          {
            key: 'people',
            node: (
              <div className="ev2-people">
                {step.figures.map((fig) => (
                  <div key={fig.figure_id} className="ev2-person">
                    <span className="ev2-person-avatar">{String(fig.name || '?').trim().charAt(0)}</span>
                    <div>
                      <div className="ev2-person-name">{fig.name}</div>
                      <p className="ev2-person-line">{fig.in_one_line}</p>
                    </div>
                  </div>
                ))}
              </div>
            ),
          },
        ];

      case 'l2_formula_2m': {
        const f = step.formulaData;
        return [
          {
            key: 'rule',
            label: `The 2-mark rule · ${f.word_limit}`,
            node: <p className="ev2-rule">{f.rule}</p>,
          },
          {
            key: 'try',
            label: 'Try it yourself first',
            node: (
              <div className="ev2-try">
                <p className="ev2-try-q">{f.sample_question}</p>
                <p className="ev2-try-hint">Think of two clear points in your head. Then continue to compare.</p>
              </div>
            ),
          },
          {
            key: 'model',
            label: 'Model answer',
            node: <ProsePoints text={f.model_answer} className="ev2-model" />,
          },
          f.points_scored?.length > 0 && {
            key: 'why',
            label: 'Why this gets full marks',
            node: (
              <ul className="ev2-check-list">
                {f.points_scored.map((p, i) => (
                  <li key={i}>
                    <CheckCircle2 size={15} />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            ),
          },
        ].filter(Boolean);
      }

      case 'l3_kit_5m': {
        const kit = step.kit;
        return [
          {
            key: 'structure',
            label: `The structure · ${kit.word_limit}`,
            node: <p className="ev2-rule">{kit.formula}</p>,
          },
          {
            key: 'try',
            label: 'Try it yourself first',
            node: (
              <div className="ev2-try">
                <p className="ev2-try-q">{kit.sample_question}</p>
                {kit.power_words_used?.length > 0 && (
                  <div className="ev2-chip-row" style={{ marginTop: 10 }}>
                    <span className="ev2-chip-label">Try to use</span>
                    {kit.power_words_used.map((pw) => (
                      <span key={pw} className="ev2-pill is-accent">{pw}</span>
                    ))}
                  </div>
                )}
                <p className="ev2-try-hint">Plan your three paragraphs in your head. Then continue to compare.</p>
              </div>
            ),
          },
          {
            key: 'model',
            label: 'Model answer (5/5)',
            node: <ProsePoints text={kit.model_answer} className="ev2-model" />,
          },
          kit.why_it_scores_5_of_5?.length > 0 && {
            key: 'why',
            label: 'Why this gets full marks',
            node: (
              <ul className="ev2-check-list">
                {kit.why_it_scores_5_of_5.map((r, i) => (
                  <li key={i}>
                    <CheckCircle2 size={15} />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            ),
          },
        ].filter(Boolean);
      }

      case 'checkpoint':
        return [{ key: 'checkpoint', node: renderCheckpoint() }];

      default:
        return [{ key: 'empty', node: null }];
    }
  };

  function renderCheckpoint() {
    const checkedCount = step.criteria.filter((_, idx) => checkedCriteria.includes(`${step.checklistKey}-${idx}`)).length;
    return (
      <div className="ev2-stack">
        <div className="ev2-checkpoint-intro">
          <Award size={18} />
          <span>
            Tick what you feel confident about. Honest answers help you most. You can always come back.
          </span>
        </div>

        <div className="ev2-stack-tight">
          {step.criteria.map((text, idx) => {
            const cid = `${step.checklistKey}-${idx}`;
            const checked = checkedCriteria.includes(cid);
            return (
              <button
                key={cid}
                type="button"
                onClick={() => onToggleCriterion(cid)}
                className={`ev2-criterion ${checked ? 'is-checked' : ''}`}
                aria-pressed={checked}
              >
                <span className="ev2-criterion-box">
                  <AnimatePresence initial={false}>
                    {checked && (
                      <motion.span
                        initial={reduceMotion ? false : { scale: 0.4, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.4, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 520, damping: 24 }}
                        style={{ display: 'inline-flex' }}
                      >
                        <Check size={13} strokeWidth={3} />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
                <span>{text}</span>
              </button>
            );
          })}
          {step.criteria.length > 0 && (
            <div className="ev2-criterion-count ev2-mono">
              {checkedCount} of {step.criteria.length} ticked
            </div>
          )}
        </div>

        {tierMeta.nextTier ? (
          !canLevelUp ? (
            <div className="ev2-gate">
              <Lock size={16} />
              <div style={{ flex: 1, minWidth: 200 }}>
                <div className="ev2-gate-title">
                  {unfinishedPriorSteps.length} step{unfinishedPriorSteps.length === 1 ? '' : 's'} left before {tierMeta.nextLabel}
                </div>
                <p className="ev2-gate-text">No rush. Finish them at your pace and the next level opens right here.</p>
              </div>
              <button type="button" className="ev2-secondary-btn" onClick={() => onJumpToStep(unfinishedPriorSteps[0].index)}>
                <span>Go to step {unfinishedPriorSteps[0].index + 1}</span>
                <ArrowRight size={15} />
              </button>
            </div>
          ) : (
            <div className="ev2-gate is-open">
              <Sparkles size={16} />
              <div style={{ flex: 1, minWidth: 200 }}>
                <div className="ev2-gate-title">You have finished every step in {tierMeta.shortName}</div>
                <p className="ev2-gate-text">Practise a few questions, or move on to {tierMeta.nextLabel} when you feel ready.</p>
              </div>
              {practiceUrl && (
                <Link to={`${practiceUrl}?level=${tierMeta.id}`} className="ev2-secondary-btn" style={{ textDecoration: 'none' }}>
                  <PenTool size={14} />
                  <span>Practise {tierMeta.shortName}</span>
                </Link>
              )}
            </div>
          )
        ) : (
          <div className="ev2-gate is-open">
            <Sparkles size={16} />
            <div style={{ flex: 1, minWidth: 200 }}>
              <div className="ev2-gate-title">You have finished all 3 levels of this chapter</div>
              <p className="ev2-gate-text">Keep it fresh with the 1-minute recap before your exam.</p>
            </div>
            {practiceUrl && (
              <Link to={`${practiceUrl}?level=topper`} className="ev2-secondary-btn" style={{ textDecoration: 'none' }}>
                <PenTool size={14} />
                <span>Topper practice</span>
              </Link>
            )}
          </div>
        )}
      </div>
    );
  }

  const beats = buildBeats();
  const shown = Math.min(revealed, beats.length);
  const hasBeatLabels = beats.length > 1;

  const revealNext = () => {
    userRevealRef.current = true;
    setRevealed(Math.min(beats.length, shown + 1));
  };

  /* ── One primary action that always moves the student forward ──────── */

  let primary;
  if (shown < beats.length) {
    primary = { short: 'Continue', long: 'Continue', onClick: revealNext, tone: 'continue' };
  } else if (deck && deckIdx < deckTotal - 1) {
    primary = {
      short: `Next ${deck.noun.toLowerCase()}`,
      long: `Next ${deck.noun.toLowerCase()}`,
      onClick: () => goDeck(deckIdx + 1),
      tone: 'card',
    };
  } else if (!isLastStep) {
    primary = {
      short: 'Next step',
      long: `Next: ${friendlyStepTitle(nextStep) || nextStep?.shortTitle || 'Continue'}`,
      onClick: onCompleteAndNext,
      tone: 'next',
      icon: 'check',
    };
  } else if (tierMeta.nextTier) {
    primary = canLevelUp
      ? {
          short: `Start Level ${tierMeta.levelNum + 1}`,
          long: `Start ${tierMeta.nextLabel}`,
          onClick: () => onLevelUp(tierMeta.nextTier),
          tone: 'finish',
        }
      : {
          short: `${unfinishedPriorSteps.length} left`,
          long: `Go to step ${unfinishedPriorSteps[0].index + 1}`,
          onClick: () => onJumpToStep(unfinishedPriorSteps[0].index),
          tone: 'next',
        };
  } else {
    primary = { short: '1-Min Recap', long: 'Open 1-Min Recap', onClick: () => onOpenLibrary('revision'), tone: 'finish' };
  }

  // Sub-progress for the current step (parts revealed, or card position)
  const unitCount = deck ? deckTotal : beats.length;
  const unitDone = deck ? deckIdx + 1 : shown;

  const stepVariants = {
    enter: (dir) => (reduceMotion ? { opacity: 0 } : { opacity: 0, x: dir * 36 }),
    center: { opacity: 1, x: 0 },
    exit: (dir) => (reduceMotion ? { opacity: 0 } : { opacity: 0, x: dir * -24 }),
  };

  return (
    <div className="ev2-guided-wrap">
      <AnimatePresence mode="wait" initial={false} custom={stepDir}>
        <motion.div
          key={step.id}
          custom={stepDir}
          variants={stepVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.3, ease: EASE }}
          className="ev2-step"
        >
          <header className="ev2-step-head">
            <div className="ev2-step-eyebrow">
              <span className="ev2-step-where">
                {stageName}
                {stageTotal > 1 && (
                  <span className="ev2-step-where-pos">
                    {' '}· {unitNoun} {position} of {stageTotal}
                  </span>
                )}
              </span>
              <span className="ev2-step-meta">
                {isStepDone ? (
                  <span className="ev2-done-chip">
                    <Check size={12} strokeWidth={3} /> Done
                  </span>
                ) : (
                  <span className="ev2-time-chip">
                    <Clock size={12} /> {minutes} min
                  </span>
                )}
                {step.newLabel && !isStepDone && <span className="ev2-new-chip">{step.newLabel}</span>}
              </span>
            </div>
            <h1 className="ev2-step-title">{friendlyStepTitle(step)}</h1>
            {step.type !== 'l1_scene' && step.subtitle && <p className="ev2-step-sub">{step.subtitle}</p>}
          </header>

          <article className={`ev2-story-sheet ev2-beats ${hasBeatLabels ? 'has-labels' : ''}`}>
            {beats.slice(0, shown).map((beat, i) => (
              <motion.section
                key={beat.key}
                ref={(el) => {
                  beatRefs.current[i] = el;
                }}
                className="ev2-beat"
                initial={i === 0 || reduceMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.42, ease: EASE }}
              >
                {hasBeatLabels && beat.label && (
                  <div className="ev2-beat-label">
                    <span className="ev2-beat-num ev2-mono">{i + 1}</span>
                    <span>{beat.label}</span>
                  </div>
                )}
                <div className="ev2-beat-body">{beat.node}</div>
              </motion.section>
            ))}

            {shown < beats.length && (
              <motion.button
                key={`teaser-${shown}`}
                type="button"
                className="ev2-beat-teaser"
                onClick={revealNext}
                initial={reduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.15, duration: 0.3 }}
              >
                <span className="ev2-beat-num ev2-mono is-ghost">{shown + 1}</span>
                <span className="ev2-beat-teaser-text">
                  <span className="ev2-beat-teaser-kicker">Up next</span>
                  <span>{beats[shown].label}</span>
                </span>
                <ChevronDown size={16} className="ev2-beat-teaser-icon" />
              </motion.button>
            )}
          </article>
        </motion.div>
      </AnimatePresence>

      {/* One calm action bar: sticky on desktop, thumb-reach bar on phones */}
      <nav className="ev2-actionbar" aria-label="Step navigation">
        <button
          type="button"
          className="ev2-actionbar-back"
          disabled={safeIdx === 0}
          onClick={onPrevStep}
          aria-label="Previous step"
        >
          <ChevronLeft size={18} />
          <span className="ev2-actionbar-back-label">Back</span>
        </button>

        <button type="button" className="ev2-actionbar-mid" onClick={onOpenSteps} aria-label="Show all steps">
          <span className="ev2-actionbar-where">
            Step {safeIdx + 1} of {steps.length}
          </span>
          {unitCount > 1 && unitCount <= 14 ? (
            <span className="ev2-actionbar-units" aria-hidden="true">
              {Array.from({ length: unitCount }).map((_, i) => (
                <span key={i} className={`ev2-unit ${i < unitDone ? 'is-on' : ''}`} />
              ))}
            </span>
          ) : (
            <span className="ev2-actionbar-hint">{stageName}</span>
          )}
        </button>

        <motion.button
          type="button"
          className={`ev2-actionbar-primary is-${primary.tone}`}
          onClick={primary.onClick}
          whileTap={reduceMotion ? undefined : { scale: 0.96 }}
        >
          <span className="ev2-label-long">{primary.long}</span>
          <span className="ev2-label-short">{primary.short}</span>
          {primary.tone === 'continue' ? (
            <ChevronDown size={16} />
          ) : primary.tone === 'card' ? (
            <ChevronRight size={16} />
          ) : (
            <ArrowRight size={16} />
          )}
        </motion.button>
      </nav>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Check,
  Copy,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  Compass,
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import NoticePaperSheet from '../components/NoticePaperSheet';
import {
  StepTransition,
  CalmStepHeader,
  BeatList,
  CalmActionBar,
  useBeatReveal,
} from '../../EnglishV2/calm/CalmStep';
import { stripLevelPrefix } from '../../EnglishV2/calmPath';

/* ── Small pieces ─────────────────────────────────────────────────────── */

function ChecklistBlock({ id, items = [], checkedMap, onToggle, doneNote = 'All checked. You are ready for this part.' }) {
  const reduceMotion = useReducedMotion();
  if (!items.length) return null;
  const doneCount = items.filter((_, idx) => checkedMap[`${id}-${idx}`]).length;
  const allDone = doneCount === items.length;
  return (
    <div className="wr2-calm-check">
      <div className="wr2-calm-check-meter" aria-label={`${doneCount} of ${items.length} checked`}>
        <span className="wr2-mono">
          {doneCount}/{items.length}
        </span>
        <span className="wr2-calm-check-track">
          <motion.span
            initial={false}
            animate={{ width: `${(doneCount / items.length) * 100}%` }}
            transition={{ type: 'spring', stiffness: 160, damping: 24 }}
          />
        </span>
      </div>
      <div className="wr2-checklist">
        {items.map((item, idx) => {
          const key = `${id}-${idx}`;
          const isChecked = !!checkedMap[key];
          return (
            <motion.button
              key={key}
              type="button"
              className={`wr2-check-row ${isChecked ? 'is-checked' : ''}`}
              onClick={() => onToggle(key)}
              whileTap={reduceMotion ? undefined : { scale: 0.985 }}
              aria-pressed={isChecked}
            >
              <span className="wr2-check-box">
                <AnimatePresence initial={false}>
                  {isChecked && (
                    <motion.span
                      initial={reduceMotion ? false : { scale: 0.4, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.4, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 26 }}
                      style={{ display: 'flex' }}
                    >
                      <Check size={12} strokeWidth={2.5} />
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
              <span>{item}</span>
            </motion.button>
          );
        })}
      </div>
      <AnimatePresence>
        {allDone && (
          <motion.div
            className="wr2-calm-check-done"
            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <CheckCircle2 size={15} />
            <span>{doneNote}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function PillTabs({ items, active, onChange, label }) {
  const reduceMotion = useReducedMotion();
  if (items.length < 2) return null;
  return (
    <div className="wr2-calm-tabs" role="tablist" aria-label={label}>
      {items.map((it, i) => (
        <button
          key={it.key}
          type="button"
          role="tab"
          aria-selected={i === active}
          className={`wr2-calm-tab ${i === active ? 'is-active' : ''}`}
          onClick={() => onChange(i)}
        >
          {i === active && (
            <motion.span
              layoutId={`${label}-tab`}
              className="wr2-calm-tab-bg"
              transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }}
            />
          )}
          <span className="wr2-calm-tab-text">{it.label}</span>
        </button>
      ))}
    </div>
  );
}

function CopyButton({ text, id, copiedId, onCopy }) {
  const copied = copiedId === id;
  return (
    <button type="button" className={`wr2-mini-btn ${copied ? 'is-active' : ''}`} onClick={() => onCopy(text, id)}>
      {copied ? <Check size={12} /> : <Copy size={12} />}
      <span>{copied ? 'Copied' : 'Copy'}</span>
    </button>
  );
}

function SnippetLines({ text, className = 'wr2-bad-paper-body' }) {
  return (
    <div className={className}>
      {String(text || '')
        .split('\n')
        .map((line, i) => (
          <div key={i} className="wr2-bad-line">
            {line}
          </div>
        ))}
    </div>
  );
}

/* ── Step view ────────────────────────────────────────────────────────── */

export default function WritingStepView({
  step,
  stepIndex,
  path,
  data,
  completedIds = [],
  paperTheme,
  nextLevelNum,
  finishAction,
  onPrev,
  onCompleteAndNext,
  onLevelUp,
  onOpenSteps,
}) {
  const { meta, level_1_weak: l1, level_2_moderate: l2, level_3_topper: l3, quick_revision: qr } = data;
  const reduceMotion = useReducedMotion();
  const [layoutIdx, setLayoutIdx] = useState(0);
  const [templateIdx, setTemplateIdx] = useState(0);
  const [typeIdx, setTypeIdx] = useState(0);
  const [modelIdx, setModelIdx] = useState(0);
  const [quizUpgrades, setQuizUpgrades] = useState(true);
  const [revealedUpgrades, setRevealedUpgrades] = useState({});
  const [checkedMap, setCheckedMap] = useState({});
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    setLayoutIdx(0);
    setTemplateIdx(0);
    setTypeIdx(0);
    setModelIdx(0);
    setCopiedId(null);
    setRevealedUpgrades({});
  }, [step?.id]);

  const toggleCheck = (key) => setCheckedMap((prev) => ({ ...prev, [key]: !prev[key] }));

  const copySnippet = (text, id) => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    });
  };

  const total = meta.marks_total || 4;

  /* Each step becomes a short sequence of "beats", revealed one at a time. */
  const buildBeats = () => {
    if (!step) return [];
    switch (step.id) {
      case 'l1-overview': {
        const rubric = meta.rubric || [];
        const beats = [];
        if (l1?.quick_overview) {
          beats.push({
            key: 'overview',
            label: 'In short',
            node: <p className="wr2-lead-prose">{l1.quick_overview}</p>,
          });
        }
        if (rubric.length) {
          beats.push({
            key: 'rubric',
            label: `How the ${total} marks are given`,
            node: (
              <div className="wr2-stack-tight">
                <div className="wr2-calm-marks">
                  {rubric.map((r, i) => (
                    <motion.div
                      key={r.part}
                      className="wr2-calm-mark"
                      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.08 * i, duration: 0.35 }}
                    >
                      <span className="wr2-calm-mark-num wr2-mono">{r.marks}</span>
                      <span className="wr2-calm-mark-part">{r.part}</span>
                      <span className="wr2-calm-mark-bar">
                        <motion.span
                          initial={reduceMotion ? false : { width: 0 }}
                          animate={{ width: `${(r.marks / total) * 100}%` }}
                          transition={{ delay: 0.15 + 0.08 * i, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                        />
                      </span>
                    </motion.div>
                  ))}
                </div>
                {meta.word_limit && (
                  <p className="wr2-helper-line">
                    Aim for <strong>{meta.word_limit}</strong>.
                  </p>
                )}
                {meta.format_marking_rule && (
                  <div className="wr2-callout-warn">
                    <AlertTriangle size={15} />
                    <span>{meta.format_marking_rule}</span>
                  </div>
                )}
              </div>
            ),
          });
        }
        return beats;
      }

      case 'l1-blueprint': {
        const layouts = l1?.format_layouts || [];
        const current = layouts[layoutIdx] || layouts[0];
        if (!current) return [];
        return [
          {
            key: 'blueprint',
            label: 'The sheet',
            node: (
              <div className="wr2-stack-tight">
                <PillTabs
                  label="layouts"
                  items={layouts.map((ly, i) => ({ key: ly.sub_type || i, label: ly.sub_type }))}
                  active={layoutIdx}
                  onChange={setLayoutIdx}
                />
                <NoticePaperSheet
                  blocks={current.blocks}
                  table={current.table}
                  inBox={current.in_box !== false}
                  mode="blueprint"
                  wordLimit={meta.word_limit}
                  metaTag={current.sub_type}
                />
              </div>
            ),
          },
        ];
      }

      case 'l1-templates': {
        const templates = l1?.ready_templates || [];
        const current = templates[templateIdx] || templates[0];
        if (!current) return [];
        return [
          {
            key: 'template',
            label: 'Template',
            node: (
              <div className="wr2-stack-tight">
                <PillTabs
                  label="templates"
                  items={templates.map((t, i) => ({ key: t.sub_type || i, label: t.sub_type }))}
                  active={templateIdx}
                  onChange={setTemplateIdx}
                />
                {current.when_to_use && (
                  <div className="wr2-when-bar">
                    <Compass size={15} />
                    <span>{current.when_to_use}</span>
                  </div>
                )}
                <NoticePaperSheet
                  blocks={current.blocks}
                  table={current.table}
                  inBox={current.in_box !== false}
                  mode="template"
                  wordLimit={meta.word_limit}
                  metaTag="Ready Template"
                />
              </div>
            ),
          },
        ];
      }

      case 'l1-rules': {
        const rules = l1?.must_follow_rules || [];
        const checklist = l1?.level_1_checklist || [];
        const beats = [];
        if (rules.length) {
          beats.push({
            key: 'rules',
            label: `${rules.length} rules to remember`,
            node: (
              <div className="wr2-rule-list">
                {rules.map((rule, idx) => (
                  <div key={idx} className="wr2-rule-row">
                    <span className="wr2-rule-num wr2-mono">{String(idx + 1).padStart(2, '0')}</span>
                    <p>{rule}</p>
                  </div>
                ))}
              </div>
            ),
          });
        }
        if (checklist.length) {
          beats.push({
            key: 'check',
            label: 'Quick self-check',
            node: <ChecklistBlock id="l1" items={checklist} checkedMap={checkedMap} onToggle={toggleCheck} />,
          });
        }
        return beats;
      }

      case 'l2-types': {
        const qTypes = l2?.question_types || [];
        if (!qTypes.length) return [];
        const qt = qTypes[typeIdx] || qTypes[0];
        return [
          {
            key: 'types',
            label: 'Question types',
            node: (
              <div className="wr2-stack-tight">
                <div className="wr2-calm-deck-head">
                  <span className="wr2-mono wr2-muted-chip">
                    Type {typeIdx + 1} of {qTypes.length}
                  </span>
                  <span className="wr2-calm-deck-nav">
                    <button
                      type="button"
                      className="ev2-round-btn"
                      disabled={typeIdx === 0}
                      onClick={() => setTypeIdx((i) => Math.max(0, i - 1))}
                      aria-label="Previous type"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      type="button"
                      className="ev2-round-btn"
                      disabled={typeIdx >= qTypes.length - 1}
                      onClick={() => setTypeIdx((i) => Math.min(qTypes.length - 1, i + 1))}
                      aria-label="Next type"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </span>
                </div>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={qt.type_name}
                    className="wr2-calm-typecard"
                    initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -12 }}
                    transition={{ duration: 0.24 }}
                    drag={reduceMotion ? false : 'x'}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.18}
                    onDragEnd={(_, info) => {
                      if (info.offset.x < -60) setTypeIdx((i) => Math.min(qTypes.length - 1, i + 1));
                      else if (info.offset.x > 60) setTypeIdx((i) => Math.max(0, i - 1));
                    }}
                  >
                    <h3 className="wr2-calm-typecard-title">{qt.type_name}</h3>
                    <div className="wr2-type-change">
                      <span className="wr2-small-label">What changes</span>
                      <p>{qt.what_changes}</p>
                    </div>
                    {qt.example_line && (
                      <div className="wr2-example-box">
                        <div className="wr2-example-top">
                          <span className="wr2-small-label">A line you can use</span>
                          <CopyButton text={qt.example_line} id={`qt-${typeIdx}`} copiedId={copiedId} onCopy={copySnippet} />
                        </div>
                        <p className="wr2-example-text">“{qt.example_line}”</p>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
                <div className="wr2-calm-pips" aria-hidden="true">
                  {qTypes.map((_, i) => (
                    <span key={i} className={`ev2-pip ${i === typeIdx ? 'is-on' : ''}`} />
                  ))}
                </div>
              </div>
            ),
          },
        ];
      }

      case 'l2-models': {
        const models = l2?.model_answers || [];
        const model = models[modelIdx] || models[0];
        if (!model) return [];
        const beats = [
          {
            key: `q-${modelIdx}`,
            label: 'The question',
            node: (
              <div className="wr2-stack-tight">
                <PillTabs
                  label="models"
                  items={models.map((m, i) => ({ key: m.model_id || i, label: m.sub_type || `Model ${i + 1}` }))}
                  active={modelIdx}
                  onChange={setModelIdx}
                />
                <div className="wr2-prompt-card">
                  <div className="wr2-prompt-top">
                    <span className="wr2-pill is-accent wr2-mono">{model.pyq_ref || model.source || 'Exam question'}</span>
                  </div>
                  <p className="wr2-prompt-text">{model.question_prompt}</p>
                </div>
                <p className="wr2-helper-line">Picture your own answer first. Then see the model.</p>
              </div>
            ),
          },
          {
            key: `m-${modelIdx}`,
            label: 'The full-mark answer',
            node: (
              <NoticePaperSheet
                blocks={model.blocks}
                table={model.table}
                inBox={model.in_box !== false}
                mode="model"
                wordLimit={meta.word_limit}
                bodyWordCount={model.body_word_count}
                metaTag="Full-Mark Model"
              />
            ),
          },
        ];
        if (model.marks_earned?.length) {
          beats.push({
            key: `w-${modelIdx}`,
            label: `Why it earns ${total}/${total}`,
            node: (
              <div className="wr2-marks-grid">
                {model.marks_earned.map((me, i) => (
                  <div key={i} className="wr2-mark-reason">
                    <div className="wr2-mark-badge wr2-mono">
                      <CheckCircle2 size={14} />
                      <span>
                        {me.part}: +{me.marks}
                      </span>
                    </div>
                    <p>{me.why}</p>
                  </div>
                ))}
              </div>
            ),
          });
        }
        return beats;
      }

      case 'l2-clinic': {
        const ex = l2?.bad_vs_good_example;
        if (!ex) return [];
        const beats = [
          {
            key: 'what',
            label: 'What happened',
            node: (
              <div className="wr2-stack-tight">
                <div className="wr2-clinic-score-row">
                  <span className="wr2-score-chip is-bad wr2-mono">Scored {ex.score_given}</span>
                  <h3 className="wr2-clinic-title">{ex.mistake_title}</h3>
                </div>
                <p className="wr2-lead-prose">{ex.what_went_wrong}</p>
              </div>
            ),
          },
          {
            key: 'draft',
            label: 'The flawed draft',
            node: (
              <div className="wr2-bad-paper wr2-calm-bad">
                <div className="wr2-bad-paper-head">
                  <span>Student draft · spot the slips</span>
                  <span className="wr2-mono">{ex.score_given}</span>
                </div>
                <SnippetLines text={ex.bad_answer_text} />
              </div>
            ),
          },
        ];
        if ((ex.marks_lost || []).length || ex.how_to_fix) {
          beats.push({
            key: 'fix',
            label: 'Marks lost, and the fix',
            node: (
              <div className="wr2-stack-tight">
                {(ex.marks_lost || []).length > 0 && (
                  <ul className="wr2-loss-list">
                    {ex.marks_lost.map((loss, i) => (
                      <li key={i} className="wr2-loss-row">
                        <AlertTriangle size={14} />
                        <span>{loss}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {ex.how_to_fix && (
                  <div className="wr2-fix-card wr2-calm-fix">
                    <div className="wr2-fix-head">
                      <CheckCircle2 size={16} />
                      <h4>
                        How to get {total}/{total}
                      </h4>
                    </div>
                    <p>{ex.how_to_fix}</p>
                  </div>
                )}
              </div>
            ),
          });
        }
        return beats;
      }

      case 'l2-traps': {
        const traps = l2?.common_mistakes || [];
        const checklist = l2?.level_2_checklist || [];
        const beats = [];
        if (traps.length) {
          beats.push({
            key: 'traps',
            label: 'Don’t write / write instead',
            node: (
              <div className="wr2-trap-list">
                {traps.map((trap, i) => (
                  <div key={trap.trap_id || i} className="wr2-trap-row">
                    <div className="wr2-trap-col is-dont">
                      <span className="wr2-trap-badge is-dont">Don’t write</span>
                      <p>{trap.dont_write}</p>
                    </div>
                    <div className="wr2-trap-col is-do">
                      <span className="wr2-trap-badge is-do">Write instead</span>
                      <p>{trap.write_instead}</p>
                    </div>
                  </div>
                ))}
              </div>
            ),
          });
        }
        if (checklist.length) {
          beats.push({
            key: 'check',
            label: 'Quick self-check',
            node: <ChecklistBlock id="l2" items={checklist} checkedMap={checkedMap} onToggle={toggleCheck} />,
          });
        }
        return beats;
      }

      case 'l3-plan': {
        const plan = l3?.paragraph_plan || [];
        if (!plan.length) return [];
        return [
          {
            key: 'plan',
            label: 'Word budget',
            node: (
              <div className="wr2-stack-tight">
                <div className="wr2-budget-bar" aria-hidden="true">
                  {plan.map((item, idx) => (
                    <div key={idx} className={`wr2-budget-seg ${idx === 0 ? 'is-1' : ''}`} style={{ flex: 1 }}>
                      <span>{String(item.step || `Part ${idx + 1}`).split(':')[0].split(' - ')[0].split('(')[0].trim()}</span>
                    </div>
                  ))}
                </div>
                <div className="wr2-plan-list">
                  {plan.map((item, idx) => (
                    <div key={idx} className="wr2-plan-row">
                      <div className="wr2-plan-head">
                        <span className="wr2-plan-step">{item.step}</span>
                        <span className="wr2-mono wr2-pill is-accent">{item.target_words}</span>
                      </div>
                      <p className="wr2-plan-desc">{item.what_to_write}</p>
                    </div>
                  ))}
                </div>
              </div>
            ),
          },
        ];
      }

      case 'l3-upgrades': {
        const lines = l3?.better_lines || [];
        if (!lines.length) return [];
        const revealedCount = Object.values(revealedUpgrades).filter(Boolean).length;
        return [
          {
            key: 'upgrades',
            label: 'Line upgrades',
            node: (
              <div className="wr2-stack-tight">
                <div className="wr2-split-head">
                  <p className="wr2-helper-line" style={{ margin: 0 }}>
                    {quizUpgrades ? `Think of a better line, then tap to check. ${revealedCount}/${lines.length} seen.` : 'All upgrades shown.'}
                  </p>
                  <button
                    type="button"
                    className="wr2-mini-btn"
                    onClick={() => {
                      setQuizUpgrades((q) => !q);
                      setRevealedUpgrades({});
                    }}
                  >
                    {quizUpgrades ? <Eye size={13} /> : <EyeOff size={13} />}
                    <span>{quizUpgrades ? 'Show all' : 'Test myself'}</span>
                  </button>
                </div>
                <div className="wr2-upgrade-grid">
                  {lines.map((row, idx) => {
                    const isShown = !quizUpgrades || !!revealedUpgrades[idx];
                    return (
                      <div key={idx} className="wr2-calm-upgrade">
                        <div className="wr2-calm-upgrade-top">
                          <span className="wr2-pill">{row.where_to_use}</span>
                          {isShown && <CopyButton text={row.better_line} id={`up-${idx}`} copiedId={copiedId} onCopy={copySnippet} />}
                        </div>
                        <div className="wr2-upgrade-basic">
                          <span className="wr2-small-label">Basic</span>
                          <p>{row.basic_line}</p>
                        </div>
                        <AnimatePresence mode="wait" initial={false}>
                          {isShown ? (
                            <motion.div
                              key="better"
                              className="wr2-upgrade-better"
                              initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.25 }}
                            >
                              <span className="wr2-small-label is-accent">Topper phrasing</span>
                              <p>{row.better_line}</p>
                            </motion.div>
                          ) : (
                            <motion.button
                              key="reveal"
                              type="button"
                              className="wr2-reveal-btn"
                              exit={{ opacity: 0 }}
                              onClick={() => setRevealedUpgrades((prev) => ({ ...prev, [idx]: true }))}
                            >
                              Tap to see the board phrasing
                            </motion.button>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>
            ),
          },
        ];
      }

      case 'l3-hints': {
        const hints = l3?.using_question_hints;
        const pick = l3?.which_question_to_pick;
        const checklist = l3?.level_3_checklist || [];
        const beats = [];
        if (hints) {
          beats.push({
            key: 'hints',
            label: 'Turn clues into marks',
            node: (
              <div className="wr2-stack-tight">
                <p className="wr2-lead-prose">{hints.rule}</p>
                {hints.quick_example && (
                  <div className="wr2-example-box">
                    <span className="wr2-small-label is-accent">Worked example</span>
                    <p className="wr2-example-text" style={{ marginTop: 6 }}>
                      {hints.quick_example}
                    </p>
                  </div>
                )}
              </div>
            ),
          });
        }
        if (pick?.applicable) {
          beats.push({
            key: 'pick',
            label: pick.paired_option ? `This or ${pick.paired_option}?` : 'Which one to pick',
            node: (
              <div className="wr2-trap-list">
                <div className="wr2-trap-row">
                  {pick.when_to_pick_this && (
                    <div className="wr2-trap-col is-do">
                      <span className="wr2-trap-badge is-do">Pick this when</span>
                      <p>{pick.when_to_pick_this}</p>
                    </div>
                  )}
                  {pick.when_to_skip_this && (
                    <div className="wr2-trap-col is-dont">
                      <span className="wr2-trap-badge is-dont">Skip it when</span>
                      <p>{pick.when_to_skip_this}</p>
                    </div>
                  )}
                </div>
              </div>
            ),
          });
        }
        if (checklist.length) {
          beats.push({
            key: 'check',
            label: 'Topper self-check',
            node: <ChecklistBlock id="l3" items={checklist} checkedMap={checkedMap} onToggle={toggleCheck} />,
          });
        }
        return beats;
      }

      case 'rev-recap': {
        const order = qr?.format_order || [];
        const reminders = qr?.top_3_reminders || [];
        const finalCheck = qr?.final_check_before_submitting || [];
        const beats = [];
        if (order.length) {
          beats.push({
            key: 'order',
            label: 'The order, top to bottom',
            node: (
              <ol className="wr2-order-list">
                {order.map((item, i) => (
                  <li key={i} className="wr2-order-row">
                    <span className="wr2-order-num wr2-mono">{i + 1}</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ol>
            ),
          });
        }
        if (reminders.length) {
          beats.push({
            key: 'reminders',
            label: 'Three things to remember',
            node: (
              <div className="wr2-reminder-stack">
                {reminders.map((r, i) => (
                  <div key={i} className="wr2-reminder-item">
                    <Sparkles size={14} className="wr2-accent-icon" />
                    <span>{r}</span>
                  </div>
                ))}
              </div>
            ),
          });
        }
        if (finalCheck.length) {
          beats.push({
            key: 'final',
            label: 'Before you hand it in',
            node: (
              <ChecklistBlock
                id="final"
                items={finalCheck}
                checkedMap={checkedMap}
                onToggle={toggleCheck}
                doneNote="Everything checked. You are exam-ready for this question."
              />
            ),
          });
        }
        return beats;
      }

      default:
        return [];
    }
  };

  const beats = buildBeats();
  const isDone = step ? completedIds.includes(step.id) : false;
  const { shown, revealNext, beatRefs, hasMore } = useBeatReveal(step?.id, beats.length, isDone);

  if (!step) return null;

  const stage = path.stages.find((s) => s.id === step.stageId);
  const posInStage = stage ? stage.steps.findIndex((s) => s.id === step.id) + 1 : 1;
  const stageTotal = stage ? stage.steps.length : 1;
  const stageName = stripLevelPrefix(step.stageLabel);
  const isLastStep = stepIndex === path.steps.length - 1;
  const stepsLeftInLevel = path.steps.filter((s) => s.levelNum === step.levelNum && !completedIds.includes(s.id) && s.id !== step.id).length;

  let primary;
  if (hasMore) {
    primary = {
      tone: 'continue',
      long: `Continue · ${beats[shown]?.label || 'next part'}`,
      short: 'Continue',
      onClick: revealNext,
    };
  } else if (!isLastStep) {
    primary = { tone: 'next', long: 'Next step', short: 'Next', onClick: onCompleteAndNext };
  } else if (nextLevelNum && stepsLeftInLevel === 0) {
    primary = { tone: 'finish', long: `Start Level ${nextLevelNum}`, short: `Level ${nextLevelNum}`, onClick: onLevelUp };
  } else if (nextLevelNum) {
    primary = {
      tone: 'finish',
      long: `${stepsLeftInLevel} step${stepsLeftInLevel === 1 ? '' : 's'} left before Level ${nextLevelNum}`,
      short: `${stepsLeftInLevel} left`,
      onClick: onCompleteAndNext,
    };
  } else {
    primary = finishAction;
  }

  return (
    <>
      <StepTransition stepKey={step.id} index={stepIndex}>
        <CalmStepHeader
          where={stageName}
          position={`Step ${posInStage} of ${stageTotal}`}
          minutes={step.minutes}
          isDone={isDone}
          title={step.friendlyTitle}
          subtitle={step.subtitle}
        />

        <div className={`wr2-root wr2-embed ${paperTheme ? 'is-paper' : ''}`}>
          {beats.length > 0 ? (
            <BeatList beats={beats} shown={shown} beatRefs={beatRefs} onRevealNext={revealNext} />
          ) : (
            <p className="wr2-helper-line">This part has not been added for this unit yet.</p>
          )}
        </div>
      </StepTransition>

      <CalmActionBar
        canBack={stepIndex > 0}
        onBack={onPrev}
        where={`${stageName} · ${posInStage}/${stageTotal}`}
        unitCount={beats.length}
        unitDone={shown}
        hint={stageName}
        onOpenSteps={onOpenSteps}
        primary={primary}
      />
    </>
  );
}

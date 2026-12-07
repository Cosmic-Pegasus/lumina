import React, { useState, useEffect } from 'react';
import {
  Check,
  Copy,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Lock,
  Sparkles,
  Scale,
  Compass,
  Eye,
  EyeOff,
} from 'lucide-react';
import NoticePaperSheet from '../components/NoticePaperSheet';

function ChecklistBlock({ title, items = [], checkedMap, onToggle }) {
  if (!items.length) return null;
  const doneCount = items.filter((_, idx) => checkedMap[`${title}-${idx}`]).length;
  return (
    <div className="wr2-card wr2-checklist-card">
      <div className="wr2-card-head">
        <h3 className="wr2-card-title">{title}</h3>
        <span className="wr2-mono wr2-muted-chip">
          {doneCount}/{items.length} checked
        </span>
      </div>
      <div className="wr2-checklist">
        {items.map((item, idx) => {
          const key = `${title}-${idx}`;
          const isChecked = !!checkedMap[key];
          return (
            <button
              key={key}
              type="button"
              className={`wr2-check-row ${isChecked ? 'is-checked' : ''}`}
              onClick={() => onToggle(key)}
            >
              <span className="wr2-check-box">{isChecked && <Check size={12} strokeWidth={2.5} />}</span>
              <span>{item}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function WritingStepView({
  step,
  stepIndex,
  totalSteps,
  data,
  isCompleted,
  onToggleComplete,
  onPrev,
  onNext,
  tier,
  unlockedLevel,
  onUnlockAndContinue,
}) {
  const { meta, level_1_weak: l1, level_2_moderate: l2, level_3_topper: l3, quick_revision: qr } = data;
  const [selectedLayoutIdx, setSelectedLayoutIdx] = useState(0);
  const [selectedTemplateIdx, setSelectedTemplateIdx] = useState(0);
  const [selectedTypeIdx, setSelectedTypeIdx] = useState(0);
  const [viewAllTypes, setViewAllTypes] = useState(false);
  const [selectedModelIdx, setSelectedModelIdx] = useState(0);
  const [clinicTab, setClinicTab] = useState('bad'); // mobile focus toggle for bad vs fix
  const [quizUpgrades, setQuizUpgrades] = useState(false);
  const [revealedUpgrades, setRevealedUpgrades] = useState({});
  const [checkedMap, setCheckedMap] = useState({});
  const [copiedLineIdx, setCopiedLineIdx] = useState(null);

  useEffect(() => {
    setSelectedLayoutIdx(0);
    setSelectedTemplateIdx(0);
    setSelectedTypeIdx(0);
    setSelectedModelIdx(0);
    setClinicTab('bad');
    setCopiedLineIdx(null);
  }, [step?.id]);

  if (!step) return null;

  const toggleCheck = (key) => {
    setCheckedMap((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const copySnippet = (text, idx) => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedLineIdx(idx);
      setTimeout(() => setCopiedLineIdx(null), 1600);
    });
  };

  const isLastStep = stepIndex === totalSteps - 1;
  const nextLockedLevel = tier === 'weak' ? 2 : tier === 'moderate' ? 3 : null;

  const renderStepBody = () => {
    switch (step.id) {
      /* ─── LEVEL 1 ─── */
      case 'l1-overview': {
        const rubric = meta.rubric || [];
        const total = meta.marks_total || 4;
        return (
          <div className="wr2-stack">
            {l1?.quick_overview && (
              <div className="wr2-card wr2-prose-card">
                <h3 className="wr2-card-sub">Quick Overview</h3>
                <p className="wr2-lead-prose">{l1.quick_overview}</p>
              </div>
            )}

            {rubric.length > 0 && (
              <div className="wr2-card">
                <div className="wr2-card-head">
                  <h3 className="wr2-card-title">How {total} Marks Are Awarded</h3>
                  <span className="wr2-mono wr2-pill is-accent">{meta.word_limit || '~50 words'}</span>
                </div>
                <div className="wr2-rubric-rows">
                  {rubric.map((r) => (
                    <div key={r.part} className="wr2-rubric-line">
                      <span className="wr2-rubric-name">{r.part}</span>
                      <div className="wr2-rubric-bar">
                        <div className="wr2-rubric-fill" style={{ width: `${(r.marks / total) * 100}%` }} />
                      </div>
                      <span className="wr2-mono wr2-rubric-val">
                        {r.marks}/{total}
                      </span>
                    </div>
                  ))}
                </div>
                {meta.format_marking_rule && (
                  <div className="wr2-callout-warn">
                    <AlertTriangle size={15} />
                    <span>{meta.format_marking_rule}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      }

      case 'l1-blueprint': {
        const layouts = l1?.format_layouts || [];
        const current = layouts[selectedLayoutIdx] || layouts[0];
        if (!current) return null;
        return (
          <div className="wr2-stack">
            {layouts.length > 1 && (
              <div className="wr2-tab-strip">
                {layouts.map((ly, i) => (
                  <button
                    key={ly.sub_type || i}
                    type="button"
                    className={`wr2-tab-pill ${i === selectedLayoutIdx ? 'is-active' : ''}`}
                    onClick={() => setSelectedLayoutIdx(i)}
                  >
                    {ly.sub_type}
                  </button>
                ))}
              </div>
            )}

            <p className="wr2-helper-line">
              Tap any part inside the box below to inspect its exact placement and formatting rule.
            </p>

            <NoticePaperSheet
              blocks={current.blocks}
              table={current.table}
              inBox={current.in_box !== false}
              mode="blueprint"
              wordLimit={meta.word_limit}
              metaTag={current.sub_type}
            />
          </div>
        );
      }

      case 'l1-templates': {
        const templates = l1?.ready_templates || [];
        const current = templates[selectedTemplateIdx] || templates[0];
        if (!current) return null;
        return (
          <div className="wr2-stack">
            {templates.length > 1 && (
              <div className="wr2-tab-strip" role="tablist">
                {templates.map((tpl, i) => (
                  <button
                    key={tpl.sub_type || i}
                    type="button"
                    role="tab"
                    aria-selected={i === selectedTemplateIdx}
                    className={`wr2-tab-pill ${i === selectedTemplateIdx ? 'is-active' : ''}`}
                    onClick={() => setSelectedTemplateIdx(i)}
                  >
                    {tpl.sub_type}
                  </button>
                ))}
              </div>
            )}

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
        );
      }

      case 'l1-rules': {
        const rules = l1?.must_follow_rules || [];
        const checklist = l1?.level_1_checklist || [];
        return (
          <div className="wr2-stack">
            <div className="wr2-card">
              <div className="wr2-card-head">
                <h3 className="wr2-card-title">5 Must-Follow Rules</h3>
              </div>
              <div className="wr2-rule-list">
                {rules.map((rule, idx) => (
                  <div key={idx} className="wr2-rule-row">
                    <span className="wr2-rule-num wr2-mono">0{idx + 1}</span>
                    <p>{rule}</p>
                  </div>
                ))}
              </div>
            </div>

            <ChecklistBlock
              title="Level 1 Self-Check"
              items={checklist}
              checkedMap={checkedMap}
              onToggle={toggleCheck}
            />
          </div>
        );
      }

      /* ─── LEVEL 2 ─── */
      case 'l2-types': {
        const qTypes = l2?.question_types || [];
        const current = qTypes[selectedTypeIdx] || qTypes[0];
        if (!qTypes.length) return null;

        return (
          <div className="wr2-stack">
            <div className="wr2-split-head">
              <div className="wr2-tab-strip">
                {!viewAllTypes &&
                  qTypes.map((qt, i) => (
                    <button
                      key={qt.type_name}
                      type="button"
                      className={`wr2-tab-pill ${i === selectedTypeIdx ? 'is-active' : ''}`}
                      onClick={() => setSelectedTypeIdx(i)}
                    >
                      {qt.type_name}
                    </button>
                  ))}
              </div>
              <button
                type="button"
                className="wr2-ctrl-btn"
                onClick={() => setViewAllTypes((v) => !v)}
              >
                {viewAllTypes ? 'Focus One' : `Show All (${qTypes.length})`}
              </button>
            </div>

            {(viewAllTypes ? qTypes : [current]).map((qt, idx) => (
              <div key={qt.type_name} className="wr2-card wr2-type-card">
                <div className="wr2-card-head">
                  <h3 className="wr2-card-title">{qt.type_name}</h3>
                  <span className="wr2-mono wr2-muted-chip">Type {viewAllTypes ? idx + 1 : selectedTypeIdx + 1}</span>
                </div>
                <div className="wr2-type-change">
                  <span className="wr2-small-label">What Changes</span>
                  <p>{qt.what_changes}</p>
                </div>
                <div className="wr2-example-box">
                  <div className="wr2-example-top">
                    <span className="wr2-small-label">Ready Exam Line</span>
                    <button
                      type="button"
                      className="wr2-mini-btn"
                      onClick={() => copySnippet(qt.example_line, `qt-${idx}`)}
                    >
                      {copiedLineIdx === `qt-${idx}` ? <Check size={12} /> : <Copy size={12} />}
                      <span>{copiedLineIdx === `qt-${idx}` ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <p className="wr2-example-text">"{qt.example_line}"</p>
                </div>
              </div>
            ))}
          </div>
        );
      }

      case 'l2-models': {
        const models = l2?.model_answers || [];
        const model = models[selectedModelIdx] || models[0];
        if (!model) return null;

        return (
          <div className="wr2-stack">
            {models.length > 1 && (
              <div className="wr2-tab-strip">
                {models.map((m, i) => (
                  <button
                    key={m.model_id || i}
                    type="button"
                    className={`wr2-tab-pill ${i === selectedModelIdx ? 'is-active' : ''}`}
                    onClick={() => setSelectedModelIdx(i)}
                  >
                    <span className="wr2-mono">{m.model_id}</span> · {m.sub_type}
                  </button>
                ))}
              </div>
            )}

            {/* Question Prompt */}
            <div className="wr2-prompt-card">
              <div className="wr2-prompt-top">
                <span className="wr2-pill is-accent wr2-mono">{model.pyq_ref || model.source || 'Exam Question'}</span>
                <span className="wr2-mono wr2-muted-chip">{model.sub_type}</span>
              </div>
              <p className="wr2-prompt-text">{model.question_prompt}</p>
            </div>

            {/* Full Boxed Model Sheet */}
            <NoticePaperSheet
              blocks={model.blocks}
              table={model.table}
              inBox={model.in_box !== false}
              mode="model"
              wordLimit={meta.word_limit}
              bodyWordCount={model.body_word_count}
              metaTag="Full-Mark Model"
            />

            {/* Marks Earned Why Breakdown */}
            {model.marks_earned?.length > 0 && (
              <div className="wr2-card">
                <div className="wr2-card-head">
                  <h3 className="wr2-card-title">Why This Earns Full {meta.marks_total || 4}/{meta.marks_total || 4}</h3>
                </div>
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
              </div>
            )}
          </div>
        );
      }

      case 'l2-clinic': {
        const ex = l2?.bad_vs_good_example;
        if (!ex) return null;
        const lines = String(ex.bad_answer_text || '').split('\n');

        return (
          <div className="wr2-stack">
            <div className="wr2-clinic-banner">
              <div>
                <div className="wr2-clinic-score-row">
                  <span className="wr2-score-chip is-bad wr2-mono">Scored {ex.score_given}</span>
                  <h3 className="wr2-clinic-title">{ex.mistake_title}</h3>
                </div>
                <p className="wr2-clinic-desc">{ex.what_went_wrong}</p>
              </div>
            </div>

            {/* Mobile toggle strip (visible <= 900px) */}
            <div className="wr2-clinic-switch">
              <button
                type="button"
                className={`wr2-tab-pill ${clinicTab === 'bad' ? 'is-active' : ''}`}
                onClick={() => setClinicTab('bad')}
              >
                Flawed Student Draft
              </button>
              <button
                type="button"
                className={`wr2-tab-pill ${clinicTab === 'fix' ? 'is-active' : ''}`}
                onClick={() => setClinicTab('fix')}
              >
                Marks Lost & Fix
              </button>
            </div>

            <div className="wr2-clinic-grid">
              {/* Flawed Draft Panel */}
              <div className={`wr2-card wr2-bad-paper ${clinicTab === 'bad' ? 'is-shown' : 'is-hidden-mobile'}`}>
                <div className="wr2-bad-paper-head">
                  <span>Submitted Without Box · Flawed</span>
                  <span className="wr2-mono">{ex.score_given}</span>
                </div>
                <div className="wr2-bad-paper-body">
                  {lines.map((line, i) => (
                    <div key={i} className="wr2-bad-line">
                      {line}
                    </div>
                  ))}
                </div>
              </div>

              {/* Deductions & How to Fix Panel */}
              <div className={`wr2-stack-tight ${clinicTab === 'fix' ? 'is-shown' : 'is-hidden-mobile'}`}>
                <div className="wr2-card wr2-loss-card">
                  <h4 className="wr2-card-title wr2-loss-heading">Where Marks Were Lost</h4>
                  <ul className="wr2-loss-list">
                    {(ex.marks_lost || []).map((loss, i) => (
                      <li key={i} className="wr2-loss-row">
                        <AlertTriangle size={14} />
                        <span>{loss}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {ex.how_to_fix && (
                  <div className="wr2-card wr2-fix-card">
                    <div className="wr2-fix-head">
                      <CheckCircle2 size={16} />
                      <h4>How to Fix for Full {meta.marks_total || 4}/{meta.marks_total || 4}</h4>
                    </div>
                    <p>{ex.how_to_fix}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      }

      case 'l2-traps': {
        const traps = l2?.common_mistakes || [];
        const checklist = l2?.level_2_checklist || [];
        return (
          <div className="wr2-stack">
            <div className="wr2-card">
              <div className="wr2-card-head">
                <h3 className="wr2-card-title">Common Board Traps & Exact Fixes</h3>
              </div>
              <div className="wr2-trap-list">
                {traps.map((trap) => (
                  <div key={trap.trap_id} className="wr2-trap-row">
                    <div className="wr2-trap-col is-dont">
                      <span className="wr2-trap-badge is-dont wr2-mono">{trap.trap_id} · Don't Write</span>
                      <p>{trap.dont_write}</p>
                    </div>
                    <div className="wr2-trap-col is-do">
                      <span className="wr2-trap-badge is-do">Write Instead</span>
                      <p>{trap.write_instead}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <ChecklistBlock
              title="Level 2 Self-Check"
              items={checklist}
              checkedMap={checkedMap}
              onToggle={toggleCheck}
            />
          </div>
        );
      }

      /* ─── LEVEL 3 ─── */
      case 'l3-plan': {
        const plan = l3?.paragraph_plan || [];
        if (!plan.length) return null;
        return (
          <div className="wr2-stack">
            <div className="wr2-card">
              <div className="wr2-card-head">
                <h3 className="wr2-card-title">Step-by-Step Word Budget</h3>
                <span className="wr2-mono wr2-pill is-accent">{meta.word_limit || '~50 words'}</span>
              </div>

              {/* Dynamic Proportional Visual Word Split Bar */}
              <div className="wr2-budget-bar" aria-hidden="true">
                {plan.map((item, idx) => (
                  <div
                    key={idx}
                    className={`wr2-budget-seg ${idx === 0 ? 'is-1' : ''}`}
                    style={{ flex: 1 }}
                  >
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
          </div>
        );
      }

      case 'l3-upgrades': {
        const lines = l3?.better_lines || [];
        return (
          <div className="wr2-stack">
            <div className="wr2-split-head">
              <p className="wr2-helper-line">Replace wordy or first-person sentences with crisp board phrasing.</p>
              <button
                type="button"
                className="wr2-ctrl-btn"
                onClick={() => {
                  setQuizUpgrades((q) => !q);
                  setRevealedUpgrades({});
                }}
              >
                {quizUpgrades ? <Eye size={14} /> : <EyeOff size={14} />}
                <span>{quizUpgrades ? 'Show All Upgrades' : 'Test Yourself Mode'}</span>
              </button>
            </div>

            <div className="wr2-upgrade-grid">
              {lines.map((row, idx) => {
                const isShown = !quizUpgrades || !!revealedUpgrades[idx];
                return (
                  <div key={idx} className="wr2-card wr2-upgrade-card">
                    <div className="wr2-card-head">
                      <span className="wr2-pill">{row.where_to_use}</span>
                      {isShown && (
                        <button
                          type="button"
                          className="wr2-mini-btn"
                          onClick={() => copySnippet(row.better_line, `up-${idx}`)}
                        >
                          {copiedLineIdx === `up-${idx}` ? <Check size={12} /> : <Copy size={12} />}
                          <span>{copiedLineIdx === `up-${idx}` ? 'Copied' : 'Copy'}</span>
                        </button>
                      )}
                    </div>

                    <div className="wr2-upgrade-pair">
                      <div className="wr2-upgrade-basic">
                        <span className="wr2-small-label">Basic Draft</span>
                        <p>{row.basic_line}</p>
                      </div>

                      {isShown ? (
                        <div className="wr2-upgrade-better">
                          <span className="wr2-small-label is-accent">Topper Phrasing</span>
                          <p>{row.better_line}</p>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="wr2-reveal-btn"
                          onClick={() => setRevealedUpgrades((prev) => ({ ...prev, [idx]: true }))}
                        >
                          Tap to reveal board phrasing
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      }

      case 'l3-hints': {
        const hints = l3?.using_question_hints;
        const pick = l3?.which_question_to_pick;
        const checklist = l3?.level_3_checklist || [];
        return (
          <div className="wr2-stack">
            {hints && (
              <div className="wr2-card">
                <div className="wr2-card-head">
                  <h3 className="wr2-card-title">Turning Question Clues Into Content Marks</h3>
                </div>
                <p className="wr2-lead-prose">{hints.rule}</p>
                {hints.quick_example && (
                  <div className="wr2-example-box" style={{ marginTop: 14 }}>
                    <span className="wr2-small-label is-accent">Worked Prompt Example</span>
                    <p className="wr2-example-text" style={{ marginTop: 6 }}>
                      {hints.quick_example}
                    </p>
                  </div>
                )}
              </div>
            )}

            {pick?.applicable && (
              <div className="wr2-card">
                <div className="wr2-card-head">
                  <h3 className="wr2-card-title">
                    <Scale size={16} style={{ display: 'inline', marginRight: 8 }} />
                    Which Choice to Pick {pick.paired_option ? `(vs ${pick.paired_option})` : ''}
                  </h3>
                </div>
                <div className="wr2-trap-list">
                  {pick.when_to_pick_this && (
                    <div className="wr2-trap-col is-do">
                      <span className="wr2-trap-badge is-do">Pick This When</span>
                      <p>{pick.when_to_pick_this}</p>
                    </div>
                  )}
                  {pick.when_to_skip_this && (
                    <div className="wr2-trap-col is-dont">
                      <span className="wr2-trap-badge is-dont">Skip This When</span>
                      <p>{pick.when_to_skip_this}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            <ChecklistBlock
              title="Level 3 Self-Check"
              items={checklist}
              checkedMap={checkedMap}
              onToggle={toggleCheck}
            />
          </div>
        );
      }

      /* ─── QUICK REVISION ─── */
      case 'rev-recap': {
        const order = qr?.format_order || [];
        const reminders = qr?.top_3_reminders || [];
        const finalCheck = qr?.final_check_before_submitting || [];
        return (
          <div className="wr2-stack">
            {order.length > 0 && (
              <div className="wr2-card">
                <div className="wr2-card-head">
                  <h3 className="wr2-card-title">Complete Format Order</h3>
                </div>
                <ol className="wr2-order-list">
                  {order.map((item, i) => (
                    <li key={i} className="wr2-order-row">
                      <span className="wr2-order-num wr2-mono">{i + 1}</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {reminders.length > 0 && (
              <div className="wr2-card">
                <div className="wr2-card-head">
                  <h3 className="wr2-card-title">Top 3 Exam Reminders</h3>
                </div>
                <div className="wr2-reminder-stack">
                  {reminders.map((r, i) => (
                    <div key={i} className="wr2-reminder-item">
                      <Sparkles size={14} className="wr2-accent-icon" />
                      <span>{r}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <ChecklistBlock
              title="Final Check Before Submitting"
              items={finalCheck}
              checkedMap={checkedMap}
              onToggle={toggleCheck}
            />
          </div>
        );
      }

      default:
        return null;
    }
  };

  return (
    <div className="wr2-step-container">
      {/* Step Header */}
      <div className="wr2-step-header">
        <div className="wr2-step-meta">
          <span className="wr2-pill is-accent wr2-mono">
            Step {stepIndex + 1} of {totalSteps}
          </span>
          <span className="wr2-step-stage">{step.stageTitle}</span>
        </div>

        <div className="wr2-step-title-row">
          <h1 className="wr2-step-title">{step.title}</h1>
          <button
            type="button"
            className={`wr2-done-toggle ${isCompleted ? 'is-done' : ''}`}
            onClick={() => onToggleComplete(step.id)}
          >
            <Check size={14} />
            <span>{isCompleted ? 'Completed' : 'Mark Done'}</span>
          </button>
        </div>
      </div>

      {/* Main Focused Content */}
      <div className="wr2-step-content">{renderStepBody()}</div>

      {/* Level-up Banner on the final step of Starter or Standard */}
      {isLastStep && nextLockedLevel && (
        <div className="wr2-levelup-card">
          <div>
            <div className="wr2-levelup-kicker">
              <Lock size={13} />
              <span>Ready for Level {nextLockedLevel}</span>
            </div>
            <h3 className="wr2-levelup-title">
              {nextLockedLevel === 2
                ? 'Unlock Level 2 · All Question Types, PYQ Models & Score Clinic'
                : 'Unlock Level 3 · Word-Budget Plan, Line Upgrades & Topper Check'}
            </h3>
          </div>
          <button
            type="button"
            className="wr2-primary-btn"
            onClick={() => onUnlockAndContinue(nextLockedLevel === 2 ? 'moderate' : 'topper')}
          >
            <span>Unlock Level {nextLockedLevel}</span>
            <ArrowRight size={15} />
          </button>
        </div>
      )}

      {/* Desktop Footer Prev / Next (hidden on <= 960px mobile where bottom bar lives) */}
      <div className="wr2-desktop-footer">
        <button
          type="button"
          className="wr2-ctrl-btn wr2-footer-btn"
          disabled={stepIndex === 0}
          onClick={onPrev}
        >
          Prev Step
        </button>
        <span className="wr2-mono wr2-footer-pos">
          {stepIndex + 1} / {totalSteps}
        </span>
        {!isLastStep ? (
          <button type="button" className="wr2-primary-btn wr2-footer-btn" onClick={onNext}>
            <span>Next Step</span>
            <ArrowRight size={15} />
          </button>
        ) : nextLockedLevel ? (
          <button
            type="button"
            className="wr2-primary-btn wr2-footer-btn"
            onClick={() => onUnlockAndContinue(nextLockedLevel === 2 ? 'moderate' : 'topper')}
          >
            <span>Unlock Level {nextLockedLevel}</span>
            <ArrowRight size={15} />
          </button>
        ) : (
          <button
            type="button"
            className="wr2-primary-btn wr2-footer-btn"
            onClick={() => onToggleComplete(step.id, true)}
          >
            <Check size={15} />
            <span>{isCompleted ? 'All Complete' : 'Finish Unit'}</span>
          </button>
        )}
      </div>
    </div>
  );
}


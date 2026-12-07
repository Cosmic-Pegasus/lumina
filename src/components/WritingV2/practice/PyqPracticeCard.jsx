import React, { useState, useEffect } from 'react';
import {
  Check,
  Eye,
  Lightbulb,
  AlertTriangle,
  Edit3,
  Award,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import NoticePaperSheet from '../components/NoticePaperSheet';
import { countWords, parseWordTarget } from '../writingV2Utils';

export default function PyqPracticeCard({ task, meta, onMarkDone }) {
  const q = task.item;
  const [cueTicks, setCueTicks] = useState({});
  const [rubricTicks, setRubricTicks] = useState({});
  const [showPlan, setShowPlan] = useState(false);
  const [showTrap, setShowTrap] = useState(false);
  const [showDraftPad, setShowDraftPad] = useState(false);
  const [draftText, setDraftText] = useState('');
  const [showModel, setShowModel] = useState(false);

  useEffect(() => {
    setCueTicks({});
    setRubricTicks({});
    setShowPlan(false);
    setShowTrap(false);
    setShowDraftPad(false);
    setDraftText('');
    setShowModel(false);
  }, [task.id]);

  const cues = q.cues_to_cover || [];
  const rubric = q.self_check_rubric || [];
  const wordTarget = parseWordTarget(meta.word_limit);
  const draftWords = countWords(draftText);
  const draftStatus =
    draftWords === 0 ? '' : draftWords >= wordTarget.min && draftWords <= wordTarget.max ? 'is-ok' : 'is-warn';

  const handleToggleRubric = (idx) => {
    setRubricTicks((prev) => {
      const next = { ...prev, [idx]: !prev[idx] };
      if (rubric.length > 0 && rubric.every((_, i) => next[i]) && onMarkDone) {
        onMarkDone(task.id, true);
      }
      return next;
    });
  };

  const handleToggleModel = () => {
    setShowModel((v) => !v);
    if (!showModel && onMarkDone) {
      onMarkDone(task.id, true);
    }
  };

  return (
    <div className="wr2-stack">
      {/* Official Exam Prompt */}
      <div className="wr2-prompt-card">
        <div className="wr2-prompt-top">
          <span className="wr2-pill is-accent wr2-mono">
            {q.pyq_ref || q.source || 'CBSE PYQ'}
          </span>
          <span className="wr2-mono wr2-muted-chip">{q.sub_type}</span>
        </div>
        <p className="wr2-prompt-text">{q.question_prompt}</p>

        {/* Quiet Optional Assist Row */}
        <div className="wr2-prac-assist-row">
          {q.quick_plan && (
            <button
              type="button"
              className={`wr2-mini-btn ${showPlan ? 'is-active' : ''}`}
              onClick={() => setShowPlan((v) => !v)}
            >
              <Lightbulb size={13} />
              <span>{showPlan ? 'Hide Plan' : 'Quick Plan'}</span>
            </button>
          )}
          {(q.common_trap || q.topper_tip) && (
            <button
              type="button"
              className={`wr2-mini-btn ${showTrap ? 'is-active' : ''}`}
              onClick={() => setShowTrap((v) => !v)}
            >
              <AlertTriangle size={13} />
              <span>{showTrap ? 'Hide Trap & Tip' : 'Common Trap & Tip'}</span>
            </button>
          )}
          <button
            type="button"
            className={`wr2-mini-btn ${showDraftPad ? 'is-active' : ''}`}
            onClick={() => setShowDraftPad((v) => !v)}
          >
            <Edit3 size={13} />
            <span>Draft & Word Count</span>
            {showDraftPad ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>
        </div>

        {showPlan && q.quick_plan && (
          <div className="wr2-prac-hint-box">
            <strong>Quick Plan:</strong> {q.quick_plan}
          </div>
        )}

        {showTrap && (q.common_trap || q.topper_tip) && (
          <div className="wr2-prac-hint-box is-warn">
            {q.common_trap && (
              <p style={{ margin: '0 0 6px' }}>
                <strong>Common Trap:</strong> {q.common_trap}
              </p>
            )}
            {q.topper_tip && (
              <p style={{ margin: 0 }}>
                <strong>Topper Tip:</strong> {q.topper_tip}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Interactive Cues To Cover */}
      {cues.length > 0 && (
        <div className="wr2-card">
          <div className="wr2-card-head">
            <h3 className="wr2-card-title">Points to Include (Tap as You Cover)</h3>
            <span className="wr2-mono wr2-muted-chip">
              {cues.filter((_, i) => cueTicks[i]).length}/{cues.length}
            </span>
          </div>
          <div className="wr2-checklist">
            {cues.map((cue, idx) => {
              const done = !!cueTicks[idx];
              return (
                <button
                  key={idx}
                  type="button"
                  className={`wr2-check-row ${done ? 'is-checked' : ''}`}
                  onClick={() => setCueTicks((p) => ({ ...p, [idx]: !p[idx] }))}
                >
                  <span className="wr2-check-box">{done && <Check size={12} strokeWidth={2.5} />}</span>
                  <span>{cue}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Optional Practice Scratchpad */}
      {showDraftPad && (
        <div className="wr2-card">
          <div className="wr2-card-head">
            <h3 className="wr2-card-title">Your Practice Draft</h3>
            <span className={`wr2-draft-pill wr2-mono ${draftStatus}`}>
              {draftWords} words (target {wordTarget.min}–{wordTarget.max})
            </span>
          </div>
          <textarea
            rows={6}
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
            placeholder="Write your draft here to check its exact word count before comparing with the CBSE model answer..."
            className="wr2-prac-textarea"
          />
        </div>
      )}

      {/* Primary Action: Reveal Model Answer */}
      <div className="wr2-prac-reveal-bar">
        <button type="button" className="wr2-primary-btn" onClick={handleToggleModel}>
          <Eye size={15} />
          <span>{showModel ? 'Hide Model Answer' : 'Check Full-Mark Model Answer'}</span>
        </button>
      </div>

      {/* Model Answer Sheet + Self-Check Rubric */}
      {showModel && (
        <div className="wr2-stack">
          {q.model_answer && (
            <NoticePaperSheet
              blocks={q.model_answer.blocks}
              table={q.model_answer.table}
              inBox={!!q.model_answer.in_box}
              mode="model"
              wordLimit={meta.word_limit}
              bodyWordCount={q.model_answer.body_word_count}
              metaTag="Model Answer"
            />
          )}

          {rubric.length > 0 && (
            <div className="wr2-card">
              <div className="wr2-card-head">
                <h3 className="wr2-card-title">
                  <Award size={16} style={{ display: 'inline', marginRight: 7, color: 'var(--accent)' }} />
                  Self-Check Rubric ({meta.marks_total || 4} Marks)
                </h3>
              </div>
              <div className="wr2-checklist">
                {rubric.map((r, idx) => {
                  const ok = !!rubricTicks[idx];
                  return (
                    <button
                      key={idx}
                      type="button"
                      className={`wr2-check-row ${ok ? 'is-checked' : ''}`}
                      onClick={() => handleToggleRubric(idx)}
                    >
                      <span className="wr2-check-box">{ok && <Check size={12} strokeWidth={2.5} />}</span>
                      <span>
                        <strong style={{ color: 'var(--accent)', marginRight: 6 }}>
                          {r.part} ({r.marks}):
                        </strong>
                        {r.check}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}


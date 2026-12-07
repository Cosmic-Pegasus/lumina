import React from 'react';
import { CheckCircle2, XCircle, RotateCcw } from 'lucide-react';

function extractOptionKey(opt = '', idx = 0) {
  const m = String(opt).match(/^([A-D])[.)]\s*(.*)$/i);
  if (m) return { key: m[1].toUpperCase(), text: m[2] };
  return { key: String.fromCharCode(65 + idx), text: opt };
}

export default function McqDrillCard({ task, savedChoice, onSelectChoice }) {
  const q = task.item;
  const correctKey = String(q.correct_option || '').trim().toUpperCase();
  const hasAnswered = !!savedChoice;
  const isRight = savedChoice === correctKey;

  return (
    <div className="wr2-stack">
      <div className="wr2-card wr2-prac-qcard">
        <div className="wr2-prompt-top">
          <span className="wr2-pill is-accent wr2-mono">Quick Check · {q.q_id}</span>
          {hasAnswered && (
            <button
              type="button"
              className="wr2-mini-btn"
              onClick={() => onSelectChoice(task.id, null)}
            >
              <RotateCcw size={12} />
              <span>Retry</span>
            </button>
          )}
        </div>

        <h2 className="wr2-prac-question">{q.question}</h2>

        <div className="wr2-mcq-list" role="radiogroup" aria-label={q.question}>
          {(q.options || []).map((rawOpt, idx) => {
            const { key, text } = extractOptionKey(rawOpt, idx);
            const isSelected = savedChoice === key;
            const isCorrectOpt = key === correctKey;

            let stateClass = '';
            if (hasAnswered) {
              if (isCorrectOpt) stateClass = 'is-correct';
              else if (isSelected && !isCorrectOpt) stateClass = 'is-wrong';
              else stateClass = 'is-dim';
            }

            return (
              <button
                key={key}
                type="button"
                className={`wr2-mcq-opt ${stateClass}`}
                onClick={() => onSelectChoice(task.id, key, isCorrectOpt)}
              >
                <span className="wr2-mcq-key wr2-mono">{key}</span>
                <span className="wr2-mcq-text">{text}</span>
                {hasAnswered && isCorrectOpt && (
                  <CheckCircle2 size={17} className="wr2-mcq-icon is-ok" />
                )}
                {hasAnswered && isSelected && !isCorrectOpt && (
                  <XCircle size={17} className="wr2-mcq-icon is-bad" />
                )}
              </button>
            );
          })}
        </div>

        {hasAnswered && q.why_correct && (
          <div className={`wr2-mcq-why ${isRight ? 'is-ok' : 'is-bad'}`}>
            <div className="wr2-mcq-why-head">
              {isRight ? 'Correct' : `Answer: ${correctKey}`}
            </div>
            <p>{q.why_correct}</p>
          </div>
        )}
      </div>
    </div>
  );
}


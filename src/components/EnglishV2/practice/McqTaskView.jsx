import React from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import ProsePoints from '../components/ProsePoints';

function extractOptionLetter(opt) {
  const match = String(opt).trim().match(/^([A-D])[\.\)]/i);
  return match ? match[1].toUpperCase() : String(opt).trim().charAt(0).toUpperCase();
}

export default function McqTaskView({ task, savedAnswer, onAnswer }) {
  const q = task.item;
  const selected = savedAnswer?.selected || null;
  const isAnswered = Boolean(selected);
  const correctLetter = String(q.correct_option || '').trim().toUpperCase();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span className="ev2-pill is-accent ev2-mono">{q.q_id}</span>
        {q.linked_scene_id && <span className="ev2-pill ev2-mono">Scene {q.linked_scene_id}</span>}
      </div>

      <div>
        <h2 style={{ fontSize: 19, fontWeight: 600, lineHeight: 1.5 }}>{q.question}</h2>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }} role="radiogroup" aria-label={q.question}>
        {(q.options || []).map((opt, idx) => {
          const letter = extractOptionLetter(opt);
          const isThisSelected = selected === letter;
          const isThisCorrect = letter === correctLetter;

          let stateClass = '';
          if (isAnswered) {
            if (isThisCorrect) stateClass = 'is-correct';
            else if (isThisSelected && !isThisCorrect) stateClass = 'is-wrong';
          }

          return (
            <button
              key={idx}
              type="button"
              role="radio"
              aria-checked={isThisSelected}
              onClick={() => onAnswer(task.id, { selected: letter, isCorrect: letter === correctLetter })}
              className={`ev2-option-btn ${stateClass} ${isThisSelected && !isAnswered ? 'is-selected' : ''}`}
            >
              <span style={{ flex: 1, textAlign: 'left' }}>{opt}</span>
              {isAnswered && isThisCorrect && (
                <CheckCircle2 size={16} style={{ color: 'var(--positive)', flexShrink: 0 }} />
              )}
              {isAnswered && isThisSelected && !isThisCorrect && (
                <XCircle size={16} style={{ color: 'var(--negative)', flexShrink: 0 }} />
              )}
            </button>
          );
        })}
      </div>

      {isAnswered && q.why_correct && (
        <div
          className="ev2-well"
          style={{
            borderColor: selected === correctLetter ? 'var(--positive)' : 'var(--accent-line)',
          }}
        >
          <div
            className="ev2-cell-label"
            style={{
              color: selected === correctLetter ? 'var(--positive)' : 'var(--accent)',
              marginBottom: 4,
            }}
          >
            {selected === correctLetter ? 'Correct' : `Answer: Option ${correctLetter}`}
          </div>
          <ProsePoints text={q.why_correct} style={{ fontSize: 14 }} />
        </div>
      )}
    </div>
  );
}


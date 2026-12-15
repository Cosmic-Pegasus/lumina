import React from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Reveal } from '../../EnglishV2/calm/CalmPractice';

function Lines({ text, className }) {
  return (
    <div className={className}>
      {String(text || '')
        .split('\n')
        .map((line, idx) => (
          <div key={idx} className="wr2-bad-line">
            {line}
          </div>
        ))}
    </div>
  );
}

/** Read the snippet, find the slip yourself, then reveal (from the bottom bar). */
export default function MistakeSpotCard({ task, revealed }) {
  const q = task.item;
  return (
    <div className="ev2-prac-card">
      <h2 className="ev2-prac-question">{q.question || q.title}</h2>

      <div className="wr2-bad-paper wr2-calm-bad">
        <div className="wr2-bad-paper-head">
          <span>{q.title || 'Student snippet'}</span>
          <span>Find the slip</span>
        </div>
        <Lines text={q.flawed_snippet} className="wr2-bad-paper-body" />
      </div>

      {!revealed && <p className="wr2-helper-line">Take a moment. What would an examiner circle here?</p>}

      <Reveal show={revealed} className="ev2-prac-card">
        <div className="ev2-prac-hint is-warn">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, marginBottom: 4, color: 'var(--negative)' }}>
            <AlertTriangle size={14} /> What went wrong {q.marks_lost ? `· ${q.marks_lost}` : ''}
          </div>
          {q.whats_wrong}
        </div>
        <div className="wr2-fix-card wr2-calm-fix">
          <div className="wr2-fix-head">
            <CheckCircle2 size={16} />
            <h4>Corrected version</h4>
          </div>
          <Lines text={q.fixed_snippet} className="wr2-fixed-snippet" />
        </div>
      </Reveal>
    </div>
  );
}

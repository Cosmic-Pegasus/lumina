import React, { useState, useEffect } from 'react';
import { Eye, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function MistakeSpotCard({ task, onMarkDone }) {
  const q = task.item;
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    setRevealed(false);
  }, [task.id]);

  const handleReveal = () => {
    setRevealed((r) => !r);
    if (!revealed && onMarkDone) {
      onMarkDone(task.id, true);
    }
  };

  return (
    <div className="wr2-stack">
      <div className="wr2-card">
        <div className="wr2-prompt-top">
          <span className="wr2-pill is-accent wr2-mono">Spot the Mistake · {q.q_id}</span>
          {revealed && q.marks_lost && (
            <span className="wr2-score-chip is-bad wr2-mono">{q.marks_lost}</span>
          )}
        </div>

        <h2 className="wr2-prac-question">{q.question || q.title}</h2>

        {/* Flawed snippet on tinted diagnostic sheet */}
        <div className="wr2-bad-paper" style={{ borderRadius: 12, marginTop: 14 }}>
          <div className="wr2-bad-paper-head">
            <span>{q.title || 'Flawed Snippet'}</span>
            <span>Find the slip</span>
          </div>
          <div className="wr2-bad-paper-body">
            {String(q.flawed_snippet || '')
              .split('\n')
              .map((line, idx) => (
                <div key={idx} className="wr2-bad-line">
                  {line}
                </div>
              ))}
          </div>
        </div>

        <div style={{ marginTop: 16 }}>
          <button type="button" className="wr2-primary-btn" onClick={handleReveal}>
            <Eye size={15} />
            <span>{revealed ? 'Hide Answer' : 'Check What Is Wrong & Fix'}</span>
          </button>
        </div>
      </div>

      {revealed && (
        <div className="wr2-stack-tight">
          <div className="wr2-card wr2-loss-card">
            <div className="wr2-fix-head" style={{ color: 'var(--negative)' }}>
              <AlertTriangle size={16} />
              <h3 style={{ color: 'var(--negative)', fontSize: 15, fontWeight: 600, margin: 0 }}>
                What Went Wrong ({q.marks_lost})
              </h3>
            </div>
            <p style={{ margin: '6px 0 0', fontSize: 14.5, color: 'var(--ink)' }}>{q.whats_wrong}</p>
          </div>

          <div className="wr2-card wr2-fix-card">
            <div className="wr2-fix-head">
              <CheckCircle2 size={16} />
              <h4>Corrected Version</h4>
            </div>
            <div className="wr2-fixed-snippet">
              {String(q.fixed_snippet || '')
                .split('\n')
                .map((line, idx) => (
                  <div key={idx} className="wr2-bad-line">
                    {line}
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


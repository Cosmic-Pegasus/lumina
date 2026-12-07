import React, { useState } from 'react';
import { X, Check, Clock, AlertCircle } from 'lucide-react';

/**
 * 1-Minute Pre-Exam Quick Recap sheet/modal accessible anywhere from topbar or mobile bottom bar.
 */
export default function QuickRecapModal({ open, onClose, data }) {
  const [checked, setChecked] = useState({});
  if (!open) return null;

  const qr = data.quick_revision || {};
  const meta = data.meta || {};
  const formatOrder = qr.format_order || [];
  const topReminders = qr.top_3_reminders || [];
  const finalChecks = qr.final_check_before_submitting || [];

  const toggleCheck = (idx) => {
    setChecked((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="wr2-sheet-backdrop" role="dialog" aria-modal="true" aria-label="1-Minute Exam Recap">
      <div className="wr2-sheet-overlay" onClick={onClose} />
      <div className="wr2-recap-modal">
        <div className="wr2-sheet-handle" />
        <div className="wr2-recap-head">
          <div>
            <div className="wr2-recap-kicker">
              <Clock size={13} />
              <span>1-Min Pre-Exam Recap · {meta.unit_title}</span>
            </div>
            <h3 className="wr2-recap-title">
              Format Order & Last Check ({meta.marks_total || 4} Marks)
            </h3>
          </div>
          <button type="button" className="wr2-icon-close" onClick={onClose} aria-label="Close recap">
            <X size={18} />
          </button>
        </div>

        <div className="wr2-recap-body">
          {/* Format order */}
          {formatOrder.length > 0 && (
            <section className="wr2-recap-section">
              <h4 className="wr2-recap-sub">Exact Exam Order</h4>
              <ol className="wr2-order-list">
                {formatOrder.map((item, idx) => (
                  <li key={idx} className="wr2-order-row">
                    <span className="wr2-order-num wr2-mono">{idx + 1}</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* Top 3 Reminders */}
          {topReminders.length > 0 && (
            <section className="wr2-recap-section">
              <h4 className="wr2-recap-sub">Top 3 Reminders</h4>
              <div className="wr2-reminder-stack">
                {topReminders.map((rem, idx) => (
                  <div key={idx} className="wr2-reminder-item">
                    <AlertCircle size={15} className="wr2-accent-icon" />
                    <span>{rem}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Final Pre-Submission Check */}
          {finalChecks.length > 0 && (
            <section className="wr2-recap-section">
              <h4 className="wr2-recap-sub">Final Check Before Submitting</h4>
              <div className="wr2-checklist">
                {finalChecks.map((item, idx) => {
                  const isDone = !!checked[idx];
                  return (
                    <button
                      key={idx}
                      type="button"
                      className={`wr2-check-row ${isDone ? 'is-checked' : ''}`}
                      onClick={() => toggleCheck(idx)}
                    >
                      <span className="wr2-check-box">{isDone && <Check size={12} strokeWidth={2.5} />}</span>
                      <span>{item}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}


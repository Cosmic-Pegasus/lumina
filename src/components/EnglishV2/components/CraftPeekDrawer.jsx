import React, { useState, useEffect } from 'react';
import { X, Copy, Check } from 'lucide-react';

export default function CraftPeekDrawer({ peekTarget, onClose }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [peekTarget]);

  useEffect(() => {
    if (!peekTarget) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [peekTarget, onClose]);

  if (!peekTarget) return null;

  const item = peekTarget.item || peekTarget;

  const handleCopy = (text) => {
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="ev2-drawer-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Craft inspector">
      <aside className="ev2-drawer" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="ev2-pill is-accent ev2-mono">
            {item.craft_id} · {item.kind === 'symbol' ? 'Symbol' : 'Literary Device'}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="ev2-ctrl-btn"
            style={{ width: 32, padding: 0, justifyContent: 'center' }}
          >
            <X size={16} />
          </button>
        </div>

        <div>
          <h2 style={{ fontSize: 21, fontWeight: 600 }}>{item.name}</h2>
          {item.priority && (
            <span className="ev2-pill" style={{ marginTop: 8 }}>{item.priority}</span>
          )}
        </div>

        <blockquote className="ev2-quote-block" style={{ fontSize: 15.5 }}>
          “{item.ncert_quote}”
        </blockquote>

        <div className="ev2-well">
          <div className="ev2-cell-label" style={{ marginBottom: 6 }}>What It Means</div>
          <p style={{ fontSize: 14, lineHeight: 1.65 }}>{item.simple_meaning}</p>
        </div>

        {item.copy_paste_exam_line && (
          <div className="ev2-well" style={{ borderColor: 'var(--accent-line)', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="ev2-cell-label" style={{ color: 'var(--accent)' }}>Copy-Paste Exam Line</span>
              <button
                type="button"
                className="ev2-ctrl-btn"
                style={{ height: 26, fontSize: 11.5 }}
                onClick={() => handleCopy(item.copy_paste_exam_line)}
              >
                {copied ? <Check size={12} /> : <Copy size={12} />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <p style={{ fontSize: 13.5, lineHeight: 1.6 }}>{item.copy_paste_exam_line}</p>
          </div>
        )}
      </aside>
    </div>
  );
}

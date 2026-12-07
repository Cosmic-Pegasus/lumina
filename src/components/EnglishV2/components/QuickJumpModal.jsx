import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Search, X, ArrowRight } from 'lucide-react';

export default function QuickJumpModal({ isOpen, onClose, searchItems, onSelect }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return searchItems.slice(0, 12);
    return searchItems
      .filter((item) => item.keywords.toLowerCase().includes(q) || item.title.toLowerCase().includes(q))
      .slice(0, 16);
  }, [query, searchItems]);

  if (!isOpen) return null;

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'Enter' && results.length > 0) {
      onSelect(results[0].target);
      onClose();
    }
  };

  return (
    <div className="ev2-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Quick jump search">
      <div className="ev2-palette" onClick={(e) => e.stopPropagation()} onKeyDown={handleKeyDown}>
        <div className="ev2-palette-input-row">
          <Search size={16} style={{ color: 'var(--faint)', flexShrink: 0 }} />
          <input
            ref={inputRef}
            type="text"
            className="ev2-palette-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to scene, date (June 11), character, device, or trap…"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            style={{ background: 'transparent', border: 0, color: 'var(--faint)', display: 'flex' }}
          >
            <X size={16} />
          </button>
        </div>

        <div className="ev2-palette-results">
          {results.length === 0 ? (
            <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--muted)', fontSize: 13 }}>
              No matching scene, fact, or exam note for “{query}”.
            </div>
          ) : (
            results.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelect(item.target);
                  onClose();
                }}
                className="ev2-list-row"
                style={{ width: '100%' }}
              >
                <div className="ev2-list-row-title">
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                    <span className="ev2-pill is-accent ev2-mono" style={{ height: 20, fontSize: 11 }}>
                      {item.code}
                    </span>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.title}
                    </span>
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                    <span style={{ fontSize: 11.5, color: 'var(--faint)' }}>{item.kind}</span>
                    <ArrowRight size={13} style={{ color: 'var(--faint)' }} />
                  </span>
                </div>
                {item.subtitle && (
                  <span className="ev2-list-row-sub" style={{ paddingLeft: 2 }}>
                    {item.subtitle}
                  </span>
                )}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}


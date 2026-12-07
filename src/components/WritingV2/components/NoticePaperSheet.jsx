import React, { useState, useEffect } from 'react';
import { Copy, Check, Edit3, RotateCcw, Box } from 'lucide-react';
import { countWords, parseWordTarget } from '../writingV2Utils';

function renderHighlightedText(text) {
  if (!text) return null;
  const parts = String(text).split(/(\[[^\]]+\])/g);
  return parts.map((part, idx) =>
    part.startsWith('[') && part.endsWith(']') ? (
      <span key={idx} className="wr2-paper-placeholder">
        {part}
      </span>
    ) : (
      <span key={idx}>{part}</span>
    )
  );
}

function getAlignmentDescription(block) {
  const alignLabel =
    block.align === 'center' ? 'Centered' : block.align === 'right' ? 'Right-aligned' : 'Left-aligned';
  const styleLabel =
    block.style === 'uppercase'
      ? 'ALL CAPS'
      : block.style === 'bold'
      ? 'Bold'
      : block.style === 'italic'
      ? 'Italic'
      : 'Regular';
  return `${alignLabel} · ${styleLabel}`;
}

function renderStructuredTable(table) {
  if (!table) return null;
  if (Array.isArray(table) && table.length === 0) return null;

  // Case 1: { title?, headers: [...], rows: [[...], ...] }
  if (!Array.isArray(table) && Array.isArray(table.rows)) {
    return (
      <div className="wr2-paper-table-wrap">
        {table.title && <div className="wr2-paper-table-title">{table.title}</div>}
        <table className="wr2-paper-table">
          {Array.isArray(table.headers) && (
            <thead>
              <tr>
                {table.headers.map((h, i) => (
                  <th key={i}>{h}</th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {table.rows.map((row, rIdx) => (
              <tr key={rIdx}>
                {Array.isArray(row) ? row.map((cell, cIdx) => <td key={cIdx}>{cell}</td>) : <td>{String(row)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // Case 2: Array of objects or 2D rows
  if (Array.isArray(table)) {
    const first = table[0];
    if (first && typeof first === 'object' && !Array.isArray(first)) {
      const keys = Object.keys(first);
      return (
        <div className="wr2-paper-table-wrap">
          <table className="wr2-paper-table">
            <thead>
              <tr>
                {keys.map((k) => (
                  <th key={k}>{k.replace(/_/g, ' ')}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.map((row, rIdx) => (
                <tr key={rIdx}>
                  {keys.map((k) => (
                    <td key={k}>{row[k]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    return (
      <div className="wr2-paper-table-wrap">
        <table className="wr2-paper-table">
          <tbody>
            {table.map((row, rIdx) => (
              <tr key={rIdx}>
                {Array.isArray(row) ? row.map((cell, cIdx) => <td key={cIdx}>{cell}</td>) : <td>{String(row)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return null;
}

/**
 * Authentic CBSE ruled paper sheet for Notices, Invitations, Letters, Reports & Templates.
 * Supports:
 * - mode="blueprint": clickable anatomical blocks with alignment/style inspection
 * - mode="template": [placeholder] highlighting + Copy + optional Live Fill with body word counter
 * - mode="model": read-only 4/4 or 5/5 exam model answer with optional word count pill
 */
export default function NoticePaperSheet({
  blocks = [],
  table = null,
  inBox = true,
  mode = 'model',
  wordLimit = '~50 words',
  bodyWordCount = null,
  metaTag = '',
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [isDrafting, setIsDrafting] = useState(false);
  const [draftValues, setDraftValues] = useState([]);

  useEffect(() => {
    setDraftValues(blocks.map((b) => b.text || ''));
    setSelectedIdx(0);
    setIsDrafting(false);
  }, [blocks, mode]);

  const target = parseWordTarget(wordLimit);

  const handleCopy = () => {
    const content = (isDrafting ? draftValues : blocks.map((b) => b.text))
      .filter(Boolean)
      .join('\n\n');
    navigator.clipboard?.writeText(content).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  // Detect longest prose block as the main body for live word counting in template mode
  const bodyIdx = blocks.reduce((best, b, idx) => {
    const len = (b.text || '').length;
    const bestLen = best >= 0 ? (blocks[best]?.text || '').length : 0;
    return len > bestLen ? idx : best;
  }, -1);

  const liveBodyWords = isDrafting && bodyIdx >= 0 ? countWords(draftValues[bodyIdx]) : null;
  const wordState =
    liveBodyWords == null
      ? ''
      : liveBodyWords >= target.min && liveBodyWords <= target.max
      ? 'is-ok'
      : 'is-warn';

  const activeBlock = blocks[selectedIdx];

  return (
    <div className="wr2-paper-outer">
      {/* Compact toolbar above sheet */}
      <div className="wr2-paper-bar">
        <div className="wr2-paper-bar-left">
          {inBox && (
            <span className="wr2-paper-flag">
              <Box size={13} />
              <span>Draw outer box with pencil & ruler</span>
            </span>
          )}
          {metaTag && <span className="wr2-paper-meta">{metaTag}</span>}
          {mode === 'model' && bodyWordCount != null && (
            <span className="wr2-paper-wc">
              Body: {bodyWordCount} words
            </span>
          )}
        </div>

        <div className="wr2-paper-bar-actions">
          {mode === 'template' && (
            <>
              <button
                type="button"
                className={`wr2-mini-btn ${isDrafting ? 'is-active' : ''}`}
                onClick={() => setIsDrafting((v) => !v)}
              >
                <Edit3 size={13} />
                <span>{isDrafting ? 'View Template' : 'Try Filling'}</span>
              </button>
              {isDrafting && (
                <button
                  type="button"
                  className="wr2-mini-btn"
                  onClick={() => setDraftValues(blocks.map((b) => b.text || ''))}
                  title="Reset draft"
                >
                  <RotateCcw size={13} />
                  <span>Reset</span>
                </button>
              )}
            </>
          )}
          <button type="button" className="wr2-mini-btn" onClick={handleCopy}>
            {copied ? <Check size={13} /> : <Copy size={13} />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      {/* Live Word Count strip when actively filling a template */}
      {mode === 'template' && isDrafting && bodyIdx >= 0 && (
        <div className={`wr2-draft-meter ${wordState}`}>
          <span>
            Live body word count: <strong className="wr2-mono">{liveBodyWords}</strong> words
          </span>
          <span className="wr2-draft-target">
            Target: {target.min}–{target.max} words ({target.label})
          </span>
        </div>
      )}

      {/* Actual Exam Paper Sheet */}
      <div className={`wr2-paper-sheet ${inBox ? 'has-box' : 'no-box'}`}>
        <div className={inBox ? 'wr2-pencil-box' : 'wr2-open-sheet'}>
          {blocks.map((block, idx) => {
            const isSelected = mode === 'blueprint' && selectedIdx === idx;
            const alignClass =
              block.align === 'center'
                ? 'is-center'
                : block.align === 'right'
                ? 'is-right'
                : 'is-left';
            const styleClass =
              block.style === 'uppercase'
                ? 'is-upper'
                : block.style === 'bold'
                ? 'is-bold'
                : block.style === 'italic'
                ? 'is-italic'
                : 'is-normal';

            // Detect body blocks so they get extra breathing space
            const isBody = (block.text || '').length > 90;

            if (mode === 'template' && isDrafting) {
              return (
                <div key={idx} className={`wr2-sheet-edit-row ${isBody ? 'is-body' : ''}`}>
                  {isBody ? (
                    <textarea
                      rows={4}
                      value={draftValues[idx] ?? ''}
                      onChange={(e) => {
                        const next = [...draftValues];
                        next[idx] = e.target.value;
                        setDraftValues(next);
                      }}
                      className={`wr2-sheet-input ${alignClass} ${styleClass}`}
                      aria-label={`Edit block ${idx + 1}`}
                    />
                  ) : (
                    <input
                      type="text"
                      value={draftValues[idx] ?? ''}
                      onChange={(e) => {
                        const next = [...draftValues];
                        next[idx] = e.target.value;
                        setDraftValues(next);
                      }}
                      className={`wr2-sheet-input ${alignClass} ${styleClass}`}
                      aria-label={`Edit block ${idx + 1}`}
                    />
                  )}
                </div>
              );
            }

            if (mode === 'blueprint') {
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`wr2-sheet-block is-clickable ${alignClass} ${styleClass} ${isBody ? 'is-body' : ''} ${
                    isSelected ? 'is-selected' : ''
                  }`}
                >
                  {block.label && (
                    <span className="wr2-block-tag">
                      {idx + 1}. {block.label}
                    </span>
                  )}
                  <span className="wr2-block-text">{block.text}</span>
                </button>
              );
            }

            return (
              <div
                key={idx}
                className={`wr2-sheet-block ${alignClass} ${styleClass} ${isBody ? 'is-body' : ''}`}
              >
                {mode === 'template' ? renderHighlightedText(block.text) : block.text}
              </div>
            );
          })}

          {renderStructuredTable(table)}
        </div>
      </div>

      {/* Blueprint Interactive Inspector Footer */}
      {mode === 'blueprint' && activeBlock && (
        <div className="wr2-blueprint-inspector">
          <div className="wr2-blueprint-top">
            <div>
              <span className="wr2-mono wr2-blueprint-num">
                Part {selectedIdx + 1} of {blocks.length}
              </span>
              <h4 className="wr2-blueprint-title">{activeBlock.label || `Part ${selectedIdx + 1}`}</h4>
            </div>
            <span className="wr2-blueprint-rule">{getAlignmentDescription(activeBlock)}</span>
          </div>
          <p className="wr2-blueprint-copy">{activeBlock.text}</p>
          <div className="wr2-blueprint-nav">
            <button
              type="button"
              className="wr2-ctrl-btn"
              disabled={selectedIdx === 0}
              onClick={() => setSelectedIdx((i) => Math.max(0, i - 1))}
            >
              Prev Part
            </button>
            <button
              type="button"
              className="wr2-ctrl-btn"
              disabled={selectedIdx === blocks.length - 1}
              onClick={() => setSelectedIdx((i) => Math.min(blocks.length - 1, i + 1))}
            >
              Next Part
            </button>
          </div>
        </div>
      )}
    </div>
  );
}


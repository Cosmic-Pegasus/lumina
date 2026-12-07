import React, { useState } from 'react';
import { getLinesForRange, parseLineRange } from '../normalizeEnglishV2';

function normalizeStr(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function lineMatchesQuote(lineText, quote) {
  if (!quote || !lineText) return false;
  const cleanLine = normalizeStr(lineText);
  const cleanQuote = normalizeStr(quote);
  if (!cleanLine || cleanLine.length < 4) return false;
  return cleanQuote.includes(cleanLine);
}

export default function PoetryVerse({
  poetryText,
  walkthrough = [],
  lineRange,
  highlightQuote,
  showFilters = false,
  compact = false,
}) {
  const [selectedBlock, setSelectedBlock] = useState('all');

  if (!poetryText?.applicable || !Array.isArray(poetryText.lines) || poetryText.lines.length === 0) {
    return null;
  }

  const activeRange =
    lineRange ||
    (selectedBlock !== 'all'
      ? walkthrough.find((w) => w.scene_id === selectedBlock)?.line_range
      : null);

  const visibleLines = activeRange
    ? getLinesForRange(poetryText, activeRange)
    : poetryText.lines;

  // Compute start line numbers of each thought block for peaceful stanza spacing
  const blockStarts = new Set(
    walkthrough
      .map((w) => parseLineRange(w.line_range)?.start)
      .filter((n) => typeof n === 'number' && n > 1)
  );

  return (
    <div className={`ev2-verse-wrap ${compact ? 'is-compact' : ''}`}>
      {(showFilters || lineRange) && (
        <div className="ev2-verse-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span className="ev2-cell-label" style={{ color: 'var(--accent)' }}>
              {lineRange ? `Original Poem · ${lineRange}` : `Complete Poem · ${poetryText.total_lines || visibleLines.length} Lines`}
            </span>
          </div>

          {showFilters && walkthrough.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              <button
                type="button"
                onClick={() => setSelectedBlock('all')}
                className={`ev2-layer-pill ${selectedBlock === 'all' ? 'is-active' : ''}`}
                style={{ height: 28, fontSize: 12 }}
              >
                All ({poetryText.lines.length})
              </button>
              {walkthrough.map((w) => (
                <button
                  key={w.scene_id}
                  type="button"
                  onClick={() => setSelectedBlock(w.scene_id)}
                  className={`ev2-layer-pill ${selectedBlock === w.scene_id ? 'is-active' : ''}`}
                  style={{ height: 28, fontSize: 12 }}
                  title={w.title}
                >
                  {w.scene_id} · {w.line_range}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="ev2-verse-body" role="region" aria-label="Poem text">
        {visibleLines.map((line, idx) => {
          const isBlockBreak = !activeRange && idx > 0 && blockStarts.has(line.line_no);
          const isHighlighted = lineMatchesQuote(line.text, highlightQuote);
          return (
            <div
              key={line.line_no}
              className={`ev2-verse-line ${isBlockBreak ? 'has-break' : ''} ${isHighlighted ? 'is-spotlight' : ''}`}
            >
              <span className="ev2-verse-num ev2-mono">
                {line.line_no}
              </span>
              <span className="ev2-verse-text">{line.text}</span>
            </div>
          );
        })}
      </div>

      {showFilters && poetryText.block_warning && (
        <div className="ev2-verse-note">
          {poetryText.block_warning}
        </div>
      )}
    </div>
  );
}


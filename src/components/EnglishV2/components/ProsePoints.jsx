import React from 'react';

const ABBR_PLACEHOLDER = '__EV2_DOT__';
const PROTECT_ABBR = /\b(Mr|Mrs|Ms|Dr|Prof|St|Sr|Jr|U\.S|e\.g|i\.e|vs|etc|a\.m|p\.m|No|Fig)\./gi;

function splitIntoPoints(rawText) {
  if (Array.isArray(rawText)) {
    return rawText.map((x) => String(x || '').trim()).filter(Boolean);
  }

  const text = String(rawText || '').trim();
  if (!text) return [];

  // Prefer explicit newline-separated points when provided
  if (text.includes('\n')) {
    const lines = text
      .split(/\n+/)
      .map((line) => line.replace(/^[-•*]\s+/, '').trim())
      .filter(Boolean);
    if (lines.length > 0) return lines;
  }

  // Otherwise split on sentence boundaries outside quotes and common abbreviations
  const masked = text
    .replace(PROTECT_ABBR, (m) => m.slice(0, -1) + ABBR_PLACEHOLDER)
    .replace(/\b([A-Z])\./g, `$1${ABBR_PLACEHOLDER}`);

  const points = [];
  let buf = '';
  let inDouble = false;
  let inCurly = false;

  for (let i = 0; i < masked.length; i += 1) {
    const ch = masked[i];
    buf += ch;

    if (ch === '"') inDouble = !inDouble;
    else if (ch === '“') inCurly = true;
    else if (ch === '”') inCurly = false;

    const isEndPunct = ch === '.' || ch === '!' || ch === '?';
    if (isEndPunct && !inDouble && !inCurly) {
      const next = masked[i + 1];
      if (!next || /\s/.test(next)) {
        const clean = buf.replaceAll(ABBR_PLACEHOLDER, '.').trim();
        if (clean) points.push(clean);
        buf = '';
      }
    }
  }

  const tail = buf.replaceAll(ABBR_PLACEHOLDER, '.').trim();
  if (tail) points.push(tail);

  return points.length > 0 ? points : [text];
}

export default function ProsePoints({
  text,
  className = '',
  style,
  preserveBlocks = false,
  minPointsForBullets = 2,
}) {
  if (!text) return null;

  if (preserveBlocks) {
    const blocks = String(text)
      .split(/\n{2,}/)
      .map((b) => b.trim())
      .filter(Boolean);
    if (blocks.length > 1) {
      return (
        <div className={className} style={{ display: 'flex', flexDirection: 'column', gap: 10, ...style }}>
          {blocks.map((block, i) => (
            <p key={i} style={{ margin: 0, whiteSpace: 'pre-line' }}>
              {block}
            </p>
          ))}
        </div>
      );
    }
  }

  const points = splitIntoPoints(text);

  if (points.length < minPointsForBullets) {
    return (
      <p className={className} style={{ margin: 0, ...style }}>
        {points[0]}
      </p>
    );
  }

  return (
    <ul className={`ev2-bullets ${className}`.trim()} style={style}>
      {points.map((pt, idx) => (
        <li key={idx}>{pt}</li>
      ))}
    </ul>
  );
}


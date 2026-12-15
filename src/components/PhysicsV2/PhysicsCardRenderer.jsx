import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  BookmarkCheck,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  EyeOff,
  FileCheck2,
  GitCompare,
  Layers,
  Lightbulb,
  PenTool,
  Sparkles,
  Target,
} from 'lucide-react';
import LatexText, { SafeBlockMath, SafeInlineMath } from '../LatexText';
import PhysicsGraphPlot from './PhysicsGraphPlot';
import PhysicsExampleDiagram from './PhysicsExampleDiagram';
import PhysicsVisual, { isDiagramId, hasPhysicsVisual } from './PhysicsVisual';

/**
 * Formats ASCII scientific notation like `10^-19`, `m_e`, `1/(4*pi*e0)`, `deg`, `uC`
 * cleanly into Unicode/LaTeX-friendly text without corrupting existing `$...$` math.
 */
function normalizeReadablePhysics(raw) {
  if (raw === null || raw === undefined) return '';
  let s = String(raw).trim();
  if (!s) return '';

  // Split by existing $...$ or $$...$$ blocks so we only clean plain prose outside explicit math
  const parts = s.split(/(\$\$[\s\S]*?\$\$|\$[^$]*?\$)/g);
  return parts
    .map((part, idx) => {
      if (idx % 2 === 1) return part; // keep explicit $...$ untouched
      let t = part;
      // Avoid merging hyphenated English words like "concave-up 1/r^2" into delimitMath math runs
      t = t.replace(/\bconcave-up\b/gi, 'concave up');
      t = t.replace(/\bconcave-down\b/gi, 'concave down');
      // Convert plain ASCII powers (e.g. 10^-6, cm^2, s^-2, m^-2) outside explicit math
      const supMap = {
        '0': '⁰',
        '1': '¹',
        '2': '²',
        '3': '³',
        '4': '⁴',
        '5': '⁵',
        '6': '⁶',
        '7': '⁷',
        '8': '⁸',
        '9': '⁹',
        '-': '⁻',
        '+': '⁺',
      };
      const toSup = (exp) =>
        exp
          .split('')
          .map((ch) => supMap[ch] || ch)
          .join('');
      if (!/\\/.test(t)) {
        t = t.replace(/([A-Za-z0-9)])\^(-?\d+)/g, (_, base, exp) => `${base}${toSup(exp)}`);
        t = t.replace(/\buC\b/g, 'µC');
        t = t.replace(/\be0\b/g, 'ε₀');
        t = t.replace(/\bsigma\b/g, 'σ');
        t = t.replace(/\blambda\b/g, 'λ');
        t = t.replace(/\b(\d+)\s*deg\b/gi, '$1°');
        t = t.replace(/\bsqrt\((\d+)\)/g, '√$1');
        t = t.replace(/\s+x\s+10/g, ' × 10');
      }
      return t;
    })
    .join('');
}

/**
 * Splits a multi-sentence paragraph or semicolon list into short scannable points
 * while NEVER breaking inside `$...$` KaTeX expressions or decimal numbers (`1.6`, `Ex 1.23`).
 */
export function splitIntoShortPoints(raw) {
  if (!raw) return [];
  const text = String(raw).trim();
  if (!text) return [];

  // First respect explicit newlines
  const rawLines = text
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);

  const out = [];
  for (const line of rawLines) {
    // Walk char by char respecting $...$ and (...) / {...} depth
    let mathDepth = false;
    let braceDepth = 0;
    let current = '';

    const pushChunk = (chunk) => {
      const c = chunk.trim().replace(/^•\s*/, '');
      if (c) out.push(c);
    };

    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      const next = line[i + 1] || '';
      const next2 = line[i + 2] || '';
      const prev = i > 0 ? line[i - 1] : '';

      if (ch === '$' && prev !== '\\') {
        mathDepth = !mathDepth;
      } else if (!mathDepth) {
        if (ch === '{' || ch === '(') braceDepth++;
        else if ((ch === '}' || ch === ')') && braceDepth > 0) braceDepth--;
      }

      // Check inline sub-part breaks like ` (a) `, ` (b) `, ` (c) ` outside math/braces
      if (
        !mathDepth &&
        braceDepth === 0 &&
        ch === ' ' &&
        next === '(' &&
        /[a-d]|i{1,3}|iv/i.test(next2) &&
        line[i + 3] === ')'
      ) {
        pushChunk(current);
        current = '';
        continue;
      }

      current += ch;

      if (!mathDepth && braceDepth === 0) {
        // Semicolon separator in prose
        if (ch === ';' && next === ' ') {
          pushChunk(current.slice(0, -1));
          current = '';
          i++; // skip space
          continue;
        }

        // Sentence period followed by space & capital letter or opening parens/math
        if (
          (ch === '.' || ch === '?') &&
          next === ' ' &&
          /[A-Z($0-9]/.test(next2) &&
          !/\d/.test(prev) // don't split 1.6 or Sec 1. or Points #6 (p. 41)
        ) {
          const tail = current.slice(-5).toLowerCase();
          const isAbbr =
            tail.endsWith('sec.') ||
            tail.endsWith('fig.') ||
            tail.endsWith('e.g.') ||
            tail.endsWith('i.e.') ||
            tail.endsWith(' vs.') ||
            tail.endsWith('(p.');
          if (!isAbbr) {
            pushChunk(current);
            current = '';
            i++; // skip space
          }
        }
      }
    }
    pushChunk(current);
  }

  return out;
}

export function SmartPhysicsText({ text, className = '' }) {
  if (!text) return null;
  const trimmed = String(text).trim();
  if (trimmed.startsWith('\\text{') && !trimmed.includes('$')) {
    return (
      <span className={className}>
        <SafeInlineMath math={trimmed} />
      </span>
    );
  }
  const cleaned = normalizeReadablePhysics(trimmed);
  if (cleaned.includes('\n')) {
    const lines = cleaned.split('\n').filter(Boolean);
    return (
      <div className={`space-y-1.5 ${className}`}>
        {lines.map((line, idx) => (
          <div key={idx}>
            <LatexText text={line.trim()} />
          </div>
        ))}
      </div>
    );
  }
  return <LatexText text={cleaned} className={className} />;
}

/**
 * Renders long explanatory paragraphs as calm, breathable short bullet points
 * so students are never hit with a wall of text.
 */
export function ScannablePhysicsPoints({ text, className = '', alwaysBullets = false }) {
  if (!text) return null;
  const points = splitIntoShortPoints(text);

  if (points.length <= 1 && !alwaysBullets) {
    return (
      <div className={`text-sm sm:text-[15px] leading-relaxed ${className}`}>
        <SmartPhysicsText text={points[0] || text} />
      </div>
    );
  }

  return (
    <ul className={`space-y-2 text-sm sm:text-[15px] leading-relaxed ${className}`}>
      {points.map((pt, idx) => (
        <li key={idx} className="flex items-start gap-2.5">
          <span
            className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0 mt-[9px]"
            aria-hidden="true"
          />
          <span className="min-w-0 flex-1">
            <SmartPhysicsText text={pt} />
          </span>
        </li>
      ))}
    </ul>
  );
}

/**
 * Shows ONLY diagram visuals (-FIG / -EX) matching visualRefs, one figure at a time with
 * calm switcher chips when multiple figures exist so cards never turn into tall visual dumps.
 */
export function VisualStrip({ visualRefs, className = '' }) {
  const figIds = (Array.isArray(visualRefs) ? visualRefs : []).filter(
    (id) => isDiagramId(id) && hasPhysicsVisual(id)
  );
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    setIdx(0);
  }, [figIds.join(',')]);

  if (figIds.length === 0) return null;
  const activeId = figIds[Math.min(idx, figIds.length - 1)];

  return (
    <div className={`space-y-2.5 ${className}`.trim()}>
      {figIds.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-[var(--faint)] mr-1">Figure:</span>
          {figIds.map((id, i) => (
            <button
              key={id}
              type="button"
              onClick={() => setIdx(i)}
              className={`pv2-mono text-[11px] px-2.5 py-1 rounded-md border cursor-pointer transition-colors ${
                i === idx
                  ? 'bg-[var(--accent-soft)] border-[var(--accent-line)] text-[var(--accent)] font-semibold'
                  : 'bg-[var(--ground)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              {id.replace(/^PHY\d+-CH\d+-/, '')}
            </button>
          ))}
        </div>
      )}
      <PhysicsVisual id={activeId} />
    </div>
  );
}

export function ResourcePeekBar({
  formulaIds,
  visualRefs,
  exampleId,
  onOpenFormula,
  onOpenDiagram,
  onOpenExample,
}) {
  const fList = Array.isArray(formulaIds) ? formulaIds : [];
  const vList = Array.isArray(visualRefs) ? visualRefs : [];
  if (fList.length === 0 && vList.length === 0 && !exampleId) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[var(--rule)]">
      <span className="text-xs font-medium text-[var(--faint)] mr-1">Quick Peek:</span>
      {fList.map((fid) => (
        <button
          key={fid}
          type="button"
          onClick={() => onOpenFormula?.(fid)}
          className="pv2-formula-chip"
        >
          <span>Formula {fid}</span>
        </button>
      ))}
      {vList.map((vid) => (
        <button
          key={vid}
          type="button"
          onClick={() => onOpenDiagram?.(vid)}
          className="pv2-ctrl-btn !h-[27px] !px-2.5 !text-[12px] !rounded-lg"
        >
          <Compass size={12} className="text-[var(--accent)]" />
          <span>{vid.includes('-GRF') ? `Graph ${vid.slice(-5)}` : `Diagram ${vid.slice(-5)}`}</span>
        </button>
      ))}
      {exampleId && (
        <button
          type="button"
          onClick={() => onOpenExample?.(exampleId)}
          className="pv2-ctrl-btn !h-[27px] !px-2.5 !text-[12px] !rounded-lg"
        >
          <FileCheck2 size={12} className="text-[var(--positive)]" />
          <span>Example {exampleId}</span>
        </button>
      )}
    </div>
  );
}

/**
 * Reusable Math & Constants Reference View (used both in L1 Survival Strip card
 * and in the global "Constants & Math" quick-help modal across L1/L2/L3 & Practice).
 */
export function MathAndConstantsView({ strip = {} }) {
  const [tab, setTab] = useState('constants');

  const tabs = [
    { id: 'constants', label: 'Constants', count: (strip.constants || []).length },
    { id: 'prefixes', label: 'SI Prefixes', count: (strip.prefixes || []).length },
    { id: 'trig', label: 'Trig & Sign Rules', count: (strip.trig_and_sign_triggers || []).length },
  ].filter((t) => t.count > 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
              tab === t.id
                ? 'bg-[var(--accent-soft)] border-[var(--accent-line)] text-[var(--accent)]'
                : 'bg-[var(--raised)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            {t.label} ({t.count})
          </button>
        ))}
      </div>

      {tab === 'constants' && (
        <div className="space-y-2.5">
          {(strip.constants || []).map((item, idx) =>
            typeof item === 'object' ? (
              <div
                key={idx}
                className="pv2-well !py-3 !px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="pv2-mono text-xs font-semibold px-2 py-0.5 rounded bg-[var(--ground)] border border-[var(--border)] text-[var(--accent)]">
                      {normalizeReadablePhysics(item.symbol)}
                    </span>
                    <span className="text-sm font-semibold text-[var(--ink)]">
                      {normalizeReadablePhysics(item.value)}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--muted)] mt-1">{item.meaning}</p>
                </div>
              </div>
            ) : (
              <div key={idx} className="pv2-well !py-3 !px-4 text-sm text-[var(--ink)]">
                <SafeInlineMath math={item} />
              </div>
            )
          )}
        </div>
      )}

      {tab === 'prefixes' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {(strip.prefixes || []).map((item, idx) =>
            typeof item === 'object' ? (
              <div key={idx} className="pv2-well !py-3 !px-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[var(--ink)]">{item.prefix}</span>
                  <span className="pv2-mono text-xs font-semibold px-2 py-0.5 rounded bg-[var(--accent-soft)] border border-[var(--accent-line)] text-[var(--accent)]">
                    {normalizeReadablePhysics(item.factor)}
                  </span>
                </div>
                {item.quick_use && (
                  <p className="text-xs text-[var(--muted)] leading-relaxed">
                    {normalizeReadablePhysics(item.quick_use)}
                  </p>
                )}
              </div>
            ) : (
              <div key={idx} className="pv2-well !py-3 !px-4 text-sm text-[var(--ink)]">
                <SafeInlineMath math={item} />
              </div>
            )
          )}
        </div>
      )}

      {tab === 'trig' && (
        <ul className="space-y-2.5">
          {(strip.trig_and_sign_triggers || []).map((item, idx) => (
            <li
              key={idx}
              className="pv2-well !py-3 !px-4 flex items-start gap-2.5 text-sm text-[var(--ink)]"
            >
              <span className="pv2-mono text-xs font-semibold text-[var(--accent)] mt-0.5 shrink-0">
                {idx + 1}.
              </span>
              <div className="min-w-0 flex-1">
                <ScannablePhysicsPoints text={item} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* 1. Unit & Math Survival Strip Card */
function SurvivalStripCard({ card }) {
  return (
    <div className="space-y-5">
      <div>
        <span className="text-xs font-medium text-[var(--accent)]">30-Second Warmup</span>
        <h2 className="pv2-serif text-2xl sm:text-[26px] text-[var(--ink)] mt-1">{card.title}</h2>
        <p className="text-sm text-[var(--muted)] mt-1">{card.subtitle}</p>
      </div>

      <MathAndConstantsView strip={card.strip || {}} />
    </div>
  );
}

/* 2. Question Decoder (Interactive Cue -> Short Action Bullets + Mini Example) */
function GivenFinderCard({ card, onOpenFormula, onOpenExample }) {
  const cues = card.cues || [];
  const [selectedIdx, setSelectedIdx] = useState(0);
  const active = cues[selectedIdx] || cues[0];

  return (
    <div className="space-y-5">
      <div>
        <span className="text-xs font-medium text-[var(--accent)]">Question Decoder</span>
        <h2 className="pv2-serif text-2xl sm:text-[26px] text-[var(--ink)] mt-1">{card.title}</h2>
        <p className="text-sm text-[var(--muted)] mt-1">{card.subtitle}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {cues.map((cue, idx) => (
          <button
            key={cue.id || idx}
            type="button"
            onClick={() => setSelectedIdx(idx)}
            className={`px-3 py-2 rounded-xl text-xs font-medium border text-left transition-colors cursor-pointer ${
              selectedIdx === idx
                ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] font-semibold'
                : 'bg-[var(--raised)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            Cue #{idx + 1}
          </button>
        ))}
      </div>

      {active && (
        <motion.div
          key={selectedIdx}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="pv2-well space-y-3.5"
        >
          <div>
            <div className="text-xs font-semibold text-[var(--accent)] mb-1">
              When the Question Says:
            </div>
            <ScannablePhysicsPoints
              text={active.when_question_says || active.keyword_cue}
              className="text-[var(--muted)]"
            />
          </div>

          <div className="pt-2.5 border-t border-[var(--rule)]">
            <div className="text-xs font-semibold text-[var(--positive)] mb-1.5">
              First-Move Checklist:
            </div>
            <ScannablePhysicsPoints
              text={active.what_to_do || active.extract_variable_or_action}
              className="text-[var(--ink)]"
              alwaysBullets
            />
          </div>

          {active.mini_example && (
            <div className="rounded-xl border border-[var(--accent-line)] bg-[var(--accent-soft)] p-3.5 text-sm text-[var(--ink)] space-y-1">
              <div className="text-xs font-semibold text-[var(--accent)]">Quick Number Check</div>
              <ScannablePhysicsPoints text={active.mini_example} />
            </div>
          )}

          <ResourcePeekBar
            formulaIds={active.formula_ids}
            exampleId={active.linked_example_id}
            onOpenFormula={onOpenFormula}
            onOpenExample={onOpenExample}
          />
        </motion.div>
      )}
    </div>
  );
}

/* 3. Concept Card (Short intuition bullets first; formal CBSE definition expands cleanly on click) */
function ConceptCard({ card, onOpenFormula, onOpenDiagram }) {
  const c = card.concept || {};
  const intuition = c.simple_explanation || c.physical_picture;
  const law = c.cbse_exam_definition || c.cbse_law_statement;
  const [showFormalLaw, setShowFormalLaw] = useState(false);

  useEffect(() => {
    setShowFormalLaw(false);
  }, [card.id]);

  return (
    <div className="space-y-5">
      <div>
        <span className="text-xs font-medium text-[var(--accent)]">{card.subtitle}</span>
        <h2 className="pv2-serif text-2xl sm:text-[26px] text-[var(--ink)] mt-1">{c.heading}</h2>
      </div>

      {intuition && (
        <div className="pv2-well space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--accent)]">
            <Lightbulb size={14} />
            <span>Key Ideas (Short Points)</span>
          </div>
          <ScannablePhysicsPoints text={intuition} className="text-[var(--ink)]" alwaysBullets />
        </div>
      )}

      <VisualStrip visualRefs={c.visual_refs} />

      {law && (
        <div className="rounded-xl border border-[var(--accent-line)] bg-[var(--accent-soft)] overflow-hidden">
          <button
            type="button"
            onClick={() => setShowFormalLaw((v) => !v)}
            className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--accent)]">
              <BookmarkCheck size={14} />
              <span>Exact CBSE Exam Law / Definition (Tap to {showFormalLaw ? 'Hide' : 'Read'})</span>
            </span>
            <ChevronDown
              size={15}
              className={`text-[var(--accent)] transition-transform ${showFormalLaw ? 'rotate-180' : ''}`}
            />
          </button>
          {showFormalLaw && (
            <div className="px-4 pb-4 pt-1 border-t border-[var(--accent-line)] text-[var(--ink)]">
              <ScannablePhysicsPoints text={law} />
            </div>
          )}
        </div>
      )}

      <ResourcePeekBar
        formulaIds={c.formula_ids}
        visualRefs={c.visual_refs}
        onOpenFormula={onOpenFormula}
        onOpenDiagram={onOpenDiagram}
      />
    </div>
  );
}

/* 4. Interactive Formula Flipbook Deck */
function FormulaDeckCard({ card, onOpenExample }) {
  const formulas = card.formulas || [];
  const [index, setIndex] = useState(0);
  const current = formulas[index] || formulas[0];

  useEffect(() => {
    setIndex(0);
  }, [card.id]);

  if (!current) return null;

  const mainLatex = current.exam_formula_latex || current.formula_latex;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="text-xs font-medium text-[var(--accent)]">One Formula at a Time</span>
          <h2 className="pv2-serif text-2xl sm:text-[26px] text-[var(--ink)] mt-1">
            {current.title || card.title}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          {current.priority && (
            <span className="text-[11px] font-semibold px-2 py-1 rounded bg-[var(--accent-soft)] border border-[var(--accent-line)] text-[var(--accent)]">
              {current.priority}
            </span>
          )}
          <div className="pv2-mono text-xs px-3 py-1 rounded-lg bg-[var(--raised)] border border-[var(--border)] text-[var(--accent)]">
            {current.id} · {index + 1}/{formulas.length}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {formulas.map((f, idx) => (
          <button
            key={f.id || idx}
            type="button"
            onClick={() => setIndex(idx)}
            className={`pv2-mono text-[11px] px-2.5 py-1 rounded-md border cursor-pointer transition-colors ${
              idx === index
                ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                : 'bg-[var(--ground)] border-[var(--border)] text-[var(--faint)] hover:text-[var(--ink)]'
            }`}
          >
            {f.id || `F${idx + 1}`}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current.id || index}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
          transition={{ duration: 0.18 }}
          className="space-y-4"
        >
          <div className="pv2-math-box text-center py-5">
            <SafeBlockMath math={mainLatex} />
          </div>

          {current.formal_board_form?.formula_latex && (
            <div className="pv2-well space-y-2">
              <div className="text-xs font-semibold text-[var(--accent)]">
                {current.formal_board_form.label || 'Formal Board Extension'}
              </div>
              <div className="pv2-math-box">
                <SafeBlockMath math={current.formal_board_form.formula_latex} />
              </div>
              {current.formal_board_form.when_required && (
                <ScannablePhysicsPoints
                  text={current.formal_board_form.when_required}
                  className="text-[var(--muted)] !text-xs"
                />
              )}
            </div>
          )}

          {Array.isArray(current.symbols_table) && current.symbols_table.length > 0 ? (
            <div className="pv2-well space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--faint)]">Symbols & SI Units</span>
                {current.scalar_vector && (
                  <span className="font-medium text-[var(--accent)]">{current.scalar_vector}</span>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {current.symbols_table.map((row, rIdx) => (
                  <div
                    key={rIdx}
                    className="rounded-lg bg-[var(--ground)] border border-[var(--border)] px-3 py-2 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[var(--accent)] font-semibold shrink-0">
                        <SafeInlineMath math={row.sym} />
                      </span>
                      <span className="text-[var(--ink)] truncate">{row.means}</span>
                    </div>
                    <span className="pv2-mono text-[11px] text-[var(--muted)] shrink-0">
                      {normalizeReadablePhysics(row.unit)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            current.symbols_and_units && (
              <div className="pv2-well space-y-1">
                <div className="text-xs font-semibold text-[var(--faint)]">Symbols & SI Units</div>
                <ScannablePhysicsPoints text={current.symbols_and_units} />
              </div>
            )
          )}

          {current.when_to_use && (
            <div className="pv2-well space-y-1.5">
              <div className="text-xs font-semibold text-[var(--faint)]">When to Use</div>
              <ScannablePhysicsPoints text={current.when_to_use} />
            </div>
          )}

          {current.sign_rule && (
            <div className="rounded-xl border border-[var(--accent-line)] bg-[var(--accent-soft)] px-4 py-3 text-sm text-[var(--ink)] space-y-1">
              <div className="text-xs font-semibold text-[var(--accent)]">Sign Rule</div>
              <ScannablePhysicsPoints text={current.sign_rule} />
            </div>
          )}

          {current.example_ref?.type === 'inline' && (
            <div className="rounded-xl border border-[var(--positive-line)] bg-[var(--positive-bg)] p-3.5 space-y-1 text-sm">
              <div className="text-xs font-semibold text-[var(--positive)]">Quick Proof</div>
              <ScannablePhysicsPoints text={current.example_ref.prompt} />
              <ScannablePhysicsPoints text={current.example_ref.solution_line} className="font-medium" />
            </div>
          )}

          {current.example_ref?.type === 'linked' && current.example_ref.linked_example_id && (
            <ResourcePeekBar
              exampleId={current.example_ref.linked_example_id}
              onOpenExample={onOpenExample}
            />
          )}
        </motion.div>
      </AnimatePresence>

      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          disabled={index === 0}
          className="pv2-secondary-btn !h-9 !px-3 !text-xs"
        >
          <ChevronLeft size={14} />
          <span>Previous Formula</span>
        </button>
        <button
          type="button"
          onClick={() => setIndex((i) => Math.min(formulas.length - 1, i + 1))}
          disabled={index === formulas.length - 1}
          className="pv2-secondary-btn !h-9 !px-3 !text-xs"
        >
          <span>Next Formula</span>
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}

/* 5. Guided Step-by-Step Derivation */
function DerivationCard({ card, onOpenDiagram }) {
  const d = card.derivation || {};
  const steps = d.steps || [];
  const [revealedCount, setRevealedCount] = useState(1);

  useEffect(() => {
    setRevealedCount(1);
  }, [card.id]);

  const allShown = revealedCount >= steps.length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <span className="text-xs font-medium text-[var(--accent)]">
            {d.pyq_freq ? `${d.pyq_freq} · ` : ''}
            {d.cbse_marks || 3} Marks Derivation
          </span>
          <h2 className="pv2-serif text-2xl sm:text-[26px] text-[var(--ink)] mt-1">{d.title}</h2>
        </div>
        {steps.length > 1 && (
          <button
            type="button"
            onClick={() => setRevealedCount(allShown ? 1 : steps.length)}
            className="pv2-ctrl-btn"
          >
            {allShown ? <EyeOff size={13} /> : <Eye size={13} />}
            <span>{allShown ? 'Focus 1 Step' : 'Reveal All Steps'}</span>
          </button>
        )}
      </div>

      {d.first_move_anchor && (
        <div className="rounded-xl border border-[var(--accent-line)] bg-[var(--accent-soft)] p-4 space-y-1">
          <div className="text-xs font-semibold text-[var(--accent)]">First Move</div>
          <ScannablePhysicsPoints text={d.first_move_anchor} />
        </div>
      )}

      {Array.isArray(d.diagram_checklist) && d.diagram_checklist.length > 0 && (
        <div className="pv2-well space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
            <Compass size={13} />
            <span>Diagram Marks Checklist</span>
          </div>
          <ul className="space-y-1.5 text-sm text-[var(--ink)]">
            {d.diagram_checklist.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 size={14} className="text-[var(--positive)] shrink-0 mt-1" />
                <span><SmartPhysicsText text={item} /></span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {Array.isArray(d.assumptions) && d.assumptions.length > 0 && (
        <div className="pv2-well space-y-1.5">
          <div className="text-xs font-semibold text-[var(--faint)]">Setup Assumptions</div>
          <ul className="space-y-1 text-sm text-[var(--muted)]">
            {d.assumptions.map((a, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--faint)] mt-[9px] shrink-0" />
                <span><SmartPhysicsText text={a} /></span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <VisualStrip visualRefs={d.visual_refs} />

      <div className="space-y-3">
        {steps.slice(0, revealedCount).map((s, idx) => {
          const stepMath = s.board_exam_step_latex || s.math_latex;
          const stepWhy = s.why_this_step || s.plain_english_move;
          const hasInlineStepVisual =
            s.step_visual_ref && isDiagramId(s.step_visual_ref) && hasPhysicsVisual(s.step_visual_ref);

          return (
            <motion.div
              key={s.step_no || idx}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="pv2-well space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="pv2-mono text-xs font-semibold text-[var(--accent)]">
                  Step {s.step_no || idx + 1} of {steps.length}
                </span>
                <div className="flex items-center gap-2">
                  {s.step_visual_ref && (
                    <button
                      type="button"
                      onClick={() => onOpenDiagram?.(s.step_visual_ref)}
                      className="text-[11px] font-medium text-[var(--accent)] hover:underline cursor-pointer"
                    >
                      {isDiagramId(s.step_visual_ref)
                        ? `Diagram ${s.step_visual_ref.slice(-5)}`
                        : `Graph ${s.step_visual_ref.slice(-5)}`}
                    </button>
                  )}
                  {s.cbse_marks != null && (
                    <span className="pv2-mono text-[11px] px-2 py-0.5 rounded bg-[var(--ground)] border border-[var(--border)] text-[var(--muted)]">
                      +{s.cbse_marks}M
                    </span>
                  )}
                </div>
              </div>
              {stepWhy && <ScannablePhysicsPoints text={stepWhy} />}
              {stepMath && (
                <div className="pv2-math-box">
                  <SafeBlockMath math={stepMath} />
                </div>
              )}
              {hasInlineStepVisual && idx === 0 && (
                <PhysicsVisual id={s.step_visual_ref} className="mt-1" />
              )}
              {s.dont_miss_note && (
                <div className="text-xs text-[var(--accent)] bg-[var(--accent-soft)] border border-[var(--accent-line)] rounded-lg px-3 py-2">
                  <strong>Don’t Miss: </strong>
                  <SmartPhysicsText text={s.dont_miss_note} />
                </div>
              )}
            </motion.div>
          );
        })}

        {!allShown && (
          <button
            type="button"
            onClick={() => setRevealedCount((c) => Math.min(steps.length, c + 1))}
            className="pv2-secondary-btn w-full"
          >
            <span>Show Step {revealedCount + 1} of {steps.length}</span>
            <ArrowRight size={14} />
          </button>
        )}
      </div>

      {allShown && d.final_box && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-[var(--positive-line)] bg-[var(--positive-bg)] p-4 space-y-2"
        >
          <div className="text-xs font-semibold text-[var(--positive)]">Final Exam Result Box</div>
          <SafeBlockMath math={d.final_box.formula_latex} />
          <div className="space-y-1 text-xs text-[var(--ink)] pt-1">
            {d.final_box.si_unit && (
              <div>
                <strong>SI Unit:</strong> <SmartPhysicsText text={d.final_box.si_unit} />
              </div>
            )}
            {d.final_box.direction_or_condition && (
              <ScannablePhysicsPoints text={d.final_box.direction_or_condition} className="!text-xs" />
            )}
          </div>
        </motion.div>
      )}

      {allShown && d.where_marks_drop && (
        <div className="rounded-xl border border-[var(--negative-line)] bg-[var(--negative-bg)] px-4 py-3 text-sm text-[var(--ink)] flex items-start gap-2.5">
          <AlertTriangle size={16} className="text-[var(--negative)] shrink-0 mt-0.5" />
          <div className="min-w-0 flex-1 space-y-1">
            <div className="text-xs font-semibold text-[var(--negative)]">Where Marks Drop</div>
            <ScannablePhysicsPoints text={d.where_marks_drop} />
          </div>
        </div>
      )}

      <ResourcePeekBar visualRefs={d.visual_refs} onOpenDiagram={onOpenDiagram} />
    </div>
  );
}

/* 6. Graph Card (Compact 2-tab insights below chart so nothing feels dense) */
function GraphCard({ card }) {
  const g = card.graph || {};
  const [infoTab, setInfoTab] = useState('takeaways');

  useEffect(() => {
    setInfoTab('takeaways');
  }, [card.id]);

  const slope = g.slope_represents || g.slope_meaning;
  const areaOrIntercept = g.area_or_intercept_represents || g.intercept_or_area_meaning;

  return (
    <div className="space-y-5">
      <div>
        <span className="text-xs font-medium text-[var(--accent)]">{card.subtitle}</span>
        <h2 className="pv2-serif text-2xl sm:text-[26px] text-[var(--ink)] mt-1">{g.title}</h2>
      </div>

      <PhysicsGraphPlot graph={g} />

      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setInfoTab('takeaways')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
              infoTab === 'takeaways'
                ? 'bg-[var(--accent-soft)] border-[var(--accent-line)] text-[var(--accent)]'
                : 'bg-[var(--raised)] border-[var(--border)] text-[var(--muted)]'
            }`}
          >
            Exam Takeaways & Shape
          </button>
          <button
            type="button"
            onClick={() => setInfoTab('slope')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
              infoTab === 'slope'
                ? 'bg-[var(--accent-soft)] border-[var(--accent-line)] text-[var(--accent)]'
                : 'bg-[var(--raised)] border-[var(--border)] text-[var(--muted)]'
            }`}
          >
            Slope & Intercept
          </button>
        </div>

        {infoTab === 'takeaways' && (
          <div className="space-y-3">
            {Array.isArray(g.exam_takeaways) && g.exam_takeaways.length > 0 && (
              <div className="rounded-xl border border-[var(--positive-line)] bg-[var(--positive-bg)] p-4 space-y-2">
                <div className="text-xs font-semibold text-[var(--positive)]">Must-Remember Exam Rules</div>
                <ul className="space-y-1.5 text-sm text-[var(--ink)]">
                  {g.exam_takeaways.map((t, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 size={14} className="text-[var(--positive)] shrink-0 mt-1" />
                      <span><SmartPhysicsText text={t} /></span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {g.curvature_note && (
              <div className="pv2-well space-y-1.5">
                <div className="text-xs font-semibold text-[var(--accent)]">Shape & Curvature</div>
                <ScannablePhysicsPoints text={g.curvature_note} alwaysBullets />
              </div>
            )}
          </div>
        )}

        {infoTab === 'slope' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {slope && (
              <div className="pv2-well space-y-1.5">
                <div className="text-xs font-semibold text-[var(--faint)]">Slope Meaning</div>
                <ScannablePhysicsPoints text={slope} />
              </div>
            )}
            {areaOrIntercept && (
              <div className="pv2-well space-y-1.5">
                <div className="text-xs font-semibold text-[var(--faint)]">Intercept / Asymptote</div>
                <ScannablePhysicsPoints text={areaOrIntercept} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* 7. Worked Example */
export function WorkedExampleCard({ card, onOpenFormula, onOpenDiagram }) {
  const ex = card.example || {};
  const steps = ex.steps || [];
  const [stage, setStage] = useState(0);

  useEffect(() => {
    setStage(0);
  }, [card.id]);

  const maxStage = steps.length + 1;
  const allShown = stage >= maxStage;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <span className="text-xs font-medium text-[var(--accent)]">
            {ex.source_tag || 'Worked Example'} · {ex.cbse_marks || 2} Marks
          </span>
          <h2 className="pv2-serif text-2xl sm:text-[26px] text-[var(--ink)] mt-1">{ex.title}</h2>
        </div>
        <button
          type="button"
          onClick={() => setStage(allShown ? 0 : maxStage)}
          className="pv2-ctrl-btn"
        >
          {allShown ? <EyeOff size={13} /> : <Eye size={13} />}
          <span>{allShown ? 'Hide Solution' : 'Full Solution'}</span>
        </button>
      </div>

      <div className="pv2-well text-[var(--ink)]">
        <ScannablePhysicsPoints text={ex.problem_statement_latex} />
      </div>

      {ex.requires_diagram === true && ex.visual_mode === 'blueprint_fig' && (
        <VisualStrip visualRefs={ex.visual_refs} />
      )}

      {ex.requires_diagram === true && ex.visual_mode === 'custom_svg' && ex.example_svg_spec && (
        hasPhysicsVisual(ex.example_svg_spec.svg_id) ? (
          <PhysicsVisual id={ex.example_svg_spec.svg_id} alt={ex.example_svg_spec.title} />
        ) : (
          <PhysicsExampleDiagram spec={ex.example_svg_spec} />
        )
      )}

      {stage >= 1 && Array.isArray(ex.given_extracted) && ex.given_extracted.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="pv2-well space-y-2"
        >
          <div className="text-xs font-semibold text-[var(--accent)]">Given Data Extracted</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {ex.given_extracted.map((g, idx) => (
              <div
                key={idx}
                className="rounded-lg bg-[var(--ground)] border border-[var(--border)] px-3 py-2 text-sm text-[var(--ink)] overflow-x-auto"
              >
                {/[\\^_{}]/.test(g) && !g.includes('$') ? (
                  <SafeInlineMath math={g} />
                ) : (
                  <SmartPhysicsText text={g} />
                )}
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {steps.slice(0, Math.max(0, stage - 1)).map((s, idx) => {
        const stepMath = s.board_exam_step_latex || s.math_latex;
        const stepWhy = s.why_this_step || s.plain_english_move;
        return (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="pv2-well space-y-2"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="pv2-mono font-semibold text-[var(--accent)]">
                Step {s.step_no || idx + 1}
              </span>
              {s.cbse_marks != null && (
                <span className="pv2-mono text-[var(--muted)]">+{s.cbse_marks}M</span>
              )}
            </div>
            {stepWhy && <ScannablePhysicsPoints text={stepWhy} />}
            {stepMath && (
              <div className="pv2-math-box">
                <SafeBlockMath math={stepMath} />
              </div>
            )}
          </motion.div>
        );
      })}

      {!allShown && (
        <button
          type="button"
          onClick={() => setStage((s) => Math.min(maxStage, s + 1))}
          className="pv2-secondary-btn w-full"
        >
          <span>
            {stage === 0 ? 'Step 1: Check Extracted Givens' : `Step ${stage + 1}: Reveal Next Move`}
          </span>
          <ArrowRight size={14} />
        </button>
      )}

      {allShown && ex.final_answer_latex && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-[var(--positive-line)] bg-[var(--positive-bg)] p-4 space-y-1.5"
        >
          <div className="text-xs font-semibold text-[var(--positive)]">Final Verified Answer</div>
          <SafeBlockMath math={ex.final_answer_latex} />
        </motion.div>
      )}

      {allShown && ex.common_slip && (
        <div className="rounded-xl border border-[var(--negative-line)] bg-[var(--negative-bg)] px-4 py-3 text-sm text-[var(--ink)] space-y-1">
          <div className="text-xs font-semibold text-[var(--negative)]">Common Slip</div>
          <ScannablePhysicsPoints text={ex.common_slip} />
        </div>
      )}

      <ResourcePeekBar
        formulaIds={ex.formula_ids}
        visualRefs={ex.visual_refs}
        onOpenFormula={onOpenFormula}
        onOpenDiagram={onOpenDiagram}
      />
    </div>
  );
}

/* 8. Level 2: Formula Decision Tree */
function DecisionPairCard({ card, onOpenFormula }) {
  const d = card.decision || {};
  const branches = d.branches || [];
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    setActiveIdx(0);
  }, [card.id]);

  if (branches.length === 0) {
    return (
      <div className="space-y-5">
        <div>
          <span className="text-xs font-medium text-[var(--accent)]">Which Formula Fits?</span>
          <h2 className="pv2-serif text-2xl sm:text-[26px] text-[var(--ink)] mt-1">
            {d.confusable_pair}
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div className="pv2-well space-y-2 border-[var(--accent-line)]">
            <div className="text-xs font-semibold text-[var(--accent)]">Pick Formula A</div>
            <ScannablePhysicsPoints text={d.pick_a_when} />
          </div>
          <div className="pv2-well space-y-2">
            <div className="text-xs font-semibold text-[var(--positive)]">Pick Formula B</div>
            <ScannablePhysicsPoints text={d.pick_b_when} />
          </div>
        </div>
        <ResourcePeekBar formulaIds={d.formula_ids} onOpenFormula={onOpenFormula} />
      </div>
    );
  }

  const branch = branches[activeIdx] || branches[0];

  return (
    <div className="space-y-5">
      <div>
        <span className="text-xs font-medium text-[var(--accent)]">{card.subtitle}</span>
        <h2 className="pv2-serif text-2xl sm:text-[26px] text-[var(--ink)] mt-1">
          {d.situation_title}
        </h2>
        {d.context_intro && (
          <ScannablePhysicsPoints text={d.context_intro} className="text-[var(--muted)] mt-1.5" />
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {branches.map((b, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setActiveIdx(idx)}
            className={`px-3 py-2 rounded-xl text-xs font-medium border text-left transition-colors cursor-pointer ${
              activeIdx === idx
                ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] font-semibold'
                : 'bg-[var(--raised)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            {b.label}
          </button>
        ))}
      </div>

      {branch && (
        <motion.div
          key={activeIdx}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="pv2-well space-y-3"
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
            <GitCompare size={13} />
            <span>When the Question Mentions:</span>
          </div>
          <ScannablePhysicsPoints text={branch.when_question_says} />

          {branch.use_full_formula_latex && (
            <div className="pv2-math-box">
              <SafeBlockMath math={branch.use_full_formula_latex} />
            </div>
          )}

          {branch.why_this_one && (
            <div className="rounded-lg bg-[var(--positive-bg)] border border-[var(--positive-line)] px-3.5 py-2.5 space-y-1">
              <div className="text-xs font-semibold text-[var(--positive)]">Why This Applies</div>
              <ScannablePhysicsPoints text={branch.why_this_one} />
            </div>
          )}

          {branch.formula_id && (
            <ResourcePeekBar formulaIds={[branch.formula_id]} onOpenFormula={onOpenFormula} />
          )}
        </motion.div>
      )}
    </div>
  );
}

/* 9. Level 2: CBSE Give Reason Card */
function GiveReasonCard({ card, onOpenFormula }) {
  const pair = card.pair || {};
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    setRevealed(false);
  }, [card.id]);

  const simpleWhy = pair.simple_why || pair.plain_english_why;
  const points = pair.board_answer_points || pair.cbse_value_points || [];

  return (
    <div className="space-y-5">
      <div>
        <span className="text-xs font-medium text-[var(--accent)]">{card.subtitle}</span>
        <h2 className="pv2-serif text-2xl sm:text-[26px] text-[var(--ink)] mt-1">CBSE Give Reason</h2>
      </div>

      <div className="pv2-well text-[var(--ink)]">
        <ScannablePhysicsPoints text={pair.question} />
      </div>

      {!revealed ? (
        <button type="button" onClick={() => setRevealed(true)} className="pv2-primary-btn w-full">
          <Eye size={15} />
          <span>Think for 3 Seconds · Reveal CBSE Answer</span>
        </button>
      ) : (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
          {simpleWhy && (
            <div className="pv2-well space-y-1.5">
              <div className="text-xs font-semibold text-[var(--accent)]">Plain-English Key Points</div>
              <ScannablePhysicsPoints text={simpleWhy} alwaysBullets />
            </div>
          )}

          {points.length > 0 && (
            <div className="rounded-xl border border-[var(--positive-line)] bg-[var(--positive-bg)] p-4 space-y-2.5">
              <div className="text-xs font-semibold text-[var(--positive)]">Exact CBSE Value Points</div>
              <ul className="space-y-2 text-sm text-[var(--ink)]">
                {points.map((pt, idx) => {
                  const text = typeof pt === 'string' ? pt : pt.point_text;
                  const marks = typeof pt === 'object' ? pt.cbse_marks : null;
                  return (
                    <li key={idx} className="flex items-start justify-between gap-2">
                      <span className="flex items-start gap-2">
                        <CheckCircle2 size={14} className="text-[var(--positive)] shrink-0 mt-1" />
                        <span><SmartPhysicsText text={text} /></span>
                      </span>
                      {marks != null && (
                        <span className="pv2-mono text-[11px] px-2 py-0.5 rounded bg-[var(--ground)] border border-[var(--border)] text-[var(--muted)] shrink-0">
                          +{marks}M
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </motion.div>
      )}

      <ResourcePeekBar formulaIds={pair.linked_ids} onOpenFormula={onOpenFormula} />
    </div>
  );
}

/* 10. Level 2: Case-Study Blueprint */
function CaseBlueprintCard({ card, onOpenFormula, onOpenDiagram }) {
  const cs = card.blueprint || {};
  const solvedSubs = cs.solved_sub_questions || [];
  const [qIdx, setQIdx] = useState(0);
  const [showAns, setShowAns] = useState(false);

  useEffect(() => {
    setQIdx(0);
    setShowAns(false);
  }, [card.id]);

  const activeSub = solvedSubs[qIdx] || null;

  return (
    <div className="space-y-5">
      <div>
        <span className="text-xs font-medium text-[var(--accent)]">{card.subtitle}</span>
        <h2 className="pv2-serif text-2xl sm:text-[26px] text-[var(--ink)] mt-1">{cs.theme_title}</h2>
      </div>

      <div className="pv2-well space-y-1.5">
        <div className="text-xs font-semibold text-[var(--accent)]">Case Setup Facts</div>
        <ScannablePhysicsPoints text={cs.scenario_setup || cs.core_setup} alwaysBullets />
      </div>

      <VisualStrip visualRefs={cs.visual_refs} />

      {solvedSubs.length > 0 && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {solvedSubs.map((sq, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setQIdx(idx);
                  setShowAns(false);
                }}
                className={`pv2-mono text-xs px-3 py-1.5 rounded-lg border cursor-pointer transition-colors ${
                  qIdx === idx
                    ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                    : 'bg-[var(--raised)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                Q{sq.q_no || idx + 1}
              </button>
            ))}
          </div>

          {activeSub && (
            <div className="pv2-well space-y-3">
              <div className="font-medium text-[var(--ink)]">
                <ScannablePhysicsPoints text={activeSub.question} />
              </div>

              {!showAns ? (
                <button
                  type="button"
                  onClick={() => setShowAns(true)}
                  className="pv2-primary-btn !h-9 !px-4 !text-xs"
                >
                  <Eye size={13} />
                  <span>Show Board Answer & Why</span>
                </button>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-2 pt-2 border-t border-[var(--rule)]"
                >
                  <div className="rounded-lg border border-[var(--positive-line)] bg-[var(--positive-bg)] p-3 text-sm text-[var(--ink)] space-y-1">
                    <div className="text-xs font-semibold text-[var(--positive)]">Board Answer</div>
                    <ScannablePhysicsPoints text={activeSub.direct_board_answer} />
                  </div>
                  {activeSub.simple_explanation && (
                    <div className="text-xs text-[var(--muted)] space-y-1">
                      <span className="font-semibold text-[var(--accent)]">Intuition:</span>
                      <ScannablePhysicsPoints text={activeSub.simple_explanation} />
                    </div>
                  )}
                </motion.div>
              )}
            </div>
          )}
        </div>
      )}

      <ResourcePeekBar
        formulaIds={cs.linked_formula_ids}
        visualRefs={cs.visual_refs}
        onOpenFormula={onOpenFormula}
        onOpenDiagram={onOpenDiagram}
      />
    </div>
  );
}

/* 11. Level 3: Sign Convention Landmine */
function LandmineCard({ card, onOpenFormula }) {
  const lm = card.landmine || {};
  return (
    <div className="space-y-5">
      <div>
        <span className="text-xs font-medium text-[var(--negative)]">Sign Convention Landmine</span>
        <h2 className="pv2-serif text-2xl sm:text-[26px] text-[var(--ink)] mt-1">
          {lm.title || lm.topic}
        </h2>
      </div>

      <div className="rounded-xl border border-[var(--negative-line)] bg-[var(--negative-bg)] p-4 space-y-1.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--negative)]">
          <AlertTriangle size={14} />
          <span>Common Trap</span>
        </div>
        <ScannablePhysicsPoints text={lm.what_students_get_wrong || lm.trap_rule} />
      </div>

      {lm.simple_explanation && (
        <div className="pv2-well space-y-1.5">
          <div className="text-xs font-semibold text-[var(--accent)]">Why This Happens</div>
          <ScannablePhysicsPoints text={lm.simple_explanation} alwaysBullets />
        </div>
      )}

      {(lm.exact_exam_rule || lm.instant_check) && (
        <div className="rounded-xl border border-[var(--positive-line)] bg-[var(--positive-bg)] p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--positive)]">
            <CheckCircle2 size={14} />
            <span>Exact Exam Rule</span>
          </div>
          <ScannablePhysicsPoints text={lm.exact_exam_rule || lm.instant_check} alwaysBullets />
        </div>
      )}

      {lm.mini_example && (
        <div className="pv2-well text-sm text-[var(--ink)] space-y-1">
          <div className="text-xs font-semibold text-[var(--accent)]">Quick Example</div>
          <ScannablePhysicsPoints text={lm.mini_example} />
        </div>
      )}

      <ResourcePeekBar formulaIds={lm.linked_ids} onOpenFormula={onOpenFormula} />
    </div>
  );
}

/* 12. Level 3: Hidden NCERT Goldmine */
function GoldmineCard({ card, onOpenFormula }) {
  const gm = card.goldmine || {};
  const [showVerdict, setShowVerdict] = useState(false);

  useEffect(() => {
    setShowVerdict(false);
  }, [card.id]);

  const insight = gm.ncert_fact_in_plain_english || gm.plain_english_insight;
  const twist = gm.how_cbse_asks_it || gm.cbse_twist_format;
  const verdict = gm.exact_board_answer || gm.exact_board_verdict;

  return (
    <div className="space-y-5">
      <div>
        <span className="text-xs font-medium text-[var(--accent)]">
          {gm.source_location || 'NCERT Goldmine'}
        </span>
        <h2 className="pv2-serif text-2xl sm:text-[26px] text-[var(--ink)] mt-1">
          Hidden NCERT Examiner Line
        </h2>
      </div>

      <div className="pv2-well space-y-2">
        <div className="text-xs font-semibold text-[var(--accent)]">Core NCERT Facts</div>
        <ScannablePhysicsPoints text={insight} alwaysBullets />
      </div>

      {twist && (
        <div className="pv2-well space-y-1.5">
          <div className="text-xs font-semibold text-[var(--muted)]">How CBSE Asks It</div>
          <ScannablePhysicsPoints text={twist} />
        </div>
      )}

      {verdict &&
        (!showVerdict ? (
          <button type="button" onClick={() => setShowVerdict(true)} className="pv2-primary-btn w-full">
            <Eye size={15} />
            <span>Reveal Exact Board Answer</span>
          </button>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-[var(--positive-line)] bg-[var(--positive-bg)] p-4 space-y-1.5"
          >
            <div className="text-xs font-semibold text-[var(--positive)]">Exact Board Answer</div>
            <ScannablePhysicsPoints text={verdict} alwaysBullets />
          </motion.div>
        ))}

      <ResourcePeekBar formulaIds={gm.linked_ids} onOpenFormula={onOpenFormula} />
    </div>
  );
}

/* 13. Level 3: Parameter Scaling Twist */
function ScalingCard({ card, onOpenFormula }) {
  const sc = card.scaling || {};
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    setRevealed(false);
  }, [card.id]);

  const question = sc.twist_question || sc.twist_prompt;
  const logic = sc.step_by_step_logic || sc.plain_english_logic;
  const result = sc.final_result_latex || sc.exact_result_latex;

  return (
    <div className="space-y-5">
      <div>
        <span className="text-xs font-medium text-[var(--accent)]">{card.subtitle}</span>
        <h2 className="pv2-serif text-2xl sm:text-[26px] text-[var(--ink)] mt-1">Ratio & Scaling Twist</h2>
      </div>

      <div className="pv2-well text-[var(--ink)]">
        <ScannablePhysicsPoints text={question} />
      </div>

      {sc.formula_latex && (
        <div className="pv2-math-box">
          <SafeBlockMath math={sc.formula_latex} />
        </div>
      )}

      {!revealed ? (
        <button type="button" onClick={() => setRevealed(true)} className="pv2-primary-btn w-full">
          <Eye size={15} />
          <span>Predict the Ratio · Reveal Step Logic</span>
        </button>
      ) : (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
          {logic && (
            <div className="pv2-well text-sm text-[var(--ink)]">
              <ScannablePhysicsPoints text={logic} alwaysBullets />
            </div>
          )}
          {result && (
            <div className="rounded-xl border border-[var(--positive-line)] bg-[var(--positive-bg)] p-4 space-y-1">
              <div className="text-xs font-semibold text-[var(--positive)]">Exact Scaled Result</div>
              <SafeBlockMath math={result} />
            </div>
          )}
        </motion.div>
      )}

      <ResourcePeekBar formulaIds={sc.formula_ids} onOpenFormula={onOpenFormula} />
    </div>
  );
}

/* 14. Level 3: Graph Conversion Rule */
function GraphConversionCard({ card, onOpenDiagram }) {
  const gc = card.conversion || {};
  const [viewMode, setViewMode] = useState('compare');

  useEffect(() => {
    setViewMode('compare');
  }, [card.id]);

  return (
    <div className="space-y-5">
      <div>
        <span className="text-xs font-medium text-[var(--accent)]">{card.subtitle}</span>
        <h2 className="pv2-serif text-2xl sm:text-[26px] text-[var(--ink)] mt-1">
          {gc.conversion_title}
        </h2>
      </div>

      {gc.simple_explanation && (
        <div className="pv2-well">
          <ScannablePhysicsPoints text={gc.simple_explanation} alwaysBullets />
        </div>
      )}

      {(gc.input_formula_latex || gc.converted_formula_latex) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {gc.input_formula_latex && (
            <div className="pv2-well space-y-1.5">
              <div className="text-xs font-semibold text-[var(--muted)]">Before (Curved Form)</div>
              <div className="pv2-math-box">
                <SafeBlockMath math={gc.input_formula_latex} />
              </div>
            </div>
          )}
          {gc.converted_formula_latex && (
            <div className="pv2-well space-y-1.5 border-[var(--accent-line)]">
              <div className="text-xs font-semibold text-[var(--accent)]">After (Linearized y = mx)</div>
              <div className="pv2-math-box">
                <SafeBlockMath math={gc.converted_formula_latex} />
              </div>
            </div>
          )}
        </div>
      )}

      {(gc.before_graph_spec || gc.after_graph_spec) && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'compare', label: 'Side-by-Side' },
              { id: 'before', label: 'Before Curve' },
              { id: 'after', label: 'After Straight Line' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setViewMode(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                  viewMode === tab.id
                    ? 'bg-[var(--accent-soft)] border-[var(--accent-line)] text-[var(--accent)]'
                    : 'bg-[var(--raised)] border-[var(--border)] text-[var(--muted)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div
            className={`grid gap-4 ${
              viewMode === 'compare' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
            }`}
          >
            {(viewMode === 'compare' || viewMode === 'before') && gc.before_graph_spec && (
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-[var(--muted)]">
                  {gc.before_graph_spec.title}
                </div>
                <PhysicsGraphPlot graph={gc.before_graph_spec} compact={viewMode === 'compare'} />
              </div>
            )}
            {(viewMode === 'compare' || viewMode === 'after') && gc.after_graph_spec && (
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-[var(--accent)]">
                  {gc.after_graph_spec.title}
                </div>
                <PhysicsGraphPlot graph={gc.after_graph_spec} compact={viewMode === 'compare'} />
              </div>
            )}
          </div>
        </div>
      )}

      {gc.exam_application && (
        <div className="rounded-xl border border-[var(--positive-line)] bg-[var(--positive-bg)] p-4 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--positive)]">
            <Layers size={13} />
            <span>Topper Exam Application</span>
          </div>
          <ScannablePhysicsPoints text={gc.exam_application} />
        </div>
      )}

      <ResourcePeekBar visualRefs={gc.visual_refs} onOpenDiagram={onOpenDiagram} />
    </div>
  );
}

/* 15. Calm Tier Checkpoint Card */
function TierCheckpointCard({ card, practiceUrl, onAdvanceTier }) {
  return (
    <div className="py-4 text-center space-y-5 max-w-lg mx-auto">
      <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent-line)] flex items-center justify-center text-[var(--accent)]">
        {card.nextTier ? <Sparkles size={26} /> : <Target size={26} />}
      </div>

      <div className="space-y-2">
        <span className="pv2-mono text-xs text-[var(--accent)]">Level Checkpoint Reached</span>
        <h2 className="pv2-serif text-2xl sm:text-3xl text-[var(--ink)]">{card.title}</h2>
        <p className="text-sm text-[var(--muted)] leading-relaxed">{card.subtitle}</p>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        {card.nextTier && (
          <button
            type="button"
            onClick={() => onAdvanceTier?.(card.nextTier)}
            className="pv2-primary-btn w-full sm:w-auto"
          >
            <span>Open {card.nextLabel}</span>
            <ArrowRight size={15} />
          </button>
        )}
        {practiceUrl && (
          <Link to={practiceUrl} className="pv2-secondary-btn w-full sm:w-auto">
            <PenTool size={14} />
            <span>Practice This Level</span>
          </Link>
        )}
      </div>
    </div>
  );
}

/* 16. Interactive CBSE Diagram Reference Gallery Card */
function DiagramGalleryCard({ card }) {
  const diagrams = card.diagrams || [];
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    setIdx(0);
  }, [card.id]);

  if (diagrams.length === 0) return null;
  const active = diagrams[Math.min(idx, diagrams.length - 1)];
  const hasFile = hasPhysicsVisual(active.id);

  return (
    <div className="space-y-5">
      <div>
        <span className="text-xs font-medium text-[var(--accent)]">{card.subtitle}</span>
        <h2 className="pv2-serif text-2xl sm:text-[26px] text-[var(--ink)] mt-1">{card.title}</h2>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {diagrams.map((d, i) => {
          const shortCode = d.id.replace(/^PHY\d+-CH\d+-/, '');
          const available = hasPhysicsVisual(d.id);
          return (
            <button
              key={d.id || i}
              type="button"
              onClick={() => setIdx(i)}
              className={`pv2-mono text-[11px] px-2.5 py-1 rounded-md border cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
                i === idx
                  ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                  : available
                  ? 'bg-[var(--ground)] border-[var(--accent-line)] text-[var(--ink)] hover:border-[var(--accent)]'
                  : 'bg-[var(--ground)] border-[var(--border)] text-[var(--faint)]'
              }`}
            >
              <span>{shortCode}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active.id || idx}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.16 }}
          className="space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="pv2-serif text-xl text-[var(--ink)]">{active.title}</h3>
            <span className="pv2-mono text-[11px] px-2 py-0.5 rounded bg-[var(--raised)] border border-[var(--border)] text-[var(--muted)]">
              {active.render_mode === 'editorial_image' ? 'Editorial Figure' : 'Vector Diagram'}
            </span>
          </div>

          {hasFile && <PhysicsVisual id={active.id} alt={active.title} />}

          <div className="pv2-well space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
              <Compass size={13} />
              <span>Examiner Drawing Checklist</span>
            </div>
            <ScannablePhysicsPoints text={active.exam_drawing_rule} alwaysBullets />
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default function PhysicsCardRenderer({
  card,
  practiceUrl,
  onOpenFormula,
  onOpenDiagram,
  onOpenExample,
  onAdvanceTier,
}) {
  if (!card) return null;

  switch (card.kind) {
    case 'survival_strip':
      return <SurvivalStripCard card={card} />;
    case 'given_finder':
      return (
        <GivenFinderCard
          card={card}
          onOpenFormula={onOpenFormula}
          onOpenExample={onOpenExample}
        />
      );
    case 'concept':
      return <ConceptCard card={card} onOpenFormula={onOpenFormula} onOpenDiagram={onOpenDiagram} />;
    case 'formula_deck':
      return <FormulaDeckCard card={card} onOpenExample={onOpenExample} />;
    case 'derivation':
      return <DerivationCard card={card} onOpenDiagram={onOpenDiagram} />;
    case 'graph':
      return <GraphCard card={card} />;
    case 'diagram_gallery':
      return <DiagramGalleryCard card={card} />;
    case 'worked_example':
      return <WorkedExampleCard card={card} onOpenFormula={onOpenFormula} onOpenDiagram={onOpenDiagram} />;
    case 'decision_pair':
      return <DecisionPairCard card={card} onOpenFormula={onOpenFormula} />;
    case 'give_reason':
      return <GiveReasonCard card={card} onOpenFormula={onOpenFormula} />;
    case 'case_blueprint':
      return (
        <CaseBlueprintCard
          card={card}
          onOpenFormula={onOpenFormula}
          onOpenDiagram={onOpenDiagram}
        />
      );
    case 'landmine':
      return <LandmineCard card={card} onOpenFormula={onOpenFormula} />;
    case 'goldmine':
      return <GoldmineCard card={card} onOpenFormula={onOpenFormula} />;
    case 'scaling':
      return <ScalingCard card={card} onOpenFormula={onOpenFormula} />;
    case 'graph_conversion':
      return <GraphConversionCard card={card} onOpenDiagram={onOpenDiagram} />;
    case 'tier_checkpoint':
      return (
        <TierCheckpointCard
          card={card}
          practiceUrl={practiceUrl}
          onAdvanceTier={onAdvanceTier}
        />
      );
    default:
      return null;
  }
}

/**
 * Shared reader for the Physics chapter schema (v2 → v3.x).
 *
 * The chapter file is an array of batches. Since v3 a single level is split across several
 * batches (e.g. level_1_weak in batches 1–4), so levels must be MERGED, never overwritten.
 * Everything that reads a physics chapter goes through `mergePhysicsBatches` first.
 */

import { getDiagramSpec } from './diagram/registry';

const LEVEL_KEYS = ['level_1_weak', 'level_2_moderate', 'level_3_topper'];

/** Keys whose numbered parts (`survival_formula_card_part_1`, `_part_2`…) join into one list. */
const PART_RE = /^(.*)_part_\d+$/;

function mergeLevel(target, source) {
  Object.entries(source || {}).forEach(([rawKey, value]) => {
    const key = PART_RE.test(rawKey) ? rawKey.replace(PART_RE, '$1') : rawKey;
    const cur = target[key];
    if (Array.isArray(value)) {
      target[key] = Array.isArray(cur) ? [...cur, ...value] : [...value];
    } else if (value && typeof value === 'object') {
      target[key] = cur && typeof cur === 'object' && !Array.isArray(cur) ? { ...cur, ...value } : { ...value };
    } else if (value !== undefined && value !== null && value !== '') {
      if (cur === undefined || cur === null || cur === '') target[key] = value;
    }
  });
  return target;
}

export function isPhysicsSchemaData(content) {
  return Array.isArray(content) && content.some((b) => LEVEL_KEYS.some((k) => Boolean(b?.[k])));
}

/**
 * Batches → { meta, levels: {1,2,3}, quickRevision, qaAudit, microSvgs }.
 * Works for the old 3-batch file and the new 8-batch file alike.
 */
export function mergePhysicsBatches(rawContent, chapterId) {
  if (!isPhysicsSchemaData(rawContent)) return null;
  let meta = { chapter_id: chapterId, chapter_title: 'Physics chapter', syllabus_year: '' };
  const levels = { 1: null, 2: null, 3: null };
  let quickRevision = null;
  let qaAudit = null;
  const microSvgs = [];
  const seenMicro = new Set();

  rawContent.forEach((b) => {
    if (!b || typeof b !== 'object') return;
    if (b.meta && typeof b.meta === 'object') meta = { ...meta, ...b.meta };
    if (b.batch_meta?.schema_version && !meta.schema_version) meta = { ...meta, schema_version: b.batch_meta.schema_version };
    LEVEL_KEYS.forEach((key, i) => {
      if (b[key]) levels[i + 1] = mergeLevel(levels[i + 1] || {}, b[key]);
    });
    if (b.quick_revision) quickRevision = { ...(quickRevision || {}), ...b.quick_revision };
    if (b.qa_audit) qaAudit = b.qa_audit;
    (b.new_micro_svgs || []).forEach((m) => {
      if (m?.id && !seenMicro.has(m.id)) {
        seenMicro.add(m.id);
        microSvgs.push(m);
      }
    });
  });

  return { meta, levels, quickRevision, qaAudit, microSvgs };
}

/* ── Small field helpers (old ↔ new names) ─────────────────────────────── */

/** `formal_board_form` was a LaTeX string; it is now a list of {label, formula_latex, when_required}. */
export function boardForms(formula) {
  const f = formula?.formal_board_form;
  if (!f) return [];
  if (typeof f === 'string') return [{ label: null, formula_latex: f, when_required: null }];
  if (Array.isArray(f)) return f.filter((x) => x && (x.formula_latex || typeof x === 'string')).map((x) => (typeof x === 'string' ? { formula_latex: x } : x));
  if (typeof f === 'object' && f.formula_latex) return [f];
  return [];
}

/** A list of visual ids from `visual_ref` (new, single) and/or `visual_refs` (list). */
export function visualIds(item) {
  const out = [];
  if (item?.visual_ref) out.push(item.visual_ref);
  if (Array.isArray(item?.visual_refs)) out.push(...item.visual_refs);
  return [...new Set(out.filter(Boolean))];
}

/** Turn "WRONG: …" / "RIGHT: …" lines into tagged parts. */
export function splitWrongRight(lines) {
  return (Array.isArray(lines) ? lines : [lines]).filter(Boolean).map((raw) => {
    const s = String(raw);
    const m = /^\s*(WRONG|RIGHT|CORRECT|INCORRECT)\s*[:\-–]\s*/i.exec(s);
    if (!m) return { tone: null, text: s };
    const tag = m[1].toUpperCase();
    return { tone: tag === 'RIGHT' || tag === 'CORRECT' ? 'right' : 'wrong', text: s.slice(m[0].length) };
  });
}

/* ── Step-wise figures in derivations ─────────────────────────────────── */

export function diagramMaxStep(id) {
  const spec = getDiagramSpec(id);
  return Array.isArray(spec?.steps) && spec.steps.length > 1 ? spec.steps.length - 1 : 0;
}

/**
 * For a derivation, decide which figure (and which build-up stage of it) each step shows.
 * The n-th mention of a step-wise figure shows it built up proportionally, so the drawing
 * grows with the working. A figure is only shown again when it actually changes.
 * Returns an array aligned with `steps`: the visual id to show at that step, or null.
 */
export const isGraphId = (id) => /[-_]GRF\d+/i.test(String(id || ''));

export function derivationStepVisuals(steps, startId, { allowGraphs = false } = {}) {
  // Graphs stay out of derivations unless the question itself asks for one
  const list = (Array.isArray(steps) ? steps : []).map((st) =>
    st && !allowGraphs && isGraphId(st.step_visual_ref) ? { ...st, step_visual_ref: null } : st
  );
  const counts = {};
  list.forEach((s) => {
    const id = s?.step_visual_ref;
    if (id) counts[id] = (counts[id] || 0) + 1;
  });
  const seen = {};
  let lastShown = startId || null;
  return list.map((s) => {
    const id = s?.step_visual_ref;
    if (!id) return null;
    seen[id] = (seen[id] || 0) + 1;
    const max = diagramMaxStep(id);
    let ref = id;
    if (max > 0) {
      const k = Math.max(1, Math.min(max, Math.round((seen[id] * max) / counts[id])));
      ref = k >= max ? id : `${id}@${k}`;
    }
    if (ref === lastShown) return null;
    lastShown = ref;
    return ref;
  });
}

/* ── Graph spec normalisation ─────────────────────────────────────────── */

/**
 * Tick / coordinate labels such as "0", "R", "2R", "0.25 E0", "E0", "R/2", "-1.5".
 * The symbol is the axis unit, so "2R" on an axis measured in R is 2. Returns NaN if unreadable.
 */
export function parseScaledValue(label) {
  if (typeof label === 'number') return label;
  const s = String(label ?? '').trim().replace(/−/g, '-').replace(/\s+/g, '');
  if (!s) return NaN;
  if (/^[-+]?\d*\.?\d+(e[-+]?\d+)?$/i.test(s)) return Number(s);
  const frac = /^([-+]?\d*\.?\d*)([A-Za-zα-ωΑ-Ωε₀0-9_]*?)\/(\d+\.?\d*)$/.exec(s);
  if (frac && frac[3]) {
    const n = frac[1] === '' || frac[1] === '+' ? 1 : frac[1] === '-' ? -1 : Number(frac[1]);
    return Number.isFinite(n) ? n / Number(frac[3]) : NaN;
  }
  const m = /^([-+]?\d*\.?\d*)\*?([A-Za-zα-ωΑ-Ωε₀][A-Za-z0-9_₀]*(?:\/\d*[A-Za-zα-ωΑ-Ωε₀][A-Za-z0-9_₀]*)?)$/.exec(s);
  if (m) {
    if (m[1] === '' || m[1] === '+') return 1;
    if (m[1] === '-') return -1;
    const n = Number(m[1]);
    return Number.isFinite(n) ? n : NaN;
  }
  return NaN;
}

function normalizeTicks(ticks, min, max) {
  if (!Array.isArray(ticks) || !ticks.length) return ticks;
  if (ticks.every((t) => t && typeof t === 'object' && Number.isFinite(t.val))) return ticks;
  const labels = ticks.map((t) => (t && typeof t === 'object' ? t.label ?? t.val : t));
  let vals = labels.map(parseScaledValue);
  const okRange = Number.isFinite(min) && Number.isFinite(max);
  const sane =
    vals.every(Number.isFinite) &&
    vals.every((v, i) => i === 0 || v > vals[i - 1]) &&
    (!okRange || vals.every((v) => v >= min - 1e-6 && v <= max + 1e-6));
  if (!sane) {
    // Unreadable labels: spread them evenly over the axis so they still show
    if (!okRange) return [];
    const n = labels.length;
    vals = labels.map((_, i) => (n === 1 ? min : min + (i * (max - min)) / (n - 1)));
  }
  return labels.map((label, i) => ({ val: vals[i], label: String(label) }));
}

/** "Solid dot at (R, E0) showing …" → { x, y, label, marker_type, note } */
function normalizeMarker(m) {
  if (m && typeof m === 'object') return m;
  const s = String(m || '');
  const pt = /\(\s*([^,()]+?)\s*,\s*([^()]+?)\s*\)/.exec(s);
  const x = pt ? parseScaledValue(pt[1]) : NaN;
  const y = pt ? parseScaledValue(pt[2]) : NaN;
  const marker_type = /open\s*(circle|dot)|hollow/i.test(s) ? 'open_dot' : 'dot';
  return { x, y, label: pt ? `(${pt[1]}, ${pt[2]})` : '', marker_type, note: s };
}

/**
 * Accepts the full graph schema (x_axis / y_axis / curves) or the short form used in
 * graph conversions ({ title, x_label, y_label, math_js_expr, domain, sample_points }).
 */
export function normalizeGraphSpec(graph) {
  if (!graph || typeof graph !== 'object') return null;
  let g = graph;
  if (!Array.isArray(g.curves) && (g.math_js_expr || g.sample_points)) {
    const pts = Array.isArray(g.sample_points) ? g.sample_points.filter((p) => Array.isArray(p) && p.length >= 2) : [];
    const dom = Array.isArray(g.domain) ? g.domain : null;
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    g = {
      ...g,
      x_axis: g.x_axis || { label_text: g.x_label, min: dom ? dom[0] : xs.length ? Math.min(0, ...xs) : undefined, max: dom ? dom[1] : xs.length ? Math.max(...xs) : undefined },
      y_axis: g.y_axis || { label_text: g.y_label, min: ys.length ? Math.min(0, ...ys) : undefined, max: ys.length ? Math.max(...ys) * 1.08 : undefined },
      curves: [{ label: g.title, math_js_expr: g.math_js_expr, domain: g.domain, sample_points: pts, style: 'solid' }],
    };
  }
  const xa = g.x_axis ? { ...g.x_axis, ticks: normalizeTicks(g.x_axis.ticks, g.x_axis.min, g.x_axis.max) } : g.x_axis;
  const ya = g.y_axis ? { ...g.y_axis, ticks: normalizeTicks(g.y_axis.ticks, g.y_axis.min, g.y_axis.max) } : g.y_axis;
  const markers = (g.critical_markers || []).map(normalizeMarker);
  return { ...g, x_axis: xa, y_axis: ya, critical_markers: markers };
}

/** Marker sentences that can't be plotted still deserve to be read. */
export function markerNotes(graph) {
  return (graph?.critical_markers || []).filter((m) => typeof m === 'string');
}

import React, { useEffect, useId, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Eye,
  EyeOff,
  Maximize2,
  Moon,
  RotateCcw,
  Sparkles,
  Sun,
} from 'lucide-react';
import LatexText from '../../components/LatexText';
import { EASE, scopeSvgIds } from '../derivations/parts';

/**
 * Interactive Graph Studio — builds directly on `.dv-figure`, `.dv-figure-canvas`,
 * `.dv-seg-thumb`, and `.dv-label` from `derivations.css`.
 * Lets the student focus on ONE diagram at a time (Main Plot vs Variation 1 vs Variation 2),
 * practice active sketch recall, toggle Paper/Ink, zoom, and tick off required board labels.
 */
export function GraphStudio({
  diagrams = [],
  activeDiagramId,
  onSelectDiagram,
  recall = false,
  onZoom,
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [ink, setInk] = useState(false);
  const [covered, setCovered] = useState(false);
  const [ticked, setTicked] = useState({});

  useEffect(() => {
    setCovered(Boolean(recall));
  }, [recall, activeDiagramId]);

  if (!diagrams.length) return null;

  const activeDiagram =
    diagrams.find((d) => d.id === activeDiagramId) || diagrams[0];

  const html = useMemo(
    () =>
      activeDiagram?.svg
        ? scopeSvgIds(activeDiagram.svg, `${uid}-${activeDiagram.id}`)
        : null,
    [activeDiagram, uid]
  );

  const labels = activeDiagram?.requiredLabels || [];
  const doneCount = labels.filter(
    (l) => ticked[`${activeDiagram.id}::${l}`]
  ).length;
  const allDone = labels.length > 0 && doneCount === labels.length;

  const toggleAllLabels = () => {
    const nextVal = !allDone;
    setTicked((prev) => {
      const next = { ...prev };
      labels.forEach((l) => {
        next[`${activeDiagram.id}::${l}`] = nextVal;
      });
      return next;
    });
  };

  return (
    <figure className={`dv-figure ${ink ? 'is-ink' : ''}`} data-noswipe>
      {/* Top Bar: Switch between Main Plot & Variation Plots (1 at a time) */}
      <div
        className="px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3"
        style={{ borderBottom: '1px solid var(--line)', background: 'var(--surface)' }}
      >
        <div className="gl-pillbar" role="tablist" aria-label="Select graph plot">
          {diagrams.map((d, idx) => {
            const isSel = d.id === activeDiagram.id;
            return (
              <button
                key={d.id}
                type="button"
                role="tab"
                aria-selected={isSel}
                onClick={() => onSelectDiagram(d.id)}
                className="gl-pilltab"
              >
                {isSel && (
                  <motion.span
                    layoutId={`gl-diag-seg-${uid}`}
                    className="dv-seg-thumb"
                    transition={{ duration: 0.28, ease: EASE }}
                  />
                )}
                <span
                  className="dv-mono text-[11px]"
                  style={{ color: isSel ? 'var(--accent)' : 'var(--ink-4)' }}
                >
                  0{idx + 1}
                </span>
                <span>{d.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 ml-auto">
          <button
            type="button"
            className="dv-btn !h-8 !px-3 !text-xs"
            onClick={() => setCovered((v) => !v)}
            title="Hide curve to practice sketching on paper first"
          >
            {covered ? (
              <>
                <Eye className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                <span>Reveal plot</span>
              </>
            ) : (
              <>
                <EyeOff className="w-3.5 h-3.5" />
                <span>Sketch test</span>
              </>
            )}
          </button>

          <button
            type="button"
            className="dv-iconbtn"
            style={{ width: 34, height: 34 }}
            onClick={() => setInk((v) => !v)}
            aria-label={ink ? 'Show on paper' : 'Show in ink (dark)'}
            title={ink ? 'Paper view' : 'Ink view'}
          >
            {ink ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            className="dv-iconbtn"
            style={{ width: 34, height: 34 }}
            onClick={() =>
              onZoom?.({
                id: activeDiagram.id,
                svg: activeDiagram.svg,
                caption: activeDiagram.caption,
              })
            }
            aria-label="Enlarge figure"
            title="Fullscreen zoom"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* SVG Plot Stage */}
      <div
        className={`dv-figure-canvas gl-canvas-grid group py-6 sm:py-8 px-4 ${
          covered ? 'gl-plot-covered' : ''
        }`}
        onClick={() => {
          if (covered) {
            setCovered(false);
          } else {
            onZoom?.({
              id: activeDiagram.id,
              svg: activeDiagram.svg,
              caption: activeDiagram.caption,
            });
          }
        }}
        role="button"
        tabIndex={0}
        aria-label={
          covered
            ? 'Tap to reveal hidden plot'
            : `Enlarge ${activeDiagram.label}`
        }
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (covered) setCovered(false);
            else
              onZoom?.({
                id: activeDiagram.id,
                svg: activeDiagram.svg,
                caption: activeDiagram.caption,
              });
          }
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeDiagram.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: EASE }}
          >
            {html && <div dangerouslySetInnerHTML={{ __html: html }} />}
          </motion.div>
        </AnimatePresence>

        {covered ? (
          <div className="dv-eq-overlay">
            <span className="dv-chip is-accent shadow-lg">
              <Sparkles className="w-3.5 h-3.5" /> Sketch on paper first · Tap to reveal
            </span>
          </div>
        ) : (
          <span className="absolute top-3 right-3 w-8 h-8 rounded-lg grid place-items-center bg-black/5 text-slate-500 opacity-60 group-hover:opacity-100 transition-opacity">
            <Maximize2 className="w-4 h-4" />
          </span>
        )}
      </div>

      {/* Figcaption + Examiner Required Labels Checklist */}
      <figcaption
        className="px-4 sm:px-5 py-4 space-y-3.5"
        style={{ borderTop: '1px solid var(--line)' }}
      >
        {activeDiagram.caption && (
          <p
            className="text-[0.9rem] leading-relaxed"
            style={{ color: 'var(--ink-2)' }}
          >
            <span
              className="dv-eyebrow mr-2"
              style={{ color: 'var(--accent)' }}
            >
              {activeDiagram.type === 'main' ? 'Main Plot' : activeDiagram.shortLabel}
            </span>
            <LatexText text={activeDiagram.caption} />
          </p>
        )}

        {labels.length > 0 && (
          <div
            className="space-y-2 pt-2"
            style={{ borderTop: '1px dashed var(--line)' }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="dv-eyebrow">
                Label checklist · tap each label as you draw it
              </span>
              <div className="flex items-center gap-2">
                <span
                  className="dv-mono text-[11px]"
                  style={{
                    color: allDone ? 'var(--accent)' : 'var(--ink-3)',
                  }}
                >
                  {doneCount}/{labels.length}
                </span>
                <button
                  type="button"
                  onClick={toggleAllLabels}
                  className="dv-chip dv-chip-sm cursor-pointer"
                >
                  {allDone ? (
                    <>
                      <RotateCcw className="w-3 h-3" /> Reset
                    </>
                  ) : (
                    <>
                      <Check className="w-3 h-3" /> Tick all
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {labels.map((l) => {
                const key = `${activeDiagram.id}::${l}`;
                const isChecked = Boolean(ticked[key]);
                return (
                  <button
                    key={key}
                    type="button"
                    className={`dv-label ${isChecked ? 'is-checked' : ''}`}
                    onClick={() =>
                      setTicked((t) => ({ ...t, [key]: !t[key] }))
                    }
                    aria-pressed={isChecked}
                  >
                    {isChecked && <Check className="w-3 h-3" />}
                    {l}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </figcaption>
    </figure>
  );
}

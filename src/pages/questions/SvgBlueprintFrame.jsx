import React, { useId, useMemo, useState } from 'react';
import { Check, Maximize2, X, ZoomIn, ZoomOut } from 'lucide-react';
import { scopeSvgIds } from '../derivations/parts';
import { InlineMathText } from './MathBlock';

/**
 * Dedicated White Blueprint Container for high-contrast `#111827` inline SVGs.
 * Keeps surface strictly `#FFFFFF` so dark-slate strokes and Unicode labels remain 100% crisp.
 */
export default function SvgBlueprintFrame({ diagram, className = '' }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [zoomed, setZoomed] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);
  const [checkedLabels, setCheckedLabels] = useState({});

  const rawSvg = diagram?.svg || '';
  const scopedSvg = useMemo(
    () => (rawSvg ? scopeSvgIds(rawSvg, `qsvg-${uid}-${diagram?.diagram_id || '0'}`) : ''),
    [rawSvg, uid, diagram?.diagram_id]
  );

  const modalSvg = useMemo(
    () =>
      rawSvg
        ? scopeSvgIds(rawSvg, `qsvg-modal-${uid}-${diagram?.diagram_id || '0'}`)
        : '',
    [rawSvg, uid, diagram?.diagram_id]
  );

  if (!diagram || !scopedSvg) return null;

  const labels = Array.isArray(diagram.required_labels_drawn)
    ? diagram.required_labels_drawn
    : [];

  return (
    <>
      <div
        className={`bg-white border border-slate-200 rounded-xl p-4 shadow-inner flex flex-col items-center justify-center max-w-xl mx-auto my-3 [&_svg]:w-full [&_svg]:h-auto [&_svg]:max-h-[300px] relative group ${className}`}
        style={{ backgroundColor: '#FFFFFF' }}
      >
        {/* Top-right enlarge button */}
        <button
          type="button"
          onClick={() => {
            setZoomScale(1);
            setZoomed(true);
          }}
          className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-slate-100/90 hover:bg-slate-200 text-slate-600 opacity-70 group-hover:opacity-100 transition-opacity cursor-pointer"
          title="Enlarge blueprint diagram"
          aria-label="Enlarge blueprint diagram"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>

        {/* Inline SVG Mount */}
        <div
          className="w-full flex items-center justify-center cursor-zoom-in"
          onClick={() => {
            setZoomScale(1);
            setZoomed(true);
          }}
          dangerouslySetInnerHTML={{ __html: scopedSvg }}
        />

        {/* Caption */}
        {diagram.caption && (
          <div className="text-xs text-slate-500 font-medium mt-2 text-center leading-relaxed">
            <InlineMathText text={diagram.caption} />
          </div>
        )}

        {/* Required Labels Drawn Pills */}
        {labels.length > 0 && (
          <div className="w-full mt-2.5 pt-2 border-t border-slate-100 flex flex-wrap items-center justify-center gap-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mr-1">
              Labels:
            </span>
            {labels.map((label, idx) => {
              const isChecked = Boolean(checkedLabels[label]);
              return (
                <button
                  key={`${label}-${idx}`}
                  type="button"
                  onClick={() =>
                    setCheckedLabels((prev) => ({
                      ...prev,
                      [label]: !prev[label],
                    }))
                  }
                  title="Tap to verify this diagram label"
                  className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded transition-colors cursor-pointer ${
                    isChecked
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                  }`}
                >
                  {isChecked && <Check className="w-2.5 h-2.5 text-emerald-600" />}
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Modal */}
      {zoomed && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex flex-col items-center justify-center p-4"
          onClick={() => setZoomed(false)}
          role="dialog"
          aria-modal="true"
          aria-label={diagram.caption || 'Blueprint diagram zoom'}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-4xl w-full overflow-hidden flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-3 bg-slate-50">
              <div className="text-xs font-medium text-slate-700 truncate">
                {diagram.diagram_id && (
                  <span className="font-mono text-indigo-600 mr-2">
                    {diagram.diagram_id}
                  </span>
                )}
                <InlineMathText text={diagram.caption || 'Circuit / Geometry Blueprint'} />
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setZoomScale((z) => Math.max(0.75, +(z - 0.25).toFixed(2)))}
                  className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                  aria-label="Zoom out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono text-slate-600 w-12 text-center">
                  {Math.round(zoomScale * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoomScale((z) => Math.min(2.5, +(z + 0.25).toFixed(2)))}
                  className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                  aria-label="Zoom in"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomed(false)}
                  className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer ml-1"
                  aria-label="Close zoom"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              className="flex-1 overflow-auto p-6 flex items-center justify-center bg-white"
              style={{ backgroundColor: '#FFFFFF' }}
            >
              <div
                style={{
                  width: `${zoomScale * 100}%`,
                  maxWidth: `${zoomScale * 720}px`,
                }}
                className="[&_svg]:w-full [&_svg]:h-auto"
                dangerouslySetInnerHTML={{ __html: modalSvg }}
              />
            </div>

            {labels.length > 0 && (
              <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-slate-500 mr-1">
                  Required Labels Drawn:
                </span>
                {labels.map((label, idx) => (
                  <span
                    key={idx}
                    className="bg-white border border-slate-200 text-slate-700 text-[11px] px-2 py-0.5 rounded font-medium"
                  >
                    {label}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

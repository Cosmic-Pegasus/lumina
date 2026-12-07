// Renders an authored SVG. Diagrams are drawn for white answer sheets, so by
// default they're shown "in ink" (inverted to sit softly on the dark page);
// one tap flips to the paper view students will actually draw on.
import { memo, useId, useMemo, useRef, useState } from 'react';
import { Maximize2, Moon, Sun, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { createPortal } from 'react-dom';
import { Tex } from './Tex';

function scopeIds(svg, prefix) {
    // Many diagrams reuse marker ids like "arr1"; make them unique per instance.
    const ids = [...svg.matchAll(/\bid=['"]([^'"]+)['"]/g)].map((m) => m[1]);
    let out = svg;
    ids.forEach((id) => {
        const safe = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        out = out
            .replace(new RegExp(`\\bid=(['"])${safe}\\1`, 'g'), `id=$1${prefix}${id}$1`)
            .replace(new RegExp(`url\\(#${safe}\\)`, 'g'), `url(#${prefix}${id})`)
            .replace(new RegExp(`href=(['"])#${safe}\\1`, 'g'), `href=$1#${prefix}${id}$1`);
    });
    return out;
}

export const Diagram = memo(function Diagram({ svg, caption, compact = false, labels }) {
    const uid = useId().replace(/:/g, '');
    const [paper, setPaper] = useState(false);
    const [zoom, setZoom] = useState(false);
    // Ignore the click that ends a horizontal swipe across the diagram.
    const down = useRef(null);
    const html = useMemo(() => (svg ? scopeIds(svg, `d${uid}-`) : ''), [svg, uid]);
    if (!svg) return null;

    const art = (
        <div className={`cs-diagram-art ${paper ? 'is-paper' : 'is-ink'}`} dangerouslySetInnerHTML={{ __html: html }} />
    );

    return (
        <figure className={`cs-diagram ${compact ? 'is-compact' : ''}`}>
            <div className={`cs-diagram-frame ${paper ? 'is-paper' : ''}`}>
                {compact ? art : <button type="button" className="cs-diagram-hit" aria-label="Enlarge diagram"
                    onPointerDown={(e) => { down.current = [e.clientX, e.clientY]; }}
                    onClick={(e) => { const d = down.current; if (!d || Math.hypot(e.clientX - d[0], e.clientY - d[1]) < 8) setZoom(true); }}>{art}</button>}
                {!compact && (
                    <div className="cs-diagram-tools">
                        <button type="button" className="cs-iconbtn is-sm" onClick={() => setPaper((p) => !p)} aria-label={paper ? 'Show on dark' : 'Show on paper'} title={paper ? 'Dark view' : 'Paper view'}>
                            {paper ? <Moon size={14} /> : <Sun size={14} />}
                        </button>
                        <button type="button" className="cs-iconbtn is-sm" onClick={() => setZoom(true)} aria-label="Enlarge diagram" title="Enlarge">
                            <Maximize2 size={14} />
                        </button>
                    </div>
                )}
            </div>
            {caption && !compact && <figcaption><Tex>{caption}</Tex></figcaption>}
            {labels?.length > 0 && !compact && (
                <div className="cs-labels" aria-label="Labels you must draw">
                    <span className="cs-eyebrow">Must label</span>
                    {labels.map((l) => <Tex key={l} className="cs-label-chip">{l}</Tex>)}
                </div>
            )}
            {createPortal(<div className="cs-layer"><AnimatePresence>
                {zoom && (
                    <motion.div className="cs-lightbox" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setZoom(false)} role="dialog" aria-label="Diagram">
                        <motion.div className={`cs-lightbox-art ${paper ? 'is-paper' : ''}`} initial={{ scale: 0.96 }} animate={{ scale: 1 }} exit={{ scale: 0.96 }} onClick={(e) => e.stopPropagation()}>
                            {art}
                        </motion.div>
                        <button type="button" className="cs-iconbtn cs-lightbox-close" onClick={() => setZoom(false)} aria-label="Close"><X size={18} /></button>
                    </motion.div>
                )}
            </AnimatePresence></div>, document.body)}
        </figure>
    );
});

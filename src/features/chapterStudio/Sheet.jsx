// Bottom sheet on phones, quiet side panel on wide screens.
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useDragControls, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';

export function useWide(query = '(min-width: 960px)') {
    const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
    useEffect(() => {
        const mq = window.matchMedia(query);
        const on = () => setWide(mq.matches);
        mq.addEventListener('change', on);
        return () => mq.removeEventListener('change', on);
    }, [query]);
    return wide;
}

export function Sheet({ open, onClose, eyebrow, title, children, footer, tone }) {
    const wide = useWide();
    const reduce = useReducedMotion();
    const drag = useDragControls();

    useEffect(() => {
        if (!open) return undefined;
        const onKey = (e) => { if (e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open, onClose]);

    const panel = wide
        ? { initial: { x: reduce ? 0 : 40, opacity: 0 }, animate: { x: 0, opacity: 1 }, exit: { x: reduce ? 0 : 40, opacity: 0 } }
        : { initial: { y: reduce ? 0 : '100%' }, animate: { y: 0 }, exit: { y: reduce ? 0 : '100%' } };

    return createPortal(
        <div className="cs-layer">
            <AnimatePresence>
                {open && (
                    <>
                        <motion.div key="scrim" className="cs-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
                        <motion.section
                            key="sheet"
                            role="dialog"
                            aria-modal="true"
                            aria-label={typeof title === 'string' ? title : eyebrow}
                            className={`cs-sheet ${wide ? 'is-side' : 'is-bottom'}`}
                            data-tone={tone}
                            {...panel}
                            transition={{ type: 'spring', stiffness: 380, damping: 38 }}
                            drag={wide ? false : 'y'}
                            dragConstraints={{ top: 0, bottom: 0 }}
                            dragElastic={{ top: 0, bottom: 0.6 }}
                            dragListener={false}
                            dragControls={drag}
                            onDragEnd={(_, info) => { if (info.offset.y > 90 || info.velocity.y > 500) onClose(); }}
                        >
                            {!wide && <div className="cs-sheet-grip" aria-hidden onPointerDown={(e) => drag.start(e)} />}
                            <header className="cs-sheet-head">
                                <div>
                                    {eyebrow && <div className="cs-eyebrow">{eyebrow}</div>}
                                    {title && <h2 className="cs-sheet-title">{title}</h2>}
                                </div>
                                <button type="button" className="cs-iconbtn" onClick={onClose} aria-label="Close"><X size={18} /></button>
                            </header>
                            <div className="cs-sheet-body" data-lenis-prevent>{children}</div>
                            {footer && <footer className="cs-sheet-foot">{footer}</footer>}
                        </motion.section>
                    </>
                )}
            </AnimatePresence>
        </div>,
        document.body,
    );
}

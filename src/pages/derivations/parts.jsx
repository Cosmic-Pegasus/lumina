import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useDragControls } from 'framer-motion';
import LatexText from '../../components/LatexText';
import {
    ChevronLeft, ChevronRight, Maximize2, Moon, Sun, X, ZoomIn, ZoomOut,
    PenLine, Search, CornerDownLeft, Check,
} from 'lucide-react';

export const EASE = [0.16, 1, 0.3, 1];

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// --------------------------------------------------------------------------
// SVG id scoping — the same diagram can render twice (inline + lightbox) and
// many diagrams share marker ids like "arr1". Prefixing keeps url(#id) refs
// pointing at the right <marker>.
// --------------------------------------------------------------------------
export const scopeSvgIds = (svg, prefix) => {
    if (!svg) return '';
    const safe = String(prefix).replace(/[^a-zA-Z0-9_-]/g, '');
    const ids = new Set();
    svg.replace(/\bid=(['"])([^'"]+)\1/g, (m, q, id) => {
        ids.add(id);
        return m;
    });
    let out = svg;
    ids.forEach((id) => {
        const e = escapeRe(id);
        out = out
            .replace(new RegExp(`\\bid=(['"])${e}\\1`, 'g'), `id=$1${safe}-${id}$1`)
            .replace(new RegExp(`url\\(#${e}\\)`, 'g'), `url(#${safe}-${id})`)
            .replace(new RegExp(`href=(['"])#${e}\\1`, 'g'), `href=$1#${safe}-${id}$1`);
    });
    return out.replace(/&#8407;/g, '&#8594;').replace(/&apos;/g, "'");
};

// --------------------------------------------------------------------------
// RichText — LaTeX-aware prose that softly highlights examiner keywords.
// Keywords are only matched outside $…$ math spans.
// --------------------------------------------------------------------------
export const RichText = memo(({ text, keywords = [] }) => {
    if (!text) return null;
    if (!keywords.length) return <LatexText text={text} />;
    const kwRe = new RegExp(
        `(${[...keywords].sort((a, b) => b.length - a.length).map(escapeRe).join('|')})`,
        'gi'
    );
    const parts = String(text).split(/(\$[^$]+\$)/g);
    return (
        <>
            {parts.map((p, i) => {
                if (!p) return null;
                if (p.length > 1 && p.startsWith('$') && p.endsWith('$')) return <LatexText key={i} text={p} />;
                return p.split(kwRe).map((s, j) =>
                    j % 2 === 1 ? (
                        <mark key={`${i}-${j}`} className="dv-kw" data-kw={s.toLowerCase()}>
                            {s}
                        </mark>
                    ) : s ? (
                        <LatexText key={`${i}-${j}`} text={s} />
                    ) : null
                );
            })}
        </>
    );
});

// --------------------------------------------------------------------------
// Figure — board-paper canvas, ink/paper toggle, tap-to-zoom, and a
// "tick labels as you draw" checklist (labels carry the diagram mark).
// --------------------------------------------------------------------------
export const Figure = ({ diagram, uid, index, onZoom }) => {
    const [ink, setInk] = useState(false);
    const [ticked, setTicked] = useState({});
    const html = useMemo(() => (diagram.svg ? scopeSvgIds(diagram.svg, uid) : null), [diagram.svg, uid]);
    const labels = diagram.labels || [];
    const done = labels.filter((l) => ticked[l]).length;

    if (!html && !diagram.image) {
        if (!diagram.instruction && !diagram.caption) return null;
        return (
            <div className="dv-card p-5 flex gap-4 items-start border-dashed">
                <span className="dv-iconbtn is-on pointer-events-none"><PenLine className="w-4 h-4" /></span>
                <div>
                    <div className="dv-eyebrow mb-1">Draw this · Fig. {index}</div>
                    <p className="text-[0.95rem] leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                        {diagram.instruction || diagram.caption}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <figure className={`dv-figure ${ink ? 'is-ink' : ''}`} data-noswipe>
            <div
                className="dv-figure-canvas group"
                onClick={() => onZoom?.(diagram)}
                role="button"
                tabIndex={0}
                aria-label={`Enlarge figure ${index}`}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onZoom?.(diagram)}
            >
                {html ? (
                    <div dangerouslySetInnerHTML={{ __html: html }} />
                ) : (
                    <img src={diagram.image} alt={diagram.caption || `Figure ${index}`} loading="lazy" onError={(e) => (e.currentTarget.style.display = 'none')} />
                )}
                <span className="absolute top-3 right-3 w-8 h-8 rounded-lg grid place-items-center bg-black/5 text-slate-500 opacity-60 group-hover:opacity-100 transition-opacity">
                    <Maximize2 className="w-4 h-4" />
                </span>
            </div>
            <figcaption className="px-4 sm:px-5 py-4 space-y-3" style={{ borderTop: '1px solid var(--line)' }}>
                <div className="flex items-start justify-between gap-3">
                    <p className="text-[0.875rem] leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                        <span className="dv-eyebrow mr-2" style={{ color: 'var(--accent)' }}>Fig. {index}</span>
                        <LatexText text={diagram.caption} />
                    </p>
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
                </div>
                {labels.length > 0 && (
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <span className="dv-eyebrow">Label checklist · tap as you draw</span>
                            <span className="dv-mono text-[11px]" style={{ color: done === labels.length ? 'var(--accent)' : 'var(--ink-3)' }}>
                                {done}/{labels.length}
                            </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                            {labels.map((l) => (
                                <button
                                    key={l}
                                    type="button"
                                    className={`dv-label ${ticked[l] ? 'is-checked' : ''}`}
                                    onClick={() => setTicked((t) => ({ ...t, [l]: !t[l] }))}
                                    aria-pressed={!!ticked[l]}
                                >
                                    {ticked[l] && <Check className="w-3 h-3" />}
                                    {l}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </figcaption>
        </figure>
    );
};

// --------------------------------------------------------------------------
// Lightbox — full-screen figure with zoom (pan by scrolling / dragging).
// --------------------------------------------------------------------------
export const Lightbox = ({ diagram, onClose }) => {
    const [zoom, setZoom] = useState(1);
    const html = useMemo(() => (diagram?.svg ? scopeSvgIds(diagram.svg, `lb-${diagram.id}`) : null), [diagram]);
    useEffect(() => {
        setZoom(1);
    }, [diagram]);
    return (
        <AnimatePresence>
            {diagram && (
                <motion.div
                    className="dv-lightbox"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    role="dialog"
                    aria-modal="true"
                    aria-label="Enlarged figure"
                >
                    <div className="flex items-center justify-between gap-3 px-4 py-3 text-white/80">
                        <p className="text-sm truncate"><LatexText text={diagram.caption} /></p>
                        <div className="flex items-center gap-1 shrink-0">
                            <button className="dv-iconbtn text-white/80 hover:bg-white/10" onClick={() => setZoom((z) => Math.max(1, z - 0.5))} aria-label="Zoom out" disabled={zoom <= 1}>
                                <ZoomOut className="w-4 h-4" />
                            </button>
                            <span className="dv-mono text-xs w-10 text-center">{Math.round(zoom * 100)}%</span>
                            <button className="dv-iconbtn text-white/80 hover:bg-white/10" onClick={() => setZoom((z) => Math.min(3, z + 0.5))} aria-label="Zoom in" disabled={zoom >= 3}>
                                <ZoomIn className="w-4 h-4" />
                            </button>
                            <button className="dv-iconbtn text-white/80 hover:bg-white/10" onClick={onClose} aria-label="Close">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                    <div className="dv-lightbox-canvas" onClick={(e) => e.target === e.currentTarget && onClose()}>
                        <motion.div
                            initial={{ scale: 0.96, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.35, ease: EASE }}
                            style={{ width: `min(${zoom * 100}%, ${1100 * zoom}px)`, maxWidth: 'none' }}
                        >
                            {html ? <div dangerouslySetInnerHTML={{ __html: html }} /> : <img src={diagram.image} alt={diagram.caption} className="w-full h-auto" />}
                        </motion.div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

// --------------------------------------------------------------------------
// Memory anchor — the 3-beat mental map: start → trick → land.
// --------------------------------------------------------------------------
export const MemoryAnchor = ({ anchor }) => {
    const beats = [
        { k: 'start_with', label: 'Start with' },
        { k: 'key_trick', label: 'Key trick' },
        { k: 'land_at', label: 'Land at' },
    ].filter((b) => anchor?.[b.k]);
    return (
        <ol className="dv-anchor">
            {beats.map((b, i) => (
                <li key={b.k} className="dv-anchor-item">
                    <span className="dv-anchor-node">{i + 1}</span>
                    <div className="dv-eyebrow mb-1.5" style={{ color: 'var(--accent)' }}>{b.label}</div>
                    <p className="text-[0.95rem] leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                        <LatexText text={anchor[b.k]} />
                    </p>
                </li>
            ))}
        </ol>
    );
};

// --------------------------------------------------------------------------
// Question carousel — every way the board phrases the same derivation.
// --------------------------------------------------------------------------
const TYPE_TONE = {
    derive: 'is-accent',
    show: 'is-sky',
    obtain: 'is-sky',
    prove: 'is-gold',
    deduce: 'is-gold',
    plot: 'is-accent',
    compare: 'is-sky',
    identify: 'is-gold',
    slope_ratio: 'is-gold',
};

export const QuestionCarousel = ({ items }) => {
    const [i, setI] = useState(0);
    const [dir, setDir] = useState(1);
    useEffect(() => setI(0), [items]);
    if (!items?.length) return null;
    const q = items[Math.min(i, items.length - 1)];
    const go = (d) => {
        setDir(d);
        setI((v) => (v + d + items.length) % items.length);
    };
    return (
        <div className="dv-card p-5 sm:p-7" data-noswipe>
            <div className="flex items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2">
                    <span className={`dv-chip dv-chip-sm ${TYPE_TONE[q.type] || 'is-accent'}`}>{(q.type || 'derive').replace(/_/g, ' ')}</span>
                    <span className="dv-eyebrow">Variant {i + 1} of {items.length}</span>
                </div>
                {items.length > 1 && (
                    <div className="flex items-center gap-1">
                        <button className="dv-iconbtn" style={{ width: 34, height: 34 }} onClick={() => go(-1)} aria-label="Previous phrasing">
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button className="dv-iconbtn" style={{ width: 34, height: 34 }} onClick={() => go(1)} aria-label="Next phrasing">
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                )}
            </div>
            <div className="relative overflow-hidden">
                <AnimatePresence mode="wait" initial={false} custom={dir}>
                    <motion.blockquote
                        key={i}
                        custom={dir}
                        initial={{ opacity: 0, x: dir * 16 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: dir * -16 }}
                        transition={{ duration: 0.28, ease: EASE }}
                        className="dv-serif text-[1.2rem] sm:text-[1.35rem] leading-[1.5]"
                        style={{ color: 'var(--ink)' }}
                    >
                        <LatexText text={q.question} />
                    </motion.blockquote>
                </AnimatePresence>
            </div>
            {items.length > 1 && (
                <div className="flex gap-1.5 mt-5" role="tablist" aria-label="Question phrasings">
                    {items.map((_, k) => (
                        <button
                            key={k}
                            role="tab"
                            aria-selected={k === i}
                            aria-label={`Phrasing ${k + 1}`}
                            onClick={() => {
                                setDir(k > i ? 1 : -1);
                                setI(k);
                            }}
                            className="h-1.5 rounded-full transition-all duration-300"
                            style={{ width: k === i ? 22 : 8, background: k === i ? 'var(--accent)' : 'var(--line-strong)' }}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

// --------------------------------------------------------------------------
// Command palette (⌘K / Ctrl+K / "/") — jump to any derivation, section or action.
// --------------------------------------------------------------------------
export const CommandPalette = ({ open, onClose, items, placeholder = "Search topics / derivations…" }) => {
    const [q, setQ] = useState('');
    const [sel, setSel] = useState(0);
    const inputRef = useRef(null);
    const listRef = useRef(null);

    const filtered = useMemo(() => {
        const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
        if (!terms.length) return items;
        return items.filter((it) => {
            const hay = `${it.label} ${it.hint || ''} ${it.group} ${it.keywords || ''}`.toLowerCase();
            return terms.every((t) => hay.includes(t));
        });
    }, [q, items]);

    useEffect(() => {
        if (open) {
            setQ('');
            setSel(0);
            setTimeout(() => inputRef.current?.focus(), 30);
        }
    }, [open]);
    useEffect(() => setSel(0), [q]);
    useEffect(() => {
        listRef.current?.querySelector(`[data-idx="${sel}"]`)?.scrollIntoView({ block: 'nearest' });
    }, [sel]);

    const onKey = (e) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSel((s) => Math.min(filtered.length - 1, s + 1));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSel((s) => Math.max(0, s - 1));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            const it = filtered[sel];
            if (it) {
                onClose();
                it.run();
            }
        } else if (e.key === 'Escape') {
            onClose();
        }
    };

    let lastGroup = null;
    return (
        <AnimatePresence>
            {open && (
                <>
                    <motion.div className="dv-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
                    <motion.div
                        className="dv-palette"
                        initial={{ opacity: 0, y: -10, scale: 0.98, x: '-50%' }}
                        animate={{ opacity: 1, y: 0, scale: 1, x: '-50%' }}
                        exit={{ opacity: 0, y: -6, scale: 0.98, x: '-50%' }}
                        transition={{ duration: 0.22, ease: EASE }}
                        role="dialog"
                        aria-modal="true"
                        aria-label="Quick navigation"
                    >
                        <div className="flex items-center gap-3 px-4 h-14" style={{ borderBottom: '1px solid var(--line)' }}>
                            <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--ink-3)' }} />
                            <input
                                ref={inputRef}
                                id="dv-palette-input"
                                value={q}
                                onChange={(e) => setQ(e.target.value)}
                                onKeyDown={onKey}
                                placeholder={placeholder}
                                aria-label="Search"
                                autoComplete="off"
                            />
                            <button className="dv-kbd shrink-0" onClick={onClose}>esc</button>
                        </div>
                        <div ref={listRef} className="flex-1 overflow-y-auto p-2 dv-scroll">
                            {filtered.length === 0 && (
                                <p className="text-center text-sm py-10" style={{ color: 'var(--ink-3)' }}>Nothing matches “{q}”.</p>
                            )}
                            {filtered.map((it, idx) => {
                                const header = it.group !== lastGroup ? it.group : null;
                                lastGroup = it.group;
                                const Icon = it.icon;
                                return (
                                    <React.Fragment key={it.id}>
                                        {header && <div className="dv-eyebrow px-3 pt-3 pb-1.5">{header}</div>}
                                        <button
                                            data-idx={idx}
                                            className={`dv-palette-item ${idx === sel ? 'is-sel' : ''}`}
                                            onMouseMove={() => setSel(idx)}
                                            onClick={() => {
                                                onClose();
                                                it.run();
                                            }}
                                        >
                                            {it.badge != null ? (
                                                <span className="dv-index-num" style={it.badgeStyle}>{it.badge}</span>
                                            ) : Icon ? (
                                                <span className="w-7 h-7 grid place-items-center shrink-0" style={{ color: 'var(--ink-3)' }}><Icon className="w-4 h-4" /></span>
                                            ) : null}
                                            <span className="flex-1 min-w-0 truncate">{it.label}</span>
                                            {it.hint && <span className="text-xs shrink-0 hidden sm:inline" style={{ color: 'var(--ink-4)' }}>{it.hint}</span>}
                                            {idx === sel && <CornerDownLeft className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--ink-3)' }} />}
                                        </button>
                                    </React.Fragment>
                                );
                            })}
                        </div>
                        <div className="hidden sm:flex items-center gap-4 px-4 h-10 text-[11px]" style={{ borderTop: '1px solid var(--line)', color: 'var(--ink-3)' }}>
                            <span className="flex items-center gap-1.5"><span className="dv-kbd">↑</span><span className="dv-kbd">↓</span> move</span>
                            <span className="flex items-center gap-1.5"><span className="dv-kbd">↵</span> open</span>
                            <span className="flex items-center gap-1.5"><span className="dv-kbd">←</span><span className="dv-kbd">→</span> derivation</span>
                            <span className="flex items-center gap-1.5"><span className="dv-kbd">J</span><span className="dv-kbd">K</span> step</span>
                            <span className="flex items-center gap-1.5"><span className="dv-kbd">R</span> recall</span>
                            <span className="flex items-center gap-1.5"><span className="dv-kbd">F</span> focus</span>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

// --------------------------------------------------------------------------
// Bottom sheet — drag down (or tap outside) to dismiss.
// --------------------------------------------------------------------------
export const Sheet = ({ open, onClose, children, label }) => {
    const controls = useDragControls();
    return (
        <AnimatePresence>
            {open && (
                <>
                    <motion.div className="dv-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
                    <motion.div
                        className="dv-sheet"
                        role="dialog"
                        aria-modal="true"
                        aria-label={label}
                        initial={{ y: '100%' }}
                        animate={{ y: 0 }}
                        exit={{ y: '100%' }}
                        transition={{ type: 'spring', damping: 32, stiffness: 320 }}
                        drag="y"
                        dragControls={controls}
                        dragListener={false}
                        dragConstraints={{ top: 0, bottom: 0 }}
                        dragElastic={{ top: 0, bottom: 0.6 }}
                        onDragEnd={(_, info) => {
                            if (info.offset.y > 110 || info.velocity.y > 600) onClose();
                        }}
                    >
                        {/* The grip is the drag handle so the list inside can still scroll. */}
                        <div
                            className="pt-1 pb-1 cursor-grab active:cursor-grabbing touch-none"
                            onPointerDown={(e) => controls.start(e)}
                        >
                            <div className="dv-sheet-handle" />
                        </div>
                        {children}
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

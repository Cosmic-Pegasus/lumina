// Fixed-height card reader. One idea per card; swipe, tap the arrows or use the
// keyboard to move. The middle label opens a list of every card for jumping.
import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, List } from 'lucide-react';
import { useCardPosition } from './progress';
import { Sheet } from './Sheet';

const variants = {
    enter: (dir) => ({ x: dir * 48, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir) => ({ x: dir * -48, opacity: 0 }),
};

export function Pager({ cards, storageKey, tone, onFinish, finishLabel = 'Done' }) {
    const [stored, setStored] = useCardPosition(storageKey);
    const index = Math.min(stored, Math.max(0, cards.length - 1));
    const [dir, setDir] = useState(1);
    const [tocOpen, setTocOpen] = useState(false);
    const reduce = useReducedMotion();

    const go = useCallback((to) => {
        if (to < 0 || to >= cards.length) return;
        setDir(to > index ? 1 : -1);
        setStored(to);
    }, [cards.length, index, setStored]);

    useEffect(() => {
        const onKey = (e) => {
            const tag = document.activeElement?.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA' || document.querySelector('.cs-sheet')) return;
            if (e.key === 'ArrowRight') go(index + 1);
            if (e.key === 'ArrowLeft') go(index - 1);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [go, index]);

    if (!cards.length) return null;
    const card = cards[index];
    const last = index === cards.length - 1;
    const segmented = cards.length <= 14;

    return (
        <div className="cs-pager" data-tone={tone}>
            <div className="cs-pager-progress" aria-hidden>
                {segmented
                    ? cards.map((c, i) => <span key={c.key} className={`cs-seg ${i < index ? 'is-past' : ''} ${i === index ? 'is-now' : ''}`} />)
                    : <span className="cs-bar"><span style={{ width: `${((index + 1) / cards.length) * 100}%` }} /></span>}
            </div>

            <div className="cs-pager-stage">
                <AnimatePresence initial={false} custom={dir} mode="popLayout">
                    <motion.article
                        key={card.key}
                        className="cs-card"
                        custom={dir}
                        variants={reduce ? undefined : variants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{ type: 'spring', stiffness: 420, damping: 40, opacity: { duration: 0.18 } }}
                        drag="x"
                        dragDirectionLock
                        dragConstraints={{ left: 0, right: 0 }}
                        dragElastic={0.16}
                        onDragEnd={(_, info) => {
                            if (info.offset.x < -70 || info.velocity.x < -450) go(index + 1);
                            else if (info.offset.x > 70 || info.velocity.x > 450) go(index - 1);
                        }}
                        aria-roledescription="card"
                        aria-label={`${card.title}, ${index + 1} of ${cards.length}`}
                    >
                        <div className="cs-card-scroll" data-lenis-prevent>
                            {card.eyebrow && <div className="cs-eyebrow cs-card-eyebrow">{card.eyebrow}</div>}
                            {card.node}
                        </div>
                    </motion.article>
                </AnimatePresence>
            </div>

            <nav className="cs-pager-controls" aria-label="Card navigation">
                <button type="button" className="cs-iconbtn is-lg" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous card">
                    <ArrowLeft size={20} />
                </button>
                <button type="button" className="cs-pager-label" onClick={() => setTocOpen(true)} aria-label="Jump to a card">
                    <List size={14} aria-hidden />
                    <span className="cs-pager-title">{card.title}</span>
                    <span className="cs-pager-count">{index + 1}/{cards.length}</span>
                </button>
                {last && onFinish ? (
                    <button type="button" className="cs-btn is-primary is-finish" onClick={onFinish}>
                        <Check size={18} /> <span>{finishLabel}</span>
                    </button>
                ) : (
                    <button type="button" className="cs-iconbtn is-lg is-accent" onClick={() => go(index + 1)} disabled={last} aria-label="Next card">
                        <ArrowRight size={20} />
                    </button>
                )}
            </nav>

            <Sheet open={tocOpen} onClose={() => setTocOpen(false)} eyebrow="Jump to" title="In this set" tone={tone}>
                <ol className="cs-toc">
                    {cards.map((c, i) => (
                        <li key={c.key}>
                            <button type="button" className={`cs-toc-row ${i === index ? 'is-now' : ''}`} onClick={() => { go(i); setTocOpen(false); }}>
                                <span className="cs-toc-n">{String(i + 1).padStart(2, '0')}</span>
                                <span className="cs-toc-t">{c.title}</span>
                                {i < index && <Check size={14} className="cs-toc-check" aria-label="seen" />}
                            </button>
                        </li>
                    ))}
                </ol>
            </Sheet>
        </div>
    );
}

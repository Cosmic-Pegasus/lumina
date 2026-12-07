// Small presentational pieces shared by every reader.
import { useState } from 'react';
import { AlertTriangle, ChevronDown, Lightbulb, ShieldCheck } from 'lucide-react';
import { Eq, Tex } from './Tex';

export function CardTitle({ children, sub }) {
    return (
        <header className="cs-card-head">
            <h2 className="cs-card-title"><Tex>{children}</Tex></h2>
            {sub && <p className="cs-card-sub">{sub}</p>}
        </header>
    );
}

const CALLOUT = {
    trap: { Icon: AlertTriangle, label: 'Watch out' },
    save: { Icon: ShieldCheck, label: 'Save the half mark' },
    tip: { Icon: Lightbulb, label: 'Remember' },
};
export function Callout({ kind = 'tip', label, children }) {
    if (!children) return null;
    const c = CALLOUT[kind];
    return (
        <aside className="cs-callout" data-kind={kind}>
            <c.Icon size={16} aria-hidden />
            <div>
                <div className="cs-callout-label">{label || c.label}</div>
                <Tex as="p">{children}</Tex>
            </div>
        </aside>
    );
}

/** Answer points the way a topper writes them, each with its mark. */
export function Points({ points }) {
    if (!points?.length) return null;
    return (
        <ol className="cs-points">
            {points.map((pt, i) => (
                <li key={i}>
                    <Tex>{pt.point_text}</Tex>
                    {pt.marks_given && <span className="cs-mark">{pt.marks_given.replace(/[[\]]/g, '').replace(/\s*Marks?/i, 'm').replace(/\.0m/, 'm')}</span>}
                </li>
            ))}
        </ol>
    );
}

export function Steps({ steps, onLink }) {
    if (!steps?.length) return null;
    return (
        <ol className="cs-steps">
            {steps.map((s, i) => (
                <li key={i}>
                    <span className="cs-steps-n">{s.step_no ?? i + 1}</span>
                    <div className="cs-steps-body">
                        <Tex as="p">{s.text}</Tex>
                        {s.equations?.map((e) => <Eq key={e}>{e}</Eq>)}
                        {s.linked_deriv_id && onLink && onLink(s.linked_deriv_id)}
                    </div>
                </li>
            ))}
        </ol>
    );
}

export function Reveal({ label = 'Show answer', children, defaultOpen = false }) {
    const [open, setOpen] = useState(defaultOpen);
    return (
        <div className={`cs-reveal-block ${open ? 'is-open' : ''}`}>
            {!open ? (
                <button type="button" className="cs-btn is-ghost is-block" onClick={() => setOpen(true)}>{label}</button>
            ) : children}
        </div>
    );
}

export function Fold({ title, children }) {
    const [open, setOpen] = useState(false);
    return (
        <div className={`cs-fold ${open ? 'is-open' : ''}`}>
            <button type="button" className="cs-fold-head" onClick={() => setOpen(!open)} aria-expanded={open}>
                <span>{title}</span><ChevronDown size={16} aria-hidden />
            </button>
            {open && <div className="cs-fold-body">{children}</div>}
        </div>
    );
}

export function MarkingScheme({ items, stepWord = 'step' }) {
    if (!items?.length) return null;
    const total = items.reduce((a, m) => a + (Number(m.marks) || 0), 0);
    return (
        <div className="cs-scheme">
            <ul>
                {items.map((m, i) => (
                    <li key={i}>
                        <span className="cs-scheme-m">{m.marks}</span>
                        <span><Tex>{m.checkpoint}</Tex>{m.at_steps?.length ? <span className="cs-quiet cs-small"> · {stepWord} {m.at_steps.join(', ')}</span> : null}</span>
                    </li>
                ))}
            </ul>
            <div className="cs-scheme-total"><span>Total</span><strong>{total} marks</strong></div>
        </div>
    );
}

export function Mistakes({ list }) {
    if (!list?.length) return null;
    return (
        <ul className="cs-mistakes">
            {list.map((m, i) => (
                <li key={i}>
                    <div className="cs-mistake-wrong"><span className="cs-eyebrow">Students write</span><Tex as="p">{m.mistake || m.what_students_do_wrong}</Tex></div>
                    <div className="cs-mistake-right"><span className="cs-eyebrow">Write instead</span><Tex as="p">{m.correct_practice || m.what_to_do_instead}</Tex></div>
                    {m.marks_lost_at && <span className="cs-quiet cs-small">Marks lost at: {m.marks_lost_at}</span>}
                </li>
            ))}
        </ul>
    );
}

export function QA({ items }) {
    if (!items?.length) return null;
    return (
        <div className="cs-stack">
            {items.map((q, i) => (
                <article key={i} className="cs-panel">
                    <Tex as="p" className="cs-qa-q">{q.question}</Tex>
                    <Reveal label="Show answer"><Tex as="p" className="cs-qa-a">{q.answer}</Tex></Reveal>
                </article>
            ))}
        </div>
    );
}

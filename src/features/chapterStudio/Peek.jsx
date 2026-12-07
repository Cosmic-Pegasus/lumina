// Cross-links. Anything that refers to a derivation, graph, formula or question
// opens a small peek first (so the student never loses their place), and the
// peek leads to the one canonical page where that item lives.
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, FunctionSquare, LineChart, PenLine, Sigma, Target, BookOpen } from 'lucide-react';
import { chapter, refKind, shortId } from './data';
import { Sheet } from './Sheet';
import { Eq, Tex } from './Tex';
import { Diagram } from './Diagram';

export const BASE = '/physics/chapter-2';
export function routeFor(kind, id, extra = '') {
    switch (kind) {
        case 'deriv': return `${BASE}/derivations/${id}`;
        case 'graph': return `${BASE}/graphs/${id}`;
        case 'question': return `${BASE}/practice/${id}`;
        case 'note':
        case 'topic': return `${BASE}/notes/${id}${extra}`;
        default: return BASE;
    }
}

export const KIND = {
    note: { label: 'Notes', tone: 'sage', Icon: BookOpen },
    topic: { label: 'Topic', tone: 'sage', Icon: BookOpen },
    deriv: { label: 'Derivation', tone: 'peach', Icon: PenLine },
    graph: { label: 'Graph', tone: 'lilac', Icon: LineChart },
    question: { label: 'Question', tone: 'sky', Icon: Target },
    formula: { label: 'Formula', tone: 'sand', Icon: Sigma },
    arch: { label: 'Question type', tone: 'sky', Icon: FunctionSquare },
};

const PeekContext = createContext(() => {});
export const usePeek = () => useContext(PeekContext);

export function PeekProvider({ children }) {
    const [id, setId] = useState(null);
    const navigate = useNavigate();
    const close = useCallback(() => setId(null), []);
    const openRoute = useCallback((to) => { setId(null); navigate(to); }, [navigate]);
    const kind = refKind(id);
    const meta = KIND[kind];

    return (
        <PeekContext.Provider value={setId}>
            {children}
            <Sheet
                open={!!id}
                onClose={close}
                tone={meta?.tone}
                eyebrow={meta ? `${meta.label} · ${shortId(id)}` : ''}
                title={id ? <PeekTitle id={id} kind={kind} /> : null}
                footer={id ? <PeekFooter id={id} kind={kind} go={openRoute} /> : null}
            >
                {id && <PeekBody id={id} kind={kind} open={setId} />}
            </Sheet>
        </PeekContext.Provider>
    );
}

function PeekTitle({ id, kind }) {
    const t = {
        deriv: chapter.derivations[id]?.title,
        graph: chapter.graphs[id]?.title,
        question: chapter.questions[id]?.title,
        formula: chapter.formulas[id]?.formula_name,
        arch: chapter.archetypes[id]?.question_type_title,
        topic: chapter.topics[id]?.topic_title,
    }[kind];
    return <Tex>{t || 'Not found'}</Tex>;
}

function PeekBody({ id, kind, open }) {
    if (kind === 'deriv') {
        const d = chapter.derivations[id];
        if (!d) return <Missing />;
        const anchor = d.full?.memory_anchor;
        return (
            <div className="cs-stack">
                {d.finalLatex && <div className="cs-result"><Eq>{d.finalLatex}</Eq></div>}
                {anchor ? (
                    <ol className="cs-anchor">
                        <li><span>Start</span><Tex>{anchor.start_with}</Tex></li>
                        <li><span>Trick</span><Tex>{anchor.key_trick}</Tex></li>
                        <li><span>Land</span><Tex>{anchor.land_at}</Tex></li>
                    </ol>
                ) : <Missing soft />}
            </div>
        );
    }
    if (kind === 'graph') {
        const g = chapter.graphs[id];
        if (!g) return <Missing />;
        const main = g.full?.diagrams?.[0];
        return (
            <div className="cs-stack">
                {main && <Diagram svg={main.svg} compact />}
                {g.looksLike && <p className="cs-lede"><Tex>{g.looksLike}</Tex></p>}
                {!g.full && <Missing soft />}
            </div>
        );
    }
    if (kind === 'formula') {
        const f = chapter.formulas[id];
        if (!f) return <Missing />;
        return (
            <div className="cs-stack">
                <div className="cs-result"><Eq>{f.formula_latex}</Eq></div>
                <Variables list={f.variables} />
                {f.scalar_or_vector_and_direction && <p className="cs-quiet"><Tex>{f.scalar_or_vector_and_direction}</Tex></p>}
            </div>
        );
    }
    if (kind === 'arch') {
        const a = chapter.archetypes[id];
        if (!a) return <Missing />;
        return (
            <div className="cs-stack">
                <div className="cs-result"><Eq>{a.formula_and_method_to_use_latex}</Eq></div>
                {a.asked_in_board_exam?.length > 0 && <p className="cs-quiet">Asked in {a.asked_in_board_exam.join(' · ')}</p>}
                {a.mapped_question_ids?.length > 0 && (
                    <div>
                        <div className="cs-eyebrow">Practise this type</div>
                        <div className="cs-chiprow">{a.mapped_question_ids.map((q) => <LinkChip key={q} id={q} onOpen={open} />)}</div>
                    </div>
                )}
            </div>
        );
    }
    if (kind === 'question') {
        const q = chapter.questions[id];
        if (!q) return <Missing />;
        return (
            <div className="cs-stack">
                <div className="cs-chiprow"><span className="cs-pill">{q.format.label}</span><span className="cs-pill">{q.marks} {q.marks === 1 ? 'mark' : 'marks'}</span></div>
                <p className="cs-lede cs-clamp"><Tex>{q.full.question_statement?.text}</Tex></p>
            </div>
        );
    }
    if (kind === 'topic') {
        const t = chapter.topics[id];
        return t?.available ? <p className="cs-lede"><Tex>{t.level_1_pass_guarantee?.what_it_actually_means}</Tex></p> : <Missing soft />;
    }
    return <Missing />;
}

function PeekFooter({ id, kind, go }) {
    const ready = {
        deriv: !!chapter.derivations[id]?.full,
        graph: !!chapter.graphs[id]?.full,
        question: !!chapter.questions[id],
        topic: !!chapter.topics[id]?.available,
    }[kind];
    if (kind === 'formula') {
        const f = chapter.formulas[id];
        return f ? <button type="button" className="cs-btn is-ghost is-block" onClick={() => go(routeFor('topic', f.topic_id))}>Open its topic notes <ArrowUpRight size={16} /></button> : null;
    }
    if (kind === 'arch') return null;
    if (!ready) return <p className="cs-quiet cs-center">The full walkthrough is being written and will appear here soon.</p>;
    const verb = { deriv: 'Open derivation', graph: 'Open graph', question: 'Solve it', topic: 'Open notes' }[kind];
    return <button type="button" className="cs-btn is-primary is-block" onClick={() => go(routeFor(kind, id))}>{verb} <ArrowUpRight size={16} /></button>;
}

function Missing({ soft }) {
    return <p className="cs-quiet">{soft ? 'The full walkthrough is on its way. The summary above is all you need for now.' : 'This item isn’t available yet.'}</p>;
}

export function Variables({ list }) {
    if (!list?.length) return null;
    return (
        <dl className="cs-vars">
            {list.map((v) => (
                <div key={v.symbol} className="cs-var">
                    <dt><Eq inline>{v.symbol}</Eq></dt>
                    <dd>
                        <span>{v.meaning}</span>
                        {v.si_unit && <span className="cs-unit"><Eq inline>{v.si_unit}</Eq></span>}
                    </dd>
                </div>
            ))}
        </dl>
    );
}

/** Small tappable reference to another item, e.g. "Derivation 01". */
export function LinkChip({ id, onOpen, label }) {
    const peek = usePeek();
    const kind = refKind(id);
    const meta = KIND[kind];
    const title = useMemo(() => {
        if (label) return label;
        if (kind === 'formula') return chapter.formulas[id]?.formula_name;
        return null;
    }, [id, kind, label]);
    if (!meta) return null;
    const { Icon } = meta;
    return (
        <button type="button" className="cs-chip" data-tone={meta.tone} onClick={() => (onOpen || peek)(id)}>
            <Icon size={13} aria-hidden />
            <span>{title || `${meta.label} ${shortId(id)}`}</span>
        </button>
    );
}

/** Larger link tile with the item's title, for "go deeper" lists. */
export function LinkTile({ id, done }) {
    const peek = usePeek();
    const kind = refKind(id);
    const meta = KIND[kind];
    const item = kind === 'deriv' ? chapter.derivations[id] : kind === 'graph' ? chapter.graphs[id] : kind === 'question' ? chapter.questions[id] : null;
    if (!meta || !item) return null;
    const { Icon } = meta;
    return (
        <button type="button" className="cs-tile" data-tone={meta.tone} onClick={() => peek(id)}>
            <span className="cs-tile-icon"><Icon size={16} /></span>
            <span className="cs-tile-text">
                <span className="cs-eyebrow">{meta.label} {shortId(id)}{done ? ' · done' : ''}</span>
                <span className="cs-tile-title"><Tex>{item.title}</Tex></span>
            </span>
            <ArrowUpRight size={16} className="cs-tile-go" aria-hidden />
        </button>
    );
}

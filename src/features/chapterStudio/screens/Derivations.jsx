import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Check } from 'lucide-react';
import { chapter, shortId } from '../data';
import { useProgress } from '../progress';
import { BASE, LinkChip } from '../Peek';
import { Screen, useBack } from '../Shell';
import { Pager } from '../Pager';
import { Diagram } from '../Diagram';
import { Eq, Tex } from '../Tex';
import { Callout, CardTitle, Fold, MarkingScheme, Mistakes, QA } from '../blocks';
import { Segmented } from './Notes';

export function LibraryList({ eyebrow, title, order, registry, planIds, kind, tone, renderExtra }) {
    const { isDone } = useProgress();
    const peekNav = useNavigate();
    const [scope, setScope] = useState(planIds?.length ? 'plan' : 'all');
    const ids = scope === 'plan' ? planIds : order;
    const prefix = { deriv: 'deriv', graph: 'graph' }[kind];
    return (
        <Screen eyebrow={eyebrow} title={title}>
            <div className="cs-page">
                {planIds?.length > 0 && (
                    <Segmented value={scope} onChange={setScope} options={[{ value: 'plan', label: `In your plan · ${planIds.length}` }, { value: 'all', label: `All · ${order.length}` }]} />
                )}
                <ul className="cs-library" data-tone={tone}>
                    {ids.map((id) => {
                        const item = registry[id];
                        if (!item) return null;
                        const done = isDone(`${prefix}:${id}`);
                        return (
                            <li key={id}>
                                <button type="button" className={`cs-libitem ${item.full ? '' : 'is-soon'} ${done ? 'is-done' : ''}`} onClick={() => peekNav(`${BASE}/${kind === 'deriv' ? 'derivations' : 'graphs'}/${id}`)}>
                                    <span className="cs-libitem-top">
                                        <span className="cs-libitem-id">{kind === 'deriv' ? 'D' : 'G'}{shortId(id)}</span>
                                        {item.priority?.key === 'must' && <span className="cs-pill is-tiny" data-tone="warm">Must do</span>}
                                        {!item.full && <span className="cs-pill is-tiny">Soon</span>}
                                        {done && <span className="cs-libitem-done"><Check size={12} strokeWidth={3} /></span>}
                                    </span>
                                    <span className="cs-libitem-title"><Tex>{item.title}</Tex></span>
                                    {renderExtra?.(item)}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </Screen>
    );
}

export function DerivationList() {
    const { plan } = useProgress();
    return (
        <LibraryList
            eyebrow="One home for every derivation" title="Derivations" kind="deriv" tone="peach"
            order={chapter.derivationOrder} registry={chapter.derivations} planIds={plan?.assigned_deriv_ids}
            renderExtra={(d) => d.finalLatex && <span className="cs-libitem-eq"><Eq inline>{d.finalLatex.replace(/\\boxed\{([\s\S]*)\}$/, '$1')}</Eq></span>}
        />
    );
}

function SoonScreen({ back, title, eyebrow, children }) {
    return (
        <Screen focus back={back} eyebrow={eyebrow} title={title}>
            <div className="cs-page cs-soon">
                {children}
                <p className="cs-quiet">The full step-by-step walkthrough is being written. Everything you need for now is above.</p>
            </div>
        </Screen>
    );
}

export function DerivationDetail() {
    const { id } = useParams();
    const back = useBack(`${BASE}/derivations`);
    const { setDone, isDone } = useProgress();
    const entry = chapter.derivations[id];
    const d = entry?.full;

    const cards = useMemo(() => {
        if (!d) return [];
        const a = d.answer || {};
        const diagramsAt = (place) => (a.diagrams || []).filter((g) => g.placement === place);
        const stepPlaces = new Set((a.steps || []).map((s) => `step_${s.step_no}`));
        const tailDiagrams = (a.diagrams || []).filter((g) => g.placement !== 'start' && !stepPlaces.has(g.placement));
        const out = [];
        out.push({
            key: 'cover', title: 'Overview', eyebrow: `Derivation ${shortId(id)} · ${d.total_marks} marks`,
            node: (
                <>
                    <CardTitle>{d.title}</CardTitle>
                    <div className="cs-chiprow">
                        <span className="cs-pill" data-tone={entry.priority.key === 'must' ? 'warm' : undefined}>{entry.priority.label}</span>
                        {d.section && <span className="cs-pill">Section {d.section}</span>}
                    </div>
                    <div className="cs-asked">
                        <div className="cs-eyebrow">How it’s asked</div>
                        <ul>{d.how_asked?.map((h) => <li key={h.question}><Tex>{h.question}</Tex></li>)}</ul>
                    </div>
                    {d.trigger_keywords?.length > 0 && (
                        <div className="cs-stack-sm">
                            <div className="cs-eyebrow">If you see these words, it’s this derivation</div>
                            <div className="cs-chiprow">{d.trigger_keywords.map((k) => <span key={k} className="cs-keyword">{k}</span>)}</div>
                        </div>
                    )}
                    {d.pyq_citations?.length > 0 && <p className="cs-quiet cs-small">Asked in {d.pyq_citations.join(' · ')}</p>}
                </>
            ),
        });
        if (d.memory_anchor) out.push({
            key: 'anchor', title: 'Memory anchor', eyebrow: 'Remember it in three moves',
            node: (
                <>
                    <CardTitle sub="If you remember nothing else, remember these.">Three moves</CardTitle>
                    <ol className="cs-anchor is-large">
                        <li><span>Start</span><Tex>{d.memory_anchor.start_with}</Tex></li>
                        <li><span>Trick</span><Tex>{d.memory_anchor.key_trick}</Tex></li>
                        <li><span>Land</span><Tex>{d.memory_anchor.land_at}</Tex></li>
                    </ol>
                </>
            ),
        });
        out.push({
            key: 'setup', title: 'Set up', eyebrow: 'Begin your answer',
            node: (
                <>
                    <CardTitle>Set up</CardTitle>
                    {diagramsAt('start').map((g) => <Diagram key={g.diagram_id} svg={g.svg} caption={g.caption} labels={g.required_labels_drawn} />)}
                    <ul className="cs-setup">{a.setup?.map((s) => <li key={s}><Tex>{s}</Tex></li>)}</ul>
                </>
            ),
        });
        (a.steps || []).forEach((s, i) => out.push({
            key: `s${i}`, title: `Step ${s.step_no}`, eyebrow: `Step ${s.step_no} of ${a.steps.length}`,
            node: (
                <div className="cs-step-card">
                    <span className="cs-step-big" aria-hidden>{s.step_no}</span>
                    <Tex as="p" className="cs-lede">{s.text}</Tex>
                    {s.equations?.map((e) => <Eq key={e}>{e}</Eq>)}
                    {diagramsAt(`step_${s.step_no}`).map((g) => <Diagram key={g.diagram_id} svg={g.svg} caption={g.caption} labels={g.required_labels_drawn} />)}
                </div>
            ),
        }));
        out.push({
            key: 'result', title: 'Result', eyebrow: 'Box this',
            node: (
                <>
                    <CardTitle>Final result</CardTitle>
                    <div className="cs-result is-hero"><Eq>{a.final_result?.latex}</Eq></div>
                    {a.final_result?.condition && <p className="cs-quiet cs-center">Valid when <Tex>{a.final_result.condition}</Tex></p>}
                    {tailDiagrams.map((g) => <Diagram key={g.diagram_id} svg={g.svg} caption={g.caption} labels={g.required_labels_drawn} />)}
                    {d.accepted_alternate_methods?.length > 0 && (
                        <Fold title="Other accepted methods">
                            <ul className="cs-setup">{d.accepted_alternate_methods.map((m) => <li key={m}><Tex>{m}</Tex></li>)}</ul>
                        </Fold>
                    )}
                </>
            ),
        });
        if (d.marking_scheme?.length) out.push({
            key: 'scheme', title: 'Marking scheme', eyebrow: 'Where the marks are',
            node: (<><CardTitle sub="What the examiner ticks.">Marking scheme</CardTitle><MarkingScheme items={d.marking_scheme} /></>),
        });
        if (d.common_mistakes?.length || d.exam_extras?.numerical_trap) out.push({
            key: 'mistakes', title: 'Mistakes', eyebrow: 'Where students lose marks',
            node: (
                <>
                    <CardTitle>Avoid these</CardTitle>
                    <Mistakes list={d.common_mistakes} />
                    {d.exam_extras?.numerical_trap && (
                        <Callout kind="trap" label="Numerical trap">{`${d.exam_extras.numerical_trap.pattern} — ${d.exam_extras.numerical_trap.key_step}`}</Callout>
                    )}
                </>
            ),
        });
        const links = [...(d.system_links?.linked_graph_ids || []), ...(d.system_links?.linked_question_ids || []).slice(0, 6)];
        out.push({
            key: 'practice', title: 'Check yourself', eyebrow: 'Quick check',
            node: (
                <>
                    <CardTitle>Check yourself</CardTitle>
                    <QA items={d.exam_extras?.linked_questions} />
                    {links.length > 0 && (
                        <div className="cs-related">
                            <div className="cs-eyebrow">Connected</div>
                            <div className="cs-chiprow">{links.map((l) => <LinkChip key={l} id={l} />)}</div>
                        </div>
                    )}
                </>
            ),
        });
        return out;
    }, [d, id, entry]);

    if (!entry) return null;
    if (!d) {
        return (
            <SoonScreen back={`${BASE}/derivations`} eyebrow={`Derivation ${shortId(id)}`} title={entry.title}>
                <CardTitle sub={entry.marksLabel}>{entry.title}</CardTitle>
                {entry.finalLatex && <div className="cs-result is-hero"><Eq>{entry.finalLatex}</Eq></div>}
            </SoonScreen>
        );
    }
    const key = `deriv:${id}`;
    return (
        <Screen focus fill back={`${BASE}/derivations`} eyebrow={`Derivation ${shortId(id)}`} title={d.title} tone="peach">
            <Pager key={key} cards={cards} storageKey={key} tone="peach" finishLabel={isDone(key) ? 'Done' : 'I can write this'} onFinish={() => { setDone(key, true); back(); }} />
        </Screen>
    );
}

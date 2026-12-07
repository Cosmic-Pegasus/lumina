import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Check, Lightbulb } from 'lucide-react';
import { chapter, correctOptionKey, shortId, TIERS } from '../data';
import { useProgress } from '../progress';
import { BASE, LinkChip } from '../Peek';
import { Screen, useBack } from '../Shell';
import { Pager } from '../Pager';
import { Diagram } from '../Diagram';
import { Eq, Tex } from '../Tex';
import { Callout, CardTitle, MarkingScheme, Mistakes, Steps } from '../blocks';
import { Segmented } from './Notes';

const FILTERS = [
    { key: 'all', label: 'All' },
    { key: '1', label: '1 mark', test: (q) => q.marks === 1 },
    { key: '2', label: '2 marks', test: (q) => q.marks === 2 },
    { key: '3', label: '3 marks', test: (q) => q.marks === 3 },
    { key: 'long', label: 'Case & long', test: (q) => q.marks >= 4 },
];

export function PracticeList() {
    const { plan, isDone } = useProgress();
    const navigate = useNavigate();
    const planIds = (plan?.assigned_question_ids || []).filter((id) => chapter.questions[id]);
    const [scope, setScope] = useState(planIds.length ? 'plan' : 'all');
    const [filter, setFilter] = useState('all');
    const base = scope === 'plan' ? planIds : chapter.questionOrder;
    const test = FILTERS.find((f) => f.key === filter)?.test;
    const ids = base.filter((id) => !test || test(chapter.questions[id]));
    const solved = base.filter((id) => isDone(`q:${id}`)).length;

    return (
        <Screen eyebrow={`${solved} of ${base.length} solved`} title="Practice">
            <div className="cs-page">
                {planIds.length > 0 && (
                    <Segmented value={scope} onChange={setScope} options={[{ value: 'plan', label: `In your plan · ${planIds.length}` }, { value: 'all', label: `All · ${chapter.questionOrder.length}` }]} />
                )}
                <div className="cs-filters" role="toolbar" aria-label="Filter by marks">
                    {FILTERS.map((f) => (
                        <button key={f.key} type="button" className={`cs-filter ${filter === f.key ? 'is-on' : ''}`} onClick={() => setFilter(f.key)} aria-pressed={filter === f.key}>{f.label}</button>
                    ))}
                </div>
                <ul className="cs-qlist">
                    {ids.map((id) => {
                        const q = chapter.questions[id];
                        const done = isDone(`q:${id}`);
                        return (
                            <li key={id}>
                                <button type="button" className={`cs-qrow ${done ? 'is-done' : ''}`} onClick={() => navigate(`${BASE}/practice/${id}`, { state: { list: ids } })}>
                                    <span className="cs-qrow-marks" data-m={q.marks}>{q.marks}<small>m</small></span>
                                    <span className="cs-row-text">
                                        <span className="cs-row-title"><Tex>{q.title}</Tex></span>
                                        <span className="cs-row-sub">Q{shortId(id)} · {q.format.label} · {TIERS[q.tier].name}</span>
                                    </span>
                                    {done && <span className="cs-libitem-done"><Check size={12} strokeWidth={3} /></span>}
                                </button>
                            </li>
                        );
                    })}
                    {ids.length === 0 && <li className="cs-quiet cs-center cs-empty">Nothing here with this filter.</li>}
                </ul>
            </div>
        </Screen>
    );
}

function Options({ q }) {
    const opts = q.question_statement?.options || [];
    const correct = correctOptionKey(q);
    const [picked, setPicked] = useState(null);
    if (!opts.length) return null;
    return (
        <div className="cs-options" role="radiogroup" aria-label="Options">
            {opts.map((o) => {
                const state = picked == null ? '' : o.key === correct ? 'is-right' : o.key === picked ? 'is-wrong' : 'is-dim';
                return (
                    <button key={o.key} type="button" role="radio" aria-checked={picked === o.key} className={`cs-option ${state}`} onClick={() => picked == null && setPicked(o.key)} disabled={picked != null && picked !== o.key && o.key !== correct}>
                        <span className="cs-option-key">{o.key}</span>
                        <Tex className="cs-option-text">{o.text}</Tex>
                    </button>
                );
            })}
            {picked != null && (
                <p className={`cs-verdict ${picked === correct ? 'is-right' : 'is-wrong'}`}>
                    {picked === correct ? 'Correct. Swipe on to see why.' : `Not quite. The answer is ${correct}. The next card shows why.`}
                </p>
            )}
        </div>
    );
}

export function QuestionDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const back = useBack(`${BASE}/practice`);
    const { plan, isDone, setDone } = useProgress();
    const entry = chapter.questions[id];
    const q = entry?.full;
    const [hint, setHint] = useState(false);

    const cards = useMemo(() => {
        if (!q) return [];
        const st = q.question_statement || {};
        const a = q.answer || {};
        const at = (place) => (a.diagrams || []).filter((d) => d.placement === place);
        const out = [];
        out.push({
            key: 'q', title: 'Question', eyebrow: `${q.source_citation || 'Practice'}`,
            node: (
                <>
                    <div className="cs-chiprow">
                        <span className="cs-pill" data-tone="sky">{entry.format.label}</span>
                        <span className="cs-pill">{q.total_marks} {q.total_marks === 1 ? 'mark' : 'marks'}</span>
                        {q.section && <span className="cs-pill">Section {q.section}</span>}
                    </div>
                    <Tex as="p" className="cs-question">{st.text}</Tex>
                    {at('question').map((d) => <Diagram key={d.diagram_id} svg={d.svg} caption={d.caption} labels={d.required_labels_drawn} />)}
                    {st.sub_parts?.length > 0 && (
                        <ol className="cs-subparts">
                            {st.sub_parts.map((sp) => (
                                <li key={sp.part_label}>
                                    <span className="cs-subpart-label">{sp.part_label}</span>
                                    <Tex>{sp.text}</Tex>
                                    {sp.marks != null && <span className="cs-mark">{sp.marks}m</span>}
                                </li>
                            ))}
                        </ol>
                    )}
                    <Options q={q} />
                    {q.trigger_clue && (hint ? (
                        <Callout kind="tip" label={`Clue: “${q.trigger_clue.phrase_in_question}”`}>{q.trigger_clue.what_to_do_immediately}</Callout>
                    ) : (
                        <button type="button" className="cs-btn is-ghost is-block" onClick={() => setHint(true)}><Lightbulb size={16} /> Need a nudge?</button>
                    ))}
                </>
            ),
        });
        out.push({
            key: 'sol', title: 'Solution', eyebrow: 'Step by step',
            node: (
                <>
                    <CardTitle>Solution</CardTitle>
                    {a.setup?.length > 0 && (
                        <div className="cs-given">
                            <div className="cs-eyebrow">Given</div>
                            <ul className="cs-setup">{a.setup.map((s) => <li key={s}><Tex>{s}</Tex></li>)}</ul>
                        </div>
                    )}
                    <Steps
                        steps={a.steps}
                        onLink={(did) => <div className="cs-chiprow"><LinkChip id={did} label={`Uses derivation ${shortId(did)}`} /></div>}
                    />
                    {(a.steps || []).flatMap((s) => at(`step_${s.step_no}`)).map((d) => <Diagram key={d.diagram_id} svg={d.svg} caption={d.caption} labels={d.required_labels_drawn} />)}
                </>
            ),
        });
        out.push({
            key: 'ans', title: 'Answer', eyebrow: 'Final answer',
            node: (
                <>
                    <div className="cs-result is-hero"><Eq>{a.final_result?.latex}</Eq></div>
                    {a.final_result?.condition && <Tex as="p" className="cs-quiet cs-center">{a.final_result.condition}</Tex>}
                    <MarkingScheme items={q.marking_scheme} />
                </>
            ),
        });
        if (q.common_mistakes?.length || q.board_variations?.length) out.push({
            key: 'twist', title: 'Traps & twists', eyebrow: 'Be ready for',
            node: (
                <>
                    <CardTitle>Traps &amp; twists</CardTitle>
                    <Mistakes list={q.common_mistakes} />
                    {q.board_variations?.map((v) => (
                        <article key={v.twist_id} className="cs-panel">
                            <div className="cs-eyebrow">What if</div>
                            <Tex as="p" className="cs-qa-q">{v.what_if_twist}</Tex>
                            <Tex as="p">{v.simple_explanation}</Tex>
                            {v.equations?.map((e) => <Eq key={e}>{e}</Eq>)}
                        </article>
                    ))}
                    {(q.system_links?.linked_deriv_ids?.length > 0 || q.system_links?.linked_graph_ids?.length > 0) && (
                        <div className="cs-related">
                            <div className="cs-eyebrow">Connected</div>
                            <div className="cs-chiprow">
                                {[...(q.system_links.linked_deriv_ids || []), ...(q.system_links.linked_graph_ids || []), ...(q.system_links.formula_ids || [])].map((l) => <LinkChip key={l} id={l} />)}
                            </div>
                        </div>
                    )}
                </>
            ),
        });
        return out;
    }, [q, entry, hint]);

    if (!q) return null;
    const key = `q:${id}`;
    const sequence = (plan?.assigned_question_ids || chapter.questionOrder).filter((x) => chapter.questions[x]);
    const nextId = sequence[sequence.indexOf(id) + 1];

    return (
        <Screen focus fill back={`${BASE}/practice`} eyebrow={`Question ${shortId(id)}`} title={q.title} tone="sky">
            <Pager
                key={key} cards={cards} storageKey={key} tone="sky"
                finishLabel={nextId ? 'Solved · next' : 'Solved'}
                onFinish={() => {
                    setDone(key, true);
                    if (nextId) navigate(`${BASE}/practice/${nextId}`, { replace: true });
                    else back();
                }}
            />
        </Screen>
    );
}

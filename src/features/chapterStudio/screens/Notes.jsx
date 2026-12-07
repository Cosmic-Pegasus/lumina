import { useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { LEVELS, chapter, shortId } from '../data';
import { useProgress } from '../progress';
import { BASE, LinkChip, LinkTile, Variables } from '../Peek';
import { Screen, useBack } from '../Shell';
import { Pager } from '../Pager';
import { Diagram } from '../Diagram';
import { Eq, Tex } from '../Tex';
import { Callout, CardTitle, Fold, Points } from '../blocks';

function Segmented({ value, onChange, options }) {
    return (
        <div className="cs-seg-control" role="tablist">
            {options.map((o) => (
                <button key={o.value} type="button" role="tab" aria-selected={value === o.value} className={value === o.value ? 'is-on' : ''} onClick={() => onChange(o.value)} disabled={o.disabled}>
                    {o.label}
                </button>
            ))}
        </div>
    );
}
export { Segmented };

export function NotesList() {
    const { plan, isDone, unlockedLevel } = useProgress();
    const navigate = useNavigate();
    const inPlan = plan?.assigned_topic_ids_in_order || [];
    const [scope, setScope] = useState(inPlan.length ? 'plan' : 'all');
    const ids = scope === 'plan' ? inPlan : chapter.topicOrder;
    const levels = plan ? plan.assigned_note_levels.length : 3;

    return (
        <Screen eyebrow="Cheat book" title="Notes">
            <div className="cs-page">
                {plan && (
                    <Segmented value={scope} onChange={setScope} options={[{ value: 'plan', label: `In your plan · ${inPlan.length}` }, { value: 'all', label: `All topics · ${chapter.topicOrder.length}` }]} />
                )}
                <ul className="cs-topics">
                    {ids.map((tid, idx) => {
                        const t = chapter.topics[tid];
                        if (!t) return null;
                        const share = t.mustDo?.marks_share_percent;
                        return (
                            <li key={tid}>
                                <button type="button" className={`cs-topic ${t.available ? '' : 'is-soon'}`} disabled={!t.available} onClick={() => navigate(`${BASE}/notes/${tid}`)}>
                                    <span className="cs-topic-n">{scope === 'plan' ? String(idx + 1).padStart(2, '0') : shortId(tid)}</span>
                                    <span className="cs-topic-text">
                                        <span className="cs-topic-title">{t.topic_title}</span>
                                        <span className="cs-topic-meta">
                                            {t.available ? <>NCERT {t.ncert_section}</> : 'Arriving soon'}
                                            {share ? <> · <span className="cs-accent">{share}% of marks</span></> : null}
                                        </span>
                                    </span>
                                    {t.available && (
                                        <span className="cs-levels" aria-label="Levels completed">
                                            {LEVELS.map((l) => (
                                                <span key={l.n} className={`cs-level-dot ${isDone(`note:${tid}:${l.n}`) ? 'is-done' : ''} ${l.n > Math.max(levels, unlockedLevel) ? 'is-locked' : ''}`} />
                                            ))}
                                        </span>
                                    )}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </Screen>
    );
}

function level1Cards(t) {
    const L = t.level_1_pass_guarantee || {};
    const cards = [];
    cards.push({
        key: 'idea', title: 'The idea', eyebrow: 'Start here',
        node: (
            <>
                <CardTitle>{t.topic_title}</CardTitle>
                <Tex as="p" className="cs-lede">{L.what_it_actually_means}</Tex>
                {t.question_types_asked?.length > 0 && (
                    <div className="cs-asked">
                        <div className="cs-eyebrow">How boards ask it</div>
                        <ul>{t.question_types_asked.map((q) => <li key={q}><Tex>{q}</Tex></li>)}</ul>
                    </div>
                )}
            </>
        ),
    });
    (L.diagram_guides || []).forEach((d, i) => cards.push({
        key: `dg${i}`, title: d.diagram_title, eyebrow: `Draw this · ${d.ncert_figure_reference || 'Diagram'}`,
        node: (
            <>
                <CardTitle>{d.diagram_title}</CardTitle>
                <Diagram svg={d.svg} labels={d.required_labels_drawn} />
                <Tex as="p">{d.what_to_draw}</Tex>
                <Callout kind="trap">{d.angle_or_direction_mistake_to_avoid}</Callout>
                <Callout kind="save">{d.how_not_to_lose_half_mark}</Callout>
            </>
        ),
    }));
    (L.ready_to_write_board_answers || []).forEach((a, i) => cards.push({
        key: `ans${i}`, title: 'Board answer', eyebrow: `Write it like this · ${a.total_marks}`,
        node: (
            <>
                <CardTitle sub={a.board_paper_reference}>{a.question_topic}</CardTitle>
                <Points points={a.answer_points_to_write} />
                {a.answer_svg && (
                    <>
                        <Diagram svg={a.answer_svg.svg} caption={a.answer_svg.caption} labels={a.answer_svg.required_labels_drawn} />
                        <Callout kind="save">{a.answer_svg.how_not_to_lose_half_mark}</Callout>
                    </>
                )}
            </>
        ),
    }));
    (L.formulas_and_examples || []).forEach((f, i) => {
        cards.push({
            key: `f${i}`, title: f.formula_name, eyebrow: `Formula ${shortId(f.formula_id)}`,
            node: (
                <>
                    <CardTitle>{f.formula_name}</CardTitle>
                    <div className="cs-result is-hero"><Eq>{f.formula_latex}</Eq></div>
                    {f.variables?.length > 0 && <Fold title={`What each symbol means · ${f.variables.length}`}><Variables list={f.variables} /></Fold>}
                    <div className="cs-facts">
                        {f.scalar_or_vector_and_direction && <div><span className="cs-eyebrow">Nature</span><Tex>{f.scalar_or_vector_and_direction}</Tex></div>}
                        {f.dimensional_formula && <div><span className="cs-eyebrow">Dimensions</span><Eq inline>{f.dimensional_formula}</Eq></div>}
                    </div>
                    {f.related_links?.length > 0 && (
                        <div className="cs-related">
                            <div className="cs-eyebrow">Connected</div>
                            <div className="cs-chiprow">{f.related_links.map((id) => <LinkChip key={id} id={id} />)}</div>
                        </div>
                    )}
                </>
            ),
        });
        const ex = f.quick_board_example;
        if (ex) cards.push({
            key: `ex${i}`, title: 'Worked board example', eyebrow: `Try it · ${ex.asked_in_year || 'Board question'}`,
            node: (
                <>
                    <Tex as="p" className="cs-question">{ex.real_board_question}</Tex>
                    {ex.example_svg?.svg && <Diagram svg={ex.example_svg.svg} caption={ex.example_svg.caption} />}
                    <Fold title="See the marked solution">
                        <ol className="cs-solution">{ex.step_marked_solution?.map((s) => <li key={s}><Tex>{s.replace(/^\d+\.\s*/, '')}</Tex></li>)}</ol>
                        {ex.one_line_solution_latex && <div className="cs-result"><Eq>{ex.one_line_solution_latex}</Eq></div>}
                    </Fold>
                    <Callout kind="trap">{ex.watch_out_for_this_trap}</Callout>
                </>
            ),
        });
    });
    return cards;
}

function level2Cards(t) {
    const L = t.level_2_score_booster || {};
    const cards = [];
    const rows = L.what_happens_if_table || [];
    rows.forEach((r, i) => cards.push({
        key: `wi${i}`, title: 'What if…', eyebrow: `What if · ${i + 1} of ${rows.length}`,
        node: (
            <div className="cs-whatif">
                <div className="cs-whatif-change"><span className="cs-eyebrow">If you change</span><Tex as="p" className="cs-lede">{r.what_is_changed}</Tex></div>
                <div className="cs-whatif-same"><span className="cs-eyebrow">Stays the same</span><Tex as="p">{r.what_stays_same}</Tex></div>
                <div className="cs-whatif-result"><span className="cs-eyebrow">So the answer</span><Tex as="p">{r.what_happens_to_answer}</Tex></div>
                {r.simple_math_reason_latex && <div className="cs-result"><Eq>{r.simple_math_reason_latex}</Eq></div>}
            </div>
        ),
    }));
    const s = L.what_happens_if_svg;
    if (s?.svg) cards.push({
        key: 'wisvg', title: s.diagram_title, eyebrow: `Picture it · ${s.ncert_figure_reference || ''}`,
        node: (
            <>
                <CardTitle>{s.diagram_title}</CardTitle>
                <Diagram svg={s.svg} labels={s.required_labels_drawn} />
                <Tex as="p">{s.what_to_draw}</Tex>
                <Callout kind="trap">{s.angle_or_direction_mistake_to_avoid}</Callout>
                <Callout kind="save">{s.how_not_to_lose_half_mark}</Callout>
            </>
        ),
    });
    if (L.numerical_clues?.length) cards.push({
        key: 'clues', title: 'Numerical clues', eyebrow: 'Spot the clue',
        node: (
            <>
                <CardTitle sub="When the question says this, reach for that.">Numerical clues</CardTitle>
                <ul className="cs-clues">
                    {L.numerical_clues.map((c, i) => (
                        <li key={i}>
                            <Tex as="p" className="cs-clue-when">{`“${c.when_question_says_this.replace(/^\.\.\./, '…')}”`}</Tex>
                            <Eq>{c.what_it_means_and_formula_to_use_latex}</Eq>
                            {c.asked_in_year && <span className="cs-quiet cs-small">{c.asked_in_year}</span>}
                        </li>
                    ))}
                </ul>
            </>
        ),
    });
    (L.ncert_give_reason_questions || []).forEach((g, i) => cards.push({
        key: `gr${i}`, title: 'Give reason', eyebrow: `Give reason · ${g.ncert_page || 'NCERT'}`,
        node: (
            <>
                <Tex as="p" className="cs-question">{g.how_boards_ask_it}</Tex>
                <blockquote className="cs-quote"><Tex>{g.exact_ncert_line}</Tex></blockquote>
                <Fold title="Answer to write"><Points points={g.answer_to_write_in_exam} /></Fold>
            </>
        ),
    }));
    if (L.common_silly_mistakes?.length) cards.push({
        key: 'silly', title: 'Silly mistakes', eyebrow: 'Don’t do this',
        node: (
            <>
                <CardTitle>Silly mistakes</CardTitle>
                <ul className="cs-mistakes">
                    {L.common_silly_mistakes.map((m) => (
                        <li key={m.mistake_name}>
                            <h3 className="cs-h3">{m.mistake_name}</h3>
                            <div className="cs-mistake-wrong"><Tex as="p">{m.what_students_do_wrong}</Tex></div>
                            <div className="cs-mistake-right"><Tex as="p">{m.what_to_do_instead}</Tex></div>
                        </li>
                    ))}
                </ul>
            </>
        ),
    });
    return cards;
}

function level3Cards(t) {
    const L = t.level_3_topper_zone || {};
    const cards = [];
    (L.tricky_mcq_and_ar_traps || []).forEach((tr, i) => cards.push({
        key: `tr${i}`, title: `Trap ${tr.trap_number || i + 1}`, eyebrow: `Topper trap · ${i + 1}`,
        node: (
            <div className="cs-myth">
                <div className="cs-myth-false"><span className="cs-eyebrow">The trap</span><Tex as="p" className="cs-lede">{tr.wrong_belief_the_trap}</Tex></div>
                <div className="cs-myth-true"><span className="cs-eyebrow">What’s actually true</span><Tex as="p">{tr.what_is_actually_true}</Tex></div>
                {tr.where_this_law_stops_working && <Callout kind="tip" label="Where it breaks">{tr.where_this_law_stops_working}</Callout>}
                {tr.source_reference && <p className="cs-quiet cs-small">{tr.source_reference}</p>}
            </div>
        ),
    }));
    (L.mixed_chapter_questions || []).forEach((m, i) => cards.push({
        key: `mx${i}`, title: 'Mixed-chapter', eyebrow: 'Crossover question',
        node: (
            <>
                <CardTitle sub={m.asked_in_board_exam?.join(' · ')}>{m.mixed_with_chapter_or_topic}</CardTitle>
                {m.coupling_svg?.svg && <Diagram svg={m.coupling_svg.svg} labels={m.coupling_svg.required_labels_drawn} />}
                <Callout kind="trap">{m.coupling_svg?.angle_or_direction_mistake_to_avoid}</Callout>
                <Fold title="How to solve it"><Eq>{m.how_to_solve_step_by_step_latex}</Eq></Fold>
            </>
        ),
    }));
    return cards;
}

export function TopicReader() {
    const { topicId } = useParams();
    const [params, setParams] = useSearchParams();
    const back = useBack(`${BASE}/notes`);
    const { plan, unlockedLevel, isDone, setDone } = useProgress();
    const t = chapter.topics[topicId];
    const level = Number(params.get('level')) || 1;
    const maxLevel = plan ? Math.max(plan.assigned_note_levels.length, unlockedLevel) : 3;

    const cards = useMemo(() => {
        if (!t?.available) return [];
        const base = level === 1 ? level1Cards(t) : level === 2 ? level2Cards(t) : level3Cards(t);
        const loop = t.topic_execution_loop || {};
        const links = [
            ...(loop.stage_2_linked_derivations || []).map((d) => d.deriv_id),
            ...(loop.stage_3_linked_graphs || []).map((g) => g.graph_id),
        ];
        const gate = loop.stage_4_tiered_question_gates?.[['tier_1_weak_gate', 'tier_2_moderate_gate', 'tier_3_strong_gate'][level - 1]];
        base.push({
            key: 'next', title: 'Wrap up', eyebrow: 'Before you move on',
            node: (
                <>
                    <CardTitle>Lock it in</CardTitle>
                    {gate?.skill_locked_in && <Tex as="p" className="cs-lede">{gate.skill_locked_in}</Tex>}
                    {links.length > 0 && (
                        <div className="cs-stack-sm">
                            <div className="cs-eyebrow">Practise with</div>
                            {links.map((id) => <LinkTile key={id} id={id} done={isDone(`${id.startsWith('DERIV') ? 'deriv' : 'graph'}:${id}`)} />)}
                            {gate?.required_question_ids?.map((id) => <LinkTile key={id} id={id} done={isDone(`q:${id}`)} />)}
                        </div>
                    )}
                </>
            ),
        });
        return base;
    }, [t, level, isDone]);

    if (!t) return null;
    const key = `note:${topicId}:${level}`;
    const finish = () => {
        setDone(key, true);
        if (level < maxLevel) setParams({ level: String(level + 1) }, { replace: true });
        else back();
    };

    return (
        <Screen focus fill back={`${BASE}/notes`} eyebrow={`Topic ${shortId(topicId)} · NCERT ${t.ncert_section || ''}`} title={t.topic_title} tone="sage">
            <div className="cs-reader">
                <div className="cs-levelbar" role="tablist" aria-label="Level">
                    {LEVELS.map((l) => {
                        const locked = l.n > maxLevel;
                        return (
                            <button key={l.n} type="button" role="tab" aria-selected={level === l.n} disabled={locked}
                                className={`cs-levelbtn ${level === l.n ? 'is-on' : ''} ${isDone(`note:${topicId}:${l.n}`) ? 'is-done' : ''}`}
                                onClick={() => setParams({ level: String(l.n) }, { replace: true })}
                                title={locked ? 'Unlocks as you level up' : undefined}>
                                {locked && <Lock size={12} aria-hidden />}
                                <span className="cs-levelbtn-n">L{l.n}</span> {l.name}
                            </button>
                        );
                    })}
                </div>
                <Pager key={key} cards={cards} storageKey={key} tone="sage" onFinish={finish} finishLabel={isDone(key) ? 'Done' : 'Complete'} />
            </div>
        </Screen>
    );
}

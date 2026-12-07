import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { chapter, shortId } from '../data';
import { useProgress } from '../progress';
import { BASE, LinkChip } from '../Peek';
import { Screen, useBack } from '../Shell';
import { Pager } from '../Pager';
import { Diagram } from '../Diagram';
import { Eq, Tex } from '../Tex';
import { Callout, CardTitle, Fold, MarkingScheme, Mistakes, QA } from '../blocks';
import { LibraryList } from './Derivations';

export function GraphList() {
    const { plan } = useProgress();
    return (
        <LibraryList
            eyebrow="Every graph, drawn once" title="Graphs" kind="graph" tone="lilac"
            order={chapter.graphOrder} registry={chapter.graphs} planIds={plan?.assigned_graph_ids}
            renderExtra={(g) => (g.full?.diagrams?.[0]
                ? <span className="cs-libitem-thumb"><Diagram svg={g.full.diagrams[0].svg} compact /></span>
                : g.looksLike && <span className="cs-libitem-sub"><Tex>{g.looksLike}</Tex></span>)}
        />
    );
}

function Axis({ name, axis }) {
    if (!axis) return null;
    return (
        <div className="cs-axis">
            <div className="cs-axis-head">
                <span className="cs-eyebrow">{name}</span>
                <span className="cs-axis-sym"><Eq inline>{axis.symbol}</Eq>{axis.unit && <span className="cs-unit"> in <Eq inline>{axis.unit}</Eq></span>}</span>
            </div>
            <p>{axis.variable}</p>
            {axis.landmarks?.length > 0 && <div className="cs-chiprow">{axis.landmarks.map((l) => <span key={l} className="cs-keyword"><Eq inline>{l}</Eq></span>)}</div>}
        </div>
    );
}

export function GraphDetail() {
    const { id } = useParams();
    const back = useBack(`${BASE}/graphs`);
    const { setDone, isDone } = useProgress();
    const entry = chapter.graphs[id];
    const g = entry?.full;

    const cards = useMemo(() => {
        if (!g) return [];
        const an = g.anatomy || {};
        const [main, ...rest] = g.diagrams || [];
        const out = [];
        out.push({
            key: 'main', title: 'The graph', eyebrow: `Graph ${shortId(id)} · ${entry.priority.label}`,
            node: (
                <>
                    <CardTitle>{g.title}</CardTitle>
                    {main && <Diagram svg={main.svg} caption={main.caption} labels={main.required_labels_drawn} />}
                    {an.curve_shape && <Tex as="p" className="cs-lede">{an.curve_shape}</Tex>}
                </>
            ),
        });
        out.push({
            key: 'asked', title: 'How it’s asked', eyebrow: 'In the exam',
            node: (
                <>
                    <CardTitle>How it’s asked</CardTitle>
                    <div className="cs-asked"><ul>{g.how_asked?.map((h) => <li key={h.question}><Tex>{h.question}</Tex></li>)}</ul></div>
                    {g.trigger_keywords?.length > 0 && (
                        <div className="cs-stack-sm">
                            <div className="cs-eyebrow">Trigger words</div>
                            <div className="cs-chiprow">{g.trigger_keywords.map((k) => <span key={k} className="cs-keyword">{k}</span>)}</div>
                        </div>
                    )}
                    {g.pyq_and_ncert_citations?.length > 0 && <p className="cs-quiet cs-small">{g.pyq_and_ncert_citations.join(' · ')}</p>}
                </>
            ),
        });
        out.push({
            key: 'axes', title: 'Axes', eyebrow: 'Read the axes first',
            node: (
                <>
                    <CardTitle>Axes &amp; shape</CardTitle>
                    <Axis name="x-axis" axis={an.x_axis} />
                    <Axis name="y-axis" axis={an.y_axis} />
                    {an.quadrants && <Callout kind="tip" label="Quadrant">{an.quadrants}</Callout>}
                </>
            ),
        });
        out.push({
            key: 'maths', title: 'The maths', eyebrow: 'Why it looks like this',
            node: (
                <>
                    <CardTitle>The maths behind it</CardTitle>
                    {an.governing_equations?.map((e) => <Eq key={e}>{e}</Eq>)}
                    {an.slope && (
                        <div className="cs-panel">
                            <div className="cs-eyebrow">Slope tells you</div>
                            {an.slope.equations?.map((e) => <Eq key={e}>{e}</Eq>)}
                            <Tex as="p">{an.slope.meaning}</Tex>
                        </div>
                    )}
                    {an.area && (
                        <div className="cs-panel">
                            <div className="cs-eyebrow">Area tells you</div>
                            {an.area.equations?.map((e) => <Eq key={e}>{e}</Eq>)}
                            <Tex as="p">{an.area.meaning}</Tex>
                        </div>
                    )}
                    {an.key_coordinates?.length > 0 && (
                        <Fold title="Key points on the curve">
                            <ul className="cs-setup">{an.key_coordinates.map((k) => <li key={k}><Tex>{k}</Tex></li>)}</ul>
                        </Fold>
                    )}
                </>
            ),
        });
        rest.forEach((dg, i) => out.push({
            key: `dg${i}`, title: dg.type === 'variation' ? 'Variation' : 'Another view', eyebrow: `Diagram ${i + 2}`,
            node: <Diagram svg={dg.svg} caption={dg.caption} labels={dg.required_labels_drawn} />,
        }));
        (g.board_variations || []).forEach((v, i) => out.push({
            key: `var${i}`, title: 'Board twist', eyebrow: `Twist ${i + 1} of ${g.board_variations.length}`,
            node: (
                <>
                    <Tex as="p" className="cs-question">{v.condition}</Tex>
                    {v.equations?.map((e) => <Eq key={e}>{e}</Eq>)}
                    <Callout kind="tip" label="How to handle it">{v.how_to_solve}</Callout>
                </>
            ),
        }));
        if (g.marking_scheme?.length) out.push({
            key: 'scheme', title: 'Marking scheme', eyebrow: 'Where the marks are',
            node: (<><CardTitle sub="What the examiner ticks.">Marking scheme</CardTitle><MarkingScheme items={g.marking_scheme.map((m) => ({ ...m, at_steps: m.at_elements }))} stepWord="on" /></>),
        });
        out.push({
            key: 'mistakes', title: 'Mistakes', eyebrow: 'Where students lose marks',
            node: (
                <>
                    <CardTitle>Avoid these</CardTitle>
                    <Mistakes list={g.common_mistakes} />
                    {g.exam_extras?.numerical_trap && <Callout kind="trap" label="Numerical trap">{`${g.exam_extras.numerical_trap.pattern} — ${g.exam_extras.numerical_trap.key_step}`}</Callout>}
                </>
            ),
        });
        const links = [...(g.system_links?.linked_deriv_ids || []), ...(g.system_links?.linked_question_ids || []).slice(0, 6)];
        out.push({
            key: 'practice', title: 'Check yourself', eyebrow: 'Quick check',
            node: (
                <>
                    <CardTitle>Check yourself</CardTitle>
                    <QA items={g.exam_extras?.linked_questions} />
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
    }, [g, id, entry]);

    if (!entry) return null;
    if (!g) {
        return (
            <Screen focus back={`${BASE}/graphs`} eyebrow={`Graph ${shortId(id)}`} title={entry.title}>
                <div className="cs-page cs-soon">
                    <CardTitle sub={entry.asked}>{entry.title}</CardTitle>
                    {entry.looksLike && <Tex as="p" className="cs-lede">{entry.looksLike}</Tex>}
                    <p className="cs-quiet">The full drawing and walkthrough are on the way.</p>
                </div>
            </Screen>
        );
    }
    const key = `graph:${id}`;
    return (
        <Screen focus fill back={`${BASE}/graphs`} eyebrow={`Graph ${shortId(id)}`} title={g.title} tone="lilac">
            <Pager key={key} cards={cards} storageKey={key} tone="lilac" finishLabel={isDone(key) ? 'Done' : 'I can sketch this'} onFinish={() => { setDone(key, true); back(); }} />
        </Screen>
    );
}

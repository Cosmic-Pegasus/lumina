import { useMemo, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, BookOpen, Check, ChevronDown, Lock, Settings2, Sparkles, Trophy } from 'lucide-react';
import { DAY_BUCKETS, LEVELS, TIERS, chapter, shortId } from '../data';
import { useProgress } from '../progress';
import { BASE, KIND, routeFor } from '../Peek';
import { Screen } from '../Shell';
import { Sheet } from '../Sheet';
import { Eq, Tex } from '../Tex';

export function itemTitle(item) {
    if (item.kind === 'note') return chapter.topics[item.id]?.topic_title;
    if (item.kind === 'deriv') return chapter.derivations[item.id]?.title;
    if (item.kind === 'graph') return chapter.graphs[item.id]?.title;
    if (item.kind === 'question') return chapter.questions[item.id]?.title;
    return item.id;
}
export function itemRoute(item) {
    return item.kind === 'note' ? routeFor('note', item.id, `?level=${item.level}`) : routeFor(item.kind, item.id);
}
function itemSub(item) {
    if (item.kind === 'note') return `Topic ${shortId(item.id)} · Level ${item.level} ${LEVELS[item.level - 1].name}`;
    if (item.kind === 'question') {
        const q = chapter.questions[item.id];
        return q ? `Q${shortId(item.id)} · ${q.format.label} · ${q.marks}m` : `Q${shortId(item.id)}`;
    }
    const d = item.kind === 'deriv' ? chapter.derivations[item.id] : chapter.graphs[item.id];
    return `${KIND[item.kind].label} ${shortId(item.id)}${d?.priority?.key === 'must' ? ' · Must do' : ''}`;
}

function Ring({ value, size = 112 }) {
    const reduce = useReducedMotion();
    const r = (size - 10) / 2;
    const c = 2 * Math.PI * r;
    return (
        <svg className="cs-ring" width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
            <defs>
                <linearGradient id="csRingGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="var(--sage)" />
                    <stop offset="100%" stopColor="var(--sky)" />
                </linearGradient>
            </defs>
            <circle cx={size / 2} cy={size / 2} r={r} className="cs-ring-track" />
            <motion.circle
                cx={size / 2} cy={size / 2} r={r}
                className="cs-ring-fill"
                stroke="url(#csRingGrad)"
                strokeDasharray={c}
                initial={{ strokeDashoffset: reduce ? c * (1 - value) : c }}
                animate={{ strokeDashoffset: c * (1 - value) }}
                transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
            />
        </svg>
    );
}

export function ItemRow({ item }) {
    const { isDone, toggleDone } = useProgress();
    const navigate = useNavigate();
    const meta = KIND[item.kind];
    const done = isDone(item.key);
    if (!item.available) {
        return (
            <li className="cs-row is-soon" data-tone={meta.tone}>
                <span className="cs-row-icon"><meta.Icon size={16} /></span>
                <span className="cs-row-text">
                    <span className="cs-row-title"><Tex>{itemTitle(item) || `${meta.label} ${shortId(item.id)}`}</Tex></span>
                    <span className="cs-row-sub">Arriving soon</span>
                </span>
            </li>
        );
    }
    return (
        <li className={`cs-row ${done ? 'is-done' : ''}`} data-tone={meta.tone}>
            <button type="button" className="cs-row-main" onClick={() => navigate(itemRoute(item))}>
                <span className="cs-row-icon"><meta.Icon size={16} /></span>
                <span className="cs-row-text">
                    <span className="cs-row-title"><Tex>{itemTitle(item)}</Tex></span>
                    <span className="cs-row-sub">{itemSub(item)}</span>
                </span>
            </button>
            <button type="button" className={`cs-check ${done ? 'is-on' : ''}`} onClick={() => toggleDone(item.key)} aria-pressed={done} aria-label={done ? 'Mark as not done' : 'Mark as done'}>
                <Check size={14} strokeWidth={3} />
            </button>
        </li>
    );
}

function groupByTopic(items) {
    const groups = [];
    items.forEach((it) => {
        const g = groups.find((x) => x.id === it.id);
        if (g) g.items.push(it); else groups.push({ id: it.id, items: [it] });
    });
    return groups;
}

/** One row per topic; each assigned note level is its own small pill. */
function TopicRow({ id, items }) {
    const { isDone } = useProgress();
    const navigate = useNavigate();
    const t = chapter.topics[id];
    const available = items[0].available;
    const allDone = available && items.every((i) => isDone(i.key));
    return (
        <li className={`cs-row cs-topicrow ${allDone ? 'is-done' : ''} ${available ? '' : 'is-soon'}`} data-tone="sage">
            <button type="button" className="cs-row-main" disabled={!available} onClick={() => navigate(itemRoute(items.find((i) => !isDone(i.key)) || items[0]))}>
                <span className="cs-row-icon">{allDone ? <Check size={16} strokeWidth={2.6} /> : <BookOpen size={16} />}</span>
                <span className="cs-row-text">
                    <span className="cs-row-title">{t?.topic_title}</span>
                    <span className="cs-row-sub">{available ? `Topic ${shortId(id)}` : 'Arriving soon'}</span>
                </span>
            </button>
            {available && (
                <span className="cs-lvpills">
                    {items.map((i) => (
                        <button key={i.key} type="button" className={`cs-lvpill ${isDone(i.key) ? 'is-done' : ''}`} onClick={() => navigate(itemRoute(i))} aria-label={`Level ${i.level} ${LEVELS[i.level - 1].name}${isDone(i.key) ? ', done' : ''}`}>
                            L{i.level}
                        </button>
                    ))}
                </span>
            )}
        </li>
    );
}

export function PlanScreen() {
    const p = useProgress();
    const navigate = useNavigate();
    const [openStage, setOpenStage] = useState(null);
    const [sheet, setSheet] = useState(null);

    const stages = useMemo(() => p.items.stages.map((s) => {
        const avail = s.items.filter((i) => i.available);
        return { ...s, total: avail.length, done: avail.filter((i) => p.isDone(i.key)).length };
    }), [p]);

    if (!p.profile || !p.plan) return <Navigate to={`${BASE}/setup`} replace />;

    const currentStage = stages.find((s) => s.done < s.total)?.key || null;
    const expanded = openStage === undefined ? null : (openStage ?? currentStage);
    const pct = p.totalCount ? p.doneCount / p.totalCount : 0;
    const tier = TIERS[p.profile.tier];
    const bucket = DAY_BUCKETS.find((b) => b.id === p.profile.days);
    const remaining = p.totalCount - p.doneCount;
    const gate = p.plan.level_up_graduation_gate;
    const maxed = p.profile.tier === 3;

    return (
        <Screen
            eyebrow="Physics · Chapter 02"
            title="Your plan"
            actions={<button type="button" className="cs-iconbtn" onClick={() => navigate(`${BASE}/setup`)} aria-label="Change plan" title="Change plan"><Settings2 size={18} /></button>}
        >
            <div className="cs-page">
                <div className="cs-plan-meta">
                    <span className="cs-pill" data-tone="sage">{tier.name}</span>
                    <span className="cs-pill">{bucket?.mood}</span>
                    <span className="cs-pill">Target {p.plan.target_score_band}</span>
                </div>

                <section className="cs-hero">
                    <div className="cs-hero-top">
                        <div className="cs-hero-ring">
                            <Ring value={pct} />
                            <div className="cs-hero-ring-label">
                                <strong>{Math.round(pct * 100)}<small>%</small></strong>
                            </div>
                        </div>
                        <div className="cs-hero-stat">
                            <div className="cs-eyebrow">{p.doneCount} of {p.totalCount} done</div>
                            <p className="cs-hero-title">
                                {p.complete ? 'Every step, done.' : p.doneCount ? `${remaining} to go. Steady.` : 'Ready when you are.'}
                            </p>
                            {!p.complete && <p className="cs-quiet cs-small">{bucket?.note}</p>}
                        </div>
                    </div>
                    {p.nextUp && !p.complete && (
                        <button type="button" className="cs-next" data-tone={KIND[p.nextUp.kind].tone} onClick={() => navigate(itemRoute(p.nextUp))}>
                            <span className="cs-next-text">
                                <span className="cs-eyebrow">{p.doneCount ? 'Continue' : 'Start here'} · {KIND[p.nextUp.kind].label}</span>
                                <span className="cs-next-title"><Tex>{itemTitle(p.nextUp)}</Tex></span>
                            </span>
                            <span className="cs-next-go"><ArrowRight size={18} /></span>
                        </button>
                    )}
                </section>

                <section aria-label="Plan steps">
                    <h2 className="cs-section-h">Four steps, in order</h2>
                    <ol className="cs-stages">
                        {stages.map((s, i) => {
                            const isOpen = expanded === s.key;
                            const complete = s.total > 0 && s.done === s.total;
                            return (
                                <li key={s.key} className={`cs-stage ${isOpen ? 'is-open' : ''} ${complete ? 'is-complete' : ''} ${s.key === currentStage ? 'is-current' : ''}`} data-tone={KIND[s.key].tone}>
                                    <button type="button" className="cs-stage-head" onClick={() => setOpenStage(isOpen ? undefined : s.key)} aria-expanded={isOpen}>
                                        <span className="cs-stage-n">{complete ? <Check size={16} strokeWidth={2.6} /> : i + 1}</span>
                                        <span className="cs-stage-text">
                                            <span className="cs-stage-title">{s.title}</span>
                                            <span className="cs-stage-bar"><span style={{ width: `${s.total ? (s.done / s.total) * 100 : 0}%` }} /></span>
                                        </span>
                                        <span className="cs-stage-count">{s.done}/{s.total}</span>
                                        <ChevronDown size={18} className="cs-stage-chev" aria-hidden />
                                    </button>
                                    {isOpen && (
                                        <motion.div className="cs-stage-body" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
                                            {s.instruction && <p className="cs-stage-hint"><Tex>{s.instruction}</Tex></p>}
                                            <ul className="cs-rows">
                                                {s.key === 'note'
                                                    ? groupByTopic(s.items).map((g) => <TopicRow key={g.id} id={g.id} items={g.items} />)
                                                    : s.items.map((it) => <ItemRow key={it.key} item={it} />)}
                                            </ul>
                                        </motion.div>
                                    )}
                                </li>
                            );
                        })}
                    </ol>
                </section>

                <section className={`cs-gate ${p.complete ? 'is-open' : ''}`}>
                    <div className="cs-gate-icon">{p.complete ? (maxed ? <Trophy size={20} /> : <Sparkles size={20} />) : <Lock size={18} />}</div>
                    <div className="cs-gate-text">
                        {p.complete ? (
                            <>
                                <div className="cs-eyebrow">{maxed ? 'Chapter mastered' : 'Level unlocked'}</div>
                                <p className="cs-gate-title">{gate?.graduation_message || 'Well done.'}</p>
                                {!maxed && (
                                    <button type="button" className="cs-btn is-primary" onClick={() => { p.levelUp(); setOpenStage(null); }}>
                                        Move up to {TIERS[p.profile.tier + 1].name} <ArrowRight size={16} />
                                    </button>
                                )}
                            </>
                        ) : (
                            <>
                                <div className="cs-eyebrow">{maxed ? 'Final level' : `Unlocks ${TIERS[p.profile.tier + 1].name}`}</div>
                                <p className="cs-gate-title">Finish every step above to move on.</p>
                                <p className="cs-quiet cs-small">{remaining} left. One at a time is plenty.</p>
                            </>
                        )}
                    </div>
                </section>

                <section aria-label="Chapter essentials">
                    <h2 className="cs-section-h">Keep close</h2>
                    <div className="cs-essentials">
                        <button type="button" className="cs-essential" data-tone="sand" onClick={() => setSheet('chain')}>
                            <span className="cs-eyebrow">6 steps</span>
                            <span className="cs-essential-title">How the formulas connect</span>
                        </button>
                        <button type="button" className="cs-essential" data-tone="sky" onClick={() => setSheet('rules')}>
                            <span className="cs-eyebrow">{chapter.tips?.cbse_marking_rules_that_save_marks?.length || 0} rules</span>
                            <span className="cs-essential-title">Marking rules that save marks</span>
                        </button>
                        <Link to={`${BASE}/notes`} className="cs-essential" data-tone="sage">
                            <span className="cs-eyebrow">Why it matters</span>
                            <span className="cs-essential-title">Must-do topics</span>
                        </Link>
                    </div>
                </section>
            </div>

            <Sheet open={sheet === 'chain'} onClose={() => setSheet(null)} eyebrow="Formula chain" title="From force to capacitance" tone="sand">
                <ol className="cs-chain">
                    {chapter.gameplan.how_all_formulas_connect.map((s) => (
                        <li key={s.step_number}>
                            <div className="cs-chain-n">{s.step_number}</div>
                            <div className="cs-chain-body">
                                <h3><Tex>{s.step_title.replace(/\s*\(TOPIC[^)]*\)/, '')}</Tex></h3>
                                {s.formulas_latex.map((f) => <Eq key={f}>{f}</Eq>)}
                                <p className="cs-quiet"><Tex>{s.how_it_leads_to_next_step}</Tex></p>
                            </div>
                        </li>
                    ))}
                </ol>
            </Sheet>
            <Sheet open={sheet === 'rules'} onClose={() => setSheet(null)} eyebrow="Board writing" title="Rules that save marks" tone="sky">
                <div className="cs-stack">
                    {chapter.tips?.cbse_marking_rules_that_save_marks?.map((r) => (
                        <article key={r.rule_name} className="cs-panel">
                            <h3 className="cs-h3">{r.rule_name.replace(/^Rule\s*\d+:\s*/, '')}</h3>
                            <p><Tex>{r.what_the_rule_says}</Tex></p>
                            <p className="cs-do"><Tex>{r.how_to_use_this_in_exam}</Tex></p>
                        </article>
                    ))}
                </div>
            </Sheet>
        </Screen>
    );
}

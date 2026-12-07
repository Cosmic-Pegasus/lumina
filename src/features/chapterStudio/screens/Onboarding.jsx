import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { DAY_BUCKETS, TIERS, chapter, findPlan, planItems } from '../data';
import { useProgress } from '../progress';
import { BASE } from '../Peek';

export function Onboarding({ embedded = false }) {
    const { profile, setProfile } = useProgress();
    const navigate = useNavigate();
    const reduce = useReducedMotion();
    const [step, setStep] = useState(0);
    const [days, setDays] = useState(profile?.days || null);
    const [tier, setTier] = useState(profile?.tier || null);

    const plan = days && tier ? findPlan(days, tier) : null;
    const items = planItems(plan);
    const topicsInPlan = plan ? plan.assigned_topic_ids_in_order.length : 0;

    const start = () => {
        setProfile({ days, tier, since: Date.now() });
        if (!embedded) navigate(BASE, { replace: true });
    };

    const anim = reduce ? {} : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -10 }, transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] } };

    return (
        <div className="cs-onboard">
            <div className="cs-onboard-top">
                {step > 0 ? (
                    <button type="button" className="cs-iconbtn" onClick={() => setStep(step - 1)} aria-label="Back"><ArrowLeft size={20} /></button>
                ) : <span className="cs-brandmark" aria-hidden>L</span>}
                <div className="cs-dots" aria-label={`Step ${step + 1} of 4`}>
                    {[0, 1, 2, 3].map((i) => <span key={i} className={i <= step ? 'is-on' : ''} />)}
                </div>
                <span style={{ width: 40 }} />
            </div>

            <AnimatePresence mode="wait">
                {step === 0 && (
                    <motion.section key="w" className="cs-onboard-step is-welcome" {...anim}>
                        <div className="cs-eyebrow">Physics · Chapter {String(chapter.meta.chapter_number).padStart(2, '0')}</div>
                        <h1 className="cs-display">Electrostatic Potential <em>&amp;</em> Capacitance</h1>
                        <p className="cs-lede">Let’s shape this chapter around you. Two quick questions, then a calm plan you can actually finish.</p>
                        <div className="cs-onboard-facts">
                            <div><strong>{chapter.meta.total_topics}</strong><span>topics</span></div>
                            <div><strong>{chapter.derivationOrder.length}</strong><span>derivations</span></div>
                            <div><strong>{chapter.graphOrder.length}</strong><span>graphs</span></div>
                        </div>
                        <button type="button" className="cs-btn is-primary is-wide" onClick={() => setStep(1)}>Begin <ArrowRight size={18} /></button>
                    </motion.section>
                )}

                {step === 1 && (
                    <motion.section key="d" className="cs-onboard-step" {...anim}>
                        <div className="cs-eyebrow">Question 1 of 2</div>
                        <h2 className="cs-h1">How much time before the exam?</h2>
                        <div className="cs-choices" role="radiogroup">
                            {DAY_BUCKETS.map((b) => (
                                <button key={b.id} type="button" role="radio" aria-checked={days === b.id} className={`cs-choice ${days === b.id ? 'is-on' : ''}`}
                                    onClick={() => { setDays(b.id); setTimeout(() => setStep(2), reduce ? 0 : 180); }}>
                                    <span className="cs-choice-num">{b.numeral}</span>
                                    <span className="cs-choice-text">
                                        <span className="cs-choice-title">{b.mood}</span>
                                        <span className="cs-choice-note">{b.note}</span>
                                    </span>
                                </button>
                            ))}
                        </div>
                    </motion.section>
                )}

                {step === 2 && (
                    <motion.section key="t" className="cs-onboard-step" {...anim}>
                        <div className="cs-eyebrow">Question 2 of 2</div>
                        <h2 className="cs-h1">Where are you with this chapter?</h2>
                        <p className="cs-quiet">Be honest. It only decides where you start, and every level unlocks the next.</p>
                        <div className="cs-choices" role="radiogroup">
                            {[1, 2, 3].map((n) => (
                                <button key={n} type="button" role="radio" aria-checked={tier === n} data-tier={n} className={`cs-choice ${tier === n ? 'is-on' : ''}`}
                                    onClick={() => { setTier(n); setTimeout(() => setStep(3), reduce ? 0 : 180); }}>
                                    <span className="cs-choice-num is-small">{TIERS[n].target}<small>/70</small></span>
                                    <span className="cs-choice-text">
                                        <span className="cs-choice-title">{['Still finding my feet', 'I know the basics', 'I want every mark'][n - 1]}</span>
                                        <span className="cs-choice-note">{TIERS[n].name} · {TIERS[n].blurb}</span>
                                    </span>
                                </button>
                            ))}
                        </div>
                    </motion.section>
                )}

                {step === 3 && plan && (
                    <motion.section key="p" className="cs-onboard-step" {...anim}>
                        <div className="cs-eyebrow">Your plan is ready</div>
                        <h2 className="cs-h1">{TIERS[tier].name} path, <em>{DAY_BUCKETS.find((b) => b.id === days).mood.toLowerCase()}</em></h2>
                        <p className="cs-quiet">Aiming for <strong>{plan.target_score_band}</strong>. Four steps, in this order. Nothing else to worry about.</p>
                        <ol className="cs-reveal">
                            {[
                                ['Read', `${topicsInPlan} topics`],
                                ['Derive', `${plan.assigned_deriv_ids.length} derivations`],
                                ['Sketch', `${plan.assigned_graph_ids.length} graphs`],
                                ['Solve', `${plan.assigned_question_ids.length} questions`],
                            ].map(([verb, what], i) => (
                                <motion.li key={verb} initial={reduce ? false : { opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 * i + 0.1 }}>
                                    <span className="cs-reveal-n">{i + 1}</span>
                                    <span className="cs-reveal-verb">{verb}</span>
                                    <span className="cs-reveal-what">{what}</span>
                                </motion.li>
                            ))}
                        </ol>
                        {items.pending > 0 && <p className="cs-quiet cs-small">{items.pending} items are still being written. They’ll appear in your plan automatically and won’t hold you back.</p>}
                        <button type="button" className="cs-btn is-primary is-wide" onClick={start}>Start my plan <ArrowRight size={18} /></button>
                    </motion.section>
                )}
            </AnimatePresence>
        </div>
    );
}

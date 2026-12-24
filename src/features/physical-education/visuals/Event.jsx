import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ClipboardList, Megaphone, Truck, Wallet } from 'lucide-react';
import { StageBar, lerp, part, useStages } from '../../maths/visuals/Stages';
import { EASE, Switch, T } from '../PeBits';
import { fmt } from '../peText';
import { useCalm } from '../../../utils/motion';

/* ── One match, organised from nothing ────────────────────────────────── */

const JOBS = ['Planning', 'Organising', 'Staffing', 'Directing', 'Controlling'];
export const EVENT_SAYS = [
  '<Planning.> Nothing exists yet, only a drawing: which courts, which day, how much money.',
  '<Organising.> The plan becomes real. Courts are laid out, and every job gets an empty place on the chart.',
  '<Staffing.> The right people are chosen and trained, and they fill those empty places.',
  '<Directing.> The leader guides and motivates. Everyone knows who does what, and when. Play begins.',
  '<Controlling.> The clock says we are late. Compare with the plan, find the gap, fix it: open the second court.',
].map((x) => x.replace('<', '\uE000').replace('>', '\uE001'));

const HEAD = [340, 34];
const POSTS = [[185, 78, 'b'], [112, 176, 'a'], [258, 176, 'a'], [340, 200, 'c'], [495, 78, 'b']];

const Court = ({ x, plan, real, live }) => (
  <g transform={`translate(${x} 106)`}>
    <rect className="pe-court-floor" width="230" height="140" rx="3" opacity={0.25 * real + 0.75 * live} />
    {['M0 0H230V140H0Z', 'M0 16H230M0 124H230', 'M78 16V124M152 16V124', 'M0 70H78M152 70H230'].map((d) => <path key={d} className={`pe-court ${real > 0.5 ? 'is-real' : ''}`} d={d} pathLength="1" strokeDasharray={real > 0.02 ? undefined : '0.018 0.014'} style={{ opacity: plan }} />)}
    <line className="pe-court-net" x1="115" x2="115" y1="-8" y2="148" opacity={real} />
  </g>
);

export function EventScene() {
  const { ref, s, stage, go } = useStages(5, 1500);
  const plan = part(s, 0, 0.8);
  const real = part(s, 1.05, 1.5);
  const chart = part(s, 1.4, 1.95);
  const play = part(s, 3.1, 3.3);
  const late = part(s, 4.05, 4.35) * (1 - part(s, 4.7, 4.95));
  const second = part(s, 4.4, 4.85);
  // three shots across the net while the director is at work, then two more on both courts
  const swing = Math.abs(((s - 3.2) * 4) % 2 - 1);
  const hit = s > 3.2;
  const shot = (x) => [lerp(x + 42, x + 188, swing), 176 - 58 * (1 - (2 * swing - 1) ** 2)];
  const [bx, by] = shot(70);
  const [cx, cy] = shot(380);
  const ring = ((s - 3) * 3) % 1;
  return (
    <figure ref={ref} className="mx-fig pe-fig">
      <ol className="pe-chain">
        {JOBS.map((j, i) => <li key={j} className={i < stage ? 'is-past' : i === stage ? 'is-now' : ''}><button type="button" onClick={() => go(i)}><b>{i + 1}</b><span>{j}</span></button></li>)}
      </ol>
      <svg className="pe-scene is-hall" viewBox="0 0 680 270" role="img" aria-label="Two courts go from a plan to a running event">
        <Court x={70} plan={plan} real={real} live={play} />
        <Court x={380} plan={plan} real={real} live={second} />
        {POSTS.map(([x, y], i) => <path key={i} className="pe-thread" d={`M${HEAD[0]} ${HEAD[1]}L${x} ${y}`} pathLength="1" strokeDasharray="1" strokeDashoffset={1 - chart} opacity={1 - 0.7 * play} />)}
        {hit && s < 4 && <circle className="pe-call" cx={HEAD[0]} cy={HEAD[1]} r={18 + 44 * ring} opacity={0.7 * (1 - ring)} />}
        <circle className="pe-post" cx={HEAD[0]} cy={HEAD[1]} r="17" opacity={chart} />
        {POSTS.map(([x, y], i) => <circle key={i} className="pe-post" cx={x} cy={y} r="17" opacity={chart * (1 - 0.6 * second)} />)}
        {[[...HEAD, 'a'], ...POSTS].map(([x, y, tone], i) => {
          const k = part(s, 2.05 + i * 0.11, 2.4 + i * 0.11);
          return <circle key={i} className={`pe-person tone-${tone}`} cx={lerp(340, x, k)} cy={lerp(296, y, k)} r="15" opacity={k > 0 ? 1 : 0} />;
        })}
        {[[422, 176], [568, 176]].map(([x, y]) => <circle key={x} className="pe-person tone-a" cx={x} cy={lerp(296, y, second)} r="15" opacity={second > 0 ? 1 : 0} />)}
        {hit && <circle className="pe-shuttle" cx={bx} cy={by} r="5.5" />}
        {second > 0.9 && <circle className="pe-shuttle" cx={cx} cy={cy} r="5.5" />}
        <g opacity={part(s, 4, 4.15)} transform="translate(596 34)">
          <circle className={`pe-clock ${late > 0.4 ? 'is-late' : ''}`} r="22" />
          <path className="pe-hand" d="M0 0V-13" transform={`rotate(${lerp(0, 150, part(s, 4, 4.4)) - 150 * part(s, 4.7, 4.95)})`} />
        </g>
      </svg>
      <StageBar captions={EVENT_SAYS} stage={stage} go={go} />
    </figure>
  );
}

/* ── Three levels ─────────────────────────────────────────────────────── */

const DOES = { Top: 'Decides the policy', Middle: 'Turns it into a plan', Lower: 'Does the work on the ground' };
const CROWD = [1, 2, 5];

const treesOf = (visual) => visual.spec.tiers.slice(0, 2);
const peopleOf = (tree) => tree.committees.map((c) => /^([^:]+):\s*([^(]+?)\s*(?:\(([^)]*)\))?$/.exec(c)).filter(Boolean).map(([, level, who, role]) => ({ level, who, role }));
const tiersOf = (tree) => peopleOf(tree).filter((p) => DOES[p.level]);
export const levelSays = (visual) => tiersOf(treesOf(visual)[0]).map((p) => `\uE000${p.level} level.\uE001 ${DOES[p.level]}.`);

export function Levels({ visual }) {
  const [at, setAt] = useState(0);
  const trees = treesOf(visual);
  const tiers = tiersOf(trees[at]);
  const extra = peopleOf(trees[at]).filter((p) => !DOES[p.level]);
  const { ref, s, stage, go } = useStages(3, 900);
  return (
    <figure ref={ref} className="mx-fig pe-fig">
      <Switch label="Kind of event" value={at} set={setAt} options={trees.map((t, i) => [i, t.phase.replace(/\s*\(.*/, '')])} />
      <div className="pe-tiers">
        {tiers.map((p, i) => (
          <div key={p.level} className={`pe-tier ${i === stage ? 'is-now' : ''}`} style={{ '--w': `${[46, 72, 100][i]}%`, opacity: 0.35 + 0.65 * part(s, i, i + 0.5) }}>
            <span className="pe-tier-crowd" aria-hidden="true">{Array.from({ length: CROWD[i] }, (_, k) => <i key={k} />)}</span>
            <AnimatePresence mode="wait" initial={false}>
              <motion.p key={p.who} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}><strong>{p.who.replace('Dy./Asst.', 'Deputy or Assistant')}</strong><span>{p.level} level{p.role ? `, ${p.role.toLowerCase()}` : ''}</span></motion.p>
            </AnimatePresence>
          </div>
        ))}
      </div>
      {extra.map((p) => <p key={p.who} className="mx-soft">{p.level}: {p.who.toLowerCase().replace('head boy/girl', 'the head boy or head girl')}, as sports secretary.</p>)}
      <StageBar captions={levelSays(visual)} stage={stage} go={go} />
    </figure>
  );
}

/* ── Four committees ──────────────────────────────────────────────────── */

const ICONS = { Technical: ClipboardList, Logistics: Truck, Finance: Wallet, Marketing: Megaphone };
const ONE = { Technical: 'The match itself', Logistics: 'The people and the place', Finance: 'The money', Marketing: 'The publicity' };

export function Committees({ visual }) {
  const reduce = useCalm();
  const { columns, rows, footer_takeaway: traps } = visual.spec;
  const list = rows.map((r) => ({ name: fmt(r.label), cells: r.cells.map((c) => c.split(/;\s*/).map(fmt)) }));
  const [at, setAt] = useState(0);
  const c = list[at];
  return (
    <figure className="mx-fig pe-fig">
      <div className="pe-comm-tabs" role="group" aria-label="Committee">
        {list.map((x, i) => {
          const Icon = ICONS[x.name] || ClipboardList;
          return <button key={x.name} type="button" className={`tone-${'abcd'[i]}`} aria-pressed={i === at} onClick={() => setAt(i)}><Icon size={22} strokeWidth={1.8} aria-hidden="true" /><strong>{x.name}</strong><span>{ONE[x.name]}</span></button>;
        })}
      </div>
      <div className={`pe-phases tone-${'abcd'[at]}`}>
        {c.cells.map((duties, p) => (
          <section key={p}>
            <h4>{columns[p + 1].replace('Pre-Event', 'Before').replace('During Event', 'During').replace('Post-Event', 'After')}</h4>
            <ul key={c.name}>
              {duties.map((d, i) => <motion.li key={d} initial={reduce ? false : { opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.28, delay: p * 0.12 + i * 0.04, ease: EASE }}><T>{d.replace(/PURCHASE/, 'Purchase').replace('medals req', 'medals requisition')}</T></motion.li>)}
            </ul>
          </section>
        ))}
      </div>
      {traps && <p className="mx-soft pe-traps"><b>Most confused</b> {fmt(traps.replace(/^.*?:\s*/, '')).split(' | ').map((t) => <span key={t}>{t.replace(/PURCHASES|FIRST-AID\/INJURY|POST-EVENT/g, (m) => m.toLowerCase()).replace(/\.$/, '')}</span>)}</p>}
    </figure>
  );
}

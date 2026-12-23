import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, RotateCw } from 'lucide-react';
import { Disclosure, Note } from '../MathsV3/MathBits';
import { chunk } from '../ChemistryV3/chemPath';
import { Cards, Choices, Drill, EASE, Formula, P, SortGame, Table, T, ask, shuffled } from './PeBits';
import { knockout, league } from './fixtures';
import { fmt, marksIn, rows } from './peText';
import Visual, { Scene } from './visuals';
import { Still } from './visuals/yoga/Figure';
import { POSES, posesIn } from './visuals/yoga/poses';
import { Twins } from './visuals/yoga/Pose';
import { bans } from './visuals/yoga/Health';
import { PranayamaFacts } from './visuals/yoga/Breathing';

/* ── Questions worked out here, so every number is right ──────────────── */

const nums = (id, text, right, wrong, why) => ask(id, text, right, wrong.filter((x) => x !== right && x >= 0), why);

const ASK = {
  moments: ({ cards }) => {
    const names = cards.map((c) => c.board_heading);
    return cards.map((c) => ask(c.id, c.sport_example, c.board_heading, shuffled(names.filter((x) => x !== c.board_heading), c.id).slice(0, 3), c.plain_line, { whyLabel: c.board_heading, lead: 'Which one is this?' }));
  },
  levels: (_, { extra }) => extra.levels.map(([q, a, why], i) => ask(`lv${i}`, q, a, ['Top', 'Middle', 'Lower'], why)),
  compare: (_, { extra }) => extra.compare.map(([q, a, why], i) => ask(`cp${i}`, q, a, ['Knock-out', 'League', 'Combination'], why)),
  knockout: () => [
    nums('ko1', '16 teams enter a knock-out. How many matches?', 15, [16, 8], '15 teams must lose once each, so $16 - 1 = 15$.'),
    nums('ko2', 'A knock-out had 22 matches. How many teams played?', 23, [22, 11], 'Work backwards. $N - 1 = 22$, so $N = 23$.'),
    ask('ko3', 'What is the main weakness of a knock-out?', 'A strong team can go out on one bad day', ['It takes too many days', 'It costs the most'], 'That is why it may not find the true best team.'),
  ],
  league: () => [
    nums('lg1', '6 teams play a single league. How many matches?', league(6).single, [30, 5], '$\\frac{6 \\times 5}{2} = 15$.'),
    nums('lg2', 'The same 6 teams play a double league. How many now?', league(6).double, [15, 36], 'Every pair meets twice, so do not halve it: $6 \\times 5 = 30$.'),
    nums('lg3', '7 teams, single league. How many rounds?', league(7).rounds, [6, 21], '7 is odd, so there are as many rounds as teams. One team rests in each round.'),
  ],
  byes: () => [
    nums('by1', '13 teams. How many byes?', knockout(13).byes, [5, 13], 'The next power of 2 is 16, and $16 - 13 = 3$.'),
    nums('by2', '16 teams. How many byes?', 0, [16, 8], '16 is already a power of 2. Never subtract it from 32.'),
    nums('by3', '25 teams. How many rounds?', knockout(25).rounds, [4, 24], '$2^{5} = 32$ is the next power of 2, so there are 5 rounds.'),
  ],
  halves: () => [
    nums('hv1', '13 teams. How many in the upper half?', 7, [6, 8], 'The spare team goes up: $\\frac{13+1}{2} = 7$.'),
    nums('hv2', '13 teams give 3 byes. How many byes in the lower half?', 2, [1, 3], 'The spare bye goes down: $\\frac{3+1}{2} = 2$.'),
    ask('hv3', 'Why does the lower half get the spare bye?', 'Because the first bye goes to the last team of the lower half', ['Because the lower half always has more teams', 'It is decided by toss'], 'Byes start at the bottom, so the lower half is always served first.'),
  ],
  cyclic: () => [
    ask('cy1', '7 teams, cyclic method. What do you pin at the top right?', 'The bye', ['Team 1', 'Team 7'], 'An odd number needs a bye, and the bye is what stays fixed.'),
    ask('cy2', '8 teams, cyclic method. What do you pin?', 'Team 1', ['The bye', 'Team 8'], 'An even number has no bye, so Team 1 is fixed.'),
    ask('cy3', '7 teams. The bye faces Team 5 in round 3. Who rests in round 4?', 'Team 4', ['Team 6', 'Team 3'], 'The resting team drops by one each round.'),
  ],
  tabular: () => [
    ask('tb1', '6 teams. How many squares in the grid?', '49', ['36', '64'], '6 is even: $(6+1)^{2} = 49$.'),
    ask('tb2', '7 teams. How many squares?', '81', ['64', '49'], '7 is odd, so a row and column for the bye are added too: $(7+2)^{2} = 81$.'),
    ask('tb3', 'Where do the round numbers go?', 'Only above the diagonal', ['Only below the diagonal', 'In every square'], 'Below the line you would write each match a second time.'),
  ],
  ties: () => [
    ask('ti1', 'A team has 14 points out of a possible 20. British percentage?', '70%', ['80%', '14%'], '$\\frac{14}{20} \\times 100 = 70\\%$.'),
    ask('ti2', 'A team wins 4 of its 5 matches. American percentage?', '80%', ['70%', '40%'], '$\\frac{4}{5} \\times 100 = 80\\%$.'),
    ask('ti3', 'Which method gives nothing for a draw?', 'American', ['British', 'Both'], 'American counts wins only. British counts points, and a draw earns one.'),
  ],
};
/** The chapter's own questions: [question, answer, wrong options, why, pose to show]. */
const own = (list, seed) => list.map(([q, a, wrong, why, pose], i) => ask(`${seed}${i}`, q, a, wrong, why, pose ? { picture: <PosePic id={pose} /> } : undefined));

const PosePic = ({ id }) => <div className="yg-quiz"><Still pose={POSES[id]} label="A yoga pose" /></div>;

/** Which pose is this? The wrong answers are its own neighbours, so the picture has to be read. */
const poseQuiz = (ids) => ids.map((id, i) => ask(`ps${id}`, 'Which pose is this?', POSES[id].name, shuffled(ids.filter((x) => x !== id), `${id}${i}`).slice(0, 2).map((x) => POSES[x].name), POSES[id].en + '. ' + POSES[id].frames[POSES[id].show].say, { whyLabel: POSES[id].name, picture: <PosePic id={id} /> }));

const SORTS = {
  duties: ({ extra }) => ({ bins: ['Technical', 'Logistics', 'Finance', 'Marketing'], items: extra.duties }),
  walls: ({ extra }) => ({ bins: ['Intramural', 'Extramural'], items: extra.walls }),
};

/** One line of a memory hook to a row, arrows kept inside it. */
export const Hook = ({ hack }) => (
  <div className="pe-hook">
    <h3 className="mx-h3">{hack.title}</h3>
    <ul>{rows(hack.rule).flatMap((r) => r.split(/(?<=[.!])\s+(?=[A-Z])/)).map((r) => <li key={r}><T plain>{r}</T></li>)}</ul>
  </div>
);

const Lines = ({ template }) => (
  <ol className="pe-template">
    {template.template_lines.map((l) => <li key={l}>{rows(l.replace(/^\d+\.\s*/, '')).map((r) => <span key={r}><T plain>{r.replace(/___/g, '……')}</T></span>)}</li>)}
  </ol>
);

/* ── Which one is it? ─────────────────────────────────────────────────── */

/** "Organising designs jobs…; Staffing recruits…" → [name, what is true of it] pairs. */
export function sides(ck) {
  const names = ck.title.replace(/\s*\([^)]*\)/g, '').replace(/\bteams\b/i, 'Teams').split(' vs ').map((x) => x.trim());
  const parts = ck.one_second_hook.split(/;\s+/);
  return parts.map((p, i) => {
    const m = /^(Odd Teams|Odd Byes|[A-Z][\w-]*)\s*(:|=)?\s*(.*?)\.?$/.exec(p);
    const name = names.length === parts.length ? names[i] : m?.[1];
    return [fmt(m ? m[3].replace(/^is /, '') : p), /Teams|Byes/.test(m?.[1] || '') ? m[1] : m && names.find((x) => x.toLowerCase().includes(m[1].toLowerCase())) || name];
  });
}

/* ── Cards you turn over ──────────────────────────────────────────────── */

function Facts({ items }) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState([]);
  return (
    <ul className="pe-facts">
      {items.map((f, i) => {
        const on = open.includes(i);
        const [big, note] = [f.exact_value.replace(/\s*\([^)$]*\)\s*$/, ''), /\(([^)$]*)\)\s*$/.exec(f.exact_value)?.[1]];
        return (
          <li key={f.fact}>
            <button type="button" className={on ? 'is-on' : ''} aria-expanded={on} onClick={() => setOpen(on ? open.filter((x) => x !== i) : [...open, i])}>
              <strong>{f.fact}</strong>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={String(on)} initial={reduce ? false : { rotateX: -70, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }} exit={reduce ? { opacity: 0 } : { rotateX: 60, opacity: 0 }} transition={{ duration: 0.18, ease: EASE }}>
                  {on ? <>{rows(big).map((r) => <b key={r}><T plain>{r}</T></b>)}{note && <em><T plain>{fmt(note)}</T></em>}</> : <i><RotateCw size={15} aria-hidden="true" /> Say it, then turn it</i>}
                </motion.span>
              </AnimatePresence>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function Slips({ items, done }) {
  const [on, setOn] = useState(done ? items.map((_, i) => i) : []);
  return (
    <ul className="mx-slips">
      {items.map((s, i) => (
        <li key={s.id} className={on.includes(i) ? 'is-on' : ''}>
          <button type="button" aria-pressed={on.includes(i)} onClick={() => setOn(on.includes(i) ? on.filter((x) => x !== i) : [...on, i])}>
            <span className="mx-tick" aria-hidden="true">{on.includes(i) && <Check size={16} strokeWidth={3} />}</span>
            <span className="mx-slips-t">
              <span className="mx-slips-good"><T plain>{s.fix}</T></span>
              <span className="mx-slips-bad">The slip: <T plain>{s.student_mistake}</T> <em>Costs {String(s.marks_lost).toLowerCase()}</em></span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

const Recap = ({ items }) => (
  <ul className="pe-recap">
    {items.map((line) => {
      const m = /^([^:=$]{3,40}):\s*(.*)$/s.exec(line);
      const body = rows(m ? m[2] : line);
      return <li key={line}>{m && <h3>{m[1]}</h3>}{body.map((r) => <p key={r}><T plain>{r.replace(/\.$/, '')}</T></p>)}</li>;
    })}
  </ul>
);

/** One part of a case study, or a trap: the file's answer among a few wrong ones, or a plain reveal if there are none. */
const quiz = (data, id, text, answer, why, more) => ask(id, text, data.extra.right?.[id] || answer.replace(/\.$/, ''), data.extra.wrong?.[id] || [], why, more);

function Solo({ q }) {
  const [hit, setHit] = useState(null);
  return (
    <div className="mx-stack">
      <p className="pe-ask"><T>{q.ask}</T></p>
      <Choices options={q.options} answer={q.answer} onPick={setHit} />
      {hit !== null && <Note tone={hit ? 'good' : ''} label={hit ? 'Yes' : 'Look again'}>{q.why}</Note>}
    </div>
  );
}

/* ── Step kinds → parts shown one at a time ───────────────────────────── */

export const BUILD = {
  learn: (p, { data }) => {
    const beats = [];
    const get = (list) => (list || '').split(' ').filter(Boolean).map((id) => data.formulas[id]).filter(Boolean);
    const template = data.templates[`L1-${p.template}`];
    if (p.scene) beats.push({ label: 'See it happen', node: <Scene name={p.scene} n={p.pose || p.poses} avoid={p.poses && bans(data.visuals.VIS20)} visual={data.visuals[p.visual]} /> });
    if (p.table && data.visuals[p.table]) {
      const v = data.visuals[p.table];
      const extra = v.spec.secondary_table;
      beats.push({ label: p.own ? 'See it' : 'Side by side', node: <Visual visual={v} /> });
      if (extra && !p.own) beats.push({ label: 'Inside a league: three ways to draw it', node: <Table columns={extra.columns} rows={extra.rows} fix={fmt} /> });
    }
    const formulas = get(p.formulas);
    if (formulas.length) beats.push({ label: formulas.length > 1 ? 'The formulas' : 'The formula', node: <div className="pe-formulas">{formulas.map((f) => <Formula key={f.id} f={f} />)}</div> });
    if (p.cards.length) beats.push({ label: 'Write it like this', node: <Cards cards={p.cards} words={data.words} clues={data.extra.clues} forExample={data.extra.forExample} /> });
    if (p.hack && data.hacks[p.hack] && p.ask !== 'duties') beats.push({ label: 'A hook to remember', node: <Hook hack={data.hacks[p.hack]} /> });
    if (p.scene !== 'sixlines' && template) beats.push({ label: 'Copy these lines in the exam', node: <Lines template={template} /> });
    const game = data.extra.sorts?.[p.ask];
    if (game) beats.push({ label: 'Your turn', node: <SortGame key={p.id} seed={p.id} bins={game[0]} items={game[1]} /> });
    else if (data.extra.quiz?.[p.ask]) beats.push({ label: 'Your turn', node: <Drill key={p.id} items={own(data.extra.quiz[p.ask], p.id)} /> });
    else if (p.ask === 'poses') beats.push({ label: 'Your turn', node: <Drill key={p.id} items={poseQuiz(p.poses)} /> });
    else if (SORTS[p.ask] && data.extra[p.ask]) beats.push({ label: 'Your turn', node: <SortGame key={p.id} seed={p.id} {...SORTS[p.ask](data)} /> });
    else if (ASK[p.ask] && (!['levels', 'compare'].includes(p.ask) || data.extra[p.ask])) beats.push({ label: 'Your turn', node: <Drill key={p.id} items={ASK[p.ask](p, data)} /> });
    if (p.ask === 'duties' && data.hacks[p.hack]) beats.push({ label: 'A hook to remember', node: <Hook hack={data.hacks[p.hack]} /> });
    return beats;
  },
  words: (p, { data }) => {
    const by = data.extra.wordsBy;
    const names = p.words.map((w) => w.term);
    const pick = shuffled(p.words, names.join('')).slice(0, 6);
    const items = pick.map((w) => ask(w.id, by ? w[by] : `“${w.examiner_trigger.replace(/, (?=[^,]*$)/, ' and ')}”`, w.term, shuffled(names.filter((x) => x !== w.term), w.id).slice(0, 2), by ? (/^(Obesity|Diabetes|Asthma|Hypertension|Back Pain)/.test(w.examiner_trigger) ? `Listed for: ${w.examiner_trigger.replace(/\s*\([^)]*\)/g, '').toLowerCase()}.` : null) : w.plain_meaning, { whyLabel: w.term, lead: by ? 'What is this?' : 'A question uses these words. Which idea does it want?' }));
    return [{ label: 'Your turn', node: <Drill items={items} /> }];
  },
  mixed: (list, { data }) => list.map((ck) => {
    const twin = data.extra.twins?.[ck.id];
    if (twin) {
      const bins = twin.bins || twin.poses.map((id) => POSES[id].name);
      return {
        label: ck.title,
        node: <div className="mx-stack">{twin.poses && <Twins ids={twin.poses} />}{twin.breaths && <PranayamaFacts ids={twin.breaths} />}<SortGame seed={ck.id} bins={bins} items={twin.items.map(([text, b]) => [text, bins[b]])} /></div>,
      };
    }
    const items = sides(ck);
    const table = ck.title.replace(/\s*\([^)]*\)/g, '');
    return { label: table, node: <SortGame seed={ck.id} bins={[...new Set(items.map((x) => x[1]))]} items={items} /> };
  }),
  case: (c, { data }) => [
    { label: 'Read the case', node: <div className="mx-stack"><p className="pe-case"><T>{c.scenario}</T></p>{c.picture?.[0] === 'twins' && <Twins ids={c.picture[1]} names={false} />}{c.picture && c.picture[0] !== 'twins' && <Disclosure label="Draw it first, then compare"><Scene name={c.picture[0]} n={c.picture[1]} pick={false} /></Disclosure>}</div> },
    ...c.sub_questions.map((q) => ({
      label: `Part ${q.part}, ${q.marks} mark`,
      node: (
        <div className="mx-stack">
          <Solo q={quiz(data, `${c.id}-${q.part}`, q.question, q.answer, q.why_in_one_line)} />
          {q.or_choice && <Disclosure label="The OR question"><div className="mx-stack"><p className="pe-ask"><T>{q.or_choice.question}</T></p><Disclosure label="Check your answer"><p className="pe-write"><T>{q.or_choice.answer}</T></p><P className="is-soft">{q.or_choice.why_in_one_line}</P></Disclosure></div></Disclosure>}
        </div>
      ),
    })),
  ],
  traps: (list, { data }) => [{ label: 'Four traps', node: <Drill items={list.map((t) => quiz(data, t.id, data.extra.asks?.[t.id] || t.trap_statement, t.correct_answer, t.five_second_fix, { whyLabel: 'The fix' }))} /> }],
  spot: (list, { data }) => [{
    label: 'Name it',
    node: <Drill items={list.map((d) => quiz(data, d.id, data.extra.spot?.ask || 'Which fixture is this?', d.answer, d.confuser_trap, { whyLabel: data.extra.right?.[d.id] || d.answer, picture: data.extra.spot ? <PosePic id={data.extra.spotPose?.[d.id] || posesIn(d.answer)[0]} /> : <div className="pe-quiet" aria-label={d.spot_cue}><Visual visual={data.visuals[d.visual_ref]} quiet /></div> }))} />,
  }],
  facts: (list) => [{ label: 'Turn the cards', node: <Facts items={list} /> }],
  slips: (list, { done }) => {
    const heavy = [...list].sort((a, b) => marksIn(b.marks_lost) - marksIn(a.marks_lost));
    return chunk(heavy, 4).map((g, i) => ({ label: i ? 'Smaller, but common' : 'The costly ones', node: <Slips items={g} done={done} /> }));
  },
  recap: (list, { data }) => {
    let at = 0;
    const heads = data.extra.recapHeads || chunk(list, 4).map((g, i) => [g.length, `Part ${i + 1}`]);
    return heads.map(([n, label]) => ({ label, node: <Recap items={list.slice(at, (at += n))} /> }));
  },
};


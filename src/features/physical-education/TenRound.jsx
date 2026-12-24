import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Bar, go } from '../guided/Lesson';
import { Parts, Step } from '../guided/Step';
import Words from '../guided/Words';
import { Say, choice } from '../guided/pieces';
import { T } from '../maths/MathBits';
import { knockout, league } from './fixtures';
import { PosePic } from './Pieces';
import { sheetOf } from './PeSheet';
import { ILLS, POSES } from './visuals/yoga/poses';

const ROUND = 10;
const mix = (list) => list.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const pick = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

/* ── Fixture sums, with new numbers every time ── */

const SUMS = [
  () => { const n = pick(9, 31); const k = knockout(n); return [n, 'knock-out', 'How many byes?', k.byes, [n - k.size / 2, k.size, k.byes + 1, Math.abs(k.byes - 1)], `The next power of 2 is ${k.size}, and $${k.size} - ${n} = ${k.byes}$.`, 'F03']; },
  () => { const n = pick(9, 31); return [n, 'knock-out', 'How many matches in all?', n - 1, [n, n + 1, Math.floor(n / 2)], `Every team but one must lose once: $${n} - 1 = ${n - 1}$.`, 'F01']; },
  () => { const n = pick(9, 31); const k = knockout(n); return [n, 'knock-out', 'How many rounds?', k.rounds, [k.rounds - 1, k.rounds + 1, n - 1], `$2^{${k.rounds}} = ${k.size}$ is the first power of 2 that fits ${n} teams.`, 'F05']; },
  () => { const n = pick(4, 11) * 2 + 1; const k = knockout(n); return [n, 'knock-out', 'How many teams in the upper half?', k.upper, [k.lower, n, k.upper + 1], `${n} is odd and the spare team goes up: $\\frac{${n}+1}{2} = ${k.upper}$.`, 'F02']; },
  () => { const n = [9, 11, 13, 19, 21, 23, 25, 27, 29][pick(0, 8)]; const k = knockout(n); return [n, 'knock-out', 'How many byes in the lower half?', k.lowerByes, [k.upperByes, k.byes, k.lowerByes + 1], `${k.byes} byes, and the spare one goes down: $\\frac{${k.byes}+1}{2} = ${k.lowerByes}$.`, 'F04']; },
  () => { const n = pick(9, 31); const k = knockout(n); return [n, 'knock-out', 'How many matches in round 1?', k.first, [k.playing, Math.floor(n / 2), k.byes], `${k.byes} teams rest, so $\\frac{${n} - ${k.byes}}{2} = ${k.first}$.`, 'F06']; },
  () => { const n = pick(5, 12); const l = league(n); return [n, 'single league', 'How many matches in all?', l.single, [l.double, n - 1, l.single + n], `Every pair meets once: $\\frac{${n} \\times ${n - 1}}{2} = ${l.single}$.`, 'F07']; },
  () => { const n = pick(5, 12); const l = league(n); return [n, 'double league', 'How many matches in all?', l.double, [l.single, n * n, 2 * n], `Every pair meets twice: $${n} \\times ${n - 1} = ${l.double}$.`, 'F08']; },
  () => { const n = pick(5, 12); const l = league(n); return [n, 'single league', 'How many rounds?', l.rounds, [l.rounds + 1, l.rounds - 1, l.single], n % 2 ? `${n} is odd, so there are as many rounds as teams.` : `${n} is even, so one less than the teams: $${n} - 1 = ${l.rounds}$.`]; },
  () => { const n = pick(5, 10); const l = league(n); return [n, 'tabular league', 'How many squares in the grid?', l.grid ** 2, [(l.grid + 1) ** 2, (l.grid - 1) ** 2, n * n], n % 2 ? `${n} is odd, so a bye joins in: $(${n}+2)^{2} = ${l.grid ** 2}$.` : `One more row and column for the names: $(${n}+1)^{2} = ${l.grid ** 2}$.`, 'F09']; },
];

const sums = () => mix(SUMS).slice(0, ROUND).map((make) => {
  const [n, kind, ask, answer, wrong, why, formula] = make();
  const others = mix([...new Set(wrong)].filter((x) => x !== answer && x >= 0)).slice(0, 3);
  return { ask, answer: String(answer), why, look: formula, board: <div className="pe-big"><b>{n}</b><span>teams, {kind}</span></div>, options: [answer, ...others].sort((a, b) => a - b).map((x) => ({ id: String(x), text: String(x) })) };
});

/* ── Poses ── */

/** Names that sound or look alike are the ones worth offering. */
const near = (id) => Object.keys(POSES).filter((x) => x !== id).sort((a, b) => (POSES[b].seat === POSES[id].seat) - (POSES[a].seat === POSES[id].seat));
const poses = () => mix(Object.keys(POSES)).slice(0, ROUND).map((id, i) => {
  const p = POSES[id];
  const only = Object.keys(ILLS).filter((c) => p.ills.includes(c));
  if (i % 3 === 2 && only.length < 5 && only.length) {
    const yes = mix(only)[0];
    const no = mix(Object.keys(ILLS).filter((c) => !p.ills.includes(c)));
    return { ask: `This is ${p.name}. Which illness is it listed for?`, answer: yes, look: id, pose: id, why: `${p.name} is listed for ${only.map((c) => ILLS[c].toLowerCase()).join(', ')}.`, options: mix([yes, ...no.slice(0, 3)]).map((c) => ({ id: c, text: ILLS[c] })) };
  }
  return { ask: 'Which pose is this?', answer: id, look: id, pose: id, why: `\uE000${p.name}\uE001, the ${p.en.toLowerCase().replace(/ pose$/, '')}. ${p.frames[p.show].say}`, options: mix([id, ...mix(near(id).slice(0, 5)).slice(0, 3)]).map((x) => ({ id: x, text: POSES[x].name })) };
});

/** Ten quick ones. Fixture sums make up new numbers every round; poses come in a new order. */
export default function TenRound({ data, onOpen, onClose, closeWords }) {
  const yoga = data.meta.unit_id === 'PE12-U03';
  const make = yoga ? poses : sums;
  const [round, setRound] = useState(make);
  const [i, setI] = useState(0);
  const [picks, setPicks] = useState({});
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, []);
  const parts = useMemo(() => round.map((x) => choice({ label: '', ask: x.ask, options: x.options, answer: x.answer, before: <p className="gd-ask"><T>{x.ask}</T></p>, after: <Say>{x.why}</Say> })), [round]);
  const again = () => go('in', () => { setRound(make()); setPicks({}); setI(0); });

  if (i >= round.length) {
    const wrong = round.filter((x, k) => picks[k] !== parts[k].right);
    const sheet = sheetOf(data);
    const pages = [...sheet.formulas, ...sheet.poses].filter((t, k, all) => wrong.some((x) => x.look === t.id) && all.findIndex((y) => y.id === t.id) === k);
    const right = round.length - wrong.length;
    return (
      <>
        <div className="gd-wr gd-recap mt-score">
          <header>
            <h1>{right} of {round.length} right</h1>
            <p>{right === round.length ? 'Every one. These are marks you will not lose.' : right >= 7 ? 'Strong. A quick look at these and you will know them all.' : 'Here is what to look at again. It gets faster every round.'}</p>
          </header>
          {pages.length > 0 && <section><h2>Look at again</h2><ul>{pages.map((t) => <li key={t.id}><button type="button" className="gd-to" onClick={(e) => onOpen(t, e.currentTarget)}><Words text={t.name} /><ArrowRight size={16} aria-hidden="true" /></button>{t.pose && <p className="gd-small">{t.pose.en}</p>}</li>)}</ul></section>}
        </div>
        <Bar canBack onBack={onClose} backLabel={closeWords} mid="" primary={{ long: 'Another ten', tone: 'next', onClick: again }} />
      </>
    );
  }

  const x = round[i];
  const got = picks[i];
  return (
    <>
      <Step
        id="ten"
        className="has-fig"
        title={yoga ? 'Name the pose' : 'Ten fast ones'}
        note={yoga ? 'One look should be enough. Read the legs first.' : 'New numbers every round. Work each one out in your head.'}
        aside={(
          <>
            <div className="mt-score-dots" aria-label={`${i + 1} of ${round.length}`} role="img">{round.map((_, k) => <i key={k} className={k === i ? 'is-now' : picks[k] ? (picks[k] === parts[k].right ? 'is-ok' : 'is-off') : ''} />)}</div>
            <div className="gd-fig" key={i}>{x.pose ? <PosePic id={x.pose} /> : x.board}</div>
          </>
        )}
      >
        <div key={i}><Parts shown={1} parts={[{ ...parts[i], node: parts[i].node({ got, pick: (k) => setPicks({ ...picks, [i]: k }) }) }]} /></div>
      </Step>
      <Bar
        canBack
        backLabel={i ? 'Back' : 'Close'}
        onBack={() => (i ? go(-1, () => setI(i - 1)) : onClose())}
        mid={`Question ${i + 1} of ${round.length}`}
        read={(i + (got ? 1 : 0.4)) / round.length}
        primary={got ? { long: i === round.length - 1 ? 'See how you did' : 'Next question', tone: 'card', onClick: () => go(1, () => setI(i + 1)) } : { long: 'Skip this one', tone: 'quiet', onClick: () => go(1, () => setI(i + 1)) }}
      />
    </>
  );
}

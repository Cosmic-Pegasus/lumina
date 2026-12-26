/** Every kind of step → its cards. One idea is on the page at a time; Cards.jsx moves the camera between them. */
import React from 'react';
import { chunk } from '../chemistry/chemPath';
import { Help } from '../guided/Answers';
import { Points, Say, Tally, only } from '../guided/pieces';
import { T, shuffled } from '../maths/MathBits';
import { Budget, Copied, Covers, Exact, FormulaBox, Grid, Hook, Idea, PaperSheet, PosePic, Slips, Strip, Visual, askCard, copyLines, sceneCards } from './Pieces';
import { SortGame } from './PeBits';
import { marksIn, plain } from './peText';
import { ASK, SORTS, ask, own, poseQuiz, quiz, sides } from './questions';
import { Emblem, EmblemBoth, EmblemRow } from './visuals/Emblems';
import { PranayamaFacts } from './visuals/yoga/Breathing';
import { Twins } from './visuals/yoga/Pose';
import { POSES, posesIn } from './visuals/yoga/poses';

/** A question without its source and full stop, to see whether two say the same thing. */
const bare = (s) => plain(s).replace(/\s*\([^)]*\)/g, '').replace(/\.$/, '').trim().toLowerCase();
const sum = (lines, upto) => lines.slice(0, upto).reduce((t, l) => t + l.marks, 0);
/** "Total Byes ($N_B$)" → "Total Byes": the symbol is in the formula itself. */
export const formulaName = (f) => plain(f.name.replace(/\s*\(\$[^)]*\$\)/g, ''));
const show = (q) => askCard({ ...q, picture: q.pose ? <PosePic id={q.pose} /> : q.picture }, { title: q.title });
const sortCard = (name, props, more) => ({ key: 'sort', name, across: true, noInside: true, parts: [{ key: 'sort', full: true, label: '', node: <SortGame key={props.seed} {...props} /> }], ...more });
const cluesOf = (c, data) => (data.extra.clues ? data.extra.clues[c.id] : (c.kw_refs || []).map((id) => data.words[id]?.examiner_trigger).filter(Boolean).slice(-1)[0]);

/** What a step asks once its idea is clear. */
function yourTurn(p, data, title) {
  const { extra } = data;
  const sort = extra.sorts?.[p.ask] || (SORTS[p.ask] && extra[p.ask] && Object.values(SORTS[p.ask](data)));
  if (sort) return [sortCard(p.scene ? 'Where does each one belong?' : title, { seed: p.id, bins: sort[0], items: sort[1] })];
  if (extra.quiz?.[p.ask]) return own(extra.quiz[p.ask], p.id).map(show);
  if (p.ask === 'poses') return poseQuiz(p.poses).map(show);
  if (ASK[p.ask] && (!['levels', 'compare'].includes(p.ask) || extra[p.ask])) return ASK[p.ask](p, data).map(show);
  return [];
}

const BUILD = {
  learn(p, { data, title }) {
    const { cards = [] } = p;
    const formulas = (p.formulas || '').split(' ').map((id) => data.formulas[id]).filter(Boolean).map((f) => ({ ...f, name: formulaName(f) }));
    const template = p.scene !== 'sixlines' && data.templates[`L1-${p.template}`];
    const hack = data.hacks[p.hack];
    const idea = (c) => <Idea card={c} clues={cluesOf(c, data)} forExample={data.extra.forExample} />;
    const table = p.table && data.visuals[p.table];
    const inner = table && !p.own && table.spec.secondary_table;

    const rule = formulas.length === 1 ? [{ key: 'f', label: formulas[0].name, node: <FormulaBox f={formulas[0]} /> }] : [];
    const one = cards.length === 1 ? [{ key: 'write', label: 'Write it like this', node: idea(cards[0]) }] : [];
    const remember = hack ? [{ key: 'hook', label: hack.title, node: <Hook hack={hack} /> }] : [];
    // the hook sits with the words it helps with, or gets a page of its own when it would give a game away
    const alone = p.ask === 'duties' || !(p.scene || cards.length || formulas.length);
    const tie = alone ? [] : remember;
    const all = formulas.map((f) => ({ key: f.id, label: f.name, node: <FormulaBox f={f} /> }));
    const joined = !cards.length && formulas.length > 1; // formulas with nothing else to say go beside their picture
    const beside = [...rule, ...(joined ? all : []), ...one, ...(cards.length > 1 ? [] : tie)];
    const scenes = p.scene ? sceneCards(p.scene, { n: p.pose || p.poses, visual: data.visuals[p.visual] || (p.visual ? null : undefined), data, title: plain(title), after: beside }) : [];
    const taken = scenes.length === 1; // a picture with its own words takes them along
    if (taken && formulas.length === 1) scenes[0].keep = [...(scenes[0].keep || []), formulas[0].id];
    if (taken && joined) scenes[0].keep = formulas.map((f) => f.id);
    if (taken && cards.length === 1) scenes[0].keep = [...(scenes[0].keep || []), cards[0].id];
    if (p.poses || p.pose) scenes.forEach((c) => { c.keep = [...(c.keep || []), c.key]; });

    const pics = (p.pics || []).map((id) => data.pics[id]).filter(Boolean).map((pic) => ({
      key: pic.id, name: pic.title, figFirst: true, fig: () => <EmblemBoth id={pic.draw} />,
      parts: [{ key: 'look', label: 'What to look for', node: <Points items={pic.labels} /> }],
    }));

    const words = only(
      !taken && formulas.length === 1 && { key: 'f', name: formulas[0].name, keep: [formulas[0].id], parts: rule.map((x) => ({ ...x, label: '' })) },
      formulas.length > 1 && !(taken && joined) && { key: 'fs', name: 'The formulas', keep: formulas.map((f) => f.id), across: true, parts: all },
      table && { key: 'table', name: p.own ? title : 'Side by side', across: true, noInside: true, figFirst: true, fig: () => (table.spec.columns ? <Grid {...table.spec} /> : <Visual visual={table} />), parts: only(inner && { key: 'in', full: true, label: 'Inside a league, three ways to draw it', node: <Grid {...inner} /> }, !inner && { key: 'say', full: true, label: 'Read it across', node: <Say>Cover one column with your hand and say it from memory.</Say> }) },
      ((!taken && cards.length === 1) || cards.length > 1) && { key: 'words', name: 'Write it like this', keep: cards.map((c) => c.id), across: true, parts: [...cards.map((c) => ({ key: c.id, label: c.board_heading, node: idea(c) })), ...tie] },
      template && { key: 'copy', name: 'Copy these lines in the exam', parts: [{ key: 'copy', label: 'One line at a time', lines: copyLines(template), node: ({ upto, still }) => <Copied lines={copyLines(template)} upto={upto} still={still} /> }], begin: 1 },
    );
    const turn = yourTurn(p, data, title);
    // the hook comes after the duties are sorted, or it would give them away
    const hook = alone && remember.length ? [{ key: 'hook', name: 'A hook to remember it by', keep: [p.hack], parts: remember }] : [];
    return { noun: 'Page', cards: p.ask === 'duties' ? [...scenes, ...words, ...turn, ...hook] : [...scenes, ...pics, ...words, ...hook, ...turn] };
  },

  words({ words }, { data }) {
    const by = data.extra.wordsBy;
    const names = words.map((w) => w.term);
    return {
      noun: 'Question',
      cards: shuffled(words, names.join('')).slice(0, 6).map((w) => {
        const why = by ? (/^(Obesity|Diabetes|Asthma|Hypertension|Back Pain)/.test(w.examiner_trigger) ? `Listed for: ${w.examiner_trigger.replace(/\s*\([^)]*\)/g, '').toLowerCase()}.` : `The words to look for: ${w.examiner_trigger.toLowerCase()}.`) : w.plain_meaning;
        return askCard(ask(w.id, by ? w[by] : `“${w.examiner_trigger.replace(/, (?=[^,]*$)/, ' and ')}”`, w.term, shuffled(names.filter((x) => x !== w.term), w.id).slice(0, 2), why, { whyLabel: w.term }), { title: by ? 'What is this?' : 'Which idea is the examiner after?' });
      }),
    };
  },

  mixed: (list, { data }) => ({
    noun: 'Set',
    cards: list.map((ck) => {
      const name = plain(ck.title.replace(/\s*\([^)]*\)/g, ''));
      const twin = data.extra.twins?.[ck.id];
      if (!twin) {
        const items = sides(ck);
        return sortCard(name, { seed: ck.id, bins: [...new Set(items.map((x) => x[1]))], items }, { key: ck.id });
      }
      const bins = twin.bins || twin.poses.map((id) => POSES[id].name);
      const props = { seed: ck.id, bins, items: twin.items.map(([text, b]) => [text, bins[b]]) };
      if (!twin.poses && !twin.breaths) return sortCard(name, props, { key: ck.id });
      return sortCard(name, props, { key: ck.id, across: false, figFirst: true, fig: () => (twin.poses ? <Twins ids={twin.poses} /> : <PranayamaFacts ids={twin.breaths} />) });
    }),
  }),

  sheet(p, { data, title }) {
    const { lines } = p;
    const asked = p.ask && bare(p.ask) !== bare(title);
    const [scene, n] = p.picture || [];
    const visual = scene === 'committees' ? data.visuals[p.visual] || Object.values(data.visuals).find((v) => v.spec?.footer_takeaway && v.spec.rows?.some((r) => /Technical/.test(r.label))) : undefined;
    const drawn = scene && !['sixlines', 'picks'].includes(scene) ? sceneCards(scene, { n: scene === 'sketch' ? n || 'bhujangasana' : n, visual, title: { bracket: 'The drawing that goes with it', cyclic: 'The drawing that goes with it', tabular: 'The drawing that goes with it' }[scene], after: [{ key: 'draw', label: 'Draw it on paper first', node: <Say>Leave half a page for it. Use a pencil and a scale, and label it.</Say> }] }) : [];
    if (['bracket', 'cyclic', 'tabular'].includes(scene)) drawn.forEach((c) => { c.parts = c.parts.slice(-1); });
    if (['event', 'committees', 'pose', 'poses', 'ties'].includes(scene)) drawn.forEach((c) => { c.parts = c.parts.filter((x) => x.key !== 'draw'); c.name = c.name || 'See it once more'; });
    return {
      noun: 'Page',
      cards: [
        {
          key: 'write', noInside: true, figFirst: true,
          fig: ({ upto, shown }) => (
            <div className="pe-question">
              {asked && <p className="gd-ask"><T>{p.ask}</T></p>}
              {p.source && <p className="gd-small">{p.source}</p>}
              <Tally earned={!p.plan || shown > 1 ? sum(lines, upto) : 0} total={p.marks} />
            </div>
          ),
          begin: p.plan ? undefined : 1,
          parts: only(
            p.plan && { key: 'plan', label: 'Plan the headings', node: <><Budget lines={lines} /><ol className="gd-numbered">{lines.map((l) => <li key={l.head}><span><T>{l.head.replace(/^\d+\.\s*/, '')}</T></span></li>)}</ol><p className="gd-small">The longer the line, the more it is worth. Write the headings first, then fill them.</p></> },
            { key: 'lines', label: p.plan ? 'Now write under each one' : 'Write it line by line', lines, node: ({ upto, still }) => <PaperSheet lines={lines} upto={upto} still={still} words={data.words} /> }
          ),
        },
        ...drawn,
      ],
    };
  },

  case(c, { data, title }) {
    const twins = c.picture?.[0] === 'twins';
    const logos = (c.visual_refs || []).map((id) => data.pics[id]?.draw).filter(Boolean);
    const row = logos.length > 1 && <EmblemRow ids={logos} />;
    const story = <>{row}<p className="pe-story"><T>{c.scenario}</T></p></>;
    const drawn = c.picture && !twins ? sceneCards(c.picture[0], { n: c.picture[1], title: 'The fixture in the case', fixed: true }) : [];
    drawn.forEach((d) => { d.parts = [{ key: 'draw', label: 'Did yours look like this?', node: <Say>Draw it first. Then compare the byes and the first round.</Say> }]; });
    return {
      noun: 'Part',
      cards: [
        { key: 'case', name: title, noInside: true, figFirst: true, fig: twins ? () => <Twins ids={c.picture[1]} names={false} /> : row ? () => row : undefined, parts: [{ key: 'read', label: '', node: <><div className="gd-read is-large"><Say>{c.scenario}</Say></div><p className="gd-small">Underline the numbers and the names. {c.sub_questions.length} short questions follow.</p></> }] },
        ...c.sub_questions.map((q, i) => askCard(quiz(data, `${c.id}-${q.part}`, q.question, q.answer, q.why_in_one_line), {
          title: `Question ${i + 1}`,
          fig: twins ? <><Twins ids={c.picture[1]} names={false} />{story}</> : story,
          after: q.or_choice && <Help ask="The other choice in this question"><p className="gd-ask is-long"><T>{q.or_choice.question}</T></p><Covers items={[{ q: 'Your answer', a: <><p className="pe-exact"><T>{q.or_choice.answer}</T></p><Say>{q.or_choice.why_in_one_line}</Say></> }]} /></Help>,
        })),
        ...drawn,
      ],
    };
  },

  traps: (list, { data }) => ({
    noun: 'Trap',
    cards: list.map((t) => {
      const text = data.extra.asks?.[t.id] || t.trap_statement;
      const tf = /\s*True or false\?$/i;
      return askCard(quiz(data, t.id, text.replace(tf, ''), t.correct_answer, t.five_second_fix), { title: tf.test(text) ? 'True or false?' : /^Assertion/.test(text) ? 'Do both lines hold?' : undefined });
    }),
  }),

  spot: (list, { data }) => ({
    noun: 'Picture',
    cards: list.map((d) => askCard(quiz(data, d.id, data.extra.spot?.ask || (data.pics[d.visual_ref] ? 'Printed in black and white, as in the exam. What is it?' : 'Which fixture is this?'), d.answer, d.confuser_trap), {
      fig: data.extra.spot ? <PosePic id={data.extra.spotPose?.[d.id] || posesIn(d.answer)[0]} /> : data.pics[d.visual_ref] ? <div className="pe-quiet"><Emblem id={data.pics[d.visual_ref].draw} printed label="A logo in black and white" /></div> : <div className="pe-quiet" aria-label={d.spot_cue}><Visual visual={data.visuals[d.visual_ref]} quiet /></div>,
    })),
  }),

  facts: (list, { title }) => ({ cards: [{ key: 'facts', name: title, across: true, parts: [{ key: 'f', full: true, label: '', node: ({ still }) => <Covers still={still} items={list.map((f) => ({ q: f.fact, a: <Exact value={f.exact_value} /> }))} /> }] }] }),

  slips(list) {
    const heavy = [...list].sort((a, b) => marksIn(b.marks_lost) - marksIn(a.marks_lost));
    return { noun: 'Page', cards: chunk(heavy, 4).map((g, i) => ({ key: i, name: ['The costly slips', 'Smaller, but common', 'A few more'][i], across: true, parts: [{ key: 's', full: true, label: '', node: ({ still }) => <Slips items={g} still={still} /> }] })) };
  },

  recap(list, { data, title }) {
    let at = 0;
    const heads = data.extra.recapHeads || chunk(list, 4).map((g, i) => [g.length, `Part ${i + 1}`]);
    return { cards: [{ key: 'recap', name: title, across: true, parts: heads.map(([n, label]) => ({ key: label, label, node: <Strip items={list.slice(at, (at += n))} /> })) }] };
  },
};

export function pagesOf(step, data) {
  const pages = BUILD[step.kind](step.payload, { data, title: step.friendlyTitle });
  return { ...pages, cards: pages.cards.map((c) => ({ ...c, figTop: c.figFirst })) };
}
/** What the student meets first in a step. */
export const nameOfPage = (step, data) => {
  const { name } = pagesOf(step, data).cards[0];
  // a question is not given away before its page
  if (step.kind === 'sheet' && step.friendlyTitle.length > 60) return 'The next full answer';
  return ['words', 'traps', 'spot', 'mixed'].includes(step.kind) || !name ? step.friendlyTitle : name;
};
export function withNames(step) {
  const title = plain(step.title);
  return { ...step, subtitle: plain(step.subtitle), friendlyTitle: title, listName: title };
}

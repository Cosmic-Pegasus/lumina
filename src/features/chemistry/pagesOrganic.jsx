/** Organic chemistry: molecules, reactions and mechanisms, card by card. */
import React from 'react';
import { T } from './ChemBits';
import LookupTable from './LookupTable';
import { LEAD, drawnOf, isFirst, named, plainCase, rankOf, reactionsOf, shortId, splitAsk, spokesOf } from './chemOrganic';
import { plainText, sourceLabel, takeMarks } from './chemText';
import { nameFor, tidyName } from './chemNames';
import { MechanismPlayer, MechanismStill } from './organic/Mechanism';
import { Mol, MolRow, Reaction } from './organic/Molecule';
import { EliminationState, EnergyCurves, Ladder, TwoFaces, Umbrella, UmbrellaStill, WhichHydrogen } from './organic/Pictures';
import { Chain, Extra, HiddenArrow, MapQuiz, Picture, Ranking, ReactionMap, Reactions } from './organic/Reactions';
import { SCENES } from './organic/Scenes';
import ChemScene, { hasScene } from './scenes';
import { stripCards } from './warmup';
import { Ask, Board, Boxed, Cover, Given, Numbered, Points, Rows, Rule, Say, Sub, boardParts, chosen, lineParts, only } from './Pieces';
import { caseCards, deciding, recapCard, trapParts } from './pagesPhysical';

/** A heading is plain text, so a formula in it is written with small typed digits. */
const titled = (s) => plainText(s.replace(/_\{?(\d+)\}?/g, (_, n) => [...n].map((c) => '₀₁₂₃₄₅₆₇₈₉'[c]).join('')));

const short = (list) => (list || []).map(shortId);
const upper = (s) => String(s || '').replace(LEAD, (c) => c.toUpperCase());
const noMarks = (s) => s.replace(/\s*\(\d(?:\.\d)?M\)\s*$/, '');
const scene = (data, card) => {
  const own = SCENES[data.code]?.[shortId(card.id)];
  if (own) return { fig: () => <div className="ct-stack">{own}</div> };
  return hasScene(card.visual_ref) ? { fig: () => <ChemScene id={card.visual_ref} /> } : {};
};

/** Everything drawn for one answer: reactions, structures, the ladder. */
const drawnFor = (card, data) => {
  const d = drawnOf(card, data);
  return d ? <div className="ct-stack">{d.reactions && <Reactions list={d.reactions} />}{d.mols && <MolRow ids={d.mols} />}{d.ladder && <Ladder />}</div> : null;
};

const PICTURE = {
  MECH01: { name: 'It turns inside out', node: <Umbrella />, still: <UmbrellaStill /> },
  MECH02: { name: 'Both faces are open', node: <TwoFaces /> },
  MECH03: { name: 'Where the charge lands', node: <div className="ct-stack"><Picture id="MECH03" /><Ladder /></div> },
  MECH04: { name: 'Which hydrogen leaves', node: <WhichHydrogen />, still: <EliminationState /> },
};

/** Four names to choose from; the wrong ones are other molecules of the chapter. */
function nameChoices(id, data) {
  const all = data.stepsByLevel[1].filter((s) => s.kind === 'names').flatMap((s) => s.payload.map((n) => shortId(n.mol_id)));
  const say = (m) => upper(data.mols[m].common || data.mols[m].name);
  const at = all.indexOf(id);
  const options = [3, 7, 11].map((k) => say(all[(at + k) % all.length]));
  options.splice(at % 4, 0, say(id));
  return { options, right: String.fromCharCode(65 + (at % 4)) };
}

export const ORGANIC = {
  orgstrip: (p, { data }) => ({ noun: 'Card', cards: stripCards([...p.core_rules, ...p.step_up_step_down_shortcuts, ...p.functional_group_alerts], data) }),

  names: (list, { data }) => ({
    noun: 'Molecule',
    cards: list.map((n) => {
      const id = shortId(n.mol_id);
      const m = data.mols[id];
      const also = m.common && m.common.toLowerCase() !== m.name.toLowerCase();
      return {
        key: id,
        figFirst: true,
        fig: () => <div className="ct-mol"><Mol id={id} caption="none" scale={1.9} /></div>,
        parts: [
          chosen({ label: 'What is it called?', ask: 'What is it called?', ...nameChoices(id, data), after: also ? <p>Its IUPAC name is <T>{m.name}</T>.</p> : null }),
          { key: 'spot', label: 'Spot it by', node: <Say>{n.five_sec_visual_hook}</Say> },
          { key: 'why', label: 'Why the board asks', node: <Say>{n.why_board_tests_it}</Say> },
        ],
      };
    }),
  }),

  reagents: (list, { data }) => ({
    noun: 'Reagent',
    cards: list.map((r) => ({
      key: r.id,
      name: nameFor(data, r.id, r.reagents || r.reagent),
      across: true,
      figFirst: true,
      noInside: true,
      fig: () => <Reactions list={reactionsOf(r, data)} />,
      parts: only(
        { key: 'what', label: 'What changes', node: <><Say>{r.bond_swap_transform}</Say><Extra card={r} /></> },
        r.simple_memory_hook && { key: 'keep', label: 'Remember it as', node: <Say>{r.simple_memory_hook}</Say> },
        { key: 'care', label: 'Watch out', node: <Say>{r.selectivity_trap || r.selectivity_or_ambident_trap}</Say> }
      ),
    })),
  }),

  named: (r, { data }) => ({
    cards: [{
      key: r.id,
      across: true,
      figFirst: true,
      noInside: true,
      fig: () => <Reactions list={reactionsOf(r, data)} />,
      parts: only(
        { key: 'what', label: 'What changes', node: <><Say>{r.bond_swap_cheat}</Say><Extra card={r} /></> },
        { key: 'slip', label: 'Don’t slip here', node: <Say>{r.common_trap}</Say> },
        boardParts(r.board_example)
      ),
    }],
  }),

  web: (t) => {
    const spokes = spokesOf(t);
    return {
      cards: [{
        key: t.id,
        across: true,
        parts: [
          { key: 'map', label: 'Walk around the map', full: true, node: <ReactionMap spokes={spokes} /> },
          { key: 'quiz', label: 'Now fill in the arrows', full: true, node: <MapQuiz spokes={spokes} /> },
        ],
      }],
    };
  },

  test: (t, { data }) => ({
    cards: [{
      key: t.id,
      ...scene(data, t),
      parts: [
        { key: 'do', label: 'What you do', node: <Rows rows={[['Add', t.reagents], ['How', t.conditions]]} /> },
        { key: 'see', label: 'What you see', node: <><Say>{t.visible_observation}</Say><Sub title="These give a result"><MolRow ids={short(t.positive_mol_ids)} limit={6} caption="name" /></Sub><Sub title="These do not change"><MolRow ids={short(t.negative_mol_ids)} limit={6} caption="name" /></Sub></> },
        { key: 'write', label: 'Write it like this', node: <Board>{t.board_answer_template}</Board> },
        { key: 'keep', label: 'Keep it in your head', node: <><Say>{t.simple_memory_hook}</Say><Sub title="Don’t slip here">{t.common_trap}</Sub></> },
      ],
    }],
  }),

  reason(g, { data }) {
    const id = shortId(g.id);
    const drawn = drawnFor(g, data);
    const rank = rankOf(g, data);
    return {
      cards: [{
        key: id,
        ...scene(data, g),
        parts: only(
          { key: 'ask', label: 'The question', node: <Ask text={noMarks(g.board_question_asked)} marks={g.cbse_marks} /> },
          { key: 'idea', label: 'The idea', node: <><Say>{g.simple_story}</Say><Extra card={g} /></> },
          (rank || drawn) && { key: 'drawn', label: rank ? titled(rank.asks) : 'See it drawn', node: <>{rank && <Ranking card={g} ids={short(g.ranking_order_ids)} />}{(isFirst(data) || !rank) && drawn}</> },
          { key: 'points', label: 'Write these points', node: <Numbered items={g.board_answer_points} /> },
          { key: 'slip', label: 'Don’t slip here', node: <Say>{g.common_slip}</Say> }
        ),
      }],
    };
  },

  orgclue: (list, { data }) => ({
    noun: 'Clue',
    cards: list.map((q) => {
      const id = shortId(q.id);
      return {
        key: id,
        name: nameFor(data, id, q.title),
        ...scene(data, q),
        parts: [
          { key: 'says', label: 'When the question says', node: <div className="ct-says"><Say>{upper(q.when_question_says)}</Say></div> },
          { key: 'moves', label: 'Your moves, in order', node: <><Numbered items={q.simple_steps} />{!SCENES[data.code]?.[id] && <MolRow ids={short(q.linked_mol_ids)} />}<Extra card={q} /></> },
          { key: 'eg', label: 'For example', node: <Say>{q.quick_example}</Say> },
        ],
      };
    }),
  }),

  mechanism(m, { data }) {
    const id = shortId(m.id);
    const pic = isFirst(data) ? PICTURE[id] : null;
    const box = m.stereochem_and_rate_box;
    return {
      noun: 'Part',
      cards: [
        {
          key: 'idea',
          parts: [
            { key: 'ask', label: 'The question', node: <Ask text={noMarks(m.board_question_asked)} marks={m.cbse_marks} /> },
            { key: 'idea', label: 'The idea', node: <Say>{m.simple_overview}</Say> },
          ],
        },
        {
          key: 'watch',
          name: 'Watch the electrons',
          across: true,
          figFirst: true,
          noInside: true,
          fig: () => <MechanismPlayer id={id} steps={m.steps} />,
          parts: [{ key: 'how', node: <Say soft>Each curved arrow starts at a pair of electrons and ends where that pair goes.</Say> }],
        },
        {
          key: 'why',
          name: pic?.name || 'Rate and outcome',
          ...(pic ? { fig: () => pic.node } : scene(data, m)),
          parts: [
            { key: 'rate', label: 'How fast it goes', node: <><Rule latex={box.rate_law} /><Say>{box.order}</Say></> },
            { key: 'end', label: 'What you end up with', node: <Say>{box.stereochemistry.replace(/^Not applicable \((.+)\)$/, (_, t) => `No change of shape to report: ${t}`)}</Say> },
          ],
        },
        {
          key: 'draw',
          name: 'Now draw it yourself',
          across: true,
          noInside: true,
          fig: ({ shown }) => (shown > 1 ? <div className="ct-uncovered">{pic?.still || <MechanismStill id={id} />}</div> : null),
          parts: [
            { key: 'draw', label: 'On paper', full: true, node: <Say>Picture the steps, then draw them with every arrow and every charge.</Say> },
            { key: 'steps', label: 'Compare with the board version', node: <Numbered items={m.steps.map((s) => ({ point_text: s.say, cbse_marks: s.cbse_marks }))} /> },
            { key: 'slips', label: 'Where marks slip away', node: <Points items={m.mistakes_to_avoid} /> },
          ],
        },
      ],
    };
  },

  energy: () => ({
    cards: [{
      key: 'energy',
      across: true,
      figFirst: true,
      fig: () => <EnergyCurves />,
      parts: [
        { key: 'two', label: 'One step, one peak', node: <Say>{'$\\text{S}_\\text{N}2$ has one peak because it has one step. The peak is the transition state, where carbon holds both groups by half bonds.'}</Say> },
        { key: 'one', label: 'Two steps, two peaks', node: <Say>{'$\\text{S}_\\text{N}1$ has two peaks with a dip between them. The dip is the carbocation, a real intermediate. The first peak is higher, so breaking the C–X bond is the slow step and it alone sets the rate.'}</Say> },
        { key: 'axes', label: 'What to label', node: <Say>Name both axes: energy going up, progress of the reaction going across.</Say> },
      ],
    }],
  }),

  /** The start and the end first. Then every arrow, with its reagent hidden until it is named. */
  route: (c) => {
    const steps = c.steps.map((s) => ({ ...s, from: [shortId(s.from_mol_id)], to: [shortId(s.to_mol_id)] }));
    return {
      cards: [{
        key: c.id,
        across: true,
        figFirst: true,
        noInside: true,
        fig: () => <Reaction from={steps[0].from} to={steps[steps.length - 1].to} reagents={`${steps.length} steps`} conditions="your route?" />,
        parts: [
          { key: 'plan', label: 'Plan it', full: true, node: <Say>What has changed between the two? Decide the in-between compound before you go on.</Say> },
          ...steps.map((s, i) => ({ key: i, label: ['First arrow', 'Second arrow', 'Third arrow', 'Fourth arrow'][i], full: true, node: <HiddenArrow from={s.from} to={s.to} reagents={s.reagents} conditions={s.conditions}><Say>{s.why_this_step}</Say></HiddenArrow> })),
          { key: 'keep', label: 'Keep the pattern', node: <Say>{c.strategy_tag}</Say> },
          { key: 'slip', label: 'Don’t slip here', node: <Say>{c.common_slip}</Say> },
        ],
      }],
    };
  },

  orgcase: (c) => caseCards(c, {
    ask: (q) => Number(/\((\d(?:\.\d)?)M\)/.exec(q.q_no)?.[1]) || null,
    steps: (q) => q.simple_steps,
    extra: { key: 'mols', label: 'The molecules, drawn', node: <MolRow ids={short(c.linked_mol_ids)} limit={6} /> },
  }),

  orgtrap(t, { data }) {
    const id = shortId(t.id);
    const list = (word) => t.wrong_vs_right_steps.filter((s) => new RegExp(`^${word} move:`, 'i').test(s)).map((s) => upper(s.replace(/^\w+ move:\s*/i, ''))).join(' ');
    return { cards: [{ key: id, ...scene(data, t), parts: trapParts(t, list, drawnFor(t, data)) }] };
  },

  orghidden: (list, { data }) => ({
    noun: 'Line',
    cards: list.map((h) => {
      const { ask, answer } = splitAsk(h.data_example_or_mcq);
      const id = shortId(h.id);
      return {
        key: id,
        name: nameFor(data, id, h.title),
        ...scene(data, h),
        parts: only(
          { key: 'line', label: 'In simple words', node: <><Say>{h.simple_meaning}</Say><p className="gd-small"><T>{sourceLabel(h.source_location)}</T></p></> },
          ask ? deciding(ask, `Ans: ${answer} ${h.exact_board_answer}`, answer && <Say>{answer}</Say>) : { key: 'ask', label: 'How it is asked', node: <Say>{h.how_cbse_asks_it}</Say> },
          { key: 'answer', label: 'The board answer', node: <><Board>{h.exact_board_answer}</Board>{drawnFor(h, data)}<Extra card={h} /></> }
        ),
      };
    }),
  }),

  unknown: (a) => ({
    noun: 'Part',
    cards: [
      {
        key: 'clues',
        parts: a.clue_table.map((c, i) => ({ key: i, label: a.clue_table.length > 1 ? `Clue ${i + 1}` : 'The clue', node: <><Ask text={upper(c.clue_in_question)} /><Cover ask="What does it tell you? Tap to check"><Say>{c.instant_deduction}</Say></Cover></> })),
      },
      {
        key: 'chain',
        name: 'The full chain',
        across: true,
        parts: [
          { key: 'chain', label: 'Draw the structures, then compare', full: true, node: <Cover ask="I have drawn them, show the chain"><Chain card={a} /></Cover> },
          { key: 'end', label: 'Write the answer', full: true, node: <Points items={a.final_identities.replace(/\.$/, '').split(/;\s+/)} /> },
        ],
      },
    ],
  }),

  orgcompare: (c, { data }) => ({
    cards: [{
      key: c.id,
      across: true,
      figFirst: true,
      noInside: true,
      fig: () => <LookupTable title={c.title} columns={c.columns.map(plainCase)} rows={c.rows.map(([head, ...cells]) => [plainCase(head), ...cells])} />,
      parts: only(
        isFirst(data) && shortId(c.id) === 'RC03' && { key: 'ladder', label: 'The ladder', node: <Ladder /> },
        { key: 'line', label: 'The line that settles it', node: <Board>{c.board_killer_line}</Board> }
      ),
    }],
  }),

  orgexample(e, { data }) {
    const id = shortId(e.id);
    const pictures = e.steps.map((s) => SCENES[data.code]?.[`${id}-${s.step_no}`] || null);
    const latest = (upto) => pictures.slice(0, upto).filter(Boolean).pop();
    return {
      cards: [{
        key: id,
        ...(pictures.some(Boolean) && { figWith: 'lines', noInside: true, fig: ({ upto }) => latest(upto) || <MolRow ids={short(e.linked_mol_ids)} limit={4} /> }),
        parts: only(
          { key: 'ask', label: 'The question', node: <Ask text={e.problem_statement_latex} source={e.source_tag} marks={e.cbse_marks} /> },
          { key: 'given', label: 'What you are given', node: <Given latex={e.given_extracted} /> },
          lineParts(e.steps, <><Boxed latex={e.final_answer_latex} /><Sub title="The common slip">{e.common_slip}</Sub></>),
          { key: 'mols', label: 'The molecules, drawn', node: <MolRow ids={short(e.linked_mol_ids)} limit={9} /> }
        ),
      }],
    };
  },

  orgrecap: ({ items }) => recapCard(items.map((raw) => {
    const { text, lost } = takeMarks(raw);
    const r = named(text);
    return { name: r.name && tidyName(plainCase(r.name)), text: r.text, lost };
  })),
};

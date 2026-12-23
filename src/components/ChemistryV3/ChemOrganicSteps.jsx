import React, { useState } from 'react';
import { Eye } from 'lucide-react';
import { Answer, BoardExample, BoardLine, Bullets, Disclosure, Eq, Label, Marks, Note, Prose, Question, Reveal, T, Working, WrongRight } from './ChemBits';
import { Ask, LookupTable } from './ChemInorganicSteps';
import { Line, WhenSays, nth } from './ChemVisual';
import { DRAWN, RANKS, RESONANCE, UNKNOWN, named, reactionsOf, LEAD, plainCase, shortId, splitAsk, spokesOf } from './chemOrganic';
import { sourceLabel, splitGiven, takeMarks } from './chemText';
import { MechanismPlayer, MechanismStill, Resonance } from './organic/Mechanism';
import { Mol, MolRow, Reaction, drawingsOf, nameOf, useChapter } from './organic/Molecule';
import { EliminationState, EnergyCurves, Ladder, TwoFaces, Umbrella, UmbrellaStill, WhichHydrogen } from './organic/Pictures';
import { SCENES } from './organic/Scenes';

/* ── Pieces only this branch needs ────────────────────────────────────── */

const short = (list) => (list || []).map(shortId);
const upper = (s) => String(s || '').replace(LEAD, (c) => c.toUpperCase());

const Reactions = ({ list = [] }) => (list.length ? <div className="om-rxs">{list.map((r, i) => <Reaction key={i} {...r} />)}</div> : null);

const Named = ({ items = [] }) => (
  <div className="ch-rules">
    {items.map((raw, i) => {
      const { name, text } = named(raw);
      return (
        <div key={i}>
          {name && <h3><T>{name}</T></h3>}
          <Prose text={text} />
        </div>
      );
    })}
  </div>
);

/** Several structures in order, best first or last, with a word at each end. */
function Ranking({ id, ids }) {
  const r = RANKS[id];
  if (!r || ids.length < 2) return null;
  if (r.ladder) return <Ladder />;
  return (
    <ol className="om-rank">
      {ids.map((m, i) => (
        <li key={m}>
          <span className="om-end">{i === 0 ? r.first : i === ids.length - 1 ? r.last : ''}</span>
          <Mol id={m} />
        </li>
      ))}
    </ol>
  );
}

/** One arrow of a route. The reagent stays hidden until the student has named it. */
function HiddenArrow({ from, to, times, reagents, conditions, prompt = 'Name the reagent, then check', children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="ch-stack">
      <Reaction from={from} to={to} times={times} reagents={open ? reagents : '?'} conditions={open ? conditions : ''} />
      {open ? <div className="ch-stack" aria-live="polite">{children}</div> : (
        <button type="button" className="ch-reveal" onClick={() => setOpen(true)}><Eye size={16} aria-hidden="true" />{prompt}</button>
      )}
    </div>
  );
}

/** The map: every reaction by name, one drawn at a time. */
function MapExplorer({ spokes }) {
  const [at, setAt] = useState(0);
  return (
    <div className="ch-stack">
      <div className="om-tags" role="group" aria-label="Reactions">
        {spokes.map((s, i) => <button key={i} type="button" aria-pressed={i === at} onClick={() => setAt(i)}><T>{s.tag}</T></button>)}
      </div>
      <div className="om-panel" aria-live="polite"><Reaction {...spokes[at]} /></div>
    </div>
  );
}

/** The same map as a quiz: the arrow is blank. */
function MapQuiz({ spokes }) {
  const [at, setAt] = useState(0);
  const last = at === spokes.length - 1;
  return (
    <div className="ch-stack">
      <p className="om-count">Arrow {at + 1} of {spokes.length}</p>
      <HiddenArrow key={at} {...spokes[at]} prompt="What goes over the arrow?">
        <div className="om-next">
          <p className="ch-prose is-lead"><strong><T>{spokes[at].tag}</T></strong></p>
          <button type="button" className="om-go" onClick={() => setAt(last ? 0 : at + 1)}>{last ? 'Go round again' : 'Next arrow'}</button>
        </div>
      </HiddenArrow>
    </div>
  );
}

function Extra({ id }) {
  const { mechanisms } = drawingsOf(useChapter().chapterId);
  return (RESONANCE[id] || []).map((r) => (
    <Disclosure key={r} label={mechanisms[r].title}><Resonance id={r} /></Disclosure>
  ));
}

/** The picture an idea needs when structures alone do not show it. */
const Picture = ({ id }) => SCENES[useChapter().code]?.[id] || null;

/** Clue → deduction → the reactions that prove it. */
function Chain({ card }) {
  const data = useChapter();
  const plan = UNKNOWN[shortId(card.id)] || {};
  const byLabel = Object.fromEntries(card.chain_steps.map((s) => [s.label, s]));
  return (
    <ol className="om-chain">
      {card.chain_steps.map((s) => {
        const [title, from, times] = plan[s.label] || [s.label];
        const mol = shortId(s.mol_id);
        return (
          <li key={s.label}>
            <h3><T>{title}</T></h3>
            {from ? (
              <Reaction from={[shortId(byLabel[from].mol_id)]} times={times} to={[mol]} reagents={s.reagents} conditions={s.conditions} />
            ) : (
              <MolRow ids={[mol]} caption="both" />
            )}
            <Prose text={s.why} className="is-soft" />
            <span className="om-sr">{nameOf(data, mol)}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** A line of working, with its picture one tap away. */
function ExampleLine({ s, id }) {
  const pic = SCENES[useChapter().code]?.[id];
  return pic ? <div className="ch-stack"><Line s={s} /><Disclosure label="Picture it"><div className="ch-stack">{pic}</div></Disclosure></div> : <Line s={s} />;
}

const PICTURE = {
  MECH01: { label: 'See it turn inside out', node: <Umbrella />, still: <UmbrellaStill /> },
  MECH02: { label: 'Why both faces are attacked', node: <TwoFaces /> },
  MECH03: { label: 'Where the charge lands', node: <><Picture id="MECH03" /><Ladder /></> },
  MECH04: { label: 'Which hydrogen leaves', node: <WhichHydrogen />, still: <EliminationState /> },
};

/* ── What each kind of step shows ─────────────────────────────────────── */

export const ORGANIC_BUILD = {
  orgstrip: (p) => [
    { label: 'Five rules', node: <Named items={p.core_rules} /> },
    { label: 'Growing the carbon chain', node: <Named items={p.step_up_step_down_shortcuts} /> },
    { label: 'Look before you react', node: <Named items={p.functional_group_alerts} /> },
  ],

  names: (list, { data }) =>
    list.map((n, i) => {
      const id = shortId(n.mol_id);
      const m = data.mols[id];
      return {
        label: nth('Molecule', i, list, 'The molecule'),
        node: (
          <div className="ch-stack">
            <div className="om-panel is-big"><Mol id={id} caption="none" scale={1.5} /></div>
            <Reveal prompt="Say its name, then check">
              <div className="om-name">
                <strong><T>{upper(m.common || m.name)}</T></strong>
                {m.common && m.common.toLowerCase() !== m.name.toLowerCase() && <span>IUPAC name: <T>{m.name}</T></span>}
              </div>
              <div className="ch-duo">
                <Note label="Spot it by" tone="good">{n.five_sec_visual_hook}</Note>
                <Note label="Why the board asks">{n.why_board_tests_it}</Note>
              </div>
            </Reveal>
          </div>
        ),
      };
    }),

  reagents: (list, { data }) =>
    list.map((r) => ({
      label: <T>{r.reagents || r.reagent}</T>,
      node: (
        <div className="ch-stack">
          <Reactions list={reactionsOf(r, data)} />
          <Prose text={r.bond_swap_transform} className="is-lead" />
          {r.simple_memory_hook && <Note label="Remember it as" tone="good">{r.simple_memory_hook}</Note>}
          <Note label="Watch out" tone="warn">{r.selectivity_trap || r.selectivity_or_ambident_trap}</Note>
        </div>
      ),
    })),

  named: (r, { data }) => [
    {
      label: 'The reaction',
      node: (
        <div className="ch-stack">
          <Reactions list={reactionsOf(r, data)} />
          <Prose text={r.bond_swap_cheat} className="is-lead" />
        </div>
      ),
    },
    { label: 'As the board asks it', node: <BoardExample example={r.board_example} /> },
    { label: 'Don’t slip here', node: <Note tone="warn">{r.common_trap}</Note> },
  ],

  web: (t) => {
    const spokes = spokesOf(t);
    return [
      { label: 'Walk around the map', node: <MapExplorer spokes={spokes} /> },
      { label: 'Now fill in the arrows', node: <MapQuiz spokes={spokes} /> },
    ];
  },

  test: (t) => [
    {
      label: 'What you do and see',
      node: (
        <div className="ch-stack">
          <dl className="ch-table">
            <div><dt>Add</dt><dd><T>{t.reagents}</T></dd></div>
            <div><dt>How</dt><dd><T>{t.conditions}</T></dd></div>
          </dl>
          <Picture id={shortId(t.id)} />
          <div className="om-tests">
            <div className="is-yes"><h3>Gives a result</h3><MolRow ids={short(t.positive_mol_ids)} limit={6} caption="name" /></div>
            <div><h3>No change</h3><MolRow ids={short(t.negative_mol_ids)} limit={6} caption="name" /></div>
          </div>
          <Prose text={t.visible_observation} className="is-lead" />
        </div>
      ),
    },
    {
      label: 'Say it in the exam',
      node: (
        <Reveal prompt="Write your answer, then compare">
          <BoardLine>{t.board_answer_template}</BoardLine>
          <div className="ch-duo">
            <Note label="Remember it as" tone="good">{t.simple_memory_hook}</Note>
            <Note label="Don’t slip here" tone="warn">{t.common_trap}</Note>
          </div>
        </Reveal>
      ),
    },
  ],

  reason(g) {
    const id = shortId(g.id);
    const ranked = short(g.ranking_order_ids);
    return [
      {
        label: 'The question',
        node: (
          <div className="ch-stack">
            <Question text={g.board_question_asked.replace(/\s*\(\d(?:\.\d)?M\)\s*$/, '')} marks={g.cbse_marks} />
            <Reveal prompt="Answer in your head, then check">
              <Prose text={g.simple_story} className="is-lead" />
              <Picture id={id} />
              {RANKS[id] && <Note label={RANKS[id].asks}><Ranking id={id} ids={ranked} /></Note>}
              <Reactions list={DRAWN[id]?.reactions} />
              {DRAWN[id]?.mols && <MolRow ids={DRAWN[id].mols} />}
              <Extra id={id} />
            </Reveal>
          </div>
        ),
      },
      {
        label: 'Write these points',
        node: (
          <div className="ch-stack">
            <div className="ch-boardline"><Working steps={g.board_answer_points.map((p) => `${p.point_text} (${p.cbse_marks || 0}M)`)} /></div>
            <Note label="Don’t slip here" tone="warn">{g.common_slip}</Note>
          </div>
        ),
      },
    ];
  },

  orgclue: (list) =>
    list.map((q, i) => ({
      label: nth('Clue', i, list, 'The clue'),
      node: (
        <div className="ch-stack">
          <WhenSays>{upper(q.when_question_says)}</WhenSays>
          <div>
            <Label tone="accent">Your moves, in order</Label>
            <Working steps={q.simple_steps} />
          </div>
          {shortId(q.id) === 'QD01' ? <Picture id="QD01" /> : <MolRow ids={short(q.linked_mol_ids)} />}
          <Note label="For example">{q.quick_example}</Note>
          <Extra id={shortId(q.id)} />
        </div>
      ),
    })),

  mechanism(m) {
    const id = shortId(m.id);
    const pic = PICTURE[id];
    const box = m.stereochem_and_rate_box;
    return [
      {
        label: 'The idea',
        node: (
          <div className="ch-stack">
            <Question text={m.board_question_asked.replace(/\s*\(\d(?:\.\d)?M\)\s*$/, '')} marks={m.cbse_marks} />
            <Prose text={m.simple_overview} className="is-lead" />
          </div>
        ),
      },
      {
        label: 'Watch the electrons',
        node: (
          <div className="ch-stack">
            <Prose className="is-soft" text="Each curved arrow starts at a pair of electrons and ends where that pair goes." />
            <MechanismPlayer id={id} steps={m.steps} />
          </div>
        ),
      },
      ...(pic ? [{ label: pic.label, node: pic.node }] : []),
      {
        label: 'Rate and outcome',
        node: (
          <div className="ch-stack">
            <Eq latex={box.rate_law} size="hero" />
            <dl className="ch-table">
              <div><dt>{/^(?:first|second) order/i.test(box.order) ? 'Order' : 'Type'}</dt><dd><T>{box.order}</T></dd></div>
              <div><dt>Outcome</dt><dd><T>{box.stereochemistry.replace(/^Not applicable \((.+)\)$/, (_, t) => `No change of shape to report: ${t}`)}</T></dd></div>
            </dl>
          </div>
        ),
      },
      {
        label: 'Now draw it yourself',
        node: (
          <div className="ch-stack">
            <Prose text="Close your eyes, picture the steps, then draw them on paper with every arrow and every charge." />
            <Reveal prompt="I’ve drawn it, show the board version">
              {pic?.still || <MechanismStill id={id} />}
              <div className="ch-boardline"><Working steps={m.steps.map((s) => `${s.say} (${s.cbse_marks || 0}M)`)} /></div>
            </Reveal>
          </div>
        ),
      },
      { label: 'Where marks slip away', node: <Note tone="warn"><Bullets items={m.mistakes_to_avoid} /></Note> },
    ];
  },

  energy: () => [
    { label: 'The two curves', node: <EnergyCurves /> },
    {
      label: 'What to label',
      node: (
        <Bullets
          items={[
            'Name both axes: energy going up, progress of the reaction going across.',
            '$\\text{S}_\\text{N}2$ has one peak because it has one step. The peak is the transition state, where carbon holds both groups by half bonds.',
            '$\\text{S}_\\text{N}1$ has two peaks with a dip between them. The dip is the carbocation, a real intermediate.',
            'In $\\text{S}_\\text{N}1$ the first peak is higher, so breaking the C–X bond is the slow step and it alone sets the rate.',
          ]}
        />
      ),
    },
  ],

  route: (c) => {
    const steps = c.steps.map((s) => ({ ...s, from: [shortId(s.from_mol_id)], to: [shortId(s.to_mol_id)] }));
    return [
      {
        label: 'Plan it',
        node: (
          <div className="ch-stack">
            <Reaction from={steps[0].from} to={steps[steps.length - 1].to} reagents={`${steps.length} steps`} conditions="your route?" />
            <Prose text="What has changed between the two? Decide the in-between compound before you go on." />
          </div>
        ),
      },
      ...steps.map((s, i) => ({
        label: `Arrow ${i + 1} of ${steps.length}`,
        node: (
          <HiddenArrow from={s.from} to={s.to} reagents={s.reagents} conditions={s.conditions}>
            <Prose text={s.why_this_step} className="is-lead" />
          </HiddenArrow>
        ),
      })),
      {
        label: 'Keep the pattern',
        node: (
          <div className="ch-stack">
            <Note label="The pattern" tone="good">{c.strategy_tag}</Note>
            <Note label="Don’t slip here" tone="warn">{c.common_slip}</Note>
          </div>
        ),
      },
    ];
  },

  orgcase: (c) => [
    { label: 'Read the case', node: <Question text={c.scenario_setup} /> },
    ...c.solved_sub_questions.map((q, i) => ({
      label: `Part ${i + 1} of ${c.solved_sub_questions.length}`,
      node: (
        <div className="ch-stack">
          <Question text={q.question} marks={Number(/\((\d(?:\.\d)?)M\)/.exec(q.q_no)?.[1]) || null} />
          <Reveal prompt="Answer it, then check">
            <Working steps={q.simple_steps} />
            <BoardLine>{q.direct_board_answer}</BoardLine>
          </Reveal>
        </div>
      ),
    })),
    { label: 'The molecules in this case', node: <MolRow ids={short(c.linked_mol_ids)} limit={6} /> },
  ],

  orgtrap(t) {
    const pick = (word) => t.wrong_vs_right_steps.filter((s) => new RegExp(`^${word} move:`, 'i').test(s)).map((s) => upper(s.replace(/^\w+ move:\s*/i, '')));
    const drawn = DRAWN[shortId(t.id)] || {};
    return [
      {
        label: 'Try it first',
        node: (
          <div className="ch-stack">
            <Question text={t.data_example.question} />
            <Reveal prompt="Solve it, then compare">
              <WrongRight wrong={t.data_example.wrong_way} right={t.data_example.right_way} />
              <Reactions list={drawn.reactions} />
              {drawn.mols && <MolRow ids={drawn.mols} />}
              {drawn.ladder && <Ladder />}
              <Picture id={shortId(t.id)} />
            </Reveal>
          </div>
        ),
      },
      {
        label: 'How to think it through',
        node: (
          <div className="ch-stack">
            <Note label="The tempting move" tone="warn">{pick('Wrong').join(' ')}</Note>
            <Note label="The right move"><Bullets items={pick('Right')} /></Note>
          </div>
        ),
      },
      { label: 'The rule', node: <Note label="Keep this" tone="good">{t.exact_rule}</Note> },
    ];
  },

  orghidden: (list) =>
    list.map((h) => {
      const { ask, answer } = splitAsk(h.data_example_or_mcq);
      const id = shortId(h.id);
      return {
        label: <T>{sourceLabel(h.source_location)}</T>,
        node: (
          <div className="ch-stack">
            <Prose text={h.simple_meaning} className="is-lead" />
            <Note label="How it is asked">{h.how_cbse_asks_it}</Note>
            {ask && <Ask text={ask} />}
            <Reveal prompt={ask ? 'Decide, then see the board answer' : 'Say it aloud, then see the board answer'}>
              {answer && <Prose text={answer} />}
              <Reactions list={DRAWN[id]?.reactions} />
              {DRAWN[id]?.mols && <MolRow ids={DRAWN[id].mols} />}
              <Picture id={id} />
              <BoardLine label="Board answer">{h.exact_board_answer}</BoardLine>
              <Extra id={id} />
            </Reveal>
          </div>
        ),
      };
    }),

  unknown: (a) => [
    ...a.clue_table.map((c, i) => ({
      label: nth('Clue', i, a.clue_table, 'The clue'),
      node: (
        <div className="ch-stack">
          <Question text={upper(c.clue_in_question)} />
          <Reveal prompt="What does it tell you?"><Prose text={c.instant_deduction} className="is-lead" /></Reveal>
        </div>
      ),
    })),
    { label: 'The full chain', node: <Reveal prompt="Draw the structures, then compare"><Chain card={a} /></Reveal> },
    {
      label: 'Write the answer',
      node: (
        <div className="ch-boardline">
          <Bullets items={a.final_identities.replace(/\.$/, '').split(/;\s+/)} />
        </div>
      ),
    },
  ],

  orgcompare: (c) => [
    ...(shortId(c.id) === 'RC03' ? [{ label: 'The ladder', node: <Ladder /> }] : []),
    { label: 'Side by side', node: <LookupTable title={c.title} columns={c.columns.map(plainCase)} rows={c.rows.map(([head, ...cells]) => [plainCase(head), ...cells])} /> },
    { label: 'The line that settles it', node: <BoardLine label={null}>{c.board_killer_line}</BoardLine> },
  ],

  orgexample: (e) => [
    {
      label: 'The question',
      node: (
        <div className="ch-stack">
          <Question text={e.problem_statement_latex} source={e.source_tag} marks={e.cbse_marks} />
          <div className="ch-given">
            <Label>What you are given</Label>
            <ul>{splitGiven(e.given_extracted).map((g, i) => <li key={i}><Eq latex={g} /></li>)}</ul>
          </div>
        </div>
      ),
    },
    ...e.steps.map((s, i) => ({ label: `Line ${i + 1} of ${e.steps.length}`, node: <ExampleLine s={s} id={`${shortId(e.id)}-${s.step_no}`} /> })),
    {
      label: 'Where it lands',
      node: (
        <div className="ch-stack">
          <Answer latex={e.final_answer_latex} />
          <MolRow ids={short(e.linked_mol_ids)} limit={9} label="The molecules, drawn" />
          <Note label="The common slip" tone="warn">{e.common_slip}</Note>
        </div>
      ),
    },
  ],

  orgrecap: ({ items, mode }) => [
    {
      label: null,
      node: (
        <ol className={`ch-recap is-${mode}`}>
          {items.map((raw, i) => {
            const { text, lost } = takeMarks(raw);
            const r = named(text);
            return (
              <li key={i}>
                {r.name && <h3><T>{plainCase(r.name)}</T></h3>}
                <Prose text={r.text} />
                <Marks n={lost} lost />
              </li>
            );
          })}
        </ol>
      ),
    },
  ],
};

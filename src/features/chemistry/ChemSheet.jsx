import React, { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import Words from '../guided/Words';
import { Tex } from './ChemBits';
import ChemDdt from './ChemDdt';
import ChemIonRack from './ChemIonRack';
import { isEquation } from './chemInorganic';
import { nameFor, tidyName } from './chemNames';
import { reactionsOf, spokesOf } from './chemOrganic';
import { TIERS } from './chemPath';
import MolarMass from './MolarMass';
import { Reaction } from './organic/Molecule';
import { Written } from './Pieces';

const same = (a, b) => a.from.join() === b.from.join() && a.to.join() === b.to.join();

/** The page that teaches a reaction of the map: its named reaction, else its reagent, else the map. */
function teacherOf(spoke, web, data, steps) {
  for (const step of steps) {
    if (step.kind === 'named' && reactionsOf(step.payload, data).some((r) => same(r, spoke))) return { stepId: step.id, level: step.levelNum, card: 0 };
    if (step.kind === 'reagents') {
      const card = step.payload.findIndex((r) => reactionsOf(r, data).some((x) => same(x, spoke)));
      if (card >= 0) return { stepId: step.id, level: step.levelNum, card };
    }
  }
  return { stepId: web.id, level: web.levelNum, card: 0 };
}

/** Everything worth carrying into the exam, in sections, each with the page that teaches it. */
export function sheetOf(data) {
  const steps = [1, 2, 3].flatMap((n) => data.stepsByLevel[n]);
  const place = (s, card = 0) => ({ stepId: s.id, level: s.levelNum, card });
  if (data.branch === 'organic') {
    const sections = steps.filter((s) => s.kind === 'web').map((web) => ({
      title: tidyName(web.title),
      items: spokesOf(web.payload).map((r, i) => ({ id: `${web.id}-${i}`, name: tidyName(r.tag), reaction: r, ...teacherOf(r, web, data, steps) })),
    }));
    return { name: 'Reaction sheet', noun: 'reactions', hide: 'Hide the reagents and test me', ask: 'Name the reagent, then tap to check', sections };
  }
  if (data.branch === 'inorganic') {
    const rules = steps.filter((s) => s.kind === 'rule').map((s) => ({ id: s.payload.id, name: nameFor(data, s.payload.id, s.title), latex: [s.payload.exam_formula_latex], ...place(s) }));
    const equations = steps.filter((s) => s.kind === 'reaction').map((s) => ({
      id: s.payload.id,
      name: nameFor(data, s.payload.id, s.title),
      latex: s.payload.equations_or_steps.map((e) => e.balanced_equation_latex).filter(isEquation),
      ...place(s),
    })).filter((x) => x.latex.length);
    return { name: 'Reaction sheet', noun: 'reactions and rules', hide: 'Hide the equations and test me', ask: 'Write it, then tap to check', sections: [{ title: 'Reactions', items: equations }, { title: 'Rules', items: rules }] };
  }
  const list = steps.filter((s) => s.kind === 'formulas').flatMap((s) => s.payload.map((f, i) => ({ id: f.id, name: nameFor(data, f.id, f.title), latex: [f.exam_formula_latex], ...place(s, i) })));
  return {
    name: 'Formula sheet',
    noun: 'formulas',
    hide: 'Hide the formulas and test me',
    ask: 'Write it, then tap to check',
    sections: TIERS.map((id, i) => ({ title: data.tiers[id].name, items: list.filter((f) => f.level === i + 1) })).filter((s) => s.items.length),
  };
}

/** The whole chapter seen from far away. Tapping a name flies to where it is taught. `run` is how much of the chapter is done, 0 to 1. */
export default function ChemSheet({ data, run, onOpen }) {
  const sheet = useMemo(() => sheetOf(data), [data]);
  const [hide, setHide] = useState(false);
  const [seen, setSeen] = useState([]);
  const total = sheet.sections.reduce((n, s) => n + s.items.length, 0);
  return (
    <div className="gd-wr gd-recap gd-sums ct-sheet">
      <header>
        <h1>{sheet.name}</h1>
        <p>{total} {sheet.noun} from this chapter. Tap a name to fly to the page that teaches it.</p>
        <button type="button" className="gd-text-btn" onClick={() => { setHide(!hide); setSeen([]); }}>{hide ? 'Show everything' : sheet.hide}</button>
      </header>
      {data.branch === 'physical' && <section><h2>Molar mass</h2><MolarMass /></section>}
      {sheet.sections.map((s) => (
        <section key={s.title}>
          <h2>{s.title}</h2>
          <ul>
            {s.items.map((x) => {
              const shut = hide && !seen.includes(x.id);
              const show = () => setSeen([...seen, x.id]);
              return (
                <li key={x.id}>
                  <button type="button" className="gd-to" onClick={(e) => onOpen(x, e.currentTarget)}><Words text={x.name} /><ArrowRight size={16} aria-hidden="true" /></button>
                  {x.reaction && <Reaction {...x.reaction} {...(shut && { reagents: '?', conditions: '' })} />}
                  {shut
                    ? <button type="button" className="gd-cover" onClick={show}>{sheet.ask}</button>
                    : !x.reaction && <div className={hide ? 'gd-inked' : ''}>{x.latex.map((l) => (/\\/.test(l) ? <Written key={l} latex={l} /> : <Tex key={l}>{l}</Tex>))}</div>}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {data.chapterId === 'd-and-f-block' && <section><h2>Colours in water</h2><ChemIonRack chapterId={data.chapterId} run={1} /></section>}
      {data.chapterId === 'haloalkanes' && <section><h2>Your molecule</h2><div><p className="gd-read">This is DDT, a haloarene. Every step you finish inks a little more of it.</p><ChemDdt chapterId={data.chapterId} run={run} /></div></section>}
    </div>
  );
}

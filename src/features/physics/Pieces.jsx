/** What a physics page is made of: lines of working, the rule in its frame, and the picture beside them. */
import React from 'react';
import { Check, X } from 'lucide-react';
import { Fit, Tex } from '../chemistry/ChemBits';
import { turns } from '../lesson/turns';
import { Help } from '../guided/Answers';
import { Note } from '../guided/bits';
import Words from '../guided/Words';
import PhysicsGraphPlot from './PhysicsGraphPlot';
import PhysicsVisual, { hasPhysicsVisual, isDiagramId } from './PhysicsVisual';
import { PhysicsText, Prose, latexToMixed, tidyPhysics } from './PhysicsBits';
import { visualIds } from './physicsSchema';
import Live from './live';
import { paint } from './live/kit';

/* ── Lines ── */

/** "(r < R)", "⇒ …" and a closing "(words)" may also move to the next line. */
const ASIDE = /\\ (?=\(r |\(r<|\(r\\)|\\ (?=\\Rightarrow)|\\;\s*(?=\(\\text\{[^{}]*\}\)\s*$)/;

/** One line of maths. It turns at "=" when there is no room, and only then gets smaller. */
export function Line({ latex, big = false }) {
  return (
    <Fit as="span" least={0.5} className={`px-ln ${big ? 'is-big' : ''}`}>
      {turns(String(latex || '')).flatMap((p) => p.split(ASIDE)).map((p, i, all) => <span key={i} className={`px-turn ${/\\quad\s*$/.test(p) ? 'is-gap' : /^(\(r|\(\\text|\\Rightarrow)/.test(all[i + 1] || '') ? 'is-near' : ''}`}><Tex display>{`${i ? '{}' : ''}${paint(p.replace(/\\\s*$/, ''))}`}</Tex></span>)}
    </Fit>
  );
}

/** Board lines are sometimes a sentence with maths in it. Those are set as words, not as one long formula. */
const isSentence = (latex) => /^\s*\\text\{[^}]{4,}/.test(latex) || (latex.match(/\\text\{[^}]*\}/g) || []).some((t) => t.length > 34);

/** Words that follow a result, such as "(opposite to p)". They go under it and may wrap. */
const TAIL = /^(.*?[^\s;,].*?)(\\text\{ [^}]{6,}\}.*)$/;

export function Written({ latex, big }) {
  const s = String(latex || '');
  if (/\$/.test(s)) return <p className="px-say"><PhysicsText text={s} /></p>;
  if (isSentence(s)) return <p className="px-say"><PhysicsText text={latexToMixed(paint(s)).mixed} /></p>;
  // "a = b \quad c = d" and "(a) … \quad (b) …" are separate statements
  const parts = s.split(/[,;]?\s*\\q?quad(?![a-z])\s*/).filter((p) => p.trim());
  return parts.map((p, i) => {
    const [, head, tail] = TAIL.exec(p) || [null, p];
    return <React.Fragment key={i}><Line latex={head} big={big} />{tail && <p className="px-say is-tail"><PhysicsText text={latexToMixed(paint(tail)).mixed.trim()} /></p>}</React.Fragment>;
  });
}

export const Ask = ({ text }) => <p className={`gd-ask ${String(text).length > 190 ? 'is-long' : ''}`}><PhysicsText text={text} /></p>;
export const Say = ({ children }) => <Prose text={children} className="gd-read" />;
export const markWords = (n) => (n ? `${String(n).replace('.5', '½').replace(/^0(?=½)/, '')} mark${n > 1 ? 's' : ''}` : '');

/**
 * Working: what you do, and the line it makes. `upto` lines are written so far.
 * With `once` they are all written in one go, one after another.
 */
export function Working({ lines, upto = lines.length, still, once = false }) {
  return (
    <ol className="gd-work">
      {lines.slice(0, upto).map((l, i) => (
        <li key={i}>
          <p className="gd-do">{l.do && <Words text={tidyPhysics(l.do)} />}{l.marks ? <small>{markWords(l.marks)}</small> : null}</p>
          <div className={still ? '' : 'gd-inked'} style={once ? { animationDelay: `${0.35 + i * 0.45}s` } : undefined}><Written latex={l.latex} /></div>
          {l.why?.length > 0 && <Help ask="Why?">{l.why.map((t, k) => <p key={k}><PhysicsText text={t} /></p>)}</Help>}
        </li>
      ))}
    </ol>
  );
}

/** The answer, boxed with a ruler the way the examiner likes it. */
export const Boxed = ({ latex, unit }) => (
  <div className="gd-box">
    <Written latex={latex} big />
    {unit && <p className="gd-small">Unit: <PhysicsText text={unit} /></p>}
  </div>
);

export const Rule = ({ latex }) => <div className="gd-rule">{[].concat(latex).map((l, i) => <Written key={i} latex={l} big />)}</div>;

/** A cell of a small table: words may wrap, maths may not. */
const Cell = ({ latex }) => (/\\text\{[^}]{7,}\}/.test(latex) ? <p className="px-say"><PhysicsText text={latexToMixed(paint(latex)).mixed} /></p> : <Line latex={latex} />);

/** If this happens, then that. */
export const Cases = ({ rows, label }) => (
  <dl className="px-cases" aria-label={label}>{(rows || []).map((r, i) => <div key={i}><dt><Cell latex={r.if_latex} /></dt><dd><Cell latex={r.then_latex} /></dd></div>)}</dl>
);

export const Slip = ({ wrong, right }) => (
  <div className="px-slip">
    <div><X size={19} aria-label="Wrong" /><span>{[].concat(wrong).map((l, i) => <Line key={i} latex={l} />)}</span></div>
    <div><Check size={19} aria-label="Right" /><span>{[].concat(right).map((l, i) => <Line key={i} latex={l} />)}</span></div>
  </div>
);

export const Points = ({ items }) => <ul className="gd-points">{[].concat(items).filter(Boolean).map((t, i) => <li key={i}><PhysicsText text={typeof t === 'string' ? t : t.point_text || t.text} /></li>)}</ul>;
export const Numbered = ({ items }) => (
  <ol className="gd-numbered">{[].concat(items).filter(Boolean).map((t, i) => <li key={i}><div><Prose text={String(t.point_text || t).replace(/^\s*\d+[.)]\s*/, '')} />{t.cbse_marks ? <small className="gd-marks">{markWords(t.cbse_marks)}</small> : null}</div></li>)}</ol>
);

/** Words the student must reproduce exactly, with the ones that earn the mark underlined. */
export function KeyWords({ text, keys }) {
  const parts = [];
  let rest = String(text);
  (keys || []).forEach((k) => {
    const i = rest.indexOf(k);
    if (i < 0) return;
    parts.push(rest.slice(0, i), { k });
    rest = rest.slice(i + k.length);
  });
  parts.push(rest);
  return <Note><p className="gd-exact">{parts.map((p, i) => (typeof p === 'string' ? <PhysicsText key={i} text={p} /> : <mark key={i}><PhysicsText text={p.k} /></mark>))}</p></Note>;
}

/* ── Pictures ── */

const isDrawn = (id) => isDiagramId(id) && hasPhysicsVisual(id);

/** The first of these ids that can be drawn: a figure if there is one, else a graph. */
export const firstPicture = (ids, graphMap) => ids.find(isDrawn) || ids.find((v) => graphMap?.[v]) || null;

export function Picture({ id, graphMap }) {
  if (isDrawn(id)) return <PhysicsVisual id={id} />;
  return graphMap?.[id] ? <PhysicsGraphPlot graph={graphMap[id]} compact /> : null;
}

/** The moving picture if the file names one, else the drawn figure. `live: null` means none here. */
export function pictureOf(item, graphMap) {
  const live = item.show_first?.live;
  if (live) return <Live name={live} />;
  if (live === null) return null;
  const id = firstPicture(visualIds(item), graphMap);
  return id ? <Picture id={id} graphMap={graphMap} /> : null;
}

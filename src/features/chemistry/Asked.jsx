/** The words of a practice question and of its answer, set out the way they are read: tables as tables, parts as parts, steps as steps. */
import React from 'react';
import ChemGraph from './ChemGraph';
import { Eq, T } from './ChemBits';
import { findGraph } from './chemPath';
import { marksText } from './chemText';
import { Arrow, Drawing, drawingsOf } from './organic/Molecule';
import ChemScene, { hasScene } from './scenes';
import { read, table } from './askedText';
import './asked.css';

/** Every question a batch holds, whatever its list is called: questions, questions_batch_3, questions_final_batch. */
const heldBy = (b) => Object.entries(b || {}).flatMap(([k, v]) => (/^questions/.test(k) && Array.isArray(v) ? v : []));

/** papers.json is one object, or a list of batches and loose questions as they were written. Either way: { questions, … }. */
export function paperSet(papers) {
  if (!Array.isArray(papers)) return papers || null;
  return papers.reduce((all, b) => (b?.question_id
    ? { ...all, questions: [...all.questions, b] }
    : { ...all, ...b, questions: [...all.questions, ...heldBy(b)] }), { questions: [] });
}

/** Drawings stand above the words here, so "shown below" and "shown above" both read "shown here". */
const placed = (s) => String(s || '').replace(/\b(shown|graph|diagram) (?:above|below)\b/g, (_, w) => (w === 'shown' ? 'shown here' : `${w} here`));

function Table({ rows }) {
  const t = table(rows);
  return (
    <div className="cp-table">
      <table>
        <thead><tr>{t.heads.map(([n, unit]) => <th key={n} scope="col"><T>{n}</T>{unit && <span className="cp-unit"><T>{unit}</T></span>}</th>)}</tr></thead>
        <tbody>{t.rows.map((r, k) => <tr key={k}>{r.map((v, i) => <td key={i}><T>{v}</T></td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

const LABEL = /^(Step [IVX]+):\s*(.+)$/;
const Point = ({ text }) => {
  const m = LABEL.exec(text);
  return m ? <li className="has-name"><b>{m[1]}</b><span><T>{m[2]}</T></span></li> : <li><T>{text}</T></li>;
};

function Block({ b }) {
  if (b.text) return <p><T>{b.text}</T></p>;
  if (b.eq) return <Eq latex={b.eq} />;
  if (b.head) return <h3><T>{b.head}</T></h3>;
  if (b.quiet) return <p className="cp-quiet">{b.quiet}</p>;
  if (b.given) return <p className="cp-given"><b>Given</b> <T>{b.given}</T></p>;
  if (b.passage) return <div className="cp-passage">{b.passage.map((p, i) => <p key={i}><T>{p}</T></p>)}</div>;
  if (b.claims) return <dl className="cp-claims">{b.claims.map(([n, x]) => <div key={n}><dt>{n}</dt><dd><T>{x}</T></dd></div>)}</dl>;
  if (b.rows) return <Table rows={b.rows} />;
  if (b.pairs) return <div className="cp-columns">{['Column I', 'Column II'].map((name, k) => <div key={name}><h3>{name}</h3><ul>{b.pairs.map((p) => <li key={p[k]}><T>{p[k]}</T></li>)}</ul></div>)}</div>;
  if (b.columns) return <div className="cp-columns">{b.columns.map((c) => <div key={c.name}><h3>{c.name}</h3><ul>{c.items.map((x) => <li key={x}><T>{x}</T></li>)}</ul></div>)}</div>;
  if (b.points) return <ul className="cp-points">{b.points.map((x, i) => <Point key={i} text={x} />)}</ul>;
  if (b.steps) return <ol className="cp-steps">{b.steps.map((s, i) => <li key={i}>{s.map((l, k) => <p key={k}><T>{l}</T></p>)}</li>)}</ol>;
  if (b.or) return <p className="cp-or">or</p>;
  if (b.parts) {
    return (
      <ol className="cp-parts">
        {b.parts.map((p, i) => (
          <li key={i}>
            <span className="cp-n">({p.n})</span>
            <div><Blocks list={p.in} />{p.marks > 0 && <span className="cp-part-mark">{marksText(p.marks)}</span>}</div>
          </li>
        ))}
      </ol>
    );
  }
  return null;
}
const Blocks = ({ list }) => list.map((b, i) => <Block key={i} b={b} />);

/** A typed answer, line by line; "Given:" and "Calculation:" become small headings. */
export const Lines = ({ text }) => <div className="ct-lines"><Blocks list={read(text, { answer: true })} /></div>;
/** A question. */
export const Asked = ({ text }) => <div className="cp-asked"><Blocks list={read(placed(text))} /></div>;

/* ── The picture a question is about, drawn without its answer ── */

function Structure({ v, papers }) {
  if (v.smiles) return <div className="cp-mol"><Drawing d={papers[v.smiles]} scale={1.3} label="Structure for this question" /></div>;
  return (
    <div className="cp-mol is-reaction" role="group" aria-label="Reaction for this question. The product is left for you to find.">
      {v.from_smiles.map((s, i) => <React.Fragment key={s}>{i > 0 && <span className="om-plus" aria-hidden="true">+</span>}<Drawing d={papers[s]} label="Starting compound" /></React.Fragment>)}
      <Arrow reagents={v.reagents} conditions={v.conditions} />
      <span className="cp-unknown" aria-hidden="true">?</span>
    </div>
  );
}

/** Null when the question has no picture, or its drawing is not made yet. `data` is the chapter it belongs to. */
export function figureOf(q, data) {
  const v = q.visual || {};
  if (v.kind === 'structure') {
    const { papers = {} } = drawingsOf(data.chapterId);
    const need = v.smiles ? [v.smiles] : v.from_smiles || [];
    return need.length && need.every((s) => papers[s]) ? <Structure v={v} papers={papers} /> : null;
  }
  if (v.graph_spec) return <ChemGraph graph={v.graph_spec} bare />;
  if (v.graph_id) {
    const id = `${v.graph_id}${v.hide_answer_labels ? '@0' : ''}`;
    if (hasScene(id)) return <ChemScene id={id} />;
    const graph = findGraph(data, v.graph_id, 3);
    return graph ? <ChemGraph graph={graph} bare={v.hide_answer_labels} /> : null;
  }
  return hasScene(v.diagram_id) ? <ChemScene id={v.diagram_id} /> : null;
}

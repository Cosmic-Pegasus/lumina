import React, { useState } from 'react';
import { Draft, Help } from '../guided/Answers';
import { Note, Tick } from '../guided/bits';
import { Parts } from '../guided/Step';
import Sheet from './Sheet';
import { parseWordTarget } from './writingUnits';

const Slip = ({ text }) => <div className="gd-slip gd-read">{String(text || '').split('\n').map((t, i) => <p key={i}>{t}</p>)}</div>;

/** Read a flawed answer the way an examiner would, then see what was wrong. */
export function SpotTheSlip({ q, shown }) {
  const parts = [
    { key: 'read', label: 'Read it slowly', node: <><p className="gd-ask">{q.question || q.title}</p><Slip text={q.flawed_snippet} /></> },
    { key: 'wrong', label: 'What went wrong', node: <><p className="gd-read">{q.whats_wrong}</p>{q.marks_lost && <p className="gd-small">Marks lost: {q.marks_lost}</p>}</> },
    { key: 'fixed', label: 'Written correctly', node: <Note>{String(q.fixed_snippet || '').split('\n').map((t, i) => <p key={i}>{t}</p>)}</Note> },
  ];
  return <Parts parts={parts} shown={shown ? 3 : 1} />;
}

/** A past-paper question: read, write, compare with a full-mark answer, then mark yourself. */
export function PastPaper({ q, meta, shown }) {
  const [cues, setCues] = useState({});
  const [marks, setMarks] = useState({});
  const [text, setText] = useState('');
  const { min, max } = parseWordTarget(meta.word_limit);
  const points = q.cues_to_cover || [];
  const rubric = q.self_check_rubric || [];
  const flip = (set) => (i) => set((t) => ({ ...t, [i]: !t[i] }));
  const total = rubric.reduce((n, r) => n + (Number(r.marks) || 0), 0) || meta.marks_total || 4;
  const got = rubric.reduce((n, r, i) => n + (marks[i] ? Number(r.marks) || 0 : 0), 0);
  const model = q.model_answer;

  const parts = [
    {
      key: 'ask',
      label: 'The question',
      node: (
        <>
          <p className="gd-ask is-long">{q.question_prompt}</p>
          {q.pyq_ref && <p className="gd-small">{q.pyq_ref}</p>}
          {!shown && q.quick_plan && <Help ask="Help me plan it"><p>{q.quick_plan}</p></Help>}
          {!shown && (q.common_trap || q.topper_tip) && <Help ask="What should I watch for?">{q.common_trap && <p>{q.common_trap}</p>}{q.topper_tip && <p>{q.topper_tip}</p>}</Help>}
        </>
      ),
    },
    {
      key: 'write',
      label: 'Write it',
      node: (
        <>
          {points.length > 0 && <div>{points.map((c, i) => <Tick key={i} on={Boolean(cues[i])} onClick={() => flip(setCues)(i)}>{c}</Tick>)}</div>}
          <Draft rows={7} range={[min, max]} value={text} onChange={setText} placeholder="Write it here to count your words, or on paper" />
        </>
      ),
    },
    model && { key: 'model', label: 'The full-mark answer', node: <Sheet blocks={model.blocks} table={model.table} box={Boolean(model.in_box)} words={model.body_word_count} /> },
    rubric.length > 0 && {
      key: 'mark',
      label: 'Mark yourself',
      node: (
        <>
          <div>{rubric.map((r, i) => <Tick key={i} on={Boolean(marks[i])} onClick={() => flip(setMarks)(i)}><b>{r.part}, {r.marks}.</b> {r.check}</Tick>)}</div>
          <p className="gd-small" role="status">{got} of {total} marks{got === total ? '. Well done.' : ''}</p>
        </>
      ),
    },
  ].filter(Boolean);
  return <Parts parts={parts} shown={shown ? parts.length : 2} />;
}

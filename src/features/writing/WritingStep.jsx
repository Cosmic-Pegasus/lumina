import React, { useState } from 'react';
import { Check, X } from 'lucide-react';
import { glide } from '../../components/journey/glide';
import { CopyLine, Note, TickList, Ticks } from '../guided/bits';
import { Bar, wayOn } from '../guided/Lesson';
import { Parts, Pips, Step, swipes, useParts } from '../guided/Step';
import Words from '../guided/Words';
import { stripLevelPrefix } from '../lesson/path';
import Sheet from './Sheet';
import { aboutWords } from './writingUnits';

const Read = ({ children, large }) => <p className={`gd-read ${large ? 'is-large' : ''}`}>{children}</p>;
const Rows = ({ rows, stacked }) => <dl className={`gd-rows ${stacked ? 'is-stacked' : ''}`}>{rows.map(([t, d], i) => <div key={i}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>;
export const Numbered = ({ items }) => <ol className="gd-numbered">{items.map((t, i) => <li key={i}>{t}</li>)}</ol>;
const Slip = ({ text }) => <div className="gd-slip gd-read">{String(text || '').split('\n').map((t, i) => <p key={i}>{t}</p>)}</div>;

/** The word budget as one line, cut where each part of the answer ends. */
function Budget({ plan }) {
  const size = (t) => {
    if (/outside/i.test(t)) return 0;
    const n = (String(t).match(/\d+/g) || []).map(Number);
    return n.length ? n.reduce((a, b) => a + b, 0) / n.length : 0;
  };
  const parts = plan.map((p) => size(p.target_words));
  return <div className="gd-budget" aria-hidden="true">{parts.map((n, i) => n > 0 && <i key={i} style={{ flexGrow: n }}><b>{Math.round(n)}</b></i>)}</div>;
}

const part = (key, label, node) => ({ key, label, node });
const list = (items) => (items || []).filter(Boolean);

/** Every step is one or more cards that lie side by side, and every card has parts that open one after another. */
function cardsOf(step, data, ticks, onToggle) {
  const { meta, level_1_weak: l1 = {}, level_2_moderate: l2 = {}, level_3_topper: l3 = {}, quick_revision: qr = {} } = data;
  const check = (id, label, items, end = 'All ticked. You are ready for this part.') => items?.length > 0 && part(id, label, <TickList id={id} items={items} ticks={ticks} onToggle={onToggle} end={end} />);
  const one = (...parts) => ({ cards: [{ parts: parts.filter(Boolean) }] });
  const total = meta.marks_total || 4;

  switch (step.id) {
    case 'l1-overview':
      return one(
        l1.quick_overview && part('short', 'In short', <Read large>{l1.quick_overview}</Read>),
        meta.rubric?.length > 0 && part('marks', `Where the ${total} marks are`, (
          <>
            <Rows rows={[...meta.rubric.map((r) => [r.part, `${r.marks} ${Number(r.marks) === 1 ? 'mark' : 'marks'}`]), ['Length', aboutWords(meta.word_limit)]]} />
            {meta.format_marking_rule && <p className="gd-small">{meta.format_marking_rule}</p>}
          </>
        ))
      );
    case 'l1-blueprint':
      return { noun: 'Layout', cards: list(l1.format_layouts).map((s) => ({ name: s.sub_type, parts: [part('sheet', '', <Sheet mode="plan" blocks={s.blocks} table={s.table} box={s.in_box !== false} />)] })) };
    case 'l1-templates':
      return {
        noun: 'Template',
        cards: list(l1.ready_templates).map((s) => ({ name: s.sub_type, parts: [part('sheet', '', <>{s.when_to_use && <Read>{s.when_to_use}</Read>}<Sheet key={s.sub_type} mode="fill" blocks={s.blocks} table={s.table} box={s.in_box !== false} limit={meta.word_limit} /></>)] })),
      };
    case 'l1-rules':
      return one(l1.must_follow_rules?.length > 0 && part('rules', 'Rules to remember', <Numbered items={l1.must_follow_rules} />), check('l1', 'Check yourself', l1.level_1_checklist));
    case 'l2-types':
      return {
        noun: 'Type',
        cards: list(l2.question_types).map((t) => ({
          name: t.type_name,
          parts: [part('type', '', <><Read large>{t.what_changes}</Read>{t.example_line && <Note title="A line you can use" action={<CopyLine text={t.example_line} />}>{t.example_line}</Note>}</>)],
        })),
      };
    case 'l2-models':
      return {
        noun: 'Answer',
        cards: list(l2.model_answers).map((m) => ({
          name: m.sub_type,
          parts: [
            part('ask', 'The question', <><Read>{m.question_prompt}</Read><p className="gd-small">{m.pyq_ref ? `${m.pyq_ref}. ` : ''}Picture your own answer first.</p></>),
            part('answer', 'The full-mark answer', <Sheet blocks={m.blocks} table={m.table} box={m.in_box !== false} words={m.body_word_count} />),
            m.marks_earned?.length > 0 && part('why', 'Why it gets full marks', <Rows rows={m.marks_earned.map((e) => [`${e.part}, ${e.marks}`, e.why])} />),
          ].filter(Boolean),
        })),
      };
    case 'l2-clinic': {
      const ex = l2.bad_vs_good_example;
      if (!ex) return one();
      return one(
        part('draft', `This answer got ${ex.score_given}`, <Slip text={ex.bad_answer_text} />),
        part('what', 'What went wrong', <><Read>{ex.what_went_wrong}</Read>{ex.marks_lost?.length > 0 && <ul className="gd-ticks gd-sub">{ex.marks_lost.map((t, i) => <li key={i}><X size={18} aria-hidden="true" /><span>{t}</span></li>)}</ul>}</>),
        ex.how_to_fix && part('fix', 'How to get full marks', <Note>{ex.how_to_fix}</Note>)
      );
    }
    case 'l2-traps':
      return {
        noun: 'Card',
        cards: [
          ...list(l2.common_mistakes).map((t) => ({
            parts: [part('trap', '', (
              <div className="gd-swap">
                <div><h3><X size={18} aria-hidden="true" /> Avoid writing</h3><p>{t.dont_write}</p></div>
                <div><h3><Check size={18} aria-hidden="true" /> Write this instead</h3><p>{t.write_instead}</p></div>
              </div>
            ))],
          })),
          l2.level_2_checklist?.length > 0 && { name: 'Check yourself', parts: [check('l2', '', l2.level_2_checklist)] },
        ].filter(Boolean),
      };
    case 'l3-plan':
      return one(part('plan', '', <><Budget plan={list(l3.paragraph_plan)} /><Rows stacked rows={list(l3.paragraph_plan).map((p) => [<React.Fragment key="t">{p.step}<small>{p.target_words}</small></React.Fragment>, p.what_to_write])} /></>));
    case 'l3-upgrades':
      return {
        noun: 'Line',
        cards: list(l3.better_lines).map((u) => ({
          name: u.where_to_use,
          parts: [
            part('plain', 'The plain way', <p className="gd-big is-plain">{u.basic_line}</p>),
            part('better', 'A better way', <><p className="gd-big">{u.better_line}</p><p className="gd-small"><CopyLine text={u.better_line} /></p></>),
          ],
        })),
      };
    case 'l3-hints': {
      const hint = l3.using_question_hints;
      const pick = l3.which_question_to_pick;
      return one(
        hint && part('hints', 'Turn clues into marks', <><Read>{hint.rule}</Read>{hint.quick_example && <Note title="For example">{hint.quick_example.replace(/->/g, '→')}</Note>}</>),
        pick?.applicable && part('pick', 'Which one to pick', <>{pick.paired_option && <p className="gd-small">{pick.paired_option}</p>}<Rows stacked rows={[['Pick this when', pick.when_to_pick_this], ['Leave it when', pick.when_to_skip_this]].filter(([, d]) => d)} /></>),
        check('l3', 'Check yourself', l3.level_3_checklist)
      );
    }
    case 'rev-recap':
      return one(
        qr.format_order?.length > 0 && part('order', 'The order, top to bottom', <Numbered items={qr.format_order} />),
        qr.top_3_reminders?.length > 0 && part('three', 'Three things to remember', <Ticks items={qr.top_3_reminders} />),
        check('final', 'Before you hand it in', qr.final_check_before_submitting, 'All ticked. You are ready for this question.')
      );
    default:
      return one();
  }
}

/** One step of a writing unit. `end` is what the main button does when the level is finished. */
export default function WritingStep({ step, path, data, completedIds, ticks, onToggle, onNext, onJump, end }) {
  const { cards, noun } = cardsOf(step, data, ticks, onToggle);
  const [card, setCard] = useState(0);
  const { name, parts = [] } = cards[card] || {};
  const { shown, more, next } = useParts(parts.length, completedIds.includes(step.id), card);
  const at = step.index;
  const stage = path.stages.find((s) => s.id === step.stageId);
  const place = stage ? stage.steps.indexOf(step) + 1 : 0;

  const toCard = (n, from) => n !== card && n >= 0 && n < cards.length && glide({ way: n > card ? 1 : -1, part: '.gd-parts', from, swap: () => setCard(n), settle: () => window.scrollTo({ top: 0, behavior: 'instant' }) });

  let primary;
  if (more) primary = { long: parts[shown].label, tone: 'continue', fly: true, onClick: next };
  else if (card < cards.length - 1) {
    const to = cards[card + 1].name;
    primary = { long: to && to.length < 44 && to !== name ? to : `Next ${noun.toLowerCase()}`, tone: 'card', fly: true, onClick: (el) => toCard(card + 1, el) };
  } else primary = wayOn({ items: path.steps, at, done: completedIds, onNext, onJump, end });

  return (
    <>
      <Step
        id={step.id}
        where={`${stripLevelPrefix(step.stageLabel)}${stage?.steps.length > 1 ? `, ${place} of ${stage.steps.length}` : ''}`}
        title={step.friendlyTitle}
        note={step.subtitle}
        aside={cards.length > 1 ? <Pips total={cards.length} at={card} noun={noun} onPick={(n) => toCard(n)} /> : <p className="gd-time">{step.minutes} {step.minutes === 1 ? 'minute' : 'minutes'}</p>}
      >
        <div className={cards.length > 1 ? 'gd-card' : ''} {...(cards.length > 1 ? swipes((d) => toCard(card + d)) : {})}>
          {cards.length > 1 && name && <h2><Words text={name} /></h2>}
          <React.Fragment key={card}><Parts parts={parts} shown={shown} /></React.Fragment>
        </div>
      </Step>
      <Bar
        canBack={at > 0 || card > 0}
        onBack={() => (card > 0 ? toCard(card - 1, document.querySelector('.gd-card h2')) : onJump(at - 1, document.querySelector('.gd-step h1')))}
        mid={`Step ${at + 1} of ${path.steps.length}`}
        read={(card + (shown - 0.4) / Math.max(1, parts.length)) / Math.max(1, cards.length)}
        primary={primary}
      />
    </>
  );
}

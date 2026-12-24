import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, X } from 'lucide-react';
import { glide } from '../../../components/journey/glide';
import { Bar, nameOfStep } from '../../guided/Lesson';
import { CopyLine, Note, Ticks, Tick } from '../../guided/bits';
import { Parts, Pips, Step, swipes, useParts } from '../../guided/Step';
import Words, { Ink } from '../../guided/Words';
import { estimateStepMinutes, locateStep, stripLevelPrefix } from '../../lesson/path';
import ProsePoints from '../ProsePoints';
import Poem, { Verse } from '../Poem';

/** Steps that show one card at a time: where the cards are, what one is called, and the name it goes by. */
const DECKS = {
  l1_facts: { key: 'facts', noun: 'Fact' },
  l2_themes: { key: 'themes', noun: 'Theme', name: (c) => c.theme },
  l2_tone: { key: 'tones', noun: 'Tone', name: (c) => capital(c.tone_or_mood) },
  l2_characters: { key: 'characters', noun: 'Character', name: (c) => c.name },
  l2_craft: { key: 'items', noun: 'Device', name: (c) => c.name },
  l2_cbse_asks: { key: 'asks', noun: 'Question', name: (c) => c.angle },
  l2_traps: { key: 'traps', noun: 'Mistake' },
  l3_insights: { key: 'insights', noun: 'Insight', name: (c) => c.insight_title },
  l3_power_words: { key: 'words', noun: 'Word', name: (c) => c.word },
  l3_formats: { key: 'formats', noun: 'Format', name: (c) => capital(String(c.format || '').replace(/_/g, ' ')) },
  l3_cross: { key: 'comparisons', noun: 'Pair', name: (c) => c.paired_chapter },
};
const capital = (s) => String(s || '').replace(/^./, (c) => c.toUpperCase());

const Quote = ({ children }) => <blockquote className="gd-quote">“<Ink text={children} />”</blockquote>;
const Sub = ({ title, children }) => <div className="gd-sub"><h3>{title}</h3>{children}</div>;

/** Which scenes a card comes from, by name rather than by number. */
function Seen({ data, ids, lines }) {
  const names = [ids].flat().filter(Boolean).map((id) => data.walkthrough.find((s) => s.scene_id === id)?.title).filter(Boolean);
  if (!names.length && !lines) return null;
  return <p className="gd-small">{names.length ? `Seen in ${names.join(', ')}` : ''}{lines ? `${names.length ? '. ' : ''}${/^l/i.test(lines) ? lines : `Lines ${lines}`}` : ''}</p>;
}

function Word({ card, hide }) {
  const [open, setOpen] = useState(false);
  if (hide && !open) return <button type="button" className="gd-cover" onClick={() => setOpen(true)}>Say the meaning in your head, then tap to check</button>;
  return <><p className="gd-read">{card.plain_meaning}</p><Quote>{card.example_line}</Quote></>;
}

function Card({ type, card, data, hide }) {
  switch (type) {
    case 'l1_facts':
      return <p className="gd-big">{card}</p>;
    case 'l2_themes':
      return <><ProsePoints text={card.simple_takeaway} className="gd-read" /><Seen data={data} ids={card.linked_scenes} /></>;
    case 'l2_tone':
      return <><Quote>{card.ncert_quote}</Quote><Seen data={data} ids={card.scene_id} /><Sub title="Why examiners ask about it"><ProsePoints text={card.why_examiners_test_it} className="gd-read" /></Sub></>;
    case 'l2_characters':
      return (
        <>
          {card.role && <p className="gd-read">{card.role}</p>}
          {(card.exam_points || []).map((p) => (
            <Sub key={p.trait} title={capital(p.trait)}><Quote>{p.ncert_quote}</Quote><ProsePoints text={p.what_to_write} className="gd-read" /></Sub>
          ))}
        </>
      );
    case 'l2_craft':
      return (
        <>
          <p className="gd-small">{capital(card.kind)}{card.line_range ? `, ${card.line_range.toLowerCase()}` : ''}</p>
          <Quote>{card.ncert_quote}</Quote>
          <Sub title="What it means"><ProsePoints text={card.simple_meaning} className="gd-read" /></Sub>
          {card.copy_paste_exam_line && <Note title="A line you can use in the exam" action={<CopyLine text={card.copy_paste_exam_line} />}>{card.copy_paste_exam_line}</Note>}
        </>
      );
    case 'l2_cbse_asks':
      return (
        <>
          <Sub title="Points that earn marks"><Ticks items={card.value_points_to_hit} /></Sub>
          {card.pyq_years?.length > 0 && <p className="gd-small">Asked in {card.pyq_years.join(', ')}</p>}
        </>
      );
    case 'l2_traps':
      return (
        <div className="gd-swap">
          <div><h3><X size={18} aria-hidden="true" /> Avoid writing</h3><p>{card.dont_write}</p></div>
          <div><h3><Check size={18} aria-hidden="true" /> Write this instead</h3><p>{card.write_instead}</p></div>
        </div>
      );
    case 'l3_insights':
      return <><Sub title="Why examiners love it"><ProsePoints text={card.why_examiners_love_it} className="gd-read" /></Sub><Seen data={data} ids={card.scene_id} /></>;
    case 'l3_power_words':
      return <Word key={`${card.word}-${hide}`} card={card} hide={hide} />;
    case 'l3_formats':
      return (
        <>
          <Sub title="Must include"><Ticks items={card.must_include} /></Sub>
          <Note title="Opening line">{card.opening_line}</Note>
          <Note title="Closing line">{card.closing_line}</Note>
        </>
      );
    case 'l3_cross':
      return (
        <>
          <p className="gd-read">{card.connection}</p>
          <Sub title="Likely 5-mark question"><p className="gd-read">{card.likely_question}</p></Sub>
          <table className="gd-table">
            <thead><tr><td /><th scope="col">{data.meta.chapter_title}</th><th scope="col">{card.paired_chapter}</th></tr></thead>
            <tbody>{(card.glance_table || []).map((r) => <tr key={r.point}><th scope="row">{r.point}</th><td>{r.this_chapter}</td><td>{r.paired_chapter}</td></tr>)}</tbody>
          </table>
          <Note title="Strong closing line">{card.killer_closing_line}</Note>
        </>
      );
    default:
      return null;
  }
}

function Snapshot({ data }) {
  const m = data.meta?.marks_profile || {};
  const poem = data.poetryText;
  return (
    <dl className="gd-rows">
      <div><dt>Extract</dt><dd>{m.extract_marks ?? 4} marks</dd></div>
      <div><dt>Short answer</dt><dd>{m.short_answer_marks ?? 2} marks, {m.short_answer_words || '40-50 words'}</dd></div>
      <div><dt>Long answer</dt><dd>{m.long_answer_marks ?? 5} marks, {m.long_answer_words || '120-150 words'}</dd></div>
      {poem?.applicable && (
        <>
          <div><dt>Structure</dt><dd>{poem.total_lines} lines in {poem.printed_stanza_count} {poem.printed_stanza_count === 1 ? 'stanza' : 'stanzas'}</dd></div>
          <div><dt>Form and rhyme</dt><dd>{poem.rhyme_and_form}</dd></div>
          <div><dt>Who speaks</dt><dd>{poem.speaker}{poem.addressee ? `, to ${poem.addressee}` : ''}</dd></div>
        </>
      )}
    </dl>
  );
}

/** An answer to try, then compare. Used for the 2-mark and the 5-mark answers. */
function answerParts(a, { rule, why, wait }) {
  return [
    { key: 'rule', label: 'The shape of the answer', node: <><p className="gd-big">{rule}</p><p className="gd-small">Keep it to {a.word_limit}.</p></> },
    {
      key: 'try',
      label: 'Try it yourself first',
      node: (
        <>
          <p className="gd-read"><b>{a.sample_question}</b></p>
          {a.power_words_used?.length > 0 && <p className="gd-read">Try to use: {a.power_words_used.join(', ')}.</p>}
          <p className="gd-small">{wait}</p>
        </>
      ),
    },
    { key: 'model', label: 'Model answer', node: <Note><ProsePoints text={a.model_answer} /></Note> },
    why?.length > 0 && { key: 'why', label: 'Why this gets full marks', node: <Ticks items={why} /> },
  ].filter(Boolean);
}

function partsOf(step, data, onPickScene) {
  switch (step.type) {
    case 'level_briefing':
      return [
        { key: 'new', label: 'What this level adds', node: <dl className="gd-rows is-stacked">{step.unlockedItems.map((i) => <div key={i.label}><dt>{i.label}</dt><dd>{i.detail}</dd></div>)}</dl> },
        { key: 'done', label: 'What you already know', node: <Ticks items={step.alreadyMastered} /> },
      ];
    case 'l1_snapshot':
      return [
        { key: 'hook', label: data.isPoem ? 'The poem in 20 seconds' : 'The story in 20 seconds', node: <ProsePoints text={data.level1.in_20_seconds} className="gd-read is-large" /> },
        data.level1.setting_and_background && { key: 'setting', label: 'Setting and background', node: <ProsePoints text={data.level1.setting_and_background} className="gd-read" /> },
        { key: 'marks', label: 'What it is worth in the exam', node: <Snapshot data={data} /> },
      ].filter(Boolean);
    case 'l1_poem_text':
      return [{ key: 'poem', node: <Poem poem={step.poetryText} walkthrough={step.walkthrough} onPick={onPickScene} /> }];
    case 'l1_scene': {
      const s = step.scene;
      const verse = data.poetryText?.applicable && s.line_range;
      return [
        { key: 'quote', label: verse ? 'Read the lines' : 'The key line from the text', node: verse ? <Verse poem={data.poetryText} range={s.line_range} quote={s.key_ncert_quote} /> : <Quote>{s.key_ncert_quote}</Quote> },
        { key: 'story', label: data.isPoem ? 'What it means' : 'What happens', node: <ProsePoints text={s.story_in_simple_english} className="gd-read" /> },
        s.words_made_easy?.length > 0 && { key: 'words', label: 'Words made easy', node: <dl className="gd-rows">{s.words_made_easy.map((w) => <div key={w.word}><dt>{w.word}</dt><dd>{w.meaning}</dd></div>)}</dl> },
        s.dont_miss_this && { key: 'remember', label: 'Remember this for the exam', node: <Note><ProsePoints text={s.dont_miss_this} /></Note> },
      ].filter(Boolean);
    }
    case 'l1_whoswho':
      return [{ key: 'people', node: <dl className="gd-rows is-stacked">{step.figures.map((f) => <div key={f.figure_id}><dt>{f.name}</dt><dd>{f.in_one_line}</dd></div>)}</dl> }];
    case 'l2_formula_2m':
      return answerParts(step.formulaData, { rule: step.formulaData.rule, why: step.formulaData.points_scored, wait: 'Think of two clear points in your head, then compare.' });
    case 'l3_kit_5m':
      return answerParts(step.kit, { rule: step.kit.formula, why: step.kit.why_it_scores_5_of_5, wait: 'Plan your three paragraphs in your head, then compare.' });
    default:
      return [];
  }
}

/** The end of a level: what to feel sure of, and the way on. */
function LevelEnd({ step, checked, onToggle, left, practiceUrl }) {
  const { tierMeta } = step;
  return (
    <>
      <p className="gd-read">Tick what you feel sure about. You can always come back.</p>
      <div className="gd-list">
        {step.criteria.map((text, i) => {
          const id = `${step.checklistKey}-${i}`;
          return <Tick key={id} on={checked.includes(id)} onClick={() => onToggle(id)}>{text}</Tick>;
        })}
      </div>
      <Note title={left ? `${left} ${left === 1 ? 'step is' : 'steps are'} left` : `You have finished ${tierMeta.nextTier ? tierMeta.shortName.toLowerCase() : 'this chapter'}`}>
        {left ? 'Finish them at your own pace. The way on opens right here.' : tierMeta.nextTier ? `${tierMeta.nextLabel.replace(' · ', ', ')} is ready when you are.` : 'Keep it fresh with the one-minute recap before your exam.'}
        {!left && practiceUrl && <> You can also <Link to={`${practiceUrl}?level=${tierMeta.id}`}>practise this level</Link>.</>}
      </Note>
    </>
  );
}

/** One step of a chapter. The button at the bottom always names what comes next. */
export default function ChapterStep({ data, path, practiceUrl, step, completedSteps, checkedCriteria, onJump, onNext, onLevelUp, onToggleCriterion, onFinish }) {
  const { steps, tierMeta } = path;
  const at = step.index;
  const last = at === steps.length - 1;
  const deck = DECKS[step.type];
  const cards = deck ? step[deck.key] || [] : [];
  const [card, setCard] = useState(0);
  const [hide, setHide] = useState(false);
  const parts = deck || step.type === 'checkpoint' ? [] : partsOf(step, data, (sceneId, from) => onJump(steps.find((s) => s.scene?.scene_id === sceneId)?.index ?? at + 1, from));
  const { shown, next, more } = useParts(parts.length, completedSteps.includes(step.id));
  const unfinished = steps.slice(0, -1).filter((s) => !completedSteps.includes(s.id));
  const { stage, position, total } = locateStep(path, step);

  const toCard = (n, from) => n !== card && n >= 0 && n < cards.length && glide({ way: n > card ? 1 : -1, part: '.gd-parts', from, swap: () => setCard(n), settle: () => window.scrollTo({ top: 0, behavior: 'instant' }) });
  const nameOf = (c) => deck.name?.(c) || '';
  const heading = () => document.querySelector('.gd-step h1');

  let primary;
  if (more) primary = { long: parts[shown].label, tone: 'continue', fly: true, onClick: next };
  else if (deck && card < cards.length - 1) {
    const name = nameOf(cards[card + 1]);
    primary = { long: name && name.length < 44 ? name : `Next ${deck.noun.toLowerCase()}`, tone: 'card', fly: true, onClick: (el) => toCard(card + 1, el) };
  } else if (!last) primary = { long: nameOfStep(steps[at + 1]), tone: 'next', fly: true, onClick: onNext };
  else if (unfinished.length) primary = { long: nameOfStep(unfinished[0]), tone: 'next', fly: true, onClick: (el) => onJump(unfinished[0].index, el) };
  else if (tierMeta.nextTier) primary = { long: `Start ${tierMeta.nextLabel.split(' · ')[0].toLowerCase()}`, tone: 'finish', onClick: onLevelUp };
  else primary = { long: 'One-minute recap', tone: 'finish', onClick: onFinish };

  const minutes = estimateStepMinutes(step, data);
  return (
    <>
      <Step
        id={step.id}
        where={`${stripLevelPrefix(stage?.label)}${total > 1 ? `, ${position} of ${total}` : ''}`}
        title={nameOfStep(step)}
        note={['l1_scene', 'l1_snapshot'].includes(step.type) ? null : step.type === 'l1_poem_text' ? 'Read it once without stopping. Then tap any lines to see what they mean.' : step.subtitle}
        aside={deck ? <Pips total={cards.length} at={card} noun={deck.noun} onPick={(n) => toCard(n)} /> : <p className="gd-time">{minutes} {minutes === 1 ? 'minute' : 'minutes'}</p>}
      >
        {deck && (
          <div className="gd-card" {...swipes((d) => toCard(card + d))}>
            {nameOf(cards[card]) && <h2><Words text={nameOf(cards[card])} /></h2>}
            <Card key={card} type={step.type} card={cards[card]} data={data} hide={hide} />
            {step.type === 'l3_power_words' && <button type="button" className="gd-text-btn" onClick={() => setHide(!hide)}>{hide ? 'Show every meaning' : 'Hide the meanings and test me'}</button>}
          </div>
        )}
        {step.type === 'checkpoint' && <LevelEnd step={step} checked={checkedCriteria} onToggle={onToggleCriterion} left={unfinished.length} practiceUrl={practiceUrl} />}
        <Parts parts={parts} shown={shown} />
      </Step>
      <Bar
        canBack={at > 0 || card > 0}
        onBack={() => (card > 0 ? toCard(card - 1, document.querySelector('.gd-card h2')) : onJump(at - 1, heading()))}
        mid={`Step ${at + 1} of ${steps.length}`}
        read={deck ? (card + 0.6) / cards.length : parts.length ? (shown - 0.4) / parts.length : 0.6}
        primary={primary}
      />
    </>
  );
}

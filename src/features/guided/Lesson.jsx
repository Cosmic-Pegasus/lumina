import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { glide } from '../../components/journey/glide';
import { formatMinutes, friendlyStepTitle, stripLevelPrefix } from '../lesson/path';
import { play, toggleSound, useSound } from '../../utils/sound';
import Frame from './Frame';
import Thread from './Thread';
import Words from './Words';

const LessonContext = createContext({});
const toTop = () => window.scrollTo({ top: 0, behavior: 'instant' });
export const nameOfStep = (s) => s?.friendlyTitle || friendlyStepTitle(s) || s?.shortTitle || '';

/** Moves the lesson to another step or another view. `from` is the element that was tapped. */
export const go = (way, swap, from, settle = toTop) => glide({ way, swap, from, settle });

/**
 * What the main button does once a step is finished: the next step, then any that were left out, then `end`.
 * onNext(el) and onJump(index, el) make the move. A name the student has just seen is not repeated.
 */
export function wayOn({ items, at, done, again = 'Next question', onNext, onJump, end }) {
  const next = items[at + 1];
  const say = (item) => (nameOfStep(item) === nameOfStep(items[at]) ? { long: again } : { long: nameOfStep(item), fly: true });
  if (next) return { ...say(next), tone: 'next', onClick: onNext };
  const left = items.findIndex((item, i) => i !== at && !done.includes(item.id));
  return left < 0 ? end : { ...say(items[left]), tone: 'next', onClick: (el) => onJump(left, el) };
}

/** Every step of the lesson at once, seen from further away. */
function AllSteps({ title, about, level, stages, itemsKey, done, now, minutesLeft, onPick, onClose, onChangeLevel, onReset }) {
  const total = stages.reduce((n, s) => n + s[itemsKey].length, 0);
  const finished = stages.reduce((n, s) => n + s[itemsKey].filter((i) => done.includes(i.id)).length, 0);
  const [sure, setSure] = useState(false);
  const sound = useSound();
  return (
    <>
      <div className="gd-wr gd-all">
        <header>
          <h1><Words text={title} /></h1>
          <p>{[about, level].filter(Boolean).join(', ')}. {finished} of {total} done{minutesLeft > 0 ? `, about ${formatMinutes(minutesLeft)} to go` : ''}.</p>
        </header>
        <div className="gd-all-in">
          {stages.map((stage) => (
            <section key={stage.id}>
              <h2>{stripLevelPrefix(stage.label)}</h2>
              <ol>
                {stage[itemsKey].map((item) => {
                  const isDone = done.includes(item.id);
                  return (
                    <li key={item.id}>
                      <button type="button" className={isDone ? 'is-done' : ''} aria-current={item.id === now ? 'step' : undefined} onClick={(e) => onPick(item.index, e.currentTarget)}>
                        <Words text={item.listName || nameOfStep(item)} />
                        {isDone && <Check size={17} aria-label="Done" />}
                        {item.id === now && !isDone && <small>You are here</small>}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </div>
        <p className="gd-all-acts">
          {onChangeLevel && <button type="button" onClick={onChangeLevel}>Change level</button>}
          <button type="button" onClick={toggleSound}>{sound ? 'Turn sounds off' : 'Turn sounds on'}</button>
          {onReset && finished > 0 && (
            <button type="button" onClick={() => (sure ? onReset() : setSure(true))}>{sure ? 'Tap again to clear every tick' : 'Start this again'}</button>
          )}
        </p>
      </div>
      <Bar onBack={onClose} backLabel="Close" mid={`${finished} of ${total} done`} primary={{ long: 'Back to the step', tone: 'next', onClick: onClose }} />
    </>
  );
}

/**
 * A lesson in progress. Holds the subject's drawn line along the top, the step on show, and the list of all steps.
 * The step itself is passed as children, and draws its own <Bar>.
 */
export default function Lesson({
  subject, title, about, level, backTo, backLabel, stages = [], itemsKey = 'steps', completedIds = [], currentItemId, minutesLeft,
  onSelectIndex, onChangeLevel, onReset, actions = [], stepsOpen, onStepsOpenChange, toast, onToastDone, showPath = true, children,
}) {
  const items = useMemo(() => stages.flatMap((s) => s[itemsKey]), [stages, itemsKey]);
  const starts = useMemo(() => {
    let k = 0;
    return stages.map((s) => { const at = k; k += s[itemsKey].length; return at; });
  }, [stages, itemsKey]);
  const [part, setPart] = useState(0);
  const left = useRef(0); // how far down the step was when the list was opened
  const now = items.findIndex((i) => i.id === currentItemId);

  useEffect(() => {
    if (!toast) return undefined;
    if (toast.id !== 'welcome') play('done');
    const t = setTimeout(() => onToastDone?.(), toast.duration || 2400);
    return () => clearTimeout(t);
  }, [toast, onToastDone]);

  const setOpen = useCallback((open) => {
    if (open) left.current = window.scrollY;
    // the step's heading shrinks into its place in the list, and grows back out of it
    go(open ? 'out' : 'in', () => onStepsOpenChange(open), document.querySelector(open ? '.gd-step h1' : '.gd-all [aria-current]'), () => {
      if (!open) return window.scrollTo({ top: left.current, behavior: 'instant' });
      toTop();
      const here = document.querySelector('.gd-all [aria-current]')?.getBoundingClientRect();
      if (here && here.bottom > window.innerHeight - 110) window.scrollTo({ top: here.top - window.innerHeight * 0.45, behavior: 'instant' });
      return undefined;
    });
  }, [onStepsOpenChange]);

  useEffect(() => {
    if (!stepsOpen) return undefined;
    const key = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [stepsOpen, setOpen]);

  const context = useMemo(() => ({ report: setPart, toast, openAll: () => setOpen(true) }), [toast, setOpen]);
  const doneList = items.map((i) => completedIds.includes(i.id));

  return (
    <LessonContext.Provider value={context}>
      <Frame
        subject={subject}
        title={title}
        backTo={backTo}
        backLabel={backLabel}
        actions={actions}
        thread={showPath ? (
          <button type="button" className="gd-line" onClick={() => setOpen(!stepsOpen)} aria-expanded={Boolean(stepsOpen)} aria-label={`All steps. ${doneList.filter(Boolean).length} of ${items.length} done`}>
            <Thread subject={subject} done={doneList} now={now} part={part} starts={starts} />
          </button>
        ) : null}
      >
        {stepsOpen && (
          <AllSteps
            title={title}
            about={about}
            level={level}
            stages={stages}
            itemsKey={itemsKey}
            done={completedIds}
            now={currentItemId}
            minutesLeft={minutesLeft}
            onClose={() => setOpen(false)}
            onPick={(index, el) => go('in', () => { onStepsOpenChange(false); onSelectIndex(index); }, el)}
            onChangeLevel={onChangeLevel && ((e) => go('out', () => { onStepsOpenChange(false); onChangeLevel(); }, e.currentTarget))}
            onReset={onReset && (() => go('in', () => { onStepsOpenChange(false); onReset(); }))}
          />
        )}
        {/* kept, only out of sight, so the student comes back to the same part of the step */}
        <div hidden={Boolean(stepsOpen)}>{children}</div>
      </Frame>
    </LessonContext.Provider>
  );
}

/**
 * The one main button, always in the same place, naming what comes next. Its words travel there when it is tapped.
 * primary: { long, tone, onClick(element), fly } where `fly` marks a label that is the name of the next thing.
 */
export function Bar({ canBack = true, onBack, backLabel = 'Back', mid, primary, read = null }) {
  const { report, toast, openAll } = useContext(LessonContext);
  useLayoutEffect(() => {
    if (read !== null) report?.(read);
  }, [read, report]);
  const down = primary?.tone === 'continue' || primary?.tone === 'reveal';
  const Arrow = down ? ArrowDown : ArrowRight;
  return (
    <nav className="gd-foot" data-bar="foot" aria-label="Lesson">
      <div className="gd-wr">
        <button type="button" className="gd-prev" disabled={!canBack} onClick={(e) => onBack(e.currentTarget)}>
          <ArrowLeft size={19} aria-hidden="true" /><span>{backLabel}</span>
        </button>
        <p className="gd-mid" aria-live="polite">
          {toast ? <span key={toast.id}><b>{toast.title}{toast.detail && ','}</b> {toast.detail}</span> : openAll && mid && read !== null ? <button type="button" onClick={openAll}>{mid}</button> : <span>{mid}</span>}
        </p>
        {primary && (
          <button type="button" className={`gd-go is-${primary.tone || 'next'}`} onClick={(e) => { play(down ? 'line' : 'page'); primary.onClick(e.currentTarget); }}>
            {primary.fly && <span className="sr-only">{down ? 'Continue: ' : 'Next: '}</span>}
            <Words text={primary.long} />
            <Arrow size={19} aria-hidden="true" />
          </button>
        )}
      </div>
    </nav>
  );
}

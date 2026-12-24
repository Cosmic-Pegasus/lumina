import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { play } from '../../utils/sound';
import { Driven } from '../maths/visuals/Stages';
import { Stepper } from './PeBits';
import { Breather, KINDS } from './visuals/yoga/Breathing';
import { PosePlayer } from './visuals/yoga/Pose';
import { POSES } from './visuals/yoga/poses';

const SEATS = [...new Set(Object.values(POSES).map((p) => p.seat))];
/** Seconds for one step. A breath with counts keeps them; a pose step is as long as it takes to hear it and do it. */
const secondsOf = (id, i) => {
  if (KINDS[id]) {
    const [kind, , , , count] = KINDS[id].steps[i];
    return count || (id === 'kapal' ? (kind === 'out' ? 1.2 : 1.8) : kind === 'hold' ? 5 : 6);
  }
  return Math.max(6, Math.round(POSES[id].frames[i].say.split(' ').length * 0.55));
};
const wordsOf = (id) => (KINDS[id] ? KINDS[id].steps.map((s) => s[3]) : POSES[id].frames.map((f) => f.say));
const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

/** Hands free: the steps run on their own at breathing speed, so the student can be on the mat and not on the phone. */
export default function BreatheAlong() {
  const [id, setId] = useState('anulom');
  const [rounds, setRounds] = useState(3);
  const [round, setRound] = useState(1);
  const [i, setI] = useState(0);
  const [on, setOn] = useState(false);
  const [voice, setVoice] = useState(false);
  const [left, setLeft] = useState(0);
  const mode = KINDS[id] ? 'breath' : 'pose';
  const words = wordsOf(id);
  const secs = secondsOf(id, i);
  const over = round > rounds;
  const stage = useRef(null);

  const choose = (x) => { setId(x); setOn(false); setI(0); setRound(1); };
  useEffect(() => {
    if (!on || over) return undefined;
    const ends = Date.now() + secs * 1000;
    setLeft(Math.ceil(secs));
    const t = setInterval(() => {
      const more = Math.ceil((ends - Date.now()) / 1000);
      setLeft(Math.max(1, more));
      if (more > 0) return;
      if (i < words.length - 1) setI(i + 1);
      else { setRound((r) => r + 1); setI(0); }
    }, 100);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, i, round, id, over]);
  // a bowl for every change of breath, so it can be followed with closed eyes. Kapalbhati is too quick for one
  useEffect(() => {
    if (!on || over || (id === 'kapal' && i > 0)) return;
    play(mode === 'breath' && KINDS[id].steps[i][0] === 'out' ? 'out' : 'in');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, i, round, id, over]);
  useEffect(() => {
    if (!over) return;
    setOn(false);
    play('done');
  }, [over]);

  // Kapalbhati is too quick to be spoken over
  const quiet = id === 'kapal' && (round > 1 || i > 1);
  useEffect(() => {
    if (!canSpeak || !voice || !on || quiet || over) return undefined;
    const say = new SpeechSynthesisUtterance(words[i]);
    say.lang = 'en-IN';
    say.rate = 0.95;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(say);
    return () => window.speechSynthesis.cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voice, on, i, round, id, over]);
  // the screen stays awake while a round is running, where the browser allows it
  useEffect(() => {
    if (!on || !navigator.wakeLock) return undefined;
    let lock;
    let gone = false;
    navigator.wakeLock.request('screen').then((l) => { if (gone) l.release(); else lock = l; }, () => {});
    return () => { gone = true; lock?.release(); };
  }, [on]);

  const toggle = () => {
    if (over) { setRound(1); setI(0); }
    setOn(!on);
    if (!on && window.innerWidth < 820) stage.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };
  return (
    <div className="gd-wr mt-pad pe-breathe">
      <div className="mt-pad-side">
        <h1>Breathe along</h1>
        <p>Pick one, press start, and follow it. It moves on by itself, so you never have to touch the screen.</p>
        <h3>Breathing</h3>
        <div className="mt-chips" role="group" aria-label="Breathing">{Object.entries(KINDS).map(([x, k]) => <button key={x} type="button" aria-pressed={x === id} onClick={() => choose(x)}>{k.tab}</button>)}</div>
        <label className="pe-choose"><h3>Or a pose</h3>
          <select value={mode === 'pose' ? id : ''} onChange={(e) => e.target.value && choose(e.target.value)}>
            <option value="">Choose a pose</option>
            {SEATS.map((seat) => <optgroup key={seat} label={seat}>{Object.values(POSES).filter((p) => p.seat === seat).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</optgroup>)}
          </select>
        </label>
        <Stepper label="Rounds" value={rounds} set={(v) => { setRounds(v); if (over) setRound(1); }} min={1} max={15} />
        <p className="gd-small">Learn a new pose from your teacher first. Stop if anything hurts or you feel dizzy.</p>
      </div>
      <div className="mt-pad-main" ref={stage} style={{ '--breath': `${Math.min(secs, 10)}s` }}>
        <Driven.Provider value={{ stage: over ? 0 : i, ms: Math.min(secs, mode === 'pose' ? 3 : secs) * 1000 }}>
          {mode === 'breath' ? <Breather key={id} id={id} bare /> : <PosePlayer key={id} id={id} bare />}
        </Driven.Provider>
        <div className="pe-now" aria-live="off">
          <b className={on ? 'is-on' : ''}>{on ? left : Math.ceil(secs)}</b>
          <p><strong>{over ? 'Well done.' : words[i]}</strong><span>{over ? `${rounds} ${rounds === 1 ? 'round' : 'rounds'} finished. Sit still for a moment before you get up.` : `Round ${round} of ${rounds}`}</span></p>
        </div>
        <div className="mt-row">
          <button type="button" className="mt-btn pe-play" onClick={toggle}>{on ? <><Pause size={18} aria-hidden="true" /> Pause</> : <><Play size={18} aria-hidden="true" /> {over ? 'Again' : round > 1 || i ? 'Go on' : 'Start'}</>}</button>
          {canSpeak && <button type="button" className="mt-btn is-soft pe-play" aria-pressed={voice} onClick={() => setVoice(!voice)}>{voice ? <Volume2 size={18} aria-hidden="true" /> : <VolumeX size={18} aria-hidden="true" />} {voice ? 'Reading the steps aloud' : 'Read the steps aloud'}</button>}
        </div>
      </div>
    </div>
  );
}

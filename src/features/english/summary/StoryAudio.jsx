import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, RotateCw } from 'lucide-react';
import { useCalm } from '../../../utils/motion';
import { loop } from '../practice/loops';
import { clock, recordingOf, useVoiceState } from './voice';

const FINE = 16; // points in a loop
const f = (n) => n.toFixed(1);
const NIB = 'M0 0L2.6 -8.4C5 -9.8 6.4 -12.6 11 -20L15 -17.6C10.8 -10.2 8.6 -7.8 8.6 -5Z';

/** `count` loops as tall as the voice is loud in their share of the recording. */
const heights = (loud, count, tall) => Array.from({ length: count }, (_, i) => {
  const [from, to] = [Math.floor((i / count) * loud.length), Math.max(Math.floor((i / count) * loud.length) + 1, Math.floor(((i + 1) / count) * loud.length))];
  const part = loud.slice(from, to);
  return tall * (0.16 + (0.84 * part.reduce((a, b) => a + b, 0)) / part.length / 99);
});

/**
 * One line: in from the left of the screen, once round the button, then a loop for every few seconds of the voice, and
 * out on the right. Every loop takes the same time, so a place on the line is a time in the recording.
 */
function lay(root, loud) {
  const { left, width } = root.getBoundingClientRect();
  const small = width < 620;
  const [r, tall, each] = small ? [34, 40, 9] : [40, 56, 13];
  const base = 2 * r + 3;
  const cx = r + 3;
  const start = cx + r + (small ? 14 : 26);
  const end = width - (small ? 12 : 16);
  const count = Math.round((end - start) / each);
  const step = (end - start) / count;
  const pts = heights(loud, count, tall).flatMap((h, i) => loop(start + i * step, base, step, h, FINE).slice(i ? 1 : 0));
  const text = pts.map((p) => `L${f(p[0])} ${f(p[1])}`);
  return {
    pts, text, start, end, high: base + 6, button: 2 * r - 16,
    lead: `M${f(-left - 12)} ${base}H${cx}A${r} ${r} 0 1 0 ${cx - 0.1} ${base}H${f(start)}`,
    rest: `M${f(start)} ${base}${text.join('')}H${f(document.documentElement.clientWidth - left + 12)}`,
  };
}

/** The chapter told aloud. The pen writes the line while the voice speaks, and any place on it can be touched. */
export default function StoryAudio({ voice, id, onSeen }) {
  const { loud } = recordingOf(id);
  const { playing, started, waiting, failed, at, seconds, speed } = useVoiceState(voice);
  const calm = useCalm();
  const root = useRef(null);
  const done = useRef(null);
  const nib = useRef(null);
  const held = useRef(null); // where a finger is holding the pen, in seconds
  const [aim, setAim] = useState(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const look = () => root.current && setWidth(root.current.clientWidth);
    look();
    const watch = new ResizeObserver(look);
    watch.observe(root.current);
    return () => watch.disconnect();
  }, []);
  const plan = useMemo(() => (width ? lay(root.current, loud) : null), [width, loud]);

  const paint = useCallback(() => {
    if (!plan || !done.current) return;
    const { pts, text, start } = plan;
    const share = seconds ? Math.min(1, (held.current ?? voice.time()) / seconds) : 0;
    const reach = share * (pts.length - 1);
    const to = calm ? Math.round(reach / FINE) * FINE : reach; // without motion, a loop at a time
    const i = Math.min(pts.length - 1, Math.floor(to));
    const next = pts[Math.min(i + 1, pts.length - 1)];
    const tip = pts[i].map((v, k) => v + (next[k] - v) * (to - i));
    done.current.setAttribute('d', share ? `M${f(start)} ${f(pts[0][1])}${text.slice(0, i + 1).join('')}L${f(tip[0])} ${f(tip[1])}` : '');
    nib.current.setAttribute('transform', `translate(${tip[0].toFixed(2)} ${tip[1].toFixed(2)})`);
  }, [plan, seconds, voice, calm]);

  useLayoutEffect(paint, [paint, at, aim, playing]);
  useEffect(() => {
    if (!playing || calm) return undefined;
    let raf = requestAnimationFrame(function step() {
      paint();
      raf = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(raf);
  }, [playing, calm, paint]);

  // once this has scrolled away, the bar along the top takes over
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => onSeen(e.isIntersecting), { rootMargin: '-80px 0px 0px 0px' });
    watch.observe(root.current);
    return () => watch.disconnect();
  }, [onSeen]);

  const hold = (e) => {
    const x = e.clientX - root.current.getBoundingClientRect().left;
    held.current = Math.min(1, Math.max(0, (x - plan.start) / (plan.end - plan.start))) * seconds;
    setAim(held.current);
  };
  const release = (keep) => {
    if (held.current === null) return;
    if (keep) voice.seek(held.current);
    held.current = null;
    setAim(null);
    if (keep && !started) voice.play();
  };
  const keys = (e) => {
    const here = voice.time();
    const to = { ArrowRight: here + 5, ArrowUp: here + 5, ArrowLeft: here - 5, ArrowDown: here - 5, PageUp: here + 30, PageDown: here - 30, Home: 0, End: seconds }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    voice.seek(to);
  };
  const now = aim ?? at;
  const say = `${clock(now)}${seconds ? ` of ${clock(seconds)}` : ''}`;
  return (
    <section className="sl" aria-labelledby="sl-name">
      <div ref={root} className="sl-line" style={plan && { height: plan.high, '--button': `${plan.button}px` }}>
        {plan && (
          <svg aria-hidden="true">
            <path className="sl-rest" pathLength="1" d={plan.rest} />
            <path className="sl-lead" pathLength="1" d={plan.lead} />
            <path ref={done} className="sl-done" />
            <g ref={nib} className={`sl-nib ${started || aim !== null ? 'is-on' : ''}`}><path d={NIB} /></g>
          </svg>
        )}
        <button type="button" className="sl-play" onClick={voice.toggle} aria-label={playing ? 'Pause' : 'Play the chapter'}>
          {playing ? <Pause size={26} aria-hidden="true" /> : <Play size={26} aria-hidden="true" />}
        </button>
        {plan && seconds > 0 && (
          <div
            className="sl-seek" style={{ left: plan.start, width: plan.end - plan.start }}
            onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); hold(e); }}
            onPointerMove={(e) => held.current !== null && hold(e)} onPointerUp={() => release(true)} onPointerCancel={() => release(false)}
          >
            <input type="range" min="0" max={Math.round(seconds)} value={Math.round(now)} aria-label="Place in the recording" aria-valuetext={say} onKeyDown={keys} onChange={(e) => voice.seek(Number(e.target.value))} />
          </div>
        )}
      </div>
      <div className="sl-foot">
        <div>
          <h2 id="sl-name">Listen to the chapter</h2>
          <p role={failed ? 'alert' : undefined}>{failed ? 'It did not load. Check your internet and press play again.' : waiting ? 'Loading' : say}</p>
        </div>
        <div className="sl-tools">
          <button type="button" className="sm-chip" onClick={() => voice.skip(-1)} disabled={!started} aria-label="Back 10 seconds"><RotateCcw size={17} aria-hidden="true" />10 s</button>
          <button type="button" className="sm-chip" onClick={() => voice.skip(1)} disabled={!started} aria-label="Forward 10 seconds">10 s<RotateCw size={17} aria-hidden="true" /></button>
          <button type="button" className="sm-chip" onClick={voice.nextSpeed} aria-label={`Speed, now ${speed} times`}>{speed}×</button>
        </div>
      </div>
    </section>
  );
}

/** The same voice in the bar along the top, for when the player has scrolled away. */
export function StoryPill({ voice }) {
  const { playing, started, at, seconds } = useVoiceState(voice);
  if (!started) return null;
  return (
    <button type="button" className="sm-audio" onClick={voice.toggle} aria-label={playing ? 'Pause the recording' : 'Play the recording'} style={{ '--at': seconds ? at / seconds : 0 }}>
      {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
      <small>{clock(at)}</small>
    </button>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Send } from 'lucide-react';
import { along, clamp, curve, ease, mixAt, smooth } from '../drawings/draw';

const N = 200;
const FOLD = 0.9; // seconds
const FLY = 1.7;
// A paper plane in one stroke, about its own middle, nose to the right
const PLANE = curve(N - 1, (u) => along([[-92, -30], [96, -8], [-44, 14], [-92, -30], [-44, 14], [-36, 52], [-12, 24], [96, -8], [-36, 52], [-44, 14], [-92, -30]], u));
const toPath = (pts) => `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`;

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * A sheet of paper to write on. Its edge is the line that came down the page: typing shakes it, and sending folds it into a
 * plane that flies off. The site has no server, so the words are copied and the reader pastes them into a message.
 */
export default function Suggest({ href, ready }) {
  const still = useReducedMotion();
  const [text, setText] = useState('');
  const [state, setState] = useState('write'); // write, away, sent, blocked
  const sheet = useRef(null);
  const edge = useRef(null);
  const trail = useRef(null);
  const area = useRef(null);
  const next = useRef(null);
  const shake = useRef(() => {});

  // the edge while the sheet is being written on
  useEffect(() => {
    if (state === 'away' || state === 'sent') return undefined;
    const off = new Float32Array(N);
    const vel = new Float32Array(N);
    let raf = 0;
    let rim = [];
    let from;
    let p = ready && still ? 1 : 0;
    const paint = () => {
      const pts = rim.map(([x, y, nx, ny], i) => [x + nx * off[i], y + ny * off[i]]);
      edge.current.setAttribute('d', p <= 0 ? '' : toPath(pts.slice(0, Math.max(2, Math.ceil(ease(p) * N)))) + (p >= 1 ? 'Z' : ''));
    };
    const step = (now) => {
      raf = 0;
      if (ready && p < 1) {
        from ??= now;
        p = clamp((now - from) / 1100);
      }
      let energy = 0;
      for (let i = 0; i < N; i += 1) vel[i] = (vel[i] + (off[(i + N - 1) % N] + off[(i + 1) % N] - 2 * off[i]) * 0.4 - off[i] * 0.02) * 0.95;
      for (let i = 0; i < N; i += 1) {
        off[i] += vel[i];
        energy = Math.max(energy, Math.abs(off[i]), Math.abs(vel[i]) * 3);
      }
      if (energy < 0.1) off.fill(0);
      paint();
      if (energy >= 0.1 || (ready && p < 1)) raf = requestAnimationFrame(step);
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };
    const fit = () => {
      const w = sheet.current.offsetWidth;
      const h = sheet.current.offsetHeight;
      const r = 4;
      rim = curve(N, (u) => along([[0, 0], [w, 0], [w, h], [0, h], [0, 0]], u)).slice(0, N).map(([x, y]) => [x, y, x > w - r ? 1 : x < r ? -1 : 0, y > h - r ? 1 : y < r ? -1 : 0]);
      paint();
    };
    shake.current = (by) => {
      if (still || p < 1) return;
      const w = sheet.current.offsetWidth;
      const h = sheet.current.offsetHeight;
      const at = Math.round(((0.15 + Math.random() * 0.7) * w) / (2 * (w + h)) * N);
      for (const mid of [at, N - 1 - Math.round((h / (2 * (w + h))) * N) - at]) {
        for (let i = -5; i <= 5; i += 1) vel[(mid + i + N) % N] += by * Math.exp(-((i / 2.2) ** 2));
      }
      wake();
    };
    fit();
    wake();
    const ro = new ResizeObserver(fit);
    ro.observe(sheet.current);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [state, ready, still]);

  // folding and flying
  useEffect(() => {
    if (state !== 'away') return undefined;
    if (still) {
      setState('sent');
      return undefined;
    }
    const w = sheet.current.offsetWidth;
    const h = sheet.current.offsetHeight;
    const out = window.innerWidth;
    const page = curve(N - 1, (u) => along([[0, 0], [w, 0], [w, h], [0, h], [0, 0]], u));
    const size = w < 500 ? 0.8 : 1.15;
    const way = smooth([[w / 2, h / 2], [w * 0.68, h * 0.52], [w * 0.86, h * 0.2], [w * 0.7, -h * 0.16], [w * 0.52, h * 0.12], [w * 0.72, h * 0.42], [w * 1.02, h * 0.1], [out + 160, -h * 0.75]], 16);
    let raf;
    let from;
    const step = (now) => {
      from ??= now;
      const t = (now - from) / 1000;
      const fold = ease(t / FOLD);
      const u = clamp((t - FOLD * 0.92) / FLY) ** 1.35;
      const c = along(way, u);
      const ahead = along(way, Math.min(1, u + 0.012));
      const turn = u > 0 ? Math.atan2(ahead[1] - c[1], ahead[0] - c[0]) * clamp(u * 14) : 0;
      const plane = PLANE.map(([x, y]) => [c[0] + size * (x * Math.cos(turn) - y * Math.sin(turn)), c[1] + size * (x * Math.sin(turn) + y * Math.cos(turn))]);
      edge.current.setAttribute('d', toPath(page.map((q, i) => mixAt(q, plane[i], fold))));
      trail.current.setAttribute('d', u > 0 ? toPath(curve(90, (k) => along(way, k * u))) : '');
      if (u < 1) raf = requestAnimationFrame(step);
      else {
        edge.current.setAttribute('d', '');
        setState('sent');
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [state, still]);

  useEffect(() => {
    if (state === 'sent') next.current?.focus({ preventScroll: true });
  }, [state]);

  const send = async (e) => {
    e.preventDefault();
    if (!text.trim()) {
      area.current.focus();
      shake.current(16);
      return;
    }
    const ok = await copy(text.trim());
    if (ok) area.current.blur();
    else area.current.select();
    setState(ok ? 'away' : 'blocked');
  };
  const again = () => {
    trail.current.setAttribute('d', '');
    setText('');
    setState('write');
    requestAnimationFrame(() => area.current?.focus({ preventScroll: true }));
  };

  return (
    <form className={`cr-form is-${state} ${ready ? '' : 'is-waiting'}`} onSubmit={send}>
      <div ref={sheet} className="cr-sheet">
        <svg aria-hidden="true">
          <path ref={trail} className="cr-trail" />
          <path ref={edge} />
        </svg>
        {state === 'sent' ? (
          <div className="cr-sent" role="status">
            <h3>Your words are copied</h3>
            <p>Open my Instagram, tap Message, and paste them in.</p>
            <div>
              <a ref={next} className="bt" href={href} target="_blank" rel="noopener noreferrer">Open Instagram <ArrowUpRight size={18} aria-hidden="true" /></a>
              <button type="button" className="bt is-plain" onClick={again}>Write another</button>
            </div>
          </div>
        ) : (
          <textarea
            ref={area}
            value={text}
            onChange={(e) => {
              shake.current(e.target.value.length >= text.length ? 7 : -5);
              setText(e.target.value);
            }}
            readOnly={state === 'away'}
            maxLength={900}
            aria-label="Your suggestion"
            placeholder="Write it here"
          />
        )}
      </div>
      {state !== 'sent' && (
        <div className="cr-send">
          <button type="submit" className="bt" disabled={state === 'away'}>Send it to me <Send size={17} aria-hidden="true" /></button>
          <p role={state === 'blocked' ? 'alert' : undefined}>
            {state === 'blocked'
              ? <>This browser would not copy your words. Copy them yourself, then <a href={href} target="_blank" rel="noopener noreferrer">open my Instagram</a> and paste them in a message.</>
              : 'It gets copied, ready to paste in an Instagram message.'}
          </p>
        </div>
      )}
    </form>
  );
}

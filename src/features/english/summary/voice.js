import { useEffect, useState, useSyncExternalStore } from 'react';

/** Recordings lie beside the lesson as <chapter>-audio.m4a or .mp3. `npm run voice` writes how loud each one is. */
const SOURCES = import.meta.glob('../../../content/english/*/*-audio.{m4a,mp3}', { query: '?url', import: 'default', eager: true });
const SHAPES = import.meta.glob('../../../content/english/*/*-audio.json', { import: 'default', eager: true });
const EVEN = { seconds: 0, loud: [38, 62, 30, 74, 48, 56, 24, 66] }; // not measured yet

const RECORDINGS = Object.fromEntries(Object.entries(SOURCES).map(([file, src]) => [file.split('/').at(-2), { src, ...(SHAPES[file.replace(/\.\w+$/, '.json')] || EVEN) }]));
/** The recording of a chapter: { src, seconds, loud }, or undefined. */
export const recordingOf = (id) => RECORDINGS[id];

export const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const SPEEDS = [1, 1.25, 1.5, 0.75];
const SKIP = 10;

/** One recording and everything that can be done with it. Nothing is downloaded before it is first played. */
function makeVoice({ src, seconds }, title) {
  let state = { playing: false, started: false, waiting: false, failed: false, at: 0, seconds, speed: 1 };
  let audio = null;
  const listeners = new Set();
  const set = (change) => {
    if (Object.keys(change).every((k) => change[k] === state[k])) return;
    state = { ...state, ...change };
    listeners.forEach((tell) => tell());
  };
  const time = () => (audio ? audio.currentTime : 0);
  const tick = () => set({ at: Math.floor(time()) });
  const lock = navigatorSession();

  const open = () => {
    if (audio) return;
    audio = new Audio();
    audio.preload = 'none';
    audio.src = src;
    const on = (names, act) => names.split(' ').forEach((n) => audio.addEventListener(n, act));
    on('play', () => set({ playing: true, started: true, failed: false }));
    on('pause ended', () => set({ playing: false, waiting: false }));
    on('waiting', () => set({ waiting: true }));
    on('playing canplay', () => set({ waiting: false }));
    on('timeupdate seeked', tick);
    on('durationchange', () => Number.isFinite(audio.duration) && set({ seconds: audio.duration }));
    on('error', () => set({ failed: true, playing: false, waiting: false }));
  };
  const play = () => {
    open();
    if (state.failed) {
      const from = time();
      audio.load();
      audio.currentTime = from;
    }
    audio.playbackRate = state.speed;
    set({ waiting: audio.readyState < 3 });
    audio.play().catch((e) => e.name !== 'AbortError' && set({ failed: true, playing: false, waiting: false }));
    // the lock screen of a phone shows the chapter, with the same buttons
    if (lock) {
      lock.metadata = new window.MediaMetadata({ title, artist: 'Vesper' });
      lock.setActionHandler('seekbackward', () => skip(-1));
      lock.setActionHandler('seekforward', () => skip(1));
    }
  };
  const seek = (to) => {
    open();
    audio.currentTime = Math.min(Math.max(0, to), Math.max(0, state.seconds - 0.2));
    tick();
  };
  const skip = (way) => seek(time() + way * SKIP);
  return {
    get: () => state,
    listen: (tell) => { listeners.add(tell); return () => listeners.delete(tell); },
    time, play, seek, skip,
    toggle: () => (state.playing ? audio.pause() : play()),
    nextSpeed: () => {
      const speed = SPEEDS[(SPEEDS.indexOf(state.speed) + 1) % SPEEDS.length];
      if (audio) audio.playbackRate = speed;
      set({ speed });
    },
    stop: () => {
      audio?.pause();
      if (lock && audio) lock.metadata = null;
    },
  };
}
const navigatorSession = () => (typeof window !== 'undefined' && 'MediaMetadata' in window ? navigator.mediaSession : null);

/** The recording of one chapter for the page it is on. It stops when the page is left. */
export function useVoice(id, title) {
  const [voice] = useState(() => (recordingOf(id) ? makeVoice(recordingOf(id), title) : null));
  useEffect(() => () => voice?.stop(), [voice]);
  return voice;
}
export const useVoiceState = (voice) => useSyncExternalStore(voice.listen, voice.get, voice.get);

import { useSyncExternalStore } from 'react';

/**
 * Whether the site moves. It does for everyone, whatever the computer's own setting says: on many computers that setting
 * was only turned off to make Windows faster, and the lessons explain themselves by moving.
 * Anyone who wants it still can turn it off in the footer, and those whose device asks for less motion are told so once.
 * Ask here, never prefers-reduced-motion. In css, still pages are [data-still].
 */
const KEY = 'lumina-motion'; // 'off', or 'on' once chosen
const listeners = new Set();

function read() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null; // storage blocked: the choice lasts until the page closes
  }
}
let choice = read();
const show = () => import.meta.env.SSR || document.documentElement.toggleAttribute('data-still', choice === 'off');
show();

/** True when the student has turned the animations off. */
export const isCalm = () => choice === 'off';

export function setMotion(on) {
  choice = on ? 'on' : 'off';
  try {
    localStorage.setItem(KEY, choice);
  } catch {
    // see above
  }
  show();
  listeners.forEach((tell) => tell());
}

const watch = (tell) => {
  listeners.add(tell);
  return () => listeners.delete(tell);
};
export const useCalm = () => useSyncExternalStore(watch, isCalm, isCalm);
const unasked = () => choice === null && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/** True while a student whose device asks for less motion has not said what they want here. */
export const useUnasked = () => useSyncExternalStore(watch, unasked, () => false);

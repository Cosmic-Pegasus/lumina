import React, { useCallback, useEffect, useRef, useState } from 'react';
import useSiteTheme, { usePageColour } from '../components/useSiteTheme';
import SiteFooter from '../components/SiteFooter';
import Portrait from '../features/creator/Portrait';
import Thread from '../features/creator/Thread';
import Handle from '../features/creator/Handle';
import Suggest from '../features/creator/Suggest';
import '../components/site.css';
import '../features/creator/creator.css';

const INSTAGRAM = 'https://www.instagram.com/bharat.s.rajawat';
const WHY = 'Hey guys, I built this website to help you all in your boards preparation. I hope you will find this initiative of mine helpful.'.split(' ');

/** About Bharat, told by one line: it draws his face, goes through the five subjects, and becomes the sheet to write on. */
export default function CreatorPage() {
  const [mode] = useSiteTheme();
  const [open, setOpen] = useState(false);
  const [arrived, setArrived] = useState(false);
  const page = useRef(null);
  const slot = useRef(null);
  const why = useRef(null);
  usePageColour(page, [mode]);

  useEffect(() => {
    document.title = 'Bharat Singh Rajawat, creator of Lumina';
  }, []);

  // his words light up as they are read
  useEffect(() => {
    const read = () => {
      const r = why.current.getBoundingClientRect();
      const p = (window.innerHeight * 0.82 - r.top) / (r.height + window.innerHeight * 0.22);
      why.current.style.setProperty('--p', Math.min(1, Math.max(0, p)).toFixed(3));
    };
    read();
    window.addEventListener('scroll', read, { passive: true });
    window.addEventListener('resize', read);
    return () => {
      window.removeEventListener('scroll', read);
      window.removeEventListener('resize', read);
    };
  }, []);

  const toggle = useCallback(() => setOpen((o) => !o), []);
  const end = useCallback(() => setArrived(true), []);

  return (
    <div ref={page} className="sk pg cr" data-mode={mode}>
      <main>
        <section className="cr-hero">
          <div className="wr">
            <div className="cr-words">
              <h1>{['Bharat', 'Singh', 'Rajawat'].map((w, i) => <span key={w} style={{ '--i': i }}>{w} </span>)}</h1>
              <p className="cr-role">Creator of Lumina</p>
            </div>
            <Portrait slotRef={slot} open={open} onToggle={toggle} mode={mode} />
          </div>
        </section>
        <div className="wr">
          <section className="cr-why" aria-label="Why I made it">
            <p ref={why} style={{ '--n': WHY.length }}>{WHY.map((w, i) => <span key={i} style={{ '--i': i }}>{w} </span>)}</p>
          </section>
          <div className="cr-band" />
          <section className="cr-insta">
            <p>Message me on Instagram</p>
            <Handle name="bharat.s.rajawat" href={INSTAGRAM} />
          </section>
          <section className="cr-better">
            <div>
              <h2>What could be made better?</h2>
              <p>I want you to use Lumina and tell me what to improve. If you have a suggestion, write it on this page.</p>
            </div>
            <Suggest href={INSTAGRAM} ready={arrived} />
          </section>
        </div>
      </main>
      <Thread rootRef={page} mode={mode} onEnd={end} />
      <SiteFooter />
    </div>
  );
}

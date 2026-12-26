import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Moon, Sun } from 'lucide-react';
import useSiteTheme, { usePageColour } from '../../components/useSiteTheme';
import '../../components/site.css';
import './guided.css';

/**
 * The quiet page round every guided lesson, in its subject's colours: where you are along the top, and the stage the camera moves over.
 * about: a second line under the title in the top bar. extra: something of the page's own before the buttons.
 */
export default function Frame({ subject = 'english', title, backTo, backLabel, thread, about, extra, actions = [], children }) {
  const [mode, toggle] = useSiteTheme();
  const page = useRef(null);
  usePageColour(page, [mode]);

  return (
    <div ref={page} className={`sk gd ${mode === 'paper' ? 'is-paper' : ''}`} data-subject={subject} data-mode={mode}>
      <header className="gd-top" data-bar="top">
        <div className="gd-wr">
          <Link to={backTo} className="gd-back" aria-label={`Back to ${backLabel}`}>
            <ArrowLeft size={18} aria-hidden="true" />
            {about ? <span className="gd-named"><span data-title={title}>{title}</span><small>{about}</small></span> : thread ? <span data-title={title}>{title}</span> : <span>{backLabel}</span>}
          </Link>
          {thread || <span />}
          <div className="gd-tools">
            {extra}
            {actions.map(({ key, label, icon: Icon, to, onClick }) => {
              const inside = <><Icon size={18} aria-hidden="true" /><span>{label}</span></>;
              return to ? <Link key={key} to={to} aria-label={label}>{inside}</Link> : <button key={key} type="button" aria-label={label} onClick={onClick}>{inside}</button>;
            })}
            <button type="button" onClick={toggle} aria-label={mode === 'paper' ? 'Use the dark page' : 'Use the light page'}>
              {mode === 'paper' ? <Moon size={18} aria-hidden="true" /> : <Sun size={18} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>
      <main className="gd-stage">{children}</main>
    </div>
  );
}

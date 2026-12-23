import React from 'react';
import { Prose, T } from '../ChemBits';
import physical from './physical';
import inorganic from './inorganic';
import organic from './organic';

const ALL = { physical, inorganic, organic };

/** The moving picture for a warm-up line, found by its opening words. A line with none stays as text. */
export function WarmPicture({ branch, raw }) {
  const Hit = ALL[branch].find(([test]) => test.test(raw))?.[1];
  return Hit ? <Hit /> : null;
}

/** Short rules, each with its picture beside it, or under it on a phone. */
export function WarmRules({ items = [], branch, split }) {
  return (
    <div className="wm-rules">
      {items.map((raw, i) => {
        const { name, text } = split(raw);
        const picture = ALL[branch].find(([test]) => test.test(raw));
        const instead = picture?.[2] === 'instead'; // the picture holds every word of the line, hidden until asked
        return (
          <section key={i} className={picture && !instead ? 'has-picture' : ''}>
            <div>
              {name && <h3><T>{name}</T></h3>}
              {!instead && <Prose text={text} />}
            </div>
            {picture && <WarmPicture branch={branch} raw={raw} />}
          </section>
        );
      })}
    </div>
  );
}

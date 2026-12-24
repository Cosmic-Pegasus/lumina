import React, { useRef } from 'react';
import Chapter from './Chapter';
import { useChapters } from './hooks';

const COVERS = ['is-full', 'is-line', 'is-pale', 'is-line', 'is-deep', 'is-pale', 'is-line', 'is-full', 'is-pale', 'is-deep', 'is-line'];

/** English: every text is a book. They stand on shelves, and lie in piles on a phone. */
export default function Bookshelf({ groups, items, first, back }) {
  const box = useRef(null);
  const { seen, over } = useChapters(box, items.length, first, true, back);
  let i = -1;
  return (
    <div ref={box} className="bk">
      {groups.map((g, s) => (
        <section key={g.title} className={`bk-shelf ${seen[i + 1] ? 'is-seen' : ''}`} style={{ '--books': g.items.length }}>
          <ul>
            {g.items.map((c, k) => {
              i += 1;
              const size = (k * 37 + s * 53 + c.name.length * 11) % 100;
              return <Chapter key={c.to} c={c} i={i} seen={seen[i]} over={over(i)} className={`bk-book ${COVERS[(k + s * 3) % COVERS.length]}`} style={{ '--size': size / 100, '--k': k, '--thick': c.name.length > 24 ? 1.5 : 1 }} />;
            })}
          </ul>
          <h3>{g.title}</h3>
        </section>
      ))}
    </div>
  );
}

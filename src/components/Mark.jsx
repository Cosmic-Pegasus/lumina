import React from 'react';
import { FLOORS, SKY, STAR, WINDOW } from './window';

/** The logo. `id` keeps two of them on a page apart. Its floors come in one after another, and the star comes up last. */
export default function Mark({ id }) {
  return (
    <svg className="mk" viewBox="66 12 380 488" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={SKY[0]} />
          <stop offset="1" stopColor={SKY[1]} />
        </linearGradient>
        <mask id={`${id}-window`} maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512"><path fill="#fff" d={WINDOW} /></mask>
      </defs>
      <g mask={`url(#${id}-window)`}>
        <path fill={`url(#${id}-sky)`} d="M0 0H512V512H0Z" />
        <circle className="mk-star" {...STAR} />
        {FLOORS.map((floor, i) => (
          <g key={floor[0][0]} className="mk-floor" style={{ '--i': i }}>
            {floor.map(([d, fill]) => <path key={d} d={d} fill={fill} />)}
          </g>
        ))}
      </g>
    </svg>
  );
}

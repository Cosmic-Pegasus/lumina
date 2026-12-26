import React from 'react';
import './emblems.css';

/** The three logos the board asks students to recognise, on white, in colour or as a printed paper shows them. */
const BLACK = '#161616';
const HAND = 'M850 190 L950 207 L1002 262 L968 250 L926 288 L885 320 L858 302 L905 235 Z';
const HANDS = [['#ec1c2e', '#8f8f8f'], ['#0069b4', BLACK], ['#ffd500', BLACK], ['#009f57', BLACK]];

const Half = () => (
  <>
    <path strokeWidth="13" d="M1434 484V404Q1432 380 1366 327M1430 394L1343 369M1428 390L1363 414" />
    <path strokeWidth="7.5" d="M1335 309L1288 321M1337 364L1287 328L1318 390M1284 284Q1276 368 1323 431" />
    <path strokeWidth="8.5" d="M1355 286L1359 214M1371 283L1372 212" />
    <path strokeWidth="6" d="M1325 210L1358 214L1305 246M1357 216L1318 260M1420 184L1372 210L1435 203M1373 210L1420 232" />
  </>
);

const LOGOS = {
  paralympics: {
    name: 'Paralympics', box: '230 120 512 402',
    draw: (ink) => (
      <>
        <path fill={ink || '#ee334e'} d="M473 160C380 160 257 225 257 315C257 362 305 385 364 381C325 372 302 352 302 318C302 262 375 190 473 160Z" />
        <path fill={ink || '#0081c8'} d="M428 210C395 260 373 315 373 368C373 440 410 482 455 482C490 482 520 460 536 432C520 448 505 453 488 452C430 450 400 390 400 325C400 285 410 245 428 210Z" />
        <path fill={ink || '#00a651'} d="M427 339C480 395 555 437 625 437C680 437 715 408 715 368C715 340 702 315 683 298C692 315 693 330 691 345C685 385 640 400 590 400C530 400 475 370 427 339Z" />
      </>
    ),
  },
  special: {
    name: 'Special Olympics', box: '1248 150 390 352',
    draw: (ink) => (
      <g fill={ink || '#dd0a14'} stroke={ink || '#dd0a14'} strokeLinejoin="round">
        <circle cx="1443" cy="324" r="25" stroke="none" />
        <g fill="none"><Half /></g>
        <g transform="translate(2886 0) scale(-1 1)" fill="none"><Half /></g>
        {[1300, 1586].map((x) => <circle key={x} cx={x} cy="278" r="14" stroke="none" />)}
        {[1364, 1522].map((x) => <circle key={x} cx={x} cy="190" r="12" stroke="none" />)}
      </g>
    ),
  },
  deaflympics: {
    name: 'Deaflympics', box: '768 92 400 400',
    draw: (ink) => (
      <>
        {HANDS.map(([colour, grey], i) => (
          <g key={colour} transform={`rotate(${i * 90} 968 292)`} fill={ink ? grey : colour} stroke={ink ? grey : colour}>
            <path stroke="none" d={HAND} />
            <path fill="none" strokeWidth="36" strokeLinecap="round" d="M830 185L935 216M800 268L915 243M808 358L925 248" />
          </g>
        ))}
        <circle cx="968" cy="292" r="44" fill="#fff" />
      </>
    ),
  },
};

export function Emblem({ id, printed = false, label }) {
  const logo = LOGOS[id];
  return (
    <svg className="pe-emblem" viewBox={logo.box} role="img" aria-label={label || `${logo.name} logo${printed ? ', in black and white' : ''}`}>
      {logo.draw(printed ? BLACK : null)}
    </svg>
  );
}

/** In colour, with the way a black and white paper prints it beside it. */
export const EmblemBoth = ({ id }) => (
  <div className="pe-emblems is-both">
    <figure><Emblem id={id} /><figcaption>In colour</figcaption></figure>
    <figure><Emblem id={id} printed /><figcaption>In the exam</figcaption></figure>
  </div>
);

/** Side by side, lettered, for a case that asks which is which. */
export const EmblemRow = ({ ids }) => (
  <div className="pe-emblems">
    {ids.map((id, i) => <figure key={id}><Emblem id={id} label={`Emblem ${'ABC'[i]}`} /><figcaption>{'ABC'[i]}</figcaption></figure>)}
  </div>
);

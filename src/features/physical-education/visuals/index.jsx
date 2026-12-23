import React from 'react';
import { Table } from '../PeBits';
import { fmt } from '../peText';
import Bracket from './Bracket';
import { Benefits, Runs, Walls } from './Community';
import { Committees, EventScene, Levels } from './Event';
import { Elimination, Halves, Seats, Seeding, SixLines, Slots } from './Knockout';
import { Breathing } from './yoga/Breathing';
import { Avoid, Illnesses, Picks, Slow } from './yoga/Health';
import { Names, PoseGroup, PosePlayer, Sketch, Twins } from './yoga/Pose';
import { posesIn } from './yoga/poses';
import './yoga/yoga.css';
import { Combination, Cyclic, RoundRobin, Staircase, Tabular, Ties } from './League';

const SCENES = {
  event: EventScene, levels: Levels, committees: Committees, elimination: Elimination, roundrobin: RoundRobin, combination: Combination,
  seats: Seats, halves: Halves, slots: Slots, seeding: Seeding, sixlines: SixLines, bracket: Bracket, cyclic: Cyclic, staircase: Staircase, tabular: Tabular,
  ties: Ties, walls: Walls, benefits: Benefits, runs: Runs,
  slow: Slow, illnesses: Illnesses, picks: Picks, avoid: Avoid, breathing: Breathing, sketch: Sketch, names: Names,
  pose: ({ n }) => <PosePlayer id={n} />, poses: ({ n, avoid }) => <PoseGroup ids={n} avoid={avoid} />,
};
/** These draw what the file describes; without that description there is nothing to draw. */
const NEEDS = ['levels', 'committees', 'combination', 'benefits', 'runs', 'avoid'];

export function Scene({ name, visual, ...rest }) {
  const View = SCENES[name];
  if (!View || (NEEDS.includes(name) && !visual)) return null;
  return <View visual={visual} {...rest} />;
}

const MODES = { KNOCKOUT: Bracket, CYCLIC: Cyclic, STAIRCASE: Staircase, TABULAR: Tabular };

/** Any picture in the file, drawn from its spec alone. `quiet` leaves out names and controls, for picture questions. */
export default function Visual({ visual, quiet = false }) {
  const spec = visual?.spec;
  if (!spec) return null;
  if (spec.rows && spec.columns) return <Table columns={spec.columns} rows={spec.rows} fix={fmt} />;
  if (spec.subtype === 'YOGA_SILHOUETTE') return <Twins ids={posesIn(spec.panels.map((p) => p.label).join('|'))} names={!quiet} />;
  if (spec.mode === 'COMBINATION') return <Combination visual={visual} />;
  const View = MODES[spec.mode];
  if (!View) return null;
  const n = spec.teams || spec.panels?.[0]?.teams || spec.even_N6_labels?.length;
  return <View n={n} pick={!quiet} done={quiet} />;
}

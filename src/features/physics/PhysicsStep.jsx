import React, { useMemo } from 'react';
import CardStep from '../guided/Cards';
import { tidyPhysics } from './PhysicsBits';
import { nameOfPage, pagesOf } from './pages';

/** One physics step, on the shared cards. */
export default function PhysicsStep({ data, ...props }) {
  const pages = useMemo(() => pagesOf(props.step, data), [props.step, data]);
  return <CardStep {...props} pages={pages} nameOf={(step) => nameOfPage(step, data)} sayLine={(line) => tidyPhysics(line.do || '')} />;
}

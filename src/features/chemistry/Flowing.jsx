import React, { useEffect, useRef } from 'react';
import { keepFlowing } from './flow';

/** A chemistry page whose pictures and panels never jump from one state to the next. */
export default function Flowing({ className, children }) {
  const ref = useRef(null);
  useEffect(() => keepFlowing(ref.current), []);
  return <div ref={ref} className={className}>{children}</div>;
}

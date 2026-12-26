/** One structure on the shelf under a sentence, with its name and the other name it goes by. */
import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import DRAWN from '../../../content/chemistry/compoundDrawings.json';
import { NameText } from './CompoundName';
import { Drawing } from './Molecule';

const same = (s) => s.toLowerCase().replace(/sulph/g, 'sulf').replace(/^ortho-/, 'o-').replace(/^meta-/, 'm-').replace(/^para-/, 'p-');
const upper = (s) => (/^[a-z]{2}/.test(s) && !/^(?:tert|sec)-/.test(s) ? s[0].toUpperCase() + s.slice(1) : s);
const lower = (s) => (/^(?:Hinsberg|Freon)/.test(s) ? s : s.replace(/^((?:[a-z]+-)?)([A-Z])(?=[a-z])/, (_, a, b) => a + b.toLowerCase()));

export default function CompoundSketch({ id, name, onClose }) {
  const ref = useRef(null);
  const d = DRAWN[id];
  useEffect(() => { ref.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, []);
  const other = d.names.find((n) => same(n) !== same(name));
  return (
    <span ref={ref} className="cn-card">
      <Drawing d={d} scale={0.98} label={`Structure of ${name}`} />
      <span className="cn-name"><NameText>{upper(name)}</NameText></span>
      {other && <span className="cn-also">also <NameText>{lower(other)}</NameText></span>}
      <button type="button" className="cn-shut" onClick={onClose} aria-label={`Put away ${name}`}><X size={15} aria-hidden="true" /></button>
    </span>
  );
}

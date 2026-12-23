import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { EASE, Eq, Label, Prose, T } from '../MathBits';

/** A method as a path: tap for the next move, then choose the shape in front of you. */
export default function Flow({ visual }) {
  const reduce = useReducedMotion();
  const { nodes = [], branches = [], input_pattern_latex: from, output_target_latex: to } = visual.params;
  const [seen, setSeen] = useState(1);
  const [branch, setBranch] = useState(null);
  const all = seen >= nodes.length;
  const enter = reduce ? {} : { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.34, ease: EASE } };
  const b = branches[branch];

  return (
    <div className="mx-flow">
      <div className="mx-flow-in"><Label>You are looking at</Label><Eq latex={from} /></div>
      <ol>
        {nodes.slice(0, seen).map((n, i) => (
          <motion.li key={n.step} {...(i ? enter : {})}>
            <span className="mx-flow-n" aria-hidden="true">{n.step}</span>
            <div>
              <h4><T plain>{n.badge}</T></h4>
              <Prose text={n.action_text} />
              <Eq latex={n.formula_latex} />
            </div>
          </motion.li>
        ))}
      </ol>
      {!all && (
        <button type="button" className="mx-flow-next" onClick={() => setSeen(seen + 1)}>
          Next move <ChevronDown size={16} aria-hidden="true" />
        </button>
      )}
      {all && branches.length > 0 && (
        <motion.div className="mx-flow-fork" {...enter}>
          <Label>Which one do you see? Tap it.</Label>
          <ul>
            {branches.map((x, i) => (
              <li key={i}><button type="button" aria-pressed={i === branch} onClick={() => setBranch(i === branch ? null : i)}><T plain>{x.condition}</T></button></li>
            ))}
          </ul>
          <AnimatePresence mode="wait" initial={false}>
            {b && (
              <motion.div key={branch} className="mx-flow-pick" initial={reduce ? false : { opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.24, ease: EASE }}>
                <Eq latex={b.template_latex} />
                <Prose text={b.next_move} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
      {all && <motion.div className="mx-flow-out" {...enter}><Label tone="good">You finish with</Label><Eq latex={to} /></motion.div>}
    </div>
  );
}

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Label, T, Tex } from '../MathBits';
import { splitSource } from '../mathText';
import { StageBar, part, useStages } from './Stages';
import { useCalm } from '../../../utils/motion';

const BEHAVE = { keep_positive: 'Keep as it is', flip_sign: 'Put a minus in front', 'Keep as is': 'Keep as it is', 'Flip sign': 'Put a minus in front', 'All three flip': 'Minus in front of all three', 'First keeps, next two flip': 'Keep the first, minus on the other two', 'First two keep, last flips': 'Keep the first two, minus on the last' };
const sign = (x) => x.replace(/-/g, '−');
const name = (label) => String(label).replace(/\s*\(.*?\)\s*$/, '').replace(/^\$|\$$/g, '');
const tex = (label) => name(label).replace(/^[−-]?(\d+)\/(\d+)$/, '\\tfrac{$1}{$2}').replace('−', '-');

/** Roots cut the line into boxes; each factor fills its row of signs; the last row says what to do with the bars. */
export default function SignChart({ visual }) {
  const reduce = useCalm();
  const [i, setI] = useState(0);
  const { ref, s, stage, go } = useStages(visual.build_up_stages.length, 1500);
  const { tracks } = visual.params;
  const t = tracks[i];
  const n = t.intervals.length;
  const rows = t.factor_rows;
  const cells = rows.length * n;
  const on = (r, c) => s >= 1.1 + ((r * n + c) / cells) * 0.85;
  const pop = reduce ? {} : { initial: { scale: 0.4, opacity: 0 }, animate: { scale: 1, opacity: 1 }, transition: { type: 'spring', stiffness: 420, damping: 22 } };
  const sums = t.product_signs.some((p) => p.includes(','));

  return (
    <figure ref={ref} className="mx-fig">
      <div className="mx-tabs" role="group" aria-label="Choose an example">
        {tracks.map((x, k) => <button key={x.track_id} type="button" aria-pressed={k === i} onClick={() => setI(k)}><T>{splitSource(x.title).title.replace(/^(?:Cubic Modulus|Linear Sum) /, '').replace(/^(\$\|x\^3 - x\|) = .*?\$ on/, '$1$ on')}</T></button>)}
      </div>
      <div className="mx-signs" style={{ '--n': n }}>
        <div className="mx-signs-line" aria-hidden="true">
          <span className="mx-signs-rule" style={{ transform: `scaleX(${part(s, 0, 0.6)})` }} />
          {t.critical_points.map((c, k) => (
            <span key={k} className={`mx-signs-root ${/interior|change|zero/.test(c.kind) ? 'is-root' : ''}`} style={{ left: `${(k / n) * 100}%`, opacity: part(s, 0.4 + k * 0.12, 0.6 + k * 0.12) }}><Tex>{tex(c.label)}</Tex></span>
          ))}
        </div>
        <table>
          <caption className="ev2-sr-only">Signs between the roots</caption>
          <tbody>
            {rows.map((r, k) => (
              <tr key={k}>
                <th scope="row"><T>{r.label}</T></th>
                {r.signs.map((g, c) => <td key={c}>{on(k, c) && <motion.span key={`${i}-${k}-${c}`} {...pop} className={g === '+' ? 'is-plus' : 'is-minus'}>{sign(g)}</motion.span>}</td>)}
              </tr>
            ))}
            <tr className="is-sum">
              <th scope="row">{sums ? 'Together' : 'Product'}</th>
              {t.product_signs.map((g, c) => <td key={c}>{s >= 2.1 + (c / n) * 0.5 && <motion.span key={`${i}-p-${c}`} {...pop} className={g[0] === '+' ? 'is-plus' : 'is-minus'}>{sign(g.replace(/,/g, ' '))}</motion.span>}</td>)}
            </tr>
          </tbody>
        </table>
      </div>
      <div className={`mx-signs-end ${s >= 2.7 ? 'is-on' : ''}`} aria-hidden={s < 2.7}>
        <Label tone="good">So the bars open like this</Label>
        <ul>
          {t.intervals.map((v, k) => (
            <li key={k}>
              <Tex>{`[${tex(t.critical_points[k].label)},\\ ${tex(t.critical_points[k + 1].label)}]`}</Tex>
              <span>{BEHAVE[v.behavior] || v.behavior}</span>
              <Tex>{v.dropped_expr_latex}</Tex>
            </li>
          ))}
        </ul>
      </div>
      <StageBar captions={visual.build_up_stages} stage={stage} go={go} />
    </figure>
  );
}

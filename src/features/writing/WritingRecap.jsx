import React from 'react';
import { TickList, Ticks } from '../guided/bits';
import Words from '../guided/Words';
import { Numbered } from './WritingStep';

/** The whole format on one page, for the morning of the exam. */
export default function WritingRecap({ data, ticks, onToggle }) {
  const { format_order: order, top_3_reminders: three, final_check_before_submitting: last } = data.quick_revision || {};
  return (
    <div className="gd-wr gd-recap">
      <header>
        <h1><Words text="One-minute recap" /></h1>
        <p>{data.meta.unit_title}, all on one page.</p>
      </header>
      {order?.length > 0 && <section><h2>The order, top to bottom</h2><Numbered items={order} /></section>}
      {three?.length > 0 && <section><h2>Do not forget</h2><Ticks items={three} /></section>}
      {last?.length > 0 && <section><h2>Before you hand it in</h2><div><TickList id="final" items={last} ticks={ticks} onToggle={onToggle} end="All ticked. You are ready for this question." /></div></section>}
    </div>
  );
}

import React from 'react';
import { stripLevelPrefix } from '../../lesson/path';
import { Tick } from '../../guided/bits';
import Words from '../../guided/Words';

/** The whole chapter on one page, for the morning of the exam. */
export default function Recap({ data, checked, onToggle, onReset }) {
  const card = data.examMorningCard || {};
  const lists = [
    ['unlock_level_2_check', 'Level 1 · Foundation', data.level1?.unlock_level_2_check],
    ['unlock_level_3_check', 'Level 2 · Board-ready', data.level2?.unlock_level_3_check],
    ['topper_ready_check', 'Level 3 · Topper', data.level3?.topper_ready_check],
  ].filter(([, , items]) => items?.length);
  const scene = (id) => data.walkthrough.find((s) => s.scene_id === id)?.title;

  return (
    <div className="gd-wr gd-recap">
      <header>
        <h1><Words text="One-minute recap" /></h1>
        <p>{data.meta.chapter_title}, all on one page.</p>
      </header>
      {card.one_minute_recap?.length > 0 && (
        <section>
          <h2>{data.isPoem ? 'The poem' : 'The story'}</h2>
          <dl className="gd-rows">{card.one_minute_recap.map((r) => <div key={r.scene_id}><dt>{scene(r.scene_id) || r.scene_id}</dt><dd>{r.beat}</dd></div>)}</dl>
        </section>
      )}
      {card.top_3_dont_forget?.length > 0 && (
        <section>
          <h2>Do not forget</h2>
          <ol className="gd-three">{card.top_3_dont_forget.map((t) => <li key={t}>{t}</li>)}</ol>
        </section>
      )}
      {card.must_know_devices_and_symbols?.length > 0 && (
        <section>
          <h2>Devices and symbols</h2>
          <dl className="gd-rows">{card.must_know_devices_and_symbols.map((c) => <div key={c.craft_id}><dt>{c.name}</dt><dd className="is-quote">“{c.key_quote}”</dd></div>)}</dl>
        </section>
      )}
      {lists.length > 0 && (
        <section>
          <h2>Are you ready?</h2>
          {lists.map(([key, label, items]) => (
            <div key={key} className="gd-sub">
              <h3>{stripLevelPrefix(label)}</h3>
              <div className="gd-list">{items.map((t, i) => <Tick key={t} on={checked.includes(`${key}-${i}`)} onClick={() => onToggle(`${key}-${i}`)}>{t}</Tick>)}</div>
            </div>
          ))}
          {checked.length > 0 && <button type="button" className="gd-text-btn" onClick={onReset}>Clear every tick</button>}
        </section>
      )}
    </div>
  );
}

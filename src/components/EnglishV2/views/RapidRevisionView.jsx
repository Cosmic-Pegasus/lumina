import React, { useState } from 'react';
import { CheckSquare, Square, ArrowRight, RotateCcw } from 'lucide-react';
import ProsePoints from '../components/ProsePoints';

export default function RapidRevisionView({
  data,
  checkedCriteria,
  onToggleCriterion,
  onResetChecklist,
  onJumpToScene,
}) {
  const card = data.examMorningCard || {};
  const [subTab, setSubTab] = useState('recap'); // 'recap' | 'dontforget' | 'craft' | 'checklist'

  const recap = card.one_minute_recap || [];
  const dontForget = card.top_3_dont_forget || [];
  const craft = card.must_know_devices_and_symbols || [];

  const groups = [
    { key: 'unlock_level_2_check', label: 'Level 1 → Level 2 Check', items: data.level1?.unlock_level_2_check || [] },
    { key: 'unlock_level_3_check', label: 'Level 2 → Level 3 Check', items: data.level2?.unlock_level_3_check || [] },
    { key: 'topper_ready_check', label: 'Level 3 Topper Ready Check', items: data.level3?.topper_ready_check || [] },
  ];

  const totalCriteria = groups.reduce((acc, g) => acc + g.items.length, 0);
  const completedCount = checkedCriteria.length;

  return (
    <div>
      <div className="ev2-page-head">
        <div>
          <h1 className="ev2-h1">Exam Morning Card</h1>
        </div>

        <span className="ev2-pill is-accent ev2-mono">
          {completedCount} / {totalCriteria} ready
        </span>
      </div>

      <div className="ev2-tabs-row" role="tablist">
        {[
          { id: 'recap', label: '1-Minute Recap', count: recap.length },
          { id: 'dontforget', label: "Top 3 Don't Forget", count: dontForget.length },
          { id: 'craft', label: 'Must-Know Craft', count: craft.length },
          { id: 'checklist', label: 'Level Checklists', count: totalCriteria },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={subTab === t.id}
            onClick={() => setSubTab(t.id)}
            className={`ev2-tab ${subTab === t.id ? 'is-active' : ''}`}
          >
            <span>{t.label}</span>
            <span className="ev2-tab-count">{t.count}</span>
          </button>
        ))}
      </div>

      {/* 1. 1-MINUTE RECAP (S1..S8) */}
      {subTab === 'recap' && (
        <div className="ev2-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {recap.map((row) => (
            <div
              key={row.scene_id}
              className="ev2-well"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}
            >
              <div style={{ display: 'flex', gap: 12, alignItems: 'baseline' }}>
                <span className="ev2-mono" style={{ color: 'var(--accent)', fontSize: 12.5, fontWeight: 600 }}>
                  {row.scene_id}
                </span>
                <ProsePoints text={row.beat} style={{ fontSize: 14.5 }} />
              </div>
              <button
                type="button"
                className="ev2-secondary-btn"
                style={{ height: 28, fontSize: 12, flexShrink: 0 }}
                onClick={() => onJumpToScene(row.scene_id)}
              >
                <span>Open</span>
                <ArrowRight size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* 2. TOP 3 DON'T FORGET */}
      {subTab === 'dontforget' && (
        <div className="ev2-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {dontForget.map((fact, idx) => (
            <div key={idx} className="ev2-well" style={{ display: 'flex', gap: 12, alignItems: 'baseline', borderColor: 'var(--accent-line)' }}>
              <span className="ev2-mono" style={{ color: 'var(--accent)', fontSize: 13, fontWeight: 600 }}>
                {idx + 1}.
              </span>
              <ProsePoints text={fact} style={{ fontSize: 14.5 }} />
            </div>
          ))}
        </div>
      )}

      {/* 3. MUST-KNOW CRAFT */}
      {subTab === 'craft' && (
        <div className="ev2-lex-grid">
          {craft.map((item) => (
            <div key={item.craft_id} className="ev2-lex-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                <h3 style={{ fontSize: 16, fontWeight: 600 }}>{item.name}</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                  {item.line_range && <span className="ev2-pill ev2-mono">{item.line_range}</span>}
                  <span className="ev2-pill is-accent ev2-mono">{item.craft_id}</span>
                </div>
              </div>
              <blockquote className="ev2-quote-block" style={{ fontSize: 14 }}>
                “{item.key_quote}”
              </blockquote>
            </div>
          ))}
        </div>
      )}

      {/* 4. LEVEL CHECKLISTS */}
      {subTab === 'checklist' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="ev2-secondary-btn"
              style={{ height: 30, fontSize: 12 }}
              onClick={onResetChecklist}
              disabled={completedCount === 0}
            >
              <RotateCcw size={13} />
              <span>Reset Checklist</span>
            </button>
          </div>

          {groups.map((group) => (
            <section key={group.key} className="ev2-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h2 style={{ fontSize: 15.5, fontWeight: 600 }}>{group.label}</h2>
              {group.items.map((text, idx) => {
                const id = `${group.key}-${idx}`;
                const checked = checkedCriteria.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onToggleCriterion(id)}
                    className="ev2-well"
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 12,
                      textAlign: 'left',
                      borderColor: checked ? 'var(--accent-line)' : 'var(--rule)',
                    }}
                  >
                    {checked ? (
                      <CheckSquare size={17} style={{ color: 'var(--positive)', flexShrink: 0, marginTop: 2 }} />
                    ) : (
                      <Square size={17} style={{ color: 'var(--faint)', flexShrink: 0, marginTop: 2 }} />
                    )}
                    <span
                      style={{
                        fontSize: 14,
                        lineHeight: 1.55,
                        color: checked ? 'var(--muted)' : 'var(--ink)',
                        textDecoration: checked ? 'line-through' : 'none',
                      }}
                    >
                      {text}
                    </span>
                  </button>
                );
              })}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

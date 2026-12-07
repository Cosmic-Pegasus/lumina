import React, { useState } from 'react';
import NoticePaperSheet from '../components/NoticePaperSheet';

/**
 * Full Guide / All Notes view respecting progressive unlock status.
 */
export default function WritingFullGuideView({ data, unlockedLevel, onUpgradeTier }) {
  const { meta, level_1_weak: l1, level_2_moderate: l2, level_3_topper: l3, quick_revision: qr } = data;
  const [activeTab, setActiveTab] = useState('l1');

  return (
    <div className="wr2-step-container">
      <div className="wr2-step-header">
        <span className="wr2-pill is-accent wr2-mono">Full Study Guide</span>
        <h1 className="wr2-step-title">{meta.unit_title} · Complete Reference</h1>
      </div>

      {/* Level filter tabs */}
      <div className="wr2-tab-strip" style={{ marginBottom: 24 }}>
        <button
          type="button"
          className={`wr2-tab-pill ${activeTab === 'l1' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('l1')}
        >
          Level 1 · Format & Templates
        </button>
        <button
          type="button"
          className={`wr2-tab-pill ${activeTab === 'l2' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('l2')}
        >
          Level 2 · Types & PYQ Models {unlockedLevel < 2 ? '(Locked)' : ''}
        </button>
        <button
          type="button"
          className={`wr2-tab-pill ${activeTab === 'l3' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('l3')}
        >
          Level 3 · Topper Craft {unlockedLevel < 3 ? '(Locked)' : ''}
        </button>
      </div>

      {activeTab === 'l1' && l1 && (
        <div className="wr2-stack">
          <div className="wr2-card">
            <h3 className="wr2-card-title" style={{ marginBottom: 8 }}>Quick Overview</h3>
            <p className="wr2-lead-prose">{l1.quick_overview}</p>
          </div>
          {l1.format_layouts?.[0] && (
            <NoticePaperSheet
              blocks={l1.format_layouts[0].blocks}
              table={l1.format_layouts[0].table}
              inBox={l1.format_layouts[0].in_box !== false}
              mode="blueprint"
              wordLimit={meta.word_limit}
              metaTag="Format Blueprint"
            />
          )}
          <div className="wr2-card">
            <h3 className="wr2-card-title" style={{ marginBottom: 12 }}>Must-Follow Rules</h3>
            <div className="wr2-rule-list">
              {(l1.must_follow_rules || []).map((rule, idx) => (
                <div key={idx} className="wr2-rule-row">
                  <span className="wr2-rule-num wr2-mono">0{idx + 1}</span>
                  <p>{rule}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'l2' && (
        unlockedLevel < 2 ? (
          <div className="wr2-levelup-card">
            <div>
              <h3 className="wr2-levelup-title">Level 2 Content Locked</h3>
              <p style={{ color: 'var(--muted)', fontSize: 14, marginTop: 4 }}>
                Complete Level 1 in Guided Path or switch directly to Level 2 to study all 5 question types and CBSE PYQ models.
              </p>
            </div>
            <button type="button" className="wr2-primary-btn" onClick={() => onUpgradeTier('moderate')}>
              Switch to Level 2
            </button>
          </div>
        ) : (
          <div className="wr2-stack">
            {(l2?.model_answers || []).map((m) => (
              <div key={m.model_id} className="wr2-stack-tight">
                <div className="wr2-prompt-card">
                  <div className="wr2-prompt-top">
                    <span className="wr2-pill is-accent wr2-mono">{m.pyq_ref}</span>
                    <span className="wr2-mono wr2-muted-chip">{m.sub_type}</span>
                  </div>
                  <p className="wr2-prompt-text">{m.question_prompt}</p>
                </div>
                <NoticePaperSheet
                  blocks={m.blocks}
                  table={m.table}
                  inBox={m.in_box !== false}
                  mode="model"
                  wordLimit={meta.word_limit}
                  bodyWordCount={m.body_word_count}
                />
              </div>
            ))}
          </div>
        )
      )}

      {activeTab === 'l3' && (
        unlockedLevel < 3 ? (
          <div className="wr2-levelup-card">
            <div>
              <h3 className="wr2-levelup-title">Level 3 Content Locked</h3>
              <p style={{ color: 'var(--muted)', fontSize: 14, marginTop: 4 }}>
                Complete Level 2 or switch to Topper to unlock the 3-line word budget, phrase upgrades, and quick revision checklist.
              </p>
            </div>
            <button type="button" className="wr2-primary-btn" onClick={() => onUpgradeTier('topper')}>
              Switch to Level 3
            </button>
          </div>
        ) : (
          <div className="wr2-stack">
            {l3?.paragraph_plan && (
              <div className="wr2-card">
                <h3 className="wr2-card-title" style={{ marginBottom: 14 }}>3-Line Paragraph Plan</h3>
                <div className="wr2-plan-list">
                  {l3.paragraph_plan.map((item, idx) => (
                    <div key={idx} className="wr2-plan-row">
                      <div className="wr2-plan-head">
                        <span className="wr2-plan-step">{item.step}</span>
                        <span className="wr2-mono wr2-pill is-accent">{item.target_words}</span>
                      </div>
                      <p className="wr2-plan-desc">{item.what_to_write}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {qr?.format_order && (
              <div className="wr2-card">
                <h3 className="wr2-card-title" style={{ marginBottom: 12 }}>Quick Format Order</h3>
                <ol className="wr2-order-list">
                  {qr.format_order.map((item, i) => (
                    <li key={i} className="wr2-order-row">
                      <span className="wr2-order-num wr2-mono">{i + 1}</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        )
      )}
    </div>
  );
}


import React, { useState, useEffect } from 'react';
import { ArrowRight, Eye, EyeOff, AlertTriangle, CheckCircle2 } from 'lucide-react';
import ProsePoints from '../components/ProsePoints';

export default function ExamPlaybookView({
  data,
  initialPlaybookTab = 'asks',
  initialItemIndex = 0,
  onJumpToScene,
}) {
  const [tab, setTab] = useState(initialPlaybookTab); // 'asks' | 'traps' | 'formulas' | 'formats' | 'cross' | 'insights'
  const [selectedIdx, setSelectedIdx] = useState(initialItemIndex);
  const [formulaMark, setFormulaMark] = useState('2m'); // '2m' | '5m'
  const [hideAnswer, setHideAnswer] = useState(false);

  useEffect(() => {
    setTab(initialPlaybookTab);
    setSelectedIdx(initialItemIndex);
  }, [initialPlaybookTab, initialItemIndex]);

  const asks = data.whatCbseAsks || [];
  const traps = data.sillyMistakes || [];
  const tones = data.toneAndMood || [];
  const formats = data.creativeFormats || [];
  const cross = data.crossChapters || [];
  const insights = data.hiddenInsights || [];

  const switchTab = (nextTab) => {
    setTab(nextTab);
    setSelectedIdx(0);
    setHideAnswer(false);
  };

  const activeAsk = asks[Math.min(selectedIdx, Math.max(0, asks.length - 1))];
  const activeTrap = traps[Math.min(selectedIdx, Math.max(0, traps.length - 1))];
  const activeTone = tones[Math.min(selectedIdx, Math.max(0, tones.length - 1))];
  const activeFormat = formats[Math.min(selectedIdx, Math.max(0, formats.length - 1))];
  const activeCross = cross[Math.min(selectedIdx, Math.max(0, cross.length - 1))];
  const activeInsight = insights[Math.min(selectedIdx, Math.max(0, insights.length - 1))];

  return (
    <div>
      <div className="ev2-page-head">
        <div>
          <h1 className="ev2-h1">CBSE Exam Playbook</h1>
        </div>
      </div>

      <div className="ev2-tabs-row" role="tablist">
        {[
          { id: 'asks', label: 'What CBSE Asks', count: asks.length },
          ...(tones.length > 0 ? [{ id: 'tone', label: 'Tone & Mood', count: tones.length }] : []),
          { id: 'traps', label: 'Trap Shields', count: traps.length },
          { id: 'formulas', label: '2M & 5M Kits', count: 2 },
          { id: 'formats', label: 'Creative Formats', count: formats.length },
          { id: 'cross', label: 'Cross-Chapter', count: cross.length },
          { id: 'insights', label: 'Hidden Insights', count: insights.length },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => switchTab(t.id)}
            className={`ev2-tab ${tab === t.id ? 'is-active' : ''}`}
          >
            <span>{t.label}</span>
            <span className="ev2-tab-count">{t.count}</span>
          </button>
        ))}
      </div>

      {/* 1. WHAT CBSE ACTUALLY ASKS */}
      {tab === 'asks' && activeAsk && (
        <div className="ev2-split">
          <div className="ev2-list-rail">
            {asks.map((q, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`ev2-list-row ${idx === selectedIdx ? 'is-active' : ''}`}
              >
                <div className="ev2-list-row-title">
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{q.angle}</span>
                </div>
                <span className="ev2-list-row-sub">Scene {q.scene_id}</span>
              </button>
            ))}
          </div>

          <section className="ev2-card" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span className="ev2-pill is-accent ev2-mono">{activeAsk.scene_id}</span>
                {activeAsk.pyq_years?.map((yr) => (
                  <span key={yr} className="ev2-pill ev2-mono">PYQ {yr}</span>
                ))}
              </div>
              {activeAsk.scene_id && (
                <button
                  type="button"
                  className="ev2-secondary-btn"
                  style={{ height: 30, fontSize: 12.5 }}
                  onClick={() => onJumpToScene(activeAsk.scene_id)}
                >
                  <span>Open {activeAsk.scene_id}</span>
                  <ArrowRight size={13} />
                </button>
              )}
            </div>

            <h2 style={{ fontSize: 20, fontWeight: 600 }}>{activeAsk.angle}</h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="ev2-cell-label">Value Points to Hit</div>
              {(activeAsk.value_points_to_hit || []).map((vp, i) => (
                <div key={i} className="ev2-well" style={{ display: 'flex', gap: 10, padding: '12px 14px' }}>
                  <CheckCircle2 size={15} style={{ color: 'var(--positive)', flexShrink: 0, marginTop: 2 }} />
                  <span style={{ fontSize: 14, lineHeight: 1.55 }}>{vp}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* 1B. TONE & MOOD (POETRY 3.2) */}
      {tab === 'tone' && activeTone && (
        <div className="ev2-split">
          <div className="ev2-list-rail">
            {tones.map((t, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`ev2-list-row ${idx === selectedIdx ? 'is-active' : ''}`}
              >
                <div className="ev2-list-row-title">
                  <span style={{ textTransform: 'capitalize' }}>{t.tone_or_mood}</span>
                </div>
                <span className="ev2-list-row-sub">{t.scene_id}</span>
              </button>
            ))}
          </div>

          <section className="ev2-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="ev2-pill is-accent ev2-mono">{activeTone.scene_id}</span>
              {activeTone.scene_id && (
                <button
                  type="button"
                  className="ev2-secondary-btn"
                  style={{ height: 30, fontSize: 12.5 }}
                  onClick={() => onJumpToScene(activeTone.scene_id)}
                >
                  <span>Open {activeTone.scene_id}</span>
                  <ArrowRight size={13} />
                </button>
              )}
            </div>
            <h2 style={{ fontSize: 21, fontWeight: 600, textTransform: 'capitalize' }}>{activeTone.tone_or_mood}</h2>
            <blockquote className="ev2-quote-block">“{activeTone.ncert_quote}”</blockquote>
            <div className="ev2-well" style={{ borderColor: 'var(--accent-line)' }}>
              <div className="ev2-cell-label" style={{ color: 'var(--accent)', marginBottom: 6 }}>Why Examiners Test This</div>
              <ProsePoints text={activeTone.why_examiners_test_it} style={{ fontSize: 14.5 }} />
            </div>
          </section>
        </div>
      )}

      {/* 2. SILLY MISTAKES TO AVOID */}
      {tab === 'traps' && activeTrap && (
        <div className="ev2-split">
          <div className="ev2-list-rail">
            {traps.map((t, idx) => (
              <button
                key={t.trap_id}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`ev2-list-row ${idx === selectedIdx ? 'is-active' : ''}`}
              >
                <div className="ev2-list-row-title">
                  <span>Trap {t.trap_id}</span>
                </div>
                <span className="ev2-list-row-sub">{t.dont_write}</span>
              </button>
            ))}
          </div>

          <section className="ev2-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <span className="ev2-pill is-negative ev2-mono" style={{ width: 'fit-content' }}>{activeTrap.trap_id}</span>
            <div className="ev2-well" style={{ background: 'var(--negative-bg)', borderColor: 'transparent' }}>
              <div className="ev2-cell-label" style={{ color: 'var(--negative)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                <AlertTriangle size={14} />
                <span>Don't Write</span>
              </div>
              <p style={{ fontSize: 15, fontWeight: 500, lineHeight: 1.6 }}>{activeTrap.dont_write}</p>
            </div>
            <div className="ev2-well" style={{ background: 'var(--positive-bg)', borderColor: 'transparent' }}>
              <div className="ev2-cell-label" style={{ color: 'var(--positive)', marginBottom: 6 }}>Write Instead</div>
              <p style={{ fontSize: 14.5, fontWeight: 500, lineHeight: 1.6 }}>{activeTrap.write_instead}</p>
            </div>
          </section>
        </div>
      )}

      {/* 3. 2M & 5M ANSWER KITS */}
      {tab === 'formulas' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ display: 'flex', gap: 6 }}>
              {data.shortAnswer2m && (
                <button
                  type="button"
                  onClick={() => { setFormulaMark('2m'); setHideAnswer(false); }}
                  className={`ev2-layer-pill ${formulaMark === '2m' ? 'is-active' : ''}`}
                >
                  2-Mark Short Answer ({data.shortAnswer2m.word_limit})
                </button>
              )}
              {data.longAnswer5m && (
                <button
                  type="button"
                  onClick={() => { setFormulaMark('5m'); setHideAnswer(false); }}
                  className={`ev2-layer-pill ${formulaMark === '5m' ? 'is-active' : ''}`}
                >
                  5-Mark Long Answer ({data.longAnswer5m.word_limit})
                </button>
              )}
            </div>

            <button
              type="button"
              className={`ev2-ctrl-btn ${hideAnswer ? 'is-active' : ''}`}
              onClick={() => setHideAnswer((h) => !h)}
            >
              {hideAnswer ? <Eye size={14} /> : <EyeOff size={14} />}
              <span>{hideAnswer ? 'Reveal Model Answer' : 'Hide Model to Practice'}</span>
            </button>
          </div>

          {formulaMark === '2m' && data.shortAnswer2m && (
            <section className="ev2-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="ev2-well">
                <div className="ev2-cell-label" style={{ marginBottom: 4 }}>2-Mark Rule</div>
                <p style={{ fontSize: 15, fontWeight: 500 }}>{data.shortAnswer2m.rule}</p>
              </div>
              <div>
                <div className="ev2-cell-label" style={{ marginBottom: 4 }}>Sample Question</div>
                <p style={{ fontSize: 15.5, fontWeight: 600 }}>{data.shortAnswer2m.sample_question}</p>
              </div>
              <div className="ev2-well" style={{ borderColor: 'var(--accent-line)' }}>
                <div className="ev2-cell-label" style={{ color: 'var(--accent)', marginBottom: 6 }}>Model Answer</div>
                <ProsePoints
                  text={data.shortAnswer2m.model_answer}
                  className={hideAnswer ? 'ev2-blurred' : ''}
                  style={{ fontSize: 14.5 }}
                />
              </div>
              {data.shortAnswer2m.points_scored?.map((p, i) => (
                <div key={i} className="ev2-well" style={{ fontSize: 13.5, padding: '10px 14px' }}>{p}</div>
              ))}
            </section>
          )}

          {formulaMark === '5m' && data.longAnswer5m && (
            <section className="ev2-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="ev2-well">
                <div className="ev2-cell-label" style={{ marginBottom: 4 }}>5-Mark Formula</div>
                <p style={{ fontSize: 15, fontWeight: 500 }}>{data.longAnswer5m.formula}</p>
              </div>
              <div>
                <div className="ev2-cell-label" style={{ marginBottom: 4 }}>Sample Question</div>
                <p style={{ fontSize: 15.5, fontWeight: 600 }}>{data.longAnswer5m.sample_question}</p>
              </div>
              {data.longAnswer5m.power_words_used?.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: 'var(--faint)' }}>Power words:</span>
                  {data.longAnswer5m.power_words_used.map((pw) => (
                    <span key={pw} className="ev2-pill is-accent">{pw}</span>
                  ))}
                </div>
              )}
              <div className="ev2-well" style={{ borderColor: 'var(--accent-line)' }}>
                <div className="ev2-cell-label" style={{ color: 'var(--accent)', marginBottom: 6 }}>5/5 Model Answer</div>
                <ProsePoints
                  text={data.longAnswer5m.model_answer}
                  className={hideAnswer ? 'ev2-blurred' : ''}
                  style={{ fontSize: 14.5 }}
                />
              </div>
              {data.longAnswer5m.why_it_scores_5_of_5?.map((p, i) => (
                <div key={i} className="ev2-well" style={{ fontSize: 13.5, padding: '10px 14px' }}>{p}</div>
              ))}
            </section>
          )}
        </div>
      )}

      {/* 4. CREATIVE FORMATS */}
      {tab === 'formats' && activeFormat && (
        <div className="ev2-split">
          <div className="ev2-list-rail">
            {formats.map((f, idx) => (
              <button
                key={f.format}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`ev2-list-row ${idx === selectedIdx ? 'is-active' : ''}`}
              >
                <div className="ev2-list-row-title">
                  <span style={{ textTransform: 'capitalize' }}>{f.format.replace(/_/g, ' ')}</span>
                </div>
              </button>
            ))}
          </div>

          <section className="ev2-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h2 style={{ fontSize: 21, fontWeight: 600, textTransform: 'capitalize' }}>
              {activeFormat.format.replace(/_/g, ' ')}
            </h2>
            <div className="ev2-well">
              <div className="ev2-cell-label" style={{ marginBottom: 8 }}>Must Include</div>
              <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>
                {(activeFormat.must_include || []).map((el, i) => (
                  <li key={i} style={{ fontSize: 14 }}>{el}</li>
                ))}
              </ul>
            </div>
            <div className="ev2-well" style={{ borderColor: 'var(--accent-line)', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div>
                <div className="ev2-cell-label" style={{ color: 'var(--accent)', marginBottom: 4 }}>Opening Line</div>
                <p className="ev2-serif" style={{ fontSize: 14.5 }}>{activeFormat.opening_line}</p>
              </div>
              <div style={{ borderTop: '1px solid var(--rule)', paddingTop: 10 }}>
                <div className="ev2-cell-label" style={{ color: 'var(--accent)', marginBottom: 4 }}>Closing Line</div>
                <p className="ev2-serif" style={{ fontSize: 14.5 }}>{activeFormat.closing_line}</p>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* 5. CROSS-CHAPTER */}
      {tab === 'cross' && activeCross && (
        <div className="ev2-split">
          <div className="ev2-list-rail">
            {cross.map((c, idx) => (
              <button
                key={c.paired_chapter}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`ev2-list-row ${idx === selectedIdx ? 'is-active' : ''}`}
              >
                <div className="ev2-list-row-title">
                  <span>vs. {c.paired_chapter}</span>
                </div>
                <span className="ev2-list-row-sub">{c.paired_book} · {c.connection}</span>
              </button>
            ))}
          </div>

          <section className="ev2-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <span className="ev2-pill is-accent" style={{ width: 'fit-content' }}>{activeCross.paired_book} Pairing</span>
            <h2 style={{ fontSize: 20, fontWeight: 600 }}>{activeCross.connection}</h2>
            <div className="ev2-well">
              <div className="ev2-cell-label" style={{ marginBottom: 4 }}>Likely Question</div>
              <p style={{ fontSize: 14.5, fontWeight: 500 }}>{activeCross.likely_question}</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {(activeCross.glance_table || []).map((row, i) => (
                <div key={i} className="ev2-well ev2-glance-row">
                  <strong style={{ fontSize: 12.5, color: 'var(--accent)' }}>{row.point}</strong>
                  <span style={{ fontSize: 13.5 }}>{row.this_chapter}</span>
                  <span style={{ fontSize: 13.5, color: 'var(--muted)' }}>{row.paired_chapter}</span>
                </div>
              ))}
            </div>
            <div className="ev2-well" style={{ borderColor: 'var(--accent-line)' }}>
              <div className="ev2-cell-label" style={{ color: 'var(--accent)', marginBottom: 4 }}>Killer Closing Line</div>
              <p className="ev2-serif" style={{ fontSize: 14.5 }}>{activeCross.killer_closing_line}</p>
            </div>
          </section>
        </div>
      )}

      {/* 6. HIDDEN INSIGHTS */}
      {tab === 'insights' && activeInsight && (
        <div className="ev2-split">
          <div className="ev2-list-rail">
            {insights.map((ins, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`ev2-list-row ${idx === selectedIdx ? 'is-active' : ''}`}
              >
                <div className="ev2-list-row-title">
                  <span>{ins.insight_title}</span>
                </div>
                <span className="ev2-list-row-sub">Scene {ins.scene_id}</span>
              </button>
            ))}
          </div>

          <section className="ev2-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="ev2-pill is-accent ev2-mono">Scene {activeInsight.scene_id}</span>
              {activeInsight.scene_id && (
                <button
                  type="button"
                  className="ev2-secondary-btn"
                  style={{ height: 30, fontSize: 12.5 }}
                  onClick={() => onJumpToScene(activeInsight.scene_id)}
                >
                  <span>Open {activeInsight.scene_id}</span>
                  <ArrowRight size={13} />
                </button>
              )}
            </div>
            <h2 style={{ fontSize: 21, fontWeight: 600 }}>{activeInsight.insight_title}</h2>
            <div className="ev2-well" style={{ borderColor: 'var(--accent-line)' }}>
              <div className="ev2-cell-label" style={{ color: 'var(--accent)', marginBottom: 6 }}>Why Examiners Love It</div>
              <ProsePoints text={activeInsight.why_examiners_love_it} style={{ fontSize: 15 }} />
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

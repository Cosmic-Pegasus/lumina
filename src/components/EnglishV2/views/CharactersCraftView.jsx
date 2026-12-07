import React, { useState, useEffect } from 'react';
import { Copy, Check, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { isLensAtLeast } from '../normalizeEnglishV2';
import ProsePoints from '../components/ProsePoints';

export default function CharactersCraftView({
  data,
  lens,
  initialSubTab = 'characters',
  initialItemIndex = 0,
  initialWordsTab = 'power',
  onJumpToScene,
}) {
  const [subTab, setSubTab] = useState(initialSubTab); // 'characters' | 'devices' | 'words'
  const [selectedCharIdx, setSelectedCharIdx] = useState(initialItemIndex);
  const [selectedCraftIdx, setSelectedCraftIdx] = useState(initialItemIndex);
  const [wordsTab, setWordsTab] = useState(initialWordsTab); // 'power' | 'easy'
  const [recallMode, setRecallMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState({});
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    if (initialSubTab === 'characters') setSelectedCharIdx(initialItemIndex);
    if (initialSubTab === 'devices') setSelectedCraftIdx(initialItemIndex);
  }, [initialSubTab, initialItemIndex]);

  useEffect(() => {
    setWordsTab(initialWordsTab);
  }, [initialWordsTab]);

  const characters = data.characterMarksCards || [];
  const devices = data.devicesAndSymbols || [];
  const powerWords = data.powerWords || [];
  const easyWords = data.allEasyWords || [];

  const handleCopy = (text, id) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const toggleReveal = (id) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const activeChar = characters[Math.min(selectedCharIdx, Math.max(0, characters.length - 1))];
  const activeCraft = devices[Math.min(selectedCraftIdx, Math.max(0, devices.length - 1))];
  const simpleCharSummary = activeChar ? data.whosWhoById?.[activeChar.figure_id]?.in_one_line : '';

  return (
    <div>
      <div className="ev2-page-head">
        <div>
          <h1 className="ev2-h1">Characters, Craft & Words</h1>
        </div>
      </div>

      <div className="ev2-tabs-row" role="tablist">
        {[
          { id: 'characters', label: 'Characters', count: characters.length },
          { id: 'devices', label: 'Devices & Symbols', count: devices.length },
          { id: 'words', label: 'Power Words & Vocabulary', count: powerWords.length + easyWords.length },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={subTab === tab.id}
            onClick={() => setSubTab(tab.id)}
            className={`ev2-tab ${subTab === tab.id ? 'is-active' : ''}`}
          >
            <span>{tab.label}</span>
            <span className="ev2-tab-count">{tab.count}</span>
          </button>
        ))}
      </div>

      {/* 1. CHARACTERS */}
      {subTab === 'characters' && activeChar && (
        <div className="ev2-split">
          <div className="ev2-list-rail">
            {characters.map((c, idx) => (
              <button
                key={c.figure_id}
                type="button"
                onClick={() => setSelectedCharIdx(idx)}
                className={`ev2-list-row ${idx === selectedCharIdx ? 'is-active' : ''}`}
              >
                <div className="ev2-list-row-title">
                  <span>{c.name}</span>
                  <span className="ev2-mono" style={{ fontSize: 11, color: 'var(--accent)' }}>{c.figure_id}</span>
                </div>
                <span className="ev2-list-row-sub">{c.role}</span>
              </button>
            ))}
          </div>

          <section className="ev2-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <span className="ev2-pill is-accent ev2-mono">{activeChar.figure_id}</span>
                <span className="ev2-pill">{activeChar.role}</span>
              </div>
              <h2 style={{ fontSize: 22, fontWeight: 600, marginTop: 6 }}>{activeChar.name}</h2>
              {simpleCharSummary && (
                <p style={{ fontSize: 14, color: 'var(--muted)', marginTop: 4, lineHeight: 1.55 }}>{simpleCharSummary}</p>
              )}
            </div>

            {isLensAtLeast(lens, 'moderate') && activeChar.exam_points?.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="ev2-cell-label">Board Exam Value Points</div>
                {activeChar.exam_points.map((pt, idx) => (
                  <div key={idx} className="ev2-well" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <strong style={{ fontSize: 14.5, color: 'var(--accent)' }}>{pt.trait}</strong>
                    <blockquote className="ev2-quote-block" style={{ fontSize: 14 }}>“{pt.ncert_quote}”</blockquote>
                    <ProsePoints text={pt.what_to_write} style={{ fontSize: 13.5 }} />
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* 2. DEVICES & SYMBOLS */}
      {subTab === 'devices' && activeCraft && (
        <div className="ev2-split">
          <div className="ev2-list-rail">
            {devices.map((d, idx) => (
              <button
                key={d.craft_id}
                type="button"
                onClick={() => setSelectedCraftIdx(idx)}
                className={`ev2-list-row ${idx === selectedCraftIdx ? 'is-active' : ''}`}
              >
                <div className="ev2-list-row-title">
                  <span>{d.name}</span>
                  <span className="ev2-mono" style={{ fontSize: 11, color: 'var(--accent)' }}>{d.craft_id}</span>
                </div>
                <span className="ev2-list-row-sub">
                  {d.kind === 'symbol' ? 'Symbol' : 'Device'} · Scene {d.scene_id} · {d.priority}
                </span>
              </button>
            ))}
          </div>

          <section className="ev2-card" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span className="ev2-pill is-accent ev2-mono">{activeCraft.craft_id}</span>
                <span className="ev2-pill" style={{ textTransform: 'capitalize' }}>{activeCraft.kind}</span>
                {activeCraft.line_range && <span className="ev2-pill ev2-mono">{activeCraft.line_range}</span>}
                {activeCraft.priority && (
                  <span className={`ev2-pill ${activeCraft.priority === 'VERY_HIGH' ? 'is-warning' : ''}`}>
                    {activeCraft.priority}
                  </span>
                )}
              </div>

              {activeCraft.scene_id && (
                <button
                  type="button"
                  onClick={() => onJumpToScene(activeCraft.scene_id)}
                  className="ev2-secondary-btn"
                  style={{ height: 30, fontSize: 12.5 }}
                >
                  <span>Jump to {activeCraft.scene_id}</span>
                  <ArrowRight size={13} />
                </button>
              )}
            </div>

            <h2 style={{ fontSize: 22, fontWeight: 600 }}>{activeCraft.name}</h2>

            <blockquote className="ev2-quote-block">“{activeCraft.ncert_quote}”</blockquote>

            <div className="ev2-well">
              <div className="ev2-cell-label" style={{ marginBottom: 6 }}>What It Means</div>
              <ProsePoints text={activeCraft.simple_meaning} style={{ fontSize: 14.5 }} />
            </div>

            {activeCraft.copy_paste_exam_line && (
              <div className="ev2-well" style={{ borderColor: 'var(--accent-line)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="ev2-cell-label" style={{ color: 'var(--accent)' }}>Copy-Paste Exam Line</span>
                  <button
                    type="button"
                    className="ev2-ctrl-btn"
                    style={{ height: 26, fontSize: 11.5 }}
                    onClick={() => handleCopy(activeCraft.copy_paste_exam_line, activeCraft.craft_id)}
                  >
                    {copiedId === activeCraft.craft_id ? <Check size={12} /> : <Copy size={12} />}
                    <span>{copiedId === activeCraft.craft_id ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <p style={{ fontSize: 14, lineHeight: 1.6 }}>{activeCraft.copy_paste_exam_line}</p>
              </div>
            )}
          </section>
        </div>
      )}

      {/* 3. POWER WORDS & EASY VOCABULARY */}
      {subTab === 'words' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setWordsTab('power')}
                className={`ev2-layer-pill ${wordsTab === 'power' ? 'is-active' : ''}`}
              >
                Power Words ({powerWords.length})
              </button>
              <button
                type="button"
                onClick={() => setWordsTab('easy')}
                className={`ev2-layer-pill ${wordsTab === 'easy' ? 'is-active' : ''}`}
              >
                Scene Vocabulary ({easyWords.length})
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setRecallMode((r) => !r);
                setRevealedIds({});
              }}
              className={`ev2-ctrl-btn ${recallMode ? 'is-active' : ''}`}
            >
              {recallMode ? <EyeOff size={14} /> : <Eye size={14} />}
              <span>{recallMode ? 'Recall Mode On (Tap cards)' : 'Self-Test Recall Mode'}</span>
            </button>
          </div>

          {wordsTab === 'power' ? (
            <div className="ev2-lex-grid">
              {powerWords.map((item, idx) => {
                const id = `pw-${idx}`;
                const hidden = recallMode && !revealedIds[id];
                return (
                  <div
                    key={id}
                    className="ev2-lex-card"
                    onClick={() => recallMode && toggleReveal(id)}
                    style={{ cursor: recallMode ? 'pointer' : 'default' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h3 style={{ fontSize: 16, fontWeight: 600, textTransform: 'capitalize' }}>{item.word}</h3>
                      <span className="ev2-pill">Level 3</span>
                    </div>
                    <div className={hidden ? 'ev2-blurred' : ''} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <p style={{ fontSize: 14 }}>{item.plain_meaning}</p>
                      <p className="ev2-serif" style={{ fontSize: 13, color: 'var(--accent)', fontStyle: 'italic' }}>
                        “{item.example_line}”
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="ev2-lex-grid">
              {easyWords.map((item, idx) => {
                const id = `ew-${idx}`;
                const hidden = recallMode && !revealedIds[id];
                return (
                  <div
                    key={id}
                    className="ev2-lex-card"
                    onClick={() => recallMode && toggleReveal(id)}
                    style={{ cursor: recallMode ? 'pointer' : 'default' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h3 style={{ fontSize: 16, fontWeight: 600 }}>{item.word}</h3>
                      <span className="ev2-pill ev2-mono">{item.scene_id}</span>
                    </div>
                    <div className={hidden ? 'ev2-blurred' : ''}>
                      <p style={{ fontSize: 14 }}>{item.meaning}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

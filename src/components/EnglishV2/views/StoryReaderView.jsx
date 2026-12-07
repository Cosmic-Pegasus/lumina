import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Circle,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Sparkles,
  BookOpen,
  Compass,
} from 'lucide-react';
import { isLensAtLeast } from '../normalizeEnglishV2';
import ProsePoints from '../components/ProsePoints';
import PoetryVerse from '../components/PoetryVerse';

export default function StoryReaderView({
  data,
  lens,
  activeSceneIndex,
  onSelectScene,
  completedScenes,
  onToggleComplete,
  onPeekCraft,
}) {
  const scenes = data.walkthrough || [];
  const safeIdx = Math.min(Math.max(0, activeSceneIndex), Math.max(0, scenes.length - 1));
  const scene = scenes[safeIdx];

  const [activeLayer, setActiveLayer] = useState('words'); // 'words' | 'dontmiss' | 'craft' | 'insights'
  const [showFullPoem, setShowFullPoem] = useState(false);

  const sceneCraft = (scene && data.craftByScene?.[scene.scene_id]) || [];
  const sceneInsights = (scene && data.insightsByScene?.[scene.scene_id]) || [];

  useEffect(() => {
    if (!isLensAtLeast(lens, 'topper') && activeLayer === 'insights') {
      setActiveLayer('words');
    }
    if (!isLensAtLeast(lens, 'moderate') && activeLayer === 'craft') {
      setActiveLayer('words');
    }
  }, [lens, activeLayer]);

  if (!scene) {
    return (
      <div className="ev2-card">
        <p style={{ color: 'var(--muted)' }}>No scenes available.</p>
      </div>
    );
  }

  const isCompleted = completedScenes.includes(scene.scene_id);
  const easyWords = scene.words_made_easy || [];

  const layers = [
    { id: 'words', label: `Words Made Easy (${easyWords.length})`, icon: BookOpen },
    { id: 'dontmiss', label: "Don't Miss This", icon: AlertTriangle },
    ...(isLensAtLeast(lens, 'moderate') && sceneCraft.length > 0
      ? [{ id: 'craft', label: `Craft in Scene (${sceneCraft.length})`, icon: Compass }]
      : []),
    ...(isLensAtLeast(lens, 'topper') && sceneInsights.length > 0
      ? [{ id: 'insights', label: `Topper Insights (${sceneInsights.length})`, icon: Sparkles }]
      : []),
  ];

  const prevScene = safeIdx > 0 ? scenes[safeIdx - 1] : null;
  const nextScene = safeIdx < scenes.length - 1 ? scenes[safeIdx + 1] : null;

  return (
    <div>
      {/* 8-Stop Track (S1..S8) */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
          <span className="ev2-mono" style={{ fontSize: 12, color: 'var(--muted)' }}>
            {completedScenes.length} / {scenes.length} understood
          </span>
          {data.poetryText?.applicable && (
            <button
              type="button"
              className="ev2-text-action"
              onClick={() => setShowFullPoem((v) => !v)}
            >
              {showFullPoem ? 'Back to Block' : `Read Full Poem (${data.poetryText.total_lines || data.poetryText.lines?.length} Lines)`}
            </button>
          )}
        </div>

        <nav className="ev2-track" aria-label="Story scene progression">
          {scenes.map((s, idx) => {
            const active = idx === safeIdx;
            const done = completedScenes.includes(s.scene_id);
            const hasCraft = (data.craftByScene?.[s.scene_id]?.length || 0) > 0;
            return (
              <button
                key={s.scene_id}
                type="button"
                onClick={() => onSelectScene(idx)}
                className={`ev2-stop ${active ? 'is-active' : ''}`}
                title={`${s.scene_id}: ${s.title}`}
              >
                <span className="ev2-stop-code">{s.scene_id}</span>
                <span className="ev2-stop-marks">
                  {hasCraft && <span className="ev2-hotspot-dot" title="Contains key craft" />}
                  {done && (
                    <span className="ev2-done-dot" title="Understood">
                      <CheckCircle2 size={13} />
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Focused Single-Scene Card or Full Poem */}
      {showFullPoem && data.poetryText?.applicable ? (
        <PoetryVerse poetryText={data.poetryText} walkthrough={scenes} showFilters />
      ) : (
      <article className="ev2-story-sheet">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span className="ev2-pill is-accent ev2-mono">
              {data.isPoem ? 'Block' : 'Scene'} {scene.scene_id} of S{scenes.length}
            </span>
            {scene.line_range && (
              <span className="ev2-pill ev2-mono">{scene.line_range}</span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onToggleComplete(scene.scene_id)}
            className={`ev2-ctrl-btn ${isCompleted ? 'is-active' : ''}`}
          >
            {isCompleted ? <CheckCircle2 size={14} style={{ color: 'var(--positive)' }} /> : <Circle size={14} />}
            <span>{isCompleted ? 'Understood' : 'Mark Understood'}</span>
          </button>
        </div>

        <h1 className="ev2-h1" style={{ fontSize: 23 }}>{scene.title}</h1>

        {data.poetryText?.applicable && scene.line_range ? (
          <PoetryVerse
            poetryText={data.poetryText}
            lineRange={scene.line_range}
            highlightQuote={scene.key_ncert_quote}
            compact
          />
        ) : (
          <blockquote className="ev2-quote-block">“{scene.key_ncert_quote}”</blockquote>
        )}

        <div>
          <div className="ev2-cell-label" style={{ marginBottom: 8 }}>
            {data.isPoem ? 'Simple Meaning' : 'Story in Simple English'}
          </div>
          <ProsePoints text={scene.story_in_simple_english} className="ev2-plain-meaning" />
        </div>

        {/* Progressive Layers (1 open at a time) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="ev2-layer-tabs" role="tablist" aria-label="Scene study layers">
            {layers.map((layer) => {
              const Icon = layer.icon;
              const isSelected = activeLayer === layer.id;
              return (
                <button
                  key={layer.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveLayer(layer.id)}
                  className={`ev2-layer-pill ${isSelected ? 'is-active' : ''}`}
                >
                  <Icon size={14} />
                  <span>{layer.label}</span>
                </button>
              );
            })}
          </div>

          {activeLayer === 'words' && (
            <div className="ev2-well" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10 }}>
              {easyWords.length === 0 ? (
                <p style={{ color: 'var(--muted)', fontSize: 13.5 }}>No tricky words flagged in this scene.</p>
              ) : (
                easyWords.map((w, idx) => (
                  <div key={idx} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 12px' }}>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--accent)' }}>{w.word}</div>
                    <div style={{ fontSize: 13, color: 'var(--ink)', marginTop: 3, lineHeight: 1.45 }}>{w.meaning}</div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeLayer === 'dontmiss' && (
            <div className="ev2-well" style={{ borderColor: 'var(--accent-line)' }}>
              <div className="ev2-cell-label" style={{ color: 'var(--accent)', marginBottom: 6 }}>
                Don't Miss This Detail
              </div>
              <ProsePoints text={scene.dont_miss_this} style={{ fontSize: 14.5 }} />
            </div>
          )}

          {activeLayer === 'craft' && (
            <div className="ev2-well" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {sceneCraft.map((item) => (
                <button
                  key={item.craft_id}
                  type="button"
                  onClick={() => onPeekCraft({ item })}
                  className="ev2-secondary-btn"
                  style={{ height: 32, fontSize: 12.5 }}
                >
                  <span style={{ color: 'var(--accent)' }}>{item.craft_id}</span>
                  <span>{item.name}</span>
                </button>
              ))}
            </div>
          )}

          {activeLayer === 'insights' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {sceneInsights.map((ins, i) => (
                <div key={i} className="ev2-well" style={{ borderColor: 'var(--accent-line)' }}>
                  <strong style={{ fontSize: 14.5, color: 'var(--accent)', display: 'block', marginBottom: 6 }}>{ins.insight_title}</strong>
                  <ProsePoints text={ins.why_examiners_love_it} style={{ fontSize: 14 }} />
                </div>
              ))}
            </div>
          )}
        </div>
      </article>
      )}

      <div className="ev2-story-pager">
        <button
          type="button"
          className="ev2-secondary-btn"
          disabled={!prevScene}
          onClick={() => prevScene && onSelectScene(safeIdx - 1)}
        >
          <ChevronLeft size={16} />
          <span>{prevScene ? `Prev (${prevScene.scene_id})` : 'Start'}</span>
        </button>

        <span className="ev2-mono" style={{ fontSize: 12, color: 'var(--faint)' }}>
          {safeIdx + 1} / {scenes.length}
        </span>

        <button
          type="button"
          className="ev2-secondary-btn"
          disabled={!nextScene}
          onClick={() => nextScene && onSelectScene(safeIdx + 1)}
        >
          <span>{nextScene ? `Next (${nextScene.scene_id})` : 'End'}</span>
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}

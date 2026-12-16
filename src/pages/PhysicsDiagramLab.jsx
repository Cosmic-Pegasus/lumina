import React, { useMemo, useState } from 'react';
import PhysicsDiagram from '../components/PhysicsV2/diagram/PhysicsDiagram';
import { listDiagramSpecs } from '../components/PhysicsV2/diagram/registry';
import { lintSpec } from '../components/PhysicsV2/diagram/engine';
import '../components/PhysicsV2/physicsV2.css';

/**
 * Dev-only gallery for computed physics diagrams: /dev/physics-diagrams
 * Step through each figure, flip Night/Paper, and see lint issues.
 */
function DiagramCard({ spec }) {
  const { issues, scene } = useMemo(() => lintSpec(spec), [spec]);
  const maxStep = scene.maxStep;
  const [step, setStep] = useState(null);

  return (
    <section style={{ marginBottom: 40 }} id={spec.id}>
      <header style={{ display: 'flex', gap: 12, alignItems: 'baseline', flexWrap: 'wrap', marginBottom: 8 }}>
        <code style={{ color: 'var(--lumina-svg-field)' }}>{spec.id}</code>
        <strong style={{ color: 'var(--lumina-svg-ink)' }}>{spec.title}</strong>
      </header>
      {maxStep > 0 && (
        <div style={{ display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>
          <button type="button" onClick={() => setStep(null)} style={btn(step == null)}>
            Full
          </button>
          {Array.from({ length: maxStep + 1 }, (_, i) => (
            <button type="button" key={i} onClick={() => setStep(i)} style={btn(step === i)}>
              Step {i}
            </button>
          ))}
        </div>
      )}
      <PhysicsDiagram spec={spec} step={step} />
      {issues.length > 0 && (
        <ul style={{ color: '#e0a050', fontSize: 12, marginTop: 8 }}>
          {issues.map((m) => (
            <li key={m}>⚠ {m}</li>
          ))}
        </ul>
      )}
    </section>
  );
}

const btn = (active) => ({
  padding: '3px 10px',
  borderRadius: 6,
  fontSize: 12,
  border: '1px solid var(--lumina-svg-border)',
  background: active ? 'var(--lumina-svg-field)' : 'transparent',
  color: active ? 'var(--lumina-svg-bg)' : 'var(--lumina-svg-ink)',
  cursor: 'pointer',
});

export default function PhysicsDiagramLab() {
  const [paper, setPaper] = useState(false);
  const specs = listDiagramSpecs();
  return (
    <div
      className={paper ? 'is-paper' : ''}
      style={{ minHeight: '100vh', background: paper ? '#efeae0' : '#121110', padding: '32px 20px' }}
    >
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h1 style={{ color: 'var(--lumina-svg-ink)', fontSize: 20, fontWeight: 600 }}>
            Physics diagram lab · {specs.length} specs
          </h1>
          <button type="button" onClick={() => setPaper((p) => !p)} style={btn(false)}>
            {paper ? 'Night' : 'Paper'} theme
          </button>
        </div>
        {specs.map((s) => (
          <DiagramCard key={s.id} spec={s} />
        ))}
      </div>
    </div>
  );
}

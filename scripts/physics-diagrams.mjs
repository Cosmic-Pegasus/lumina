#!/usr/bin/env node
/**
 * Physics diagram tool
 *
 *   node scripts/physics-diagrams.mjs lint              lint every spec (physics + layout checks)
 *   node scripts/physics-diagrams.mjs coverage          visual ids used in chapter JSON vs specs/files
 *   node scripts/physics-diagrams.mjs export [paper]    write static SVGs to scratch/diagram-export/
 *   node scripts/physics-diagrams.mjs fmt               reformat spec files compactly
 *
 * Specs live in src/data/Boards/Physics/diagrams/<chapter>/<ID>.json
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lintSpec, compile, toSVGString } from '../src/components/PhysicsV2/diagram/engine.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PHYS = path.join(ROOT, 'src/data/Boards/Physics');
const SPEC_DIR = path.join(PHYS, 'diagrams');
const SVG_DIR = path.join(PHYS, 'svgs');

function walk(dir, ext) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    if (d.isDirectory()) return walk(p, ext);
    return ext.some((e) => d.name.toLowerCase().endsWith(e)) ? [p] : [];
  });
}

function loadSpecs() {
  return walk(SPEC_DIR, ['.json']).map((file) => {
    try {
      return { file, spec: JSON.parse(fs.readFileSync(file, 'utf8')) };
    } catch (e) {
      return { file, error: e.message };
    }
  });
}

const rel = (p) => path.relative(ROOT, p).replace(/\\/g, '/');

function cmdLint() {
  let bad = 0;
  for (const { file, spec, error } of loadSpecs()) {
    if (error) {
      console.log(`✗ ${rel(file)}\n    invalid JSON: ${error}`);
      bad++;
      continue;
    }
    const base = path.basename(file, '.json');
    const issues = [];
    if (spec.id !== base) issues.push(`file name must equal id (${spec.id})`);
    issues.push(...lintSpec(spec).issues);
    if (issues.length) {
      bad++;
      console.log(`✗ ${spec.id}`);
      for (const i of issues) console.log(`    - ${i}`);
    } else {
      console.log(`✓ ${spec.id}`);
    }
  }
  process.exitCode = bad ? 1 : 0;
}

function collectRefs(node, out) {
  if (Array.isArray(node)) node.forEach((n) => collectRefs(n, out));
  else if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) {
      if (/visual_ref|step_visual_ref|visual_refs|svg_id/.test(k)) {
        (Array.isArray(v) ? v : [v]).forEach((id) => typeof id === 'string' && out.add(id));
      }
      if (k === 'diagram_refs' && Array.isArray(v)) v.forEach((d) => d?.id && out.add(d.id));
      collectRefs(v, out);
    }
  }
}

function cmdCoverage() {
  const specs = new Set(loadSpecs().filter((s) => s.spec).map((s) => s.spec.id.toUpperCase()));
  const files = new Set(walk(SVG_DIR, ['.svg', '.png', '.webp']).map((f) => path.basename(f).replace(/\.[^.]+$/, '').toUpperCase().replace(/_/g, '-')));
  for (const file of walk(PHYS, ['.json']).filter((f) => !f.startsWith(SPEC_DIR) && path.dirname(f) === PHYS)) {
    let data;
    try {
      data = JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch {
      continue;
    }
    const refs = new Set();
    collectRefs(data, refs);
    const diagramIds = [...refs].map((r) => r.split('@')[0]).filter((r) => /[-_](FIG|EX|WE|M)\d+/i.test(r));
    if (!diagramIds.length) continue;
    const uniq = [...new Set(diagramIds)].sort();
    const status = uniq.map((id) => {
      const key = id.toUpperCase().replace(/_/g, '-');
      return { id, how: specs.has(key) ? 'spec' : files.has(key) ? 'file' : 'MISSING' };
    });
    const missing = status.filter((s) => s.how === 'MISSING');
    console.log(`\n${rel(file)}  — ${uniq.length} ids, ${status.filter((s) => s.how === 'spec').length} spec, ${status.filter((s) => s.how === 'file').length} legacy file, ${missing.length} missing`);
    for (const s of status) console.log(`   ${s.how === 'spec' ? '✓' : s.how === 'file' ? '~' : '✗'} ${s.id}${s.how === 'file' ? '  (hand-drawn file)' : ''}`);
  }
}

function cmdExport(mode = 'dark') {
  const outDir = path.join(ROOT, 'scratch/diagram-export');
  fs.mkdirSync(outDir, { recursive: true });
  for (const { spec } of loadSpecs()) {
    if (!spec) continue;
    const scene = compile(spec);
    fs.writeFileSync(path.join(outDir, `${spec.id}.svg`), toSVGString(scene, { mode, title: spec.alt || spec.title }));
    for (let s = 0; s <= scene.maxStep && scene.maxStep > 0; s++) {
      fs.writeFileSync(path.join(outDir, `${spec.id}@${s}.svg`), toSVGString(scene, { mode, upto: s, title: spec.title }));
    }
    console.log(`→ ${spec.id}`);
  }
  console.log(`\nWrote to ${rel(outDir)}`);
}

/** JSON with short arrays/objects kept on one line, so specs stay readable. */
export function formatSpec(value, indent = '') {
  const inline = JSON.stringify(value);
  if (inline.length <= 96 - indent.length && !(value && typeof value === 'object' && !Array.isArray(value) && Array.isArray(value.elements))) {
    return inline.replace(/,"/g, ', "').replace(/":/g, '": ').replace(/,(?=[-\d["{])/g, ', ');
  }
  const next = `${indent}  `;
  if (Array.isArray(value)) return `[\n${value.map((v) => next + formatSpec(v, next)).join(',\n')}\n${indent}]`;
  if (value && typeof value === 'object') {
    return `{\n${Object.entries(value).map(([k, v]) => `${next}${JSON.stringify(k)}: ${formatSpec(v, next)}`).join(',\n')}\n${indent}}`;
  }
  return inline;
}

function cmdFmt() {
  for (const { file, spec } of loadSpecs()) {
    if (!spec) continue;
    fs.writeFileSync(file, `${formatSpec(spec)}\n`);
    console.log(`formatted ${rel(file)}`);
  }
}

const [cmd = 'lint', arg] = process.argv.slice(2);
({ lint: cmdLint, coverage: cmdCoverage, export: () => cmdExport(arg === 'paper' ? 'paper' : 'dark'), fmt: cmdFmt }[cmd] || (() => console.log('commands: lint | coverage | export [paper] | fmt')))();

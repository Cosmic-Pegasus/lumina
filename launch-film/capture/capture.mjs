// Records the real site as frame sequences. Everything runs K times slower while a screenshot is taken, so the site's own motion comes out smooth.
import { createRequire } from 'module'; import path from 'path'; import os from 'os'; import fs from 'fs';
const req = createRequire(path.join(os.homedir(), 'lemo-opuscar', 'package.json')); const { chromium } = req('playwright-core');
const K = 14, FPS = 30, base = 'http://localhost:5179', out = 'ui';
const b = await chromium.launch(); const index = {};
const slow = `(() => { const K=${K}; const p0=performance.now(), pn=performance.now.bind(performance); let on=false, at=0, base=0;
  const now=()=> on ? base+(pn()-at)/K : pn();
  window.__slow=()=>{ base=now(); at=pn(); on=true; };
  performance.now=now; const raf=requestAnimationFrame.bind(window); window.requestAnimationFrame=f=>raf(()=>f(now()));
  const st=setTimeout.bind(window); window.setTimeout=(f,d=0,...a)=>st(f,on?d*K:d,...a); if (${'START'}) window.__slow(); })()`;
async function open(o, atStart) {
  const c = await b.newContext(o), p = await c.newPage(), cdp = await c.newCDPSession(p);
  await p.addInitScript(slow.replace('START', atStart ? 'true' : 'false')); await cdp.send('Animation.enable');
  if (atStart) await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 / K });
  return { p, c, go: async () => { await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 / K }); await p.evaluate(() => window.__slow()); } };
}
async function film(p, name, secs) {   // one picture every 1/FPS s of the site's own time
  fs.rmSync(`${out}/${name}`, { recursive: true, force: true }); fs.mkdirSync(`${out}/${name}`, { recursive: true });
  const n = Math.round(secs * FPS), t0 = Date.now(); let late = 0;
  for (let i = 0; i < n; i++) {
    const due = t0 + (i / FPS) * 1000 * K, w = due - Date.now(); if (w > 0) await new Promise((r) => setTimeout(r, w)); else late = Math.max(late, -w);
    await p.screenshot({ path: `${out}/${name}/${String(i).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 90 });
  }
  index[name] = n; console.log(name, n, 'late', late);
}
const PC = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5 }, PH = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2.6, isMobile: true, hasTouch: true };
const want = process.argv.slice(2), use = (n) => !want.length || want.includes(n);
if (use('home')) { // the home page building itself on a PC
  const { p, c } = await open(PC, true); await p.goto(base, { waitUntil: 'commit' });
  await p.waitForSelector('.hm-title'); await film(p, 'home', 2.8); await c.close();
}
if (use('try')) { // a board question opened a line at a time
  const { p, c, go } = await open(PH, false); await p.goto(base, { waitUntil: 'networkidle' }); await p.waitForTimeout(2500);
  await p.evaluate(() => window.scrollTo(0, document.querySelector('.tl-sheet').getBoundingClientRect().top + scrollY - 150)); await p.waitForTimeout(700); await go();
  await film(p, 'try0', 0.1);
  await p.evaluate(() => document.querySelector('.tl-act .bt').click()); await film(p, 'try1', 0.7);
  await p.evaluate(() => document.querySelector('.tl-act .bt').click()); await film(p, 'try2', 0.7); await c.close();
}
if (use('sub')) { // the phone's subject bar: the line turns into each subject and the page takes its colour
  const { p, c, go } = await open(PH, false); await p.goto(base, { waitUntil: 'networkidle' }); await p.waitForTimeout(3000); await go(); await film(p, 'sub0', 0.1);
  for (const [i, s] of [[1, 'chemistry'], [2, 'mathematics'], [3, 'physical-education'], [4, 'english']]) {
    const k = ['english', 'physics', 'chemistry', 'mathematics', 'physical-education'].indexOf(s);
    await p.evaluate((k) => document.querySelectorAll('.sbar > *')[k].click(), k); await film(p, `sub${i}`, 0.85);
  }
  await c.close();
}
if (use('subpc')) { // the same change of subject on a PC
  const { p, c, go } = await open({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }, false); await p.goto(base, { waitUntil: 'networkidle' }); await p.waitForTimeout(3000); await go(); await film(p, 'pc0', 0.1);
  for (const [i, k] of [[1, 2], [2, 3], [3, 4], [4, 0]]) { await p.evaluate((n) => document.querySelectorAll('.st-words button')[n].click(), k); await film(p, `pc${i}`, 0.85); }
  await c.close();
}
if (use('word')) { // the lesson: question, working, the board's words
  const { p, c } = await open(PH, false); await p.goto(base + '/subjects/physics/chapters/electric-charges/notes', { waitUntil: 'networkidle' }); await p.waitForTimeout(2500);
  await p.locator('button:has-text("Start")').first().click(); await p.waitForTimeout(2000);
  fs.mkdirSync(`${out}/word`, { recursive: true });
  for (let i = 0; i < 12; i++) { await p.locator('.gd-go').first().click(); await p.waitForTimeout(3200); if (i >= 8) await p.screenshot({ path: `${out}/word/${i - 8}.jpg`, type: 'jpeg', quality: 92 }); }
  await c.close();
}
await b.close();
const f = `${out}/index.json`, old = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : {}; fs.writeFileSync(f, JSON.stringify({ ...old, ...index }));

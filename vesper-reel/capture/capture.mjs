// Photographs the real site (built, served on 127.0.0.1:5188) for the film: node capture/capture.mjs
import { createRequire } from 'module'; import os from 'os'; import path from 'path'; import fs from 'fs';
const { chromium } = createRequire(path.join(os.homedir(), 'lemo-opuscar', 'package.json'))('playwright-core');
const base = 'http://127.0.0.1:5188', out = 'ui', b = await chromium.launch(), box = {};
const PH = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, PC = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5 };
const S = ['english', 'physics', 'chemistry', 'mathematics', 'physical-education'];
for (const [k, o] of [['ph', PH], ['pc', PC]]) {
  const c = await b.newContext(o), p = await c.newPage();
  for (const s of S) { await p.goto(`${base}/subjects/${s}`); await p.waitForTimeout(3500); await p.screenshot({ path: `${out}/${k}-${s}.jpg`, type: 'jpeg', quality: 92 }); }
  await p.goto(base); await p.waitForTimeout(3500); await p.screenshot({ path: `${out}/${k}-home.jpg`, type: 'jpeg', quality: 92 });
  if (k === 'ph') {   // the board question, opened a line at a time
    const y = await p.evaluate(() => document.querySelector('.tl-sheet').getBoundingClientRect().top + scrollY - 150);
    for (let i = 0; i < 3; i++) {
      await p.evaluate((y) => window.scrollTo(0, y), y); await p.waitForTimeout(1500);
      await p.screenshot({ path: `${out}/try${i}.png` });
      box[`try${i}`] = await p.evaluate(() => { const r = (e) => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height].map((n) => +n.toFixed(1)); }; return { sheet: r(document.querySelector('.tl-sheet')), ask: r(document.querySelector('.tl-ask')), rows: [...document.querySelectorAll('.tl-sheet li')].map(r), why: [...document.querySelectorAll('.tl-why')].map(r), maths: [...document.querySelectorAll('.tl-maths')].map(r), act: r(document.querySelector('.tl-act .bt')) }; });
      if (i < 2) await p.evaluate(() => document.querySelector('.tl-act .bt').click());
    }
  }
  await c.close();
}
await b.close(); fs.writeFileSync(`${out}/box.json`, JSON.stringify(box)); console.log(JSON.stringify(box));

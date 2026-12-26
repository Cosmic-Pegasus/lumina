// node posts.mjs : draws the five posts and writes posts/1.png ... 5.png (1080 x 1350 each)
import { pathToFileURL } from 'url'; import fs from 'fs'; import os from 'os'; import path from 'path';
const LIB = process.env.LIB || path.join(os.homedir(), 'lemo-opuscar'); process.chdir(LIB);
const { openDemo, closeServer } = await import(pathToFileURL(path.join(LIB, 'core/render/page.mjs')).href);
const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), out = path.join(here, 'posts'); fs.mkdirSync(out, { recursive: true });
const { browser, page } = await openDemo(here, { w: 5400, h: 1350, q: 'posts=1' });
for (let i = 0; i < 5; i++) { const b = await page.evaluate(async (i) => { if (!i) window.render(0); const f = new FileReader(), b = await window.slice(i).convertToBlob({ type: 'image/png' }); return new Promise((r) => { f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(b); }); }, i); fs.writeFileSync(path.join(out, `${i + 1}.png`), Buffer.from(b, 'base64')); }
await browser.close(); closeServer();

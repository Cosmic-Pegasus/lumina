// The captions as a subtitle file, for Instagram's own upload box
import fs from 'fs'; import { LINES } from './src/timeline.js';
const f = (t) => { const m = Math.round(t * 1000); return `00:00:${String(Math.floor(m / 1000)).padStart(2, '0')},${String(m % 1000).padStart(3, '0')}`; };
fs.writeFileSync(new URL('./out/subtitles_hinglish.srt', import.meta.url), [...LINES.map(([, e, w]) => [w[0][1], e, w.filter((x) => x.length > 1).map((x) => x[0]).join(' ')]), [38.45, 41.0, 'vesper.co.in']].map(([a, b, t], i) => `${i + 1}\n${f(a)} --> ${f(b)}\n${t}\n`).join('\n'));

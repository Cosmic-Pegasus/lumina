/**
 * Reads how loud each chapter recording is, so the player can draw it (features/english/summary/StoryAudio.jsx).
 * Put the recording beside the lesson as <chapter>-audio.m4a or .mp3 and run `npm run voice`. It needs ffmpeg.
 * Writes <chapter>-audio.json next to it: { seconds, loud: 120 numbers from 0 to 99 }
 */
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

const RATE = 8000
const PARTS = 120
const files = fs.readdirSync('src/content', { recursive: true }).filter((f) => /-audio\.(m4a|mp3)$/.test(f)).map((f) => path.join('src/content', f))

for (const file of files) {
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-ac', '1', '-ar', String(RATE), '-f', 's16le', '-'], { maxBuffer: 1 << 30 })
  const count = raw.length >> 1
  const each = count / PARTS
  const levels = Array.from({ length: PARTS }, (_, i) => {
    const [from, to] = [Math.floor(i * each), Math.floor((i + 1) * each)]
    let sum = 0
    for (let k = from; k < to; k += 1) sum += raw.readInt16LE(k * 2) ** 2
    return Math.sqrt(sum / (to - from))
  })
  const sorted = [...levels].sort((a, b) => a - b)
  const [low, high] = [sorted[Math.floor(PARTS * 0.04)], sorted[Math.floor(PARTS * 0.96)]]
  const loud = levels.map((v) => Math.round(Math.min(1, Math.max(0, (v - low) / (high - low || 1))) * 99))
  fs.writeFileSync(file.replace(/\.\w+$/, '.json'), `${JSON.stringify({ seconds: Math.round((count / RATE) * 10) / 10, loud })}\n`)
  console.log(`${file}: ${Math.round(count / RATE)} seconds`)
}

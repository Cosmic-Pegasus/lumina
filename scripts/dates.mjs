/**
 * The first step of `npm run build`. Keeps src/data/dates.json, which says when each lesson was published and last changed.
 * A date moves only when the lesson's own words change. Commit the file with the lesson.
 */
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

const FILE = 'src/data/dates.json'
const ROOT = 'src/content'
const was = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {}
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date())
const read = (file) => (fs.existsSync(file) ? fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').trim() : '')

const now = {}
for (const subject of fs.readdirSync(ROOT).sort()) {
  for (const id of fs.readdirSync(path.join(ROOT, subject)).sort()) {
    const [lesson, ...rest] = ['lesson', 'practice', 'papers'].map((part) => read(path.join(ROOT, subject, id, `${part}.json`)))
    if (!lesson) continue
    const key = `${subject}/${id}`
    const mark = crypto.createHash('sha256').update([lesson, ...rest].join('\n')).digest('hex').slice(0, 12)
    const old = was[key]
    now[key] = old?.mark === mark ? old : { published: old?.published || today, updated: today, mark }
  }
}
const text = `${JSON.stringify(now, null, 2)}\n`
if (read(FILE) !== text.trim()) fs.writeFileSync(FILE, text)

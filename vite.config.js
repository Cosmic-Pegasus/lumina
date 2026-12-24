import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { SITE_URL } from './scripts/site-url.mjs'

const CONTENT = path.resolve('src/content').replace(/\\/g, '/')
const LIST = 'virtual:filled-content'

const filesIn = (dir) =>
  fs.readdirSync(dir, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => `${e.parentPath}/${e.name}`.replace(/\\/g, '/'))
const isBlank = (file) => {
  try {
    return !fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').trim()
  } catch {
    return true // moved, deleted or still being saved
  }
}

/**
 * Chapters wait in `src/content` as empty files. This reads an empty file as `null` instead of failing on it,
 * and gives the app the list of files that have something in them, so a chapter opens once its lesson is pasted in.
 */
function contentFiles() {
  const filled = () =>
    filesIn(CONTENT).filter((f) => f.endsWith('.json') && !isBlank(f)).map((f) => f.slice(CONTENT.length + 1)).sort()
  let known = ''
  return {
    name: 'content-files',
    enforce: 'pre',
    resolveId: (id) => (id === LIST ? `\0${LIST}` : null),
    load(id) {
      if (id === `\0${LIST}`) {
        known = JSON.stringify(filled())
        return `export default ${known}`
      }
      const file = id.split('?')[0]
      return file.startsWith(CONTENT) && file.endsWith('.json') && isBlank(file) ? 'null' : null
    },
    configureServer(server) {
      // While `npm run dev` is on, a file that is filled, emptied, added or removed updates the page by itself.
      // The short wait lets a paste of several files finish first.
      let timer
      const refresh = () => {
        if (JSON.stringify(filled()) === known) return
        const list = server.moduleGraph.getModuleById(`\0${LIST}`)
        if (list) server.moduleGraph.invalidateModule(list)
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.on('all', (_event, file) => {
        if (!file.replace(/\\/g, '/').startsWith(CONTENT) || !file.endsWith('.json')) return
        clearTimeout(timer)
        timer = setTimeout(refresh, 150)
      })
    },
  }
}

export default defineConfig({
  plugins: [contentFiles(), react()],
  define: { __SITE_URL__: JSON.stringify(SITE_URL) },
})

/**
 * The last step of `npm run build`. Writes every page of the site out as its own finished file, with its own title,
 * description and data, so search engines and slow phones get the words without running the app first.
 * Also writes the sitemap, robots.txt and the page for wrong addresses.
 */
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'
import { SITE_URL } from './site-url.mjs'

const out = path.resolve(process.argv[2] || 'dist')
// the few things pages ask the browser while they are drawn
globalThis.document = { compatMode: 'CSS1Compat', documentElement: { classList: { contains: () => false } } }
const temp = path.resolve('node_modules/.vesper-server')

await build({ logLevel: 'error', ssr: { noExternal: ['react-katex'] }, build: { ssr: 'src/entry-server.jsx', outDir: temp, emptyOutDir: true, copyPublicDir: false } })
const { allPaths, dataFor, filesFor, headFor, imageFor, render } = await import(pathToFileURL(path.join(temp, 'entry-server.js')))

const template = fs.readFileSync(path.join(out, 'index.html'), 'utf8')
const manifest = JSON.parse(fs.readFileSync(path.join(out, '.vite/manifest.json'), 'utf8'))
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** The styles and code a page needs, each after what it builds on. */
function assetsFor(files) {
  const css = new Set()
  const js = new Set()
  const seen = new Set()
  const walk = (key) => {
    const chunk = manifest[key]
    if (!chunk || seen.has(key)) return
    seen.add(key)
    chunk.imports?.forEach(walk)
    chunk.css?.forEach((f) => css.add(f))
    js.add(chunk.file)
  }
  files.forEach((f) => {
    if (!manifest[f]) throw new Error(`No built file for ${f}`)
    walk(f)
  })
  return [
    ...[...css].map((f) => `<link rel="stylesheet" crossorigin href="/${f}">`),
    ...[...js].map((f) => `<link rel="modulepreload" crossorigin href="/${f}">`),
  ].filter((tag) => !template.includes(tag.match(/href="([^"]+)"/)[1]))
}

// the page is written in the dark theme; a student who chose paper gets paper before anything is painted
const THEME = `<script>try{if(localStorage.getItem('lumina_ev2_theme')==='paper'){var paper=new MutationObserver(function(){document.querySelectorAll('#root .sk:not([data-mode=paper])').forEach(function(e){e.dataset.mode='paper';if(e.classList.contains('gd'))e.classList.add('is-paper')})});paper.observe(document.body,{childList:true,subtree:true});addEventListener('DOMContentLoaded',function(){paper.disconnect()})}}catch(e){}</script>`
// pages that open with a drawing or a small scene wait for the app, so they are not seen twice; if it never comes, they show
const SHOWN = ['lesson', 'notes', 'questions', 'passage']
const WAIT = '<style>#root[data-wait]{animation:wait-over 0s 4s both}@keyframes wait-over{from{visibility:hidden}to{visibility:visible}}</style><noscript><style>#root[data-wait]{animation:none}</style></noscript>'

// each formula also carries its source code, which nobody reads and search engines would take for text
const words = (html) => html.replace(/<annotation encoding="application\/x-tex">[\s\S]*?<\/annotation>/g, '')

function pageOf(route, body) {
  const head = headFor(route)
  const url = SITE_URL + head.path
  const data = dataFor(route, SITE_URL)
  const tags = [
    `<title>${esc(head.title)}</title>`,
    head.description && `<meta name="description" content="${esc(head.description)}">`,
    `<meta name="robots" content="${head.index ? 'index, follow, max-image-preview:large, max-snippet:-1' : 'noindex, follow'}">`,
    head.index && `<link rel="canonical" href="${url}">`,
    '<meta property="og:site_name" content="Vesper">',
    `<meta property="og:type" content="${head.kind === 'home' ? 'website' : 'article'}">`,
    '<meta property="og:locale" content="en_IN">',
    `<meta property="og:title" content="${esc(head.title.replace(' | Vesper', ''))}">`,
    head.description && `<meta property="og:description" content="${esc(head.description)}">`,
    head.index && `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${SITE_URL}${imageFor(route)}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="${head.lesson ? `${esc(head.name)}, on Vesper` : 'Vesper, for CBSE Class 12'}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    data && `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`,
    ...assetsFor(filesFor(route)),
  ].filter(Boolean).join('\n    ')
  return template
    .replace(/\s*<title>.*?<\/title>/, '')
    .replace(/\s*<meta name="description"[^>]*>/, '')
    .replace('</head>', () => `  ${tags}\n  </head>`)
    .replace('<div id="root"></div>', () => `${THEME}${SHOWN.includes(head.kind) ? '<div id="root">' : `${WAIT}<div id="root" data-wait>`}${words(body)}</div>`)
}

const write = (file, text) => {
  const to = path.join(out, file)
  fs.mkdirSync(path.dirname(to), { recursive: true })
  fs.writeFileSync(to, text)
}

const routes = allPaths()
const titles = new Map()
for (const route of routes) {
  const { title, description, index } = headFor(route)
  if (index) {
    if (!description) throw new Error(`${route} has no description`)
    if (titles.has(title)) throw new Error(`${route} and ${titles.get(title)} have the same title`)
    titles.set(title, route)
  }
  write(route === '/' ? 'index.html' : `${route.slice(1)}.html`, pageOf(route, await render(route)))
}
write('404.html', pageOf('/404', await render('/404')))

const listed = routes.filter((r) => headFor(r).index)
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${listed.map((r) => `  <url><loc>${SITE_URL}${r}</loc>${headFor(r).dates ? `<lastmod>${headFor(r).dates.updated}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`)
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`)
fs.rmSync(path.join(out, '.vite'), { recursive: true, force: true })
fs.rmSync(temp, { recursive: true, force: true })
console.log(`Wrote ${routes.length} pages, ${listed.length} of them in the sitemap, for ${SITE_URL}`)
process.exit(0)

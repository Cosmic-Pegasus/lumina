import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'katex/dist/katex.min.css'
import './index.css'
import App from './App.jsx'
import { keepBuilt } from './features/notes/built'
import { preload } from './routes'

const root = document.getElementById('root')
const { pathname } = window.location

/**
 * The page may already be on the screen, written into its file when the site was built. The app takes its place once
 * everything for it has arrived, so nothing blinks.
 */
async function start() {
  if (root.firstChild) {
    keepBuilt(root, pathname.replace(/(.)\/$/, '$1'))
    document.documentElement.classList.add('is-landed')
    if (window.location.hash) document.documentElement.classList.add('is-measured')
    await preload(pathname)
    root.removeAttribute('data-wait')
  }
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
start()

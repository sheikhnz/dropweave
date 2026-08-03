import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App.tsx'
import { ThemeProvider } from '@/providers/ThemeProvider'

/**
 * Fonts are bundled rather than pulled from a CDN. DropWeave is meant to work
 * with no network at all, so typography has to survive going offline.
 * The `wght` entry point carries the upright weight axis only, which is every
 * weight the type scale uses and nothing more.
 */
import '@fontsource-variable/inter/wght.css'
import '@fontsource-variable/jetbrains-mono/wght.css'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
)

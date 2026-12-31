import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
const at = (p: string) => fileURLToPath(new URL(p, import.meta.url)), BASE = '/frames/portal/'
/** The portal's own files, unchanged on disk: its router is kept in memory and its pictures are served from this folder. */
const inFrame: Plugin = { name: 'portal-in-frame', enforce: 'pre', transform(code, id) {
  const f = id.split('?')[0]
  if (!/\/src\/.*\.tsx?$/.test(f) || f.includes('node_modules')) return
  let c = code.replace(/(['"`])\/img\//g, `$1${BASE}img/`)
  if (f.endsWith('/src/main.tsx')) { if (!c.includes('BrowserRouter')) throw new Error('src/main.tsx has no BrowserRouter: update frames/portal/vite.config.ts'); c = c.replace(/\bBrowserRouter,\s*/, '').replace(/BrowserRouter/g, 'DocsRouter') + `\nimport { DocsRouter } from '../ds-docs/router'\n` }
  return { code: c, map: null }
} }
export default defineConfig({ root: at('.'), base: BASE, publicDir: at('../public'), plugins: [inFrame, react()], build: { outDir: process.env.OUT, emptyOutDir: true, chunkSizeWarningLimit: 9000, reportCompressedSize: false, rollupOptions: { input: { frame: at('frame.html'), app: at('app.html') } } } })

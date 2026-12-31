import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from 'tailwindcss'; import autoprefixer from 'autoprefixer';
import { fileURLToPath } from 'node:url';
const at = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const d = Object.fromEntries(['bg', 'panel', 'border', 'text', 'body', 'muted', 'accent'].map((k) => [`d-${k}`, `var(--d-${k})`]));
export default defineConfig({
  root: at('.'), base: '/', plugins: [react()],
  css: { postcss: { plugins: [tailwindcss({ content: [at('./*.{tsx,html}')], theme: { extend: { colors: d, fontFamily: { sans: ['Poppins', 'sans-serif'] } } } } as any), autoprefixer()] } },
  build: { outDir: at('../dist'), emptyOutDir: false },
});

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// The design system is used from source: `@/…` is packages/ds/src (its own imports), `@crm/…` is this app.
export default defineConfig({
  plugins: [react()],
  base: './',
  resolve: {
    alias: [
      { find: /^@crm\//, replacement: at('./src/') },
      { find: /^@ticlick\/ds\//, replacement: at('../../packages/ds/src/') },
      { find: /^@\//, replacement: at('../../packages/ds/src/') },
    ],
  },
  build: {
    chunkSizeWarningLimit: 1500,
    /* `-r2`: new names for every file, so browsers that cached an HTML fallback under an old chunk name (staging deploys, 13 Dec) fetch them again */
    rollupOptions: { output: { entryFileNames: 'assets/[name]-[hash]-r2.js', chunkFileNames: 'assets/[name]-[hash]-r2.js', assetFileNames: 'assets/[name]-[hash]-r2[extname]' } },
  },
});

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
const at = (p: string) => fileURLToPath(new URL(p, import.meta.url));
export default defineConfig({
  root: at('.'), base: '/frames/system/', plugins: [react()],
  define: { 'process.env.NODE_ENV': '"production"' },
  resolve: { alias: [{ find: /^@crm\//, replacement: at('../crm/src/') }, { find: /^@ticlick\/ds\//, replacement: at('../../packages/ds/src/') }, { find: /^@\//, replacement: at('../../packages/ds/src/') }] },
  build: { outDir: process.env.OUT, emptyOutDir: true, chunkSizeWarningLimit: 9000, reportCompressedSize: false, rollupOptions: { input: { frame: at('frame.html'), app: at('app.html') } } },
});

#!/usr/bin/env node
// Import rules of the monorepo (docs/ARCHITECTURE.md §3). Run: npm run boundaries
//   packages/ds        → never imports the app (@crm) or the sample data at runtime (only its stories may use @ticlick/mocks)
//   apps/crm/src/data  → never imports app/, features/ or shared/
//   apps/crm/src/shared→ never imports app/ or features/
//   features/<a>       → never imports features/<b> (shared code goes to shared/)
//   only apps/crm/src/data and app/storybook.tsx read @ticlick/mocks
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? (n === 'node_modules' || n === 'dist' ? [] : walk(p)) : /\.(ts|tsx)$/.test(n) ? [p] : []; });
const imports = (f) => [...readFileSync(f, 'utf8').matchAll(/(?:from|import)\s*\(?\s*'([^']+)'/g)].map((m) => m[1]);
const errors = [];
const bad = (f, spec, why) => errors.push(`${relative(root, f)}: imports '${spec}' — ${why}`);

for (const f of walk(join(root, 'packages/ds/src'))) for (const s of imports(f)) {
  if (s.startsWith('@crm/')) bad(f, s, 'the design system never depends on the app');
  if (s.startsWith('@ticlick/mocks') && !/\.stories\.tsx$|samples\.tsx$|Fixture\.ts$/.test(f)) bad(f, s, 'sample data only in stories / samples');
}
const app = join(root, 'apps/crm/src');
for (const f of walk(app)) {
  const area = relative(app, f).split(sep);
  for (const s of imports(f)) {
    if (s.startsWith('@ticlick/mocks') && !(area[0] === 'data' || relative(app, f) === join('app', 'storybook.tsx'))) bad(f, s, 'read data through @crm/data');
    if (!s.startsWith('@crm/')) continue;
    const to = s.slice(5).split('/');
    if (area[0] === 'data' && to[0] !== 'data') bad(f, s, 'the data layer depends on nothing else in the app');
    if (area[0] === 'shared' && (to[0] === 'app' || to[0] === 'features')) bad(f, s, 'shared code never depends on app/ or a feature');
    if (area[0] === 'features' && to[0] === 'features' && to[1] !== area[1]) bad(f, s, `feature '${area[1]}' must not import feature '${to[1]}' — move the shared part to shared/`);
    if (area[0] === 'features' && to[0] === 'app' && !(to[1] === 'routes' || to[1] === 'providers' || to[1] === 'storybook')) bad(f, s, 'features use app/ only for routes, providers and the story decorator');
  }
}
if (errors.length) { console.error(errors.join('\n')); console.error(`\n${errors.length} boundary error(s)`); process.exit(1); }
console.log('boundaries OK');

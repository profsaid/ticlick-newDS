/** Builds dist/: the docs pages + the real components of the two products, taken from their branches at build time. */
import { execSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url)), dist = path.join(root, 'dist'), REPO = 'https://github.com/profsaid/ticlick-newDS';
const sh = (c, cwd = root, env = {}) => { console.log(`\n› ${c}`); execSync(c, { cwd, stdio: 'inherit', env: { ...process.env, ...env } }); };
const out = (c, cwd) => execSync(c, { cwd }).toString().trim();
const only = process.env.ONLY?.split(',') ?? ['system', 'portal', 'shell'];
const P = { system: { branch: 'staging', app: 'apps/ds-docs' }, portal: { branch: 'student-portal', app: 'ds-docs' } };
fs.mkdirSync(dist, { recursive: true });
for (const [k, p] of Object.entries(P)) {
  if (!only.includes(k)) continue;
  const src = path.join(root, '.src', k);
  if (!process.env.KEEP || !fs.existsSync(src)) { fs.rmSync(src, { recursive: true, force: true }); sh(`git clone -q --depth 1 -b ${p.branch} ${REPO} ${src}`); }
  if (!fs.existsSync(path.join(src, 'node_modules'))) { sh('npm ci --include=dev --no-audit --no-fund', src); if (!fs.existsSync(path.join(src, 'node_modules/axe-core'))) sh('npm i --no-save --no-audit --no-fund axe-core@4', src); }
  const app = path.join(src, p.app); fs.rmSync(app, { recursive: true, force: true });
  fs.cpSync(path.join(root, 'frames', k), app, { recursive: true }); fs.cpSync(path.join(root, 'frames/shared'), path.join(app, 'shared'), { recursive: true });
  for (const h of ['frame.html', 'app.html']) fs.renameSync(path.join(app, 'shared', h), path.join(app, h));
  fs.writeFileSync(path.join(app, 'postcss.config.js'), k === 'system' ? `export default { plugins: { 'postcss-import': {}, tailwindcss: { config: '${app}/tailwind.config.ts' }, autoprefixer: {} } };` : `export default { plugins: { tailwindcss: { config: '${app}/tailwind.config.js' }, autoprefixer: {} } };`);
  if (k === 'system') fs.writeFileSync(path.join(app, 'package.json'), '{"name":"ds-docs-frames","private":true,"type":"module"}');
  sh(`npx vite build --config ${app}/vite.config.ts`, src, { OUT: path.join(dist, 'frames', k), NODE_OPTIONS: '--max-old-space-size=6144' });
  const m = await import('./manifest.mjs'), sf = path.join(root, 'data', `where-${k}.json`), scan = fs.existsSync(sf) ? JSON.parse(fs.readFileSync(sf)) : {};
  const data = k === 'system' ? m.system(src, scan) : m.portal(src, scan, path.join(root, 'frames/portal/stories.tsx'));
  const [commit, date] = out('git log -1 --format=%h%x09%cI', src).split('\t');
  if (!data.components.length) throw new Error(`${k}: no components found`);
  fs.writeFileSync(path.join(dist, `${k}.json`), JSON.stringify({ product: k, branch: p.branch, commit, date, ...data }));
  console.log(`${k}: ${data.components.length} components, ${data.components.reduce((n, c) => n + c.stories.length, 0)} examples, ${commit}`);
}
if (only.includes('shell')) {
  sh('npx vite build --config shell/vite.config.ts');
  fs.mkdirSync(path.join(dist, 'portal'), { recursive: true }); fs.copyFileSync(path.join(dist, 'index.html'), path.join(dist, 'portal/index.html'));
  fs.writeFileSync(path.join(dist, '_headers'), '/*\n  X-Robots-Tag: noindex\n/*.json\n  Cache-Control: no-cache\n');
  fs.writeFileSync(path.join(dist, '404.html'), '<!doctype html><meta charset="utf-8"><title>Not found</title><p style="font:16px sans-serif;padding:40px">Page not found. <a href="/">Ticlick Design System</a></p>');
}

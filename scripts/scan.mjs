/** Opens every page of the two products in Chrome and records which components show on it — also after one click (menus, drawers).
 *  Needs a served dist/ (BASE) and Playwright. Result: data/where-*.json. New components also work without it: the import graph finds their pages. */
import fs from 'node:fs'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PW ?? 'playwright');
const BASE = process.env.BASE ?? 'http://localhost:4700', K = process.argv[2], N = Number(process.env.JOBS ?? 2);
const SYS = ['leads', 'leads/follow-ups', 'lead', 'tracker', 'documents', 'placements', 'applications', 'all-participants', 'profile', 'dashboard', 'all-placements', 'host-companies', 'reminders', 'programs', 'create/start', 'create/info', 'create/stages', 'create/application', 'create/documents', 'create/review', 'sa/programs', 'sa/create/schools', 'sa/schools', 'sa/majors', 'settings', 'my-profile', 'brand-theme', 'core/creation', 'core/application', 'core/documents', 'core/review', 'sa/tracker', 'sa/documents', 'sa/profile', 'sa/finder', 'sa/catalog', 'tasks', 'system-users', 'partner/travel-gates', 'universities', 'announcements', 'accounting', 'commissions', 'knowledge-center'];
const POR = ['home', 'home?tab=program-info', 'home?tab=stages', 'home?tab=documents', 'home?tab=application', 'home?tab=placement', 'home?tab=visa-info', 'home?tab=flight-info', 'my-programs/1301/program-form/sections/1', 'programs', 'programs/248', 'appointments', 'invoices', 'invoices/1', 'cv-builder', 'settings', 'more', 'notifications', 'login', 'register', 'register/otp', 'reset-password', 'new-password'];
const url = (r) => (K === 'system' ? `${BASE}/frames/system/app.html?scan=1#${r}` : `${BASE}/frames/portal/app.html?scan=1&route=${encodeURIComponent(r)}`);
const out = {}, add = (f, p) => { const l = (out[f] ??= []); if (!l.some((x) => x.r === p.r)) l.push(p); }, todo = [...(K === 'system' ? SYS : POR)];
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
await Promise.all(Array.from({ length: N }, async () => {
  const pg = await b.newPage({ viewport: { width: 1440, height: 900 } }); pg.setDefaultTimeout(30000);
  for (let r; (r = todo.shift());) {
    try {
      await pg.goto('about:blank'); await pg.goto(url(r)); await pg.waitForFunction(() => window.__ds && __ds.used().length > 3); await pg.waitForTimeout(1500);
      const base = await pg.evaluate(() => __ds.used()); base.forEach((f) => add(f, { r }));
      const labels = await pg.evaluate(() => { const n = {}; return __ds.clickables().filter((e) => !e.closest('a[href^=http]')).map((e) => { const l = __ds.labelOf(e); const k = (n[l] = (n[l] ?? -1) + 1); return [l, k]; }).filter(([l, k]) => l && k < 1).slice(0, 45); });
      for (const [via, n] of labels) {
        const got = await pg.evaluate(async ([via, n]) => {
          const at = location.hash, el = __ds.clickables().filter((e) => __ds.labelOf(e) === via)[n]; if (!el) return null;
          el.click(); await __ds.wait(450); const u = __ds.used(), moved = location.hash !== at;
          document.activeElement?.blur?.(); dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); await __ds.wait(150);
          return { u, moved, stuck: __ds.used().length !== 0 && !!document.querySelector('.overlay,[data-overlay],aside.pv-drawer,[role=dialog]') };
        }, [via, n]).catch(() => ({ u: [], moved: true }));
        if (!got) continue;
        if (!got.moved) got.u.filter((f) => !base.includes(f)).forEach((f) => add(f, { r, via, ...(n ? { n } : {}) }));
        if (got.moved || got.stuck) { await pg.goto('about:blank'); await pg.goto(url(r)); await pg.waitForFunction(() => window.__ds && __ds.used().length > 3); await pg.waitForTimeout(700); }
      }
      console.log(r, base.length, labels.length, Object.keys(out).length);
    } catch (e) { console.log('!', r, String(e).slice(0, 120)); }
    fs.writeFileSync(new URL(`../data/where-${K}.json`, import.meta.url), JSON.stringify(Object.fromEntries(Object.entries(out).map(([k, l]) => [k, l.sort((a, z) => !!a.via - !!z.via).slice(0, 10)])), null, 0));
  }
}));
await b.close();

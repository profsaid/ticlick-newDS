/** Shared by the four frames: finds a component in the rendered React tree, outlines it, and talks to the docs page. */
export const params = new URLSearchParams(location.search);
export const send = (m: Record<string, unknown>) => { if (parent !== window) parent.postMessage({ ds: 1, ...m }, location.origin); };
export const onShell = (f: (m: any) => void) => addEventListener('message', (e) => { if (e.origin === location.origin && e.data?.dsShell) f(e.data); });

type Fiber = any;
export function walk(visit: (f: Fiber) => void) {
  const box = document.getElementById('root')! as any;
  const k = Object.keys(box).find((x) => x.startsWith('__reactContainer$'));
  if (!k) return;
  const top = box[k].stateNode?.current ?? box[k];
  const st: Fiber[] = [top];
  while (st.length) { const f = st.pop(); visit(f); if (f.sibling) st.push(f.sibling); if (f.child) st.push(f.child); }
}
export const same = (f: Fiber, t: any) => !!t && (f.type === t || f.elementType === t || (t.type && f.type === t.type) || (t.render && f.type === t));
function hosts(f: Fiber): Element[] {
  const out: Element[] = [], st = [f.child];
  while (st.length) { const x = st.pop(); if (!x) continue; if (x.tag === 5) out.push(x.stateNode); else if (x.child) st.push(x.child); if (x !== f && x.sibling) st.push(x.sibling); }
  return out;
}
export function boxesOf(types: any[]) {
  const out: { rect: DOMRect; el: Element }[] = [];
  walk((f) => {
    if (!types.some((t) => same(f, t))) return;
    const hs = hosts(f).filter((h) => { const r = h.getBoundingClientRect(); return r.width > 0 && r.height > 0; });
    if (!hs.length) return;
    const rs = hs.map((h) => h.getBoundingClientRect());
    const l = Math.min(...rs.map((r) => r.left)), t = Math.min(...rs.map((r) => r.top)), r = Math.max(...rs.map((x) => x.right)), b = Math.max(...rs.map((x) => x.bottom));
    out.push({ rect: new DOMRect(l, t, r - l, b - t), el: hs[0] });
  });
  return out;
}
/* ── one recorded click that opens the component (a menu, a drawer…) ── */
export const labelOf = (e: Element) => (e.getAttribute('aria-label') || (e as HTMLElement).innerText || e.getAttribute('title') || e.getAttribute('data-tip') || '').trim().replace(/\s+/g, ' ').slice(0, 60);
export const clickables = () => [...document.querySelectorAll<HTMLElement>('main button, main [role=button], main [role=tab], main [role=combobox], main tbody tr:first-child td, main a, #page button, #page [role=button], #page tbody tr:first-child td, header button, .topbar button')]
  .filter((e, i, a) => a.indexOf(e) === i && e.getBoundingClientRect().width > 0 && !(e as HTMLButtonElement).disabled);
export const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function highlighter(name: string, types: any[]) {
  const layer = document.createElement('div');
  layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483000';
  document.body.appendChild(layer);
  let on = params.get('hl') !== '0', first = true, last = -1;
  const via = params.get('via'), nth = Number(params.get('n') || 0), t0 = Date.now();
  let clicked = !via;
  const tick = () => {
    if (!clicked && Date.now() - t0 > 900) {
      const el = clickables().filter((e) => labelOf(e) === via)[nth];
      if (el || Date.now() - t0 > 9000) { clicked = true; el?.click(); }
    }
    const list = boxesOf(types).filter((b) => b.rect.width < innerWidth * 1.5);
    if (first && list.length && clicked) { first = false; const b = list[0]; if (b.rect.bottom < 0 || b.rect.top > innerHeight - 40 || b.rect.left > innerWidth - 40) b.el.scrollIntoView({ block: 'center', inline: 'center' }); }
    if (list.length !== last) { last = list.length; send({ t: 'found', n: last }); }
    layer.textContent = '';
    if (!on) return;
    list.slice(0, 80).forEach((b, i) => {
      const r = b.rect; if (r.bottom < 0 || r.top > innerHeight) return;
      const d = document.createElement('div');
      d.style.cssText = `position:absolute;left:${r.left - 3}px;top:${r.top - 3}px;width:${r.width + 6}px;height:${r.height + 6}px;border:2px solid #FD8100;border-radius:8px;box-shadow:0 0 0 3px rgba(253,129,0,.18)`;
      if (!i) { const s = document.createElement('span'); s.textContent = name; s.style.cssText = `position:absolute;left:-2px;${r.top > 26 ? 'top:-24px' : 'bottom:-24px'};background:#FD8100;color:#1A0E33;font:600 12px/20px Poppins,sans-serif;padding:0 8px;border-radius:6px;white-space:nowrap`; d.appendChild(s); }
      layer.appendChild(d);
    });
  };
  setInterval(tick, 200);
  onShell((m) => { if (m.t === 'hl') { on = m.on; tick(); } });
}

/* ── code of an example from its props ── */
const lit = (v: any, depth = 0): string => {
  if (typeof v === 'string') return `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n')}'`;
  if (typeof v === 'function') return '() => {…}';
  if (v && typeof v === 'object') {
    if (v.$$typeof) return `<${v.type?.displayName || v.type?.name || (typeof v.type === 'string' ? v.type : 'Element')} … />`;
    if (depth > 2) return '…';
    if (Array.isArray(v)) return `[${v.slice(0, 6).map((x) => lit(x, depth + 1)).join(', ')}${v.length > 6 ? ', …' : ''}]`;
    if (v instanceof Date) return `new Date('${v.toISOString()}')`;
    return `{ ${Object.entries(v).slice(0, 10).map(([k, x]) => `${/^\w+$/.test(k) ? k : lit(k)}: ${lit(x, depth + 1)}`).join(', ')} }`;
  }
  return String(v);
};
export function jsx(name: string, args: Record<string, any>) {
  const { children, ...rest } = args;
  const ps = Object.entries(rest).filter(([, v]) => v !== undefined && v !== '' && v !== false).map(([k, v]) => (v === true ? k : typeof v === 'string' && !v.includes('"') && !v.includes('\n') ? `${k}="${v}"` : `${k}={${lit(v)}}`));
  const one = ps.join(' '), open = `<${name}${ps.length ? (one.length > 80 ? `\n  ${ps.join('\n  ')}\n` : ` ${one}`) : ''}`;
  if (children == null || children === '') return `${open}${open.endsWith('\n') ? '/>' : ' />'}`;
  return `${open}>${typeof children === 'string' ? children : `{${lit(children)}}`}</${name}>`;
}
/** Values the docs page can edit: only plain data crosses the frame. */
export const plain = (args: Record<string, any>) => Object.fromEntries(Object.entries(args).map(([k, v]) => {
  if (v === null || ['string', 'number', 'boolean', 'undefined'].includes(typeof v)) return [k, { v }];
  if (typeof v === 'object' && !(v as any).$$typeof) { try { const s = JSON.stringify(v, (_, x) => { if (typeof x === 'function' || (x && x.$$typeof)) throw 0; return x; }); if (s.length < 4000) return [k, { v: JSON.parse(s), json: true }]; } catch { /* not plain */ } }
  return [k, { fixed: typeof v === 'function' ? 'function' : 'element' }];
}));

/** Size reports, and fit-to-card for the small pictures on the home page. */
export function measure(thumb: boolean) {
  const el = document.getElementById('root')!;
  if (thumb) {
    document.documentElement.style.overflow = 'hidden'; el.style.cssText = 'height:100vh;display:flex;align-items:center;justify-content:center';
    const fit = () => { const s = el.firstElementChild as HTMLElement; if (!s) return; s.style.zoom = '1'; s.style.flexShrink = '0'; const w = Math.max(s.scrollWidth, s.offsetWidth), h = Math.max(s.scrollHeight, s.offsetHeight); if (w && h) s.style.zoom = String(Math.max(0.12, Math.min(1.7, (innerWidth - 48) / w, (innerHeight - 48) / h))); };
    [60, 400, 1200].forEach((t) => setTimeout(fit, t));
    return;
  }
  let last = 0;
  const go = () => {
    const over = [...document.querySelectorAll('body *')].slice(0, 4000).some((e) => { const c = getComputedStyle(e); return c.position === 'fixed' && c.pointerEvents !== 'none' && (e as HTMLElement).offsetHeight > 30; });
    const s = el.firstElementChild as HTMLElement | null;
    const inner = s?.dataset.stage ? (s.firstElementChild as HTMLElement) : s;
    const h = Math.max(inner ? Math.max(inner.scrollHeight, inner.offsetHeight) + Number(s!.dataset.stage || 0) : 0, over ? 640 : 0);
    if (Math.abs(h - last) > 4) { last = h; send({ t: 'size', h }); }
  };
  [100, 500, 1500, 3000].forEach((t) => setTimeout(go, t));
  new ResizeObserver(go).observe(el); { const i = el.firstElementChild?.firstElementChild; if (i) new ResizeObserver(go).observe(i); } document.addEventListener('click', () => setTimeout(go, 250));
}
export async function audit(run: (el: Element) => Promise<any>) {
  await wait(700);
  const r = await run(document.getElementById('root')!);
  send({ t: 'a11y', passes: r.passes.length, violations: r.violations.map((v: any) => ({ id: v.id, impact: v.impact, help: v.help, n: v.nodes.length })) });
}

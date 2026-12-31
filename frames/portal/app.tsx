/* The whole portal (its own entry file), with one component outlined. */
import * as B from './shared/bridge';
if (B.params.get('sub')) { /* open the sample program the example needs */
  try { localStorage.removeItem('sp-proto'); } catch { /* storage blocked */ }
}
const mods: Record<string, any> = { ...import.meta.glob(['../src/*.tsx', '../src/pages/*.tsx', '!../src/main.tsx']) };
import('../src/main').then(async () => {
  if (B.params.has('scan')) {
    const byType = new Map<any, string>();
    for (const k of Object.keys(mods)) for (const [n, v] of Object.entries(await mods[k]())) if (/^[A-Z]/.test(n) && typeof v === 'function') byType.set(v, `${k.slice(3)}#${n}`);
    Object.assign(window, { __ds: { ...B, used: () => { const s = new Set<string>(); B.walk((f) => { const x = byType.get(f.type); if (x) s.add(x); }); return [...s]; } } });
    return;
  }
  const f = B.params.get('file'), c = B.params.get('c');
  if (f && c) { const m: any = await mods[`../${f}`]?.(); if (m?.[c]) B.highlighter(c, [m[c]]); }
});

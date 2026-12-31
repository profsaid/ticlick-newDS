/* The whole CRM (the same entry as apps/crm), with one component outlined. */
import '@crm/main';
import * as B from './shared/bridge';
const mods = { ...import.meta.glob(['../../packages/ds/src/components/*/*/*.tsx', '../../packages/ds/src/components/organisms/DataTable/cells/*.tsx', '!**/*.stories.tsx', '!**/*samples*']) };
const types = async (file: string) => { const m: any = await mods[`../../${file}`]?.(); return m ? Object.entries(m).filter(([k, v]) => /^[A-Z][a-z]/.test(k) && (typeof v === 'function' || (v as any)?.$$typeof)) : []; };
if (B.params.has('scan')) (async () => {
  const map: [string, any][] = [];
  for (const k of Object.keys(mods)) { try { for (const [, v] of await types(k.slice(6))) map.push([k.slice(6), v]); } catch { /* skipped */ } }
  const byType = new Map<any, string>(); map.forEach(([k, v]) => { byType.set(v, k); if (v?.type) byType.set(v.type, k); });
  Object.assign(window, { __ds: { ...B, used: () => { const s = new Set<string>(); B.walk((f) => { const x = byType.get(f.type) ?? byType.get(f.elementType); if (x) s.add(x); }); return [...s]; } } });
})();
else if (B.params.get('file')) types(B.params.get('file')!).then((l) => { const c = B.params.get('c')!; const own = l.filter(([k]) => k === c); B.highlighter(c, (own.length ? own : l).map(([, v]) => v)); });

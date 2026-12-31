/** Reads the components, their props, notes and examples from the source code. Nothing here is typed by hand. */
import fs from 'node:fs'; import path from 'node:path'; import ts from 'typescript';
import { parse, builtinHandlers, builtinResolvers, makeFsImporter } from 'react-docgen';
const rd = (f) => fs.readFileSync(f, 'utf8'), ls = (d) => fs.readdirSync(d, { withFileTypes: true });
const walk = (d) => ls(d).flatMap((e) => (e.isDirectory() ? (e.name === 'node_modules' ? [] : walk(path.join(d, e.name))) : [path.join(d, e.name)]));
const slug = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase().replace(/^-|-$/g, '');
const words = (k) => k.replace(/_+$/, '').replace(/([a-z])([A-Z0-9])/g, '$1 $2').replace(/([0-9])([A-Z][a-z])/g, '$1 $2');
const ast = (f) => ts.createSourceFile(f, rd(f), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const doc = (n, s) => { const r = ts.getLeadingCommentRanges(s.text, n.getFullStart()) ?? []; const l = r[r.length - 1]; if (!l) return ''; const t = s.text.slice(l.pos, l.end); return t.startsWith('/**') ? t.replace(/^\/\*\*|\*\/$/g, '').replace(/^\s*\* ?/gm, '').trim() : ''; };
const exported = (n) => n.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);

function storiesOf(file) {
  const s = ast(file), out = []; let title = '', comp = '';
  const meta = (o) => o.forEachChild((p) => { if (!ts.isPropertyAssignment(p)) return; const k = p.name.getText(s); if (k === 'title' && ts.isStringLiteralLike(p.initializer)) title = p.initializer.text; if (k === 'component') comp = p.initializer.getText(s).replace(/ as .*/, ''); });
  const un = (e) => { while (e && (ts.isSatisfiesExpression(e) || ts.isAsExpression(e) || ts.isParenthesizedExpression(e))) e = e.expression; return e; };
  s.forEachChild((n) => {
    if (ts.isExportAssignment(n)) { const e = un(n.expression); if (ts.isObjectLiteralExpression(e)) meta(e); }
    if (!ts.isVariableStatement(n)) return;
    for (const d of n.declarationList.declarations) {
      const e = un(d.initializer);
      if (d.name.getText(s) === 'meta' && e && ts.isObjectLiteralExpression(e)) meta(e);
      else if (exported(n) && /^[A-Z]/.test(d.name.getText(s)) && e && (ts.isObjectLiteralExpression(e) || /Story/.test(d.type?.getText(s) ?? ''))) out.push({ key: d.name.getText(s), name: words(d.name.getText(s)), note: doc(n, s), source: `export const ${d.getText(s)};` });
    }
  });
  return { title, comp, stories: out };
}
const typeText = (t) => !t ? '' : t.name === 'union' ? (t.elements ?? []).map(typeText).join(' | ') || t.raw : t.name === 'literal' ? t.value : t.raw ?? t.name;
const optsOf = (t) => t?.name === 'union' && t.elements?.every((e) => e.name === 'literal' && /^['"]/.test(e.value)) ? t.elements.map((e) => e.value.slice(1, -1)) : undefined;
function docgen(file, src) {
  const importer = makeFsImporter((spec, base) => {
    let p = spec.startsWith('@/') ? path.join(src, spec.slice(2)) : spec.startsWith('.') ? path.resolve(base, spec) : null;
    if (!p) throw Object.assign(new Error('external'), { code: 'MODULE_NOT_FOUND' });
    for (const x of ['', '.tsx', '.ts', '/index.tsx', '/index.ts']) if (fs.existsSync(p + x) && fs.statSync(p + x).isFile()) return p + x;
    throw Object.assign(new Error('missing'), { code: 'MODULE_NOT_FOUND' });
  });
  try { return parse(rd(file), { filename: file, importer, handlers: Object.values(builtinHandlers), resolver: new builtinResolvers.FindExportedDefinitionsResolver({ limit: 0 }), babelOptions: { babelrc: false, configFile: false } }); } catch { return []; }
}
const propsOf = (d) => Object.entries(d?.props ?? {}).map(([name, p]) => ({ name, type: typeText(p.tsType).slice(0, 300), options: optsOf(p.tsType), required: !!p.required, def: p.defaultValue?.value, note: (p.description ?? '').trim() }));

/* ── where a component can appear: follow the imports from every page ── */
function graph(files, aliases) {
  const set = new Set(files), deps = new Map();
  const res = (spec, from) => { let p = spec.startsWith('.') ? path.resolve(path.dirname(from), spec) : null; for (const [a, d] of aliases) if (!p && spec.startsWith(a)) p = path.join(d, spec.slice(a.length)); if (!p) return; for (const x of ['', '.tsx', '.ts', '/index.tsx', '/index.ts']) if (set.has(p + x)) return p + x; };
  for (const f of files) deps.set(f, [...rd(f).matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)].map((m) => res(m[1], f)).filter(Boolean));
  return (start) => { const dist = new Map([[start, 0]]), q = [start]; while (q.length) { const f = q.shift(); for (const d of deps.get(f) ?? []) if (!dist.has(d)) { dist.set(d, dist.get(f) + 1); q.push(d); } } return dist; };
}
const NAMES = { leads: 'Leads', 'leads/follow-ups': 'Follow-ups', lead: 'Lead profile', tracker: 'Tracker', documents: 'Documents', placements: 'Placements', applications: 'Applications', 'all-participants': 'All participants', profile: 'Participant profile', finder: 'Program Finder', catalog: 'Catalog Setup' };
export const pageName = (r) => { const sa = r.startsWith('sa/'), b = sa ? r.slice(3) : r; const n = NAMES[b] ?? b.split('/').map((x) => x.replace(/-/g, ' ')).join(' › ').replace(/^./, (c) => c.toUpperCase()); return sa ? `Study Abroad › ${n}` : n; };
const where = (scan, file, stat) => { const hit = scan[file] ?? []; return hit.length ? hit : stat.slice(0, 6).map((r) => ({ r, maybe: true })); };

export function system(root, scan) {
  const src = path.join(root, 'packages/ds/src'), comps = path.join(src, 'components'), crm = path.join(root, 'apps/crm/src');
  const code = [...walk(src), ...walk(crm)].filter((f) => /\.tsx?$/.test(f) && !/\.stories\.|samples?\b/.test(path.basename(f)));
  const reach = graph(code, [['@crm/', crm], ['@/', src], ['@ticlick/ds/', src]]);
  const routes = code.filter((f) => /routes\.tsx?$/.test(f) && f.includes('/features/')).flatMap((f) => [...rd(f).matchAll(/path:\s*'([^']+)'[^\n]*import\('([^']+)'\)/g)].filter((m) => !m[1].includes(':')).map((m) => ({ r: m[1], d: reach(path.resolve(path.dirname(f), m[2]) + '.tsx') })));
  const pages = (f) => routes.filter((x) => x.d.has(f)).sort((a, b) => a.d.get(f) - b.d.get(f)).map((x) => x.r);
  const G = { atoms: 'Atoms', molecules: 'Molecules', organisms: 'Organisms', templates: 'Templates', 'study-abroad': 'Study Abroad' };
  const frozen = /^organisms\/(DataTable|TableToolbar|BulkActionBar|FilterPanel|ColumnFilterPopover|SavedViewsMenu|ColumnSettingsDrawer|CustomColumnDrawer|SideProfile)\b/;
  const out = [];
  for (const [g, group] of Object.entries(G)) for (const e of ls(path.join(comps, g))) {
    if (!e.isDirectory() || e.name.startsWith('_')) continue;
    const dir = path.join(comps, g, e.name), all = walk(dir), st = all.filter((f) => /\.stories\.tsx$/.test(f));
    const rel = (f) => path.relative(root, f);
    const one = (name, file, s, sf) => {
      const defs = file ? docgen(file, src) : [], d = defs.find((x) => x.displayName === name) ?? defs.find((x) => x.displayName === s?.comp) ?? defs[0];
      const sa = file ? ast(file) : null; let note = d?.description ?? '';
      if (!note && sa) sa.forEachChild((n) => { if (exported(n) && (n.name?.text === name)) note ||= doc(n, sa); });
      const tag = d?.displayName ?? s?.comp ?? name;
      out.push({ id: slug(name), name, tag, group, note, file: file && rel(file), dir: rel(dir), stories: s?.stories ?? [], storyFile: sf && rel(sf), props: propsOf(d), frozen: frozen.test(`${g}/${e.name}`), pages: file ? where(scan, rel(file), pages(file)) : [] });
    };
    const main = path.join(dir, `${e.name}.tsx`);
    if (!st.length) { if (fs.existsSync(main)) one(e.name, main); continue; }
    const byTitle = {};
    for (const sf of st.sort()) {
      const s = storiesOf(sf); if (!s.stories.length) continue;
      const base = path.basename(sf, '.stories.tsx'), own = path.join(path.dirname(sf), `${s.comp || base}.tsx`), own2 = path.join(path.dirname(sf), `${base}.tsx`);
      let name = s.title.split('/').slice(1).join(' ').trim() || base; if (/\s/.test(name)) name = base;
      if (byTitle[name]) name = base; byTitle[name] = 1;
      one(name, fs.existsSync(own) ? own : fs.existsSync(own2) ? own2 : fs.existsSync(main) ? main : null, s, sf);
    }
  }
  const seen = {}; out.forEach((c) => { if (seen[c.id]) c.id = `${slug(c.group)}-${c.id}`; seen[c.id] = 1; });
  const f = path.join(src, 'foundations/Foundations.stories.tsx');
  return { groups: Object.values(G), components: out, foundations: fs.existsSync(f) ? storiesOf(f).stories.map((s) => ({ id: slug(s.key), key: s.key, name: s.name, note: s.note, file: path.relative(root, f) })) : [] };
}

export function portal(root, scan, storiesFile) {
  const src = path.join(root, 'src'), files = walk(src).filter((f) => /\.tsx$/.test(f) && !/main\.tsx$|states\.tsx$|icons\.tsx$/.test(f)), out = [];
  const S = ast(storiesFile), ST = {};
  S.forEachChild((n) => { if (ts.isVariableStatement(n)) for (const d of n.declarationList.declarations) if (d.name.getText(S) === 'STORIES') d.initializer.properties.forEach((p) => {
    const o = p.initializer, get = (k) => o.properties.find((x) => x.name?.getText(S) === k)?.initializer, group = get('group').text;
    const at = {}; get('argTypes')?.properties.forEach?.((x) => { at[x.name.getText(S)] = 1; });
    ST[p.name.getText(S)] = { group };
  }); });
  const PAGE = /^(Home|Programs|ProgramDetails|Appointments|Payments|Invoice|CV|Settings|Auth|Login|Register|CodeStep|Reset|NewPassword|Form|More|NotifPage|Documents|Placements|FlightTab|VisaTab|ApplicationTab)$/;
  for (const f of files) {
    const s = ast(f);
    s.forEachChild((n) => {
      if (!exported(n)) return;
      const items = ts.isFunctionDeclaration(n) ? [[n.name?.text, n]] : ts.isVariableStatement(n) ? n.declarationList.declarations.map((d) => [d.name.getText(s), d.initializer]) : [];
      for (const [name, fn] of items) {
        if (!name || !/^[A-Z][a-z]|^CV$/.test(name) || !fn || !(ts.isArrowFunction(fn) || ts.isFunctionDeclaration(fn)) || !/<[A-Za-z]|children/.test(fn.getText(s)) || ['Store', 'Mag', 'Dl', 'LoadGate'].includes(name)) continue;
        const p = fn.parameters[0], props = [], types = {};
        if (p?.type && ts.isTypeLiteralNode(p.type)) p.type.members.forEach((m) => { types[m.name.getText(s)] = { t: m.type?.getText(s) ?? '', q: !!m.questionToken }; });
        if (p && ts.isObjectBindingPattern(p.name)) p.name.elements.forEach((e) => { const k = (e.propertyName ?? e.name).getText(s).replace(/['"]/g, ''); if (e.dotDotDotToken) props.push({ name: `…${k}`, type: 'every attribute of the element', note: '' }); else { const t = types[k]?.t ?? ''; const lits = t.split('|').map((x) => x.trim()); props.push({ name: k, type: t, options: lits.length > 1 && lits.every((x) => /^'/.test(x)) ? lits.map((x) => x.slice(1, -1)) : undefined, def: e.initializer?.getText(s).replace(/ as any$/, ''), required: types[k] ? !types[k].q : false, note: '' }); } });
        const file = path.relative(root, f), st = ST[name];
        out.push({ id: slug(name), name, tag: name, group: st?.group ?? (PAGE.test(name) ? 'Pages' : 'Program'), note: doc(n, s), file, stories: st ? [{ key: '', name: '', source: '' }] : [], live: !!st, props, source: n.getText(s), pages: scan[`${file}#${name}`] ?? [] });
      }
    });
  }
  const groups = ['Actions', 'Inputs', 'Data Display', 'Feedback & Overlays', 'Navigation', 'Cards', 'Program', 'Shell', 'Pages'];
  out.sort((a, b) => a.name.localeCompare(b.name));
  return { groups: groups.filter((g) => out.some((c) => c.group === g)), components: groups.flatMap((g) => out.filter((c) => c.group === g)), foundations: ['Colors', 'Typography', 'Elevation', 'Icons'].map((k) => ({ id: k.toLowerCase(), key: k, name: k, note: '' })) };
}

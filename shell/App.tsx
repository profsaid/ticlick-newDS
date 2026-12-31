import * as React from 'react';
import photo from './saeed.jpg';
import { TiclickLogo, TiclickMark } from './logo';

/* ───────── data (dist/system.json, dist/portal.json — generated from the code) ───────── */
type Prop = { name: string; type: string; options?: string[]; required?: boolean; def?: string; note: string };
type Page = { r: string; label?: string; via?: string; n?: number; maybe?: boolean };
type Story = { key: string; name: string; note?: string; source?: string };
type Comp = { id: string; name: string; tag: string; group: string; note: string; file: string | null; stories: Story[]; storyFile?: string; props: Prop[]; frozen?: boolean; pages: Page[]; live?: boolean; source?: string };
type Data = { branch: string; commit: string; date: string; groups: string[]; components: Comp[]; foundations: { id: string; key: string; name: string; note: string; file?: string }[] };
const PORTAL = /^\/portal\/?$/.test(location.pathname);
const K = PORTAL ? 'portal' : 'system';
const TXT = PORTAL
  ? { product: 'Student Portal', where: 'In the Portal', live: 'https://ticlick-portal.saeed.design', liveLabel: 'Live portal', figma: 'https://www.figma.com/design/jITv6cu9wi20fKgSUn6CYv/Student-Protal', head: 'The components behind the Student Portal.' }
  : { product: 'Ticlick CRM', where: 'In Ticlick', live: 'https://ticlick-stage.saeed.design', liveLabel: 'Live system', figma: 'https://www.figma.com/design/m6uKa6PMt7Zexp4RY0DHxl/Ticlick-Design-System', head: 'The design system behind Ticlick CRM.' };
const REPO = 'https://github.com/profsaid/ticlick-newDS';
const cx = (...a: (string | false | undefined | null)[]) => a.filter(Boolean).join(' ');
const words = (s: string) => s.replace(/([a-z])([A-Z0-9])/g, '$1 $2').replace(/([0-9])([A-Z][a-z])/g, '$1 $2');
const PAGES: Record<string, string> = { leads: 'Leads', 'leads/follow-ups': 'Follow-ups', lead: 'Lead profile', profile: 'Participant profile', 'sa/profile': 'Study Abroad › Student profile', 'sa/finder': 'Study Abroad › Program Finder', 'sa/catalog': 'Study Abroad › Catalog Setup' };
const pageName = (r: string) => PAGES[r] ?? (r.startsWith('sa/') ? 'Study Abroad › ' : '') + r.replace(/^sa\//, '').split('/').map((x) => x.replace(/\?tab=/, ' › ').replace(/-/g, ' ')).join(' › ').replace(/^./, (c) => c.toUpperCase());
const after = (v: string) => (/^\d+$/.test(v) ? 'click a row' : v);
const rich = (s: string) => s.split(/(`[^`]+`)/).map((p, i) => (p.startsWith('`') && p.length > 2 ? <code key={i} className="rounded bg-d-bg px-1 font-mono text-[.88em]">{p.slice(1, -1)}</code> : p));

type Route = { page: 'home' } | { page: 'foundation'; id: string } | { page: 'component'; id: string };
const parse = (): Route => {
  const h = location.hash.replace(/^#/, '').split('--')[0]!;
  if (h.startsWith('foundation-')) return { page: 'foundation', id: h.slice(11) };
  return h && h !== 'home' ? { page: 'component', id: h } : { page: 'home' };
};
const getMode = (): 'light' | 'dark' => {
  try { const s = localStorage.getItem('ticlick-ds-mode'); if (s === 'light' || s === 'dark') return s; } catch { /* storage blocked */ }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};
const useMode = () => {
  const [mode, setMode] = React.useState<'light' | 'dark'>(getMode);
  React.useEffect(() => { document.documentElement.dataset.mode = mode; try { localStorage.setItem('ticlick-ds-mode', mode); } catch { /* ignore */ } }, [mode]);
  return [mode, () => setMode((m) => (m === 'light' ? 'dark' : 'light'))] as const;
};

/* ───────── frames ───────── */
const src = (file: 'frame' | 'app', q: Record<string, string | undefined | false>, hash = '') => `/frames/${K}/${file}.html?${new URLSearchParams(Object.entries(q).filter(([, v]) => v !== undefined && v !== false) as [string, string][])}${hash}`;
const Frame = React.forwardRef<HTMLIFrameElement, { url: string; title: string; onMsg?: (m: any) => void } & React.IframeHTMLAttributes<HTMLIFrameElement>>(({ url, title, onMsg, ...p }, ref) => {
  const own = React.useRef<HTMLIFrameElement | null>(null), cb = React.useRef(onMsg); cb.current = onMsg;
  React.useEffect(() => { const h = (e: MessageEvent) => { if (e.source === own.current?.contentWindow && e.data?.ds) cb.current?.(e.data); }; addEventListener('message', h); return () => removeEventListener('message', h); }, []);
  return <iframe {...p} key={url} src={url} title={title} ref={(n) => { own.current = n; if (typeof ref === 'function') ref(n); else if (ref) ref.current = n; }} />;
});
const tell = (f: HTMLIFrameElement | null, m: any) => f?.contentWindow?.postMessage({ dsShell: 1, ...m }, location.origin);
const useWidth = () => { const ref = React.useRef<HTMLDivElement>(null), [w, setW] = React.useState(0); React.useLayoutEffect(() => { const e = ref.current; if (!e) return; const o = new ResizeObserver(() => setW(e.clientWidth)); o.observe(e); setW(e.clientWidth); return () => o.disconnect(); }, []); return [ref, w] as const; };

/* ───────── shared ───────── */
const Pill = ({ tone, children }: { tone: 'ok' | 'warn'; children: React.ReactNode }) => <span className={cx('inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium', tone === 'ok' ? 'bg-[var(--d-ok-bg)] text-[var(--d-ok)]' : 'bg-[var(--d-warn-bg)] text-[var(--d-warn)]')}><span className="h-1.5 w-1.5 rounded-full bg-current" />{children}</span>;
const CodeBlock = ({ code, title = 'React' }: { code: string; title?: string }) => {
  const [copied, setCopied] = React.useState(false);
  return (
    <div className="overflow-hidden rounded-2xl border border-d-border bg-[var(--d-code)]">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5"><span className="font-mono text-[12px] text-white/60">{title}</span>
        <button onClick={() => { navigator.clipboard?.writeText(code).catch(() => undefined); setCopied(true); setTimeout(() => setCopied(false), 1200); }} className="rounded-md px-2.5 py-1 text-[12px] font-medium text-white/80 hover:bg-white/10">{copied ? 'Copied ✓' : 'Copy'}</button></div>
      <pre tabIndex={0} aria-label="Code" className="max-h-[460px] overflow-auto p-5 text-[13px] leading-6 text-[#EDE7FA]"><code>{code}</code></pre>
    </div>);
};
const SectionTitle = ({ title, sub }: { title: string; sub?: string }) => <div><h2 className="text-[22px] font-semibold text-d-text">{title}</h2>{sub && <p className="mt-1 text-[14px] text-d-muted">{sub}</p>}</div>;
const Panel = ({ title, children, className }: { title: React.ReactNode; children: React.ReactNode; className?: string }) => <div className={cx('rounded-2xl border border-d-border bg-d-panel p-6', className)}><h3 className="mb-3 text-[16px] font-semibold text-d-text">{title}</h3>{children}</div>;
const Seg = <T extends string>({ value, options, onChange, label }: { value: T; options: [T, string][]; onChange: (v: T) => void; label: string }) => (
  <div className="flex items-center gap-2"><span className="text-[12px] text-d-muted">{label}</span>
    <span role="radiogroup" aria-label={label} className="flex gap-0.5 rounded-lg bg-d-bg p-0.5">{options.map(([k, l]) => (
      <button key={k} role="radio" aria-checked={value === k} onClick={() => onChange(k)} className={cx('rounded-md px-2.5 py-1 text-[12px] font-medium', value === k ? 'bg-d-panel text-d-accent shadow-sm' : 'text-d-muted hover:text-d-text')}>{l}</button>))}</span></div>);
const boxCls = 'h-9 w-full rounded-lg border border-d-border bg-d-bg px-2.5 text-[13px] text-d-text outline-none focus:border-d-accent';

/* ───────── playground controls ───────── */
type Ctl = { name: string; kind: 'bool' | 'select' | 'number' | 'text' | 'json'; options?: any[] };
type Ready = { story: string; args: Record<string, { v?: any; json?: boolean; fixed?: string }>; argTypes: Record<string, any>; fixed: boolean; list?: { key: string; note?: string }[] };
/** Editable props: what the example declares, then what the component's types say. */
function controlsOf(c: Comp, r: Ready | null): Ctl[] {
  if (!r || r.fixed) return [];
  const names = [...new Set([...Object.keys(r.argTypes), ...Object.keys(r.args), ...c.props.filter((p) => p.options || /^(boolean|string|number)$/.test(p.type)).map((p) => p.name)])];
  return names.flatMap((name): Ctl[] => {
    if (/^(className|style|ref|key|id|data-|aria-)/.test(name) || name.startsWith('…')) return [];
    const at = r.argTypes[name], p = c.props.find((x) => x.name === name), a = r.args[name], ck = typeof at?.control === 'object' ? at.control?.type : at?.control;
    if (at?.control === false || a?.fixed || /^on[A-Z]/.test(name)) return [];
    const options = at?.options ?? p?.options;
    if (options) return [{ name, kind: 'select', options }];
    if (ck === 'boolean' || p?.type === 'boolean' || typeof a?.v === 'boolean') return [{ name, kind: 'bool' }];
    if (ck === 'number' || ck === 'range' || p?.type === 'number' || typeof a?.v === 'number') return [{ name, kind: 'number' }];
    if (a?.json || ck === 'object') return a?.json ? [{ name, kind: 'json' }] : [];
    if (ck === 'text' || p?.type === 'string' || typeof a?.v === 'string') return [{ name, kind: 'text' }];
    return [];
  });
}
const JsonInput = ({ value, onChange }: { value: any; onChange: (v: any) => void }) => {
  const [t, setT] = React.useState(() => JSON.stringify(value, null, 1)), [bad, setBad] = React.useState(false);
  return <><textarea rows={4} value={t} onChange={(e) => { setT(e.target.value); try { onChange(JSON.parse(e.target.value)); setBad(false); } catch { setBad(true); } }} className={cx(boxCls, 'h-auto py-2 font-mono !text-[12px]')} />{bad && <span className="text-[12px] text-[var(--d-bad)]">Not valid JSON yet</span>}</>;
};
const ControlInput = ({ c, value, note, onChange }: { c: Ctl; value: any; note?: string; onChange: (v: any) => void }) => {
  const label = <span className="font-mono text-[12px] text-d-muted" title={note}>{c.name}</span>;
  if (c.kind === 'bool') return (
    <label className="flex items-center justify-between gap-3 py-0.5">{label}
      <button role="switch" aria-checked={!!value} aria-label={c.name} onClick={() => onChange(!value)} className={cx('relative h-5 w-9 shrink-0 rounded-full px-0.5 transition-colors', value ? 'bg-d-accent' : 'bg-d-border')}><span className={cx('block h-4 w-4 rounded-full bg-white shadow transition-transform', value && 'translate-x-4')} /></button></label>);
  if (c.kind === 'select') return (
    <div className="flex flex-col gap-1.5">{label}
      {c.options!.length <= 4 && c.options!.join('').length < 30 ? <span className="flex gap-1 rounded-lg bg-d-bg p-1">{c.options!.map((o) => <button key={String(o)} onClick={() => onChange(o)} className={cx('min-w-0 flex-1 truncate rounded-md px-2 py-1 text-[12px] font-medium', value === o ? 'bg-d-panel text-d-accent shadow-sm' : 'text-d-muted hover:text-d-text')}>{String(o)}</button>)}</span>
        : <select aria-label={c.name} value={String(value ?? '')} onChange={(e) => onChange(c.options!.find((o) => String(o) === e.target.value))} className={boxCls}>{value === undefined && <option value="">—</option>}{c.options!.map((o) => <option key={String(o)}>{String(o)}</option>)}</select>}</div>);
  if (c.kind === 'json') return <div className="flex flex-col gap-1.5">{label}<JsonInput value={value} onChange={onChange} /></div>;
  return <label className="flex flex-col gap-1.5">{label}<input type={c.kind === 'number' ? 'number' : 'text'} value={value ?? ''} onChange={(e) => onChange(e.target.value === '' ? '__unset' : c.kind === 'number' ? Number(e.target.value) : e.target.value)} className={boxCls} /></label>;
};
const def = (p?: Prop) => { const d = p?.def; if (d === undefined) return undefined; if (/^'.*'$/.test(d)) return d.slice(1, -1); if (d === 'true' || d === 'false') return d === 'true'; return isNaN(Number(d)) ? undefined : Number(d); };

/* ───────── the real product, with the component outlined ───────── */
const InProduct = ({ c }: { c: Comp }) => {
  const [i, setI] = React.useState(0), [hl, setHl] = React.useState(true), [found, setFound] = React.useState<number | null>(null), [dev, setDev] = React.useState<'web' | 'mobile'>('web');
  const [box, w] = useWidth(), f = React.useRef<HTMLIFrameElement>(null), pg = c.pages[i];
  React.useEffect(() => { setFound(null); }, [i]);
  React.useEffect(() => { tell(f.current, { t: 'hl', on: hl }); }, [hl]);
  if (!pg) return <Panel title="Not on a page yet"><p className="text-[14px] leading-6 text-d-body">No page uses this component yet, or it opens only after several steps. Its live examples are in the Playground tab.</p></Panel>;
  const W = dev === 'mobile' ? 390 : 1440, H = dev === 'mobile' ? 800 : 900, z = w ? Math.min(1, w / W) : 1;
  const url = src('app', { file: c.file!, c: c.tag, via: pg.via, n: pg.n ? String(pg.n) : undefined, route: PORTAL ? pg.r : undefined }, PORTAL ? '' : `#${pg.r}`);
  return (<>
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl border border-d-border bg-d-panel px-5 py-3">
      <label className="flex min-w-0 items-center gap-2"><span className="text-[12px] text-d-muted">Page</span><select value={i} onChange={(e) => setI(Number(e.target.value))} className={cx(boxCls, '!w-auto max-w-[320px]')}>{c.pages.map((p, k) => <option key={k} value={k}>{p.label ?? pageName(p.r)}{p.via ? ` · ${after(p.via)}` : ''}</option>)}</select></label>
      {PORTAL && <Seg label="Screen" value={dev} onChange={setDev} options={[['web', 'Web'], ['mobile', 'Mobile']]} />}
      <Seg label="Outline" value={hl ? 'on' : 'off'} onChange={(v) => setHl(v === 'on')} options={[['on', 'On'], ['off', 'Off']]} />
      <span aria-live="polite" className="text-[12px] text-d-muted">{found === null ? 'Loading the page…' : found ? `${found} on screen` : pg.maybe ? 'Not on screen yet: it opens from an action on this page' : 'Not on screen right now'}</span>
      <a href={PORTAL ? `${TXT.live}/levntura-eg/${pg.r}` : `${TXT.live}/#${pg.r}`} target="_blank" rel="noreferrer" className="ml-auto text-[13px] font-medium text-d-accent">Open in the {PORTAL ? 'portal' : 'system'} ↗</a>
    </div>
    <div ref={box}><div className={cx('overflow-hidden rounded-2xl border border-d-border bg-white', dev === 'mobile' && 'mx-auto')} style={{ height: H * z, width: W * z }}>
      <Frame ref={f} url={url} title={`${c.name} in ${TXT.product}`} onMsg={(m) => { if (m.t === 'found') { setFound(m.n); if (!hl) tell(f.current, { t: 'hl', on: false }); } }} style={{ width: W, height: H, border: 0, transform: `scale(${z})`, transformOrigin: '0 0' }} /></div></div>
    <p className="text-[13px] text-d-muted">This is the real {PORTAL ? 'portal' : 'system'} running on sample data. Click through it; the outline follows the component.</p>
  </>);
};

/* ───────── component page ───────── */
type Vw = 'auto' | '1280' | '768' | '390';
type Tab = 'playground' | 'in-ticlick' | 'instructions' | 'code';
const TABS: [Tab, string][] = [['playground', 'Playground'], ['in-ticlick', TXT.where], ['instructions', 'Instructions'], ['code', 'Code']];

const ComponentPage = ({ c, data }: { c: Comp; data: Data }) => {
  const live = PORTAL ? !!c.live : c.stories.length > 0;
  const fromHash = (): Tab => { const t = location.hash.split('--')[1] as Tab; return TABS.some(([k]) => k === t) ? t : live ? 'playground' : 'in-ticlick'; };
  const [tab, setTabState] = React.useState<Tab>(fromHash), [story, setStory] = React.useState(PORTAL ? '' : c.stories[0]?.key ?? '');
  const [ready, setReady] = React.useState<Ready | null>(null), [edit, setEdit] = React.useState<Record<string, any>>({}), [code, setCode] = React.useState(''), [h, setH] = React.useState(0), [err, setErr] = React.useState('');
  const [ctx, setCtx] = React.useState<'isolated' | 'page'>('isolated'), [bg, setBg] = React.useState<'canvas' | 'card'>('canvas'), [vw, setVw] = React.useState<Vw>((PORTAL ? /Overlays|Program|Cards|Navigation/.test(c.group) || c.id === 'hero' : /Organisms|Templates/.test(c.group)) ? '1280' : 'auto'), [ver, setVer] = React.useState(0);
  const [axe, setAxe] = React.useState<any>(null);
  const f = React.useRef<HTMLIFrameElement>(null), [box, bw] = useWidth();
  React.useEffect(() => { const onH = () => setTabState(fromHash()); addEventListener('hashchange', onH); return () => removeEventListener('hashchange', onH); }, []);
  const setTab = (t: Tab) => { setTabState(t); history.replaceState(null, '', `#${c.id}--${t}`); };
  const pick = (s: string) => { setStory(s); setReady(null); setEdit({}); setCode(''); setErr(''); };
  const change = (k: string, v: any) => { const n = { ...edit, [k]: v }; setEdit(n); tell(f.current, { t: 'args', args: n }); };
  const reset = () => { setEdit({}); setVer((v) => v + 1); tell(f.current, { t: 'reset' }); };
  const base = { f: c.storyFile, c: c.tag, s: story || undefined };
  const examples: Story[] = PORTAL ? (ready?.list ?? []).map((l) => ({ key: l.key, name: words(l.key), note: l.note })) : c.stories;
  const names = React.useRef<Story[]>([]); if (examples.length) names.current = examples;
  const cur = names.current.find((s) => s.key === (story || ready?.story)) ?? names.current[0];
  const ctls = controlsOf(c, ready), selects = ctls.filter((x) => x.kind === 'select' && x.options!.length > 1 && x.options!.length <= 14 && x.options!.every((o) => typeof o === 'string')).slice(0, 5);
  const shown = code && !ready?.fixed ? code : cur?.source || c.source || '';
  const wide = ctx === 'page' || vw === '1280', pageW = ctx === 'page' ? 1240 : 1330, z = wide && bw ? Math.min(1, bw / pageW) : 1;
  const url = src('frame', { ...base, bg: bg === 'card' ? 'card' : undefined, narrow: (vw === '768' || vw === '390') && '1', page: ctx === 'page' ? (c.pages.find((p) => !p.r.includes('create'))?.r ?? 'leads') : undefined });
  const onMsg = (m: any) => { if (m.t === 'ready') { setReady(m); if (Object.keys(edit).length) tell(f.current, { t: 'args', args: edit }); } if (m.t === 'code') setCode(m.code); if (m.t === 'size') setH(m.h); if (m.t === 'error') setErr(m.message); };
  const idx = data.components.indexOf(c), prev = data.components[idx - 1], next = data.components[idx + 1];
  const wideH = Math.max(420, Math.min(960, h || 420)), frameH = Math.max(360, Math.min(860, h || 380));
  const none = <Panel title="Live example"><p className="text-[14px] leading-6 text-d-body">{c.group === 'Pages' ? 'This is a full page. Use it' : 'This component has no separate example yet. See it'} in the <button onClick={() => setTab('in-ticlick')} className="font-medium text-d-accent underline">{TXT.where}</button> tab.</p></Panel>;
  return (
    <div className="mx-auto flex max-w-[1320px] flex-col gap-6 px-4 py-6 sm:px-6 lg:gap-8 lg:px-10 lg:py-10">
      <header className="flex flex-col gap-4">
        <span className="text-[12px] font-medium uppercase tracking-[.14em] text-d-accent">Components · {c.group}</span>
        <div className="flex flex-wrap items-center gap-3"><h1 className="text-[30px] font-semibold leading-[38px] text-d-text sm:text-[44px] sm:leading-[52px]">{words(c.name)}</h1>{c.frozen && <Pill tone="warn">Locked</Pill>}</div>
        {c.note && <p className="line-clamp-4 max-w-[820px] text-[16px] leading-7 text-d-body">{rich(c.note)}</p>}
        <div className="flex flex-wrap gap-2 text-[13px]">
          <a href={TXT.figma} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-d-border px-3 py-1.5 text-d-body hover:border-d-accent hover:text-d-accent">Figma ↗</a>
          {c.file && <a href={`${REPO}/blob/${data.branch}/${c.file}`} target="_blank" rel="noreferrer" className="inline-flex min-w-0 items-center gap-1.5 break-all rounded-lg border border-d-border px-3 py-1.5 font-mono text-[12px] text-d-body hover:border-d-accent hover:text-d-accent">{c.file.replace('packages/ds/src/', '')} ↗</a>}
        </div>
      </header>

      <div role="tablist" aria-label="Component documentation" className="sticky top-0 z-20 -mx-2 flex gap-1 overflow-x-auto overflow-y-hidden border-b border-d-border bg-d-bg/90 px-2 backdrop-blur">
        {TABS.map(([k, l]) => (
          <button key={k} role="tab" id={`tab-${k}`} aria-selected={tab === k} aria-controls={`panel-${k}`} onClick={() => setTab(k)}
            onKeyDown={(e) => { const i = TABS.findIndex(([t]) => t === k), d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? 3 : 0; if (d) { const n = TABS[(i + d) % 4]![0]; setTab(n); document.getElementById(`tab-${n}`)?.focus(); } }}
            className={cx('-mb-px shrink-0 border-b-2 px-4 py-3 text-[14px] font-medium transition-colors', tab === k ? 'border-d-accent text-d-accent' : 'border-transparent text-d-muted hover:text-d-text')}>{l}</button>))}
      </div>

      <section role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="flex min-w-0 flex-col gap-6">
        {tab === 'playground' && (!live ? none : <>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl border border-d-border bg-d-panel px-5 py-3">
            {names.current.length > 1 && <label className="flex min-w-0 items-center gap-2"><span className="text-[12px] text-d-muted">Example</span><select value={cur?.key ?? ''} onChange={(e) => pick(e.target.value)} className={cx(boxCls, '!w-auto max-w-[260px]')}>{names.current.map((s) => <option key={s.key} value={s.key}>{s.name}</option>)}</select></label>}
            {!PORTAL && c.group !== 'Templates' && <Seg label="Context" value={ctx} onChange={(v) => { setCtx(v); setH(0); }} options={[['isolated', 'Isolated'], ['page', 'In a Ticlick page']]} />}
            {ctx === 'isolated' && <Seg label="Surface" value={bg} onChange={setBg} options={[['canvas', 'Canvas'], ['card', 'White']]} />}
            {ctx === 'isolated' && <Seg label="Width" value={vw} onChange={setVw} options={[['auto', 'Auto'], ['1280', PORTAL ? 'Web' : '1280'], ['768', '768'], ['390', PORTAL ? 'Mobile' : '390']]} />}
          </div>
          {cur?.note && <p className="-mb-2 text-[14px] leading-6 text-d-muted">{rich(cur.note)}</p>}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
            <div className="flex min-w-0 flex-col gap-4">
              <div ref={box} className="relative overflow-hidden rounded-2xl border border-d-border bg-white" style={{ height: ctx === 'page' ? 780 * z : vw === '1280' ? Math.max(300, wideH * z) : frameH }}>
                <span className="pointer-events-none absolute left-3 top-3 z-10 rounded-md bg-d-panel/90 px-2 py-0.5 text-[11px] font-medium text-d-muted shadow-sm">Live</span>
                <Frame ref={f} url={url} title={`${c.name} example`} onMsg={onMsg} className={wide ? 'block' : 'mx-auto block'} style={wide ? { width: pageW, height: ctx === 'page' ? 780 : Math.max(300 / z, wideH), border: 0, transform: `scale(${z})`, transformOrigin: '0 0' } : { width: vw === 'auto' ? '100%' : Number(vw), maxWidth: vw === 'auto' ? '100%' : undefined, height: '100%', border: 0 }} />
              </div>
              {err && <p role="alert" className="text-[13px] text-[var(--d-bad)]">This example could not start: {err}</p>}
              {shown && <CodeBlock code={shown} title={!ready?.fixed ? 'React' : cur?.source ? 'Example source' : 'Component source'} />}
            </div>
            <aside className="flex h-fit flex-col gap-4 rounded-2xl border border-d-border bg-d-panel p-5">
              <div className="flex items-center justify-between"><h3 className="text-[14px] font-semibold text-d-text">Props</h3><button onClick={reset} className="text-[12px] font-medium text-d-accent">Reset</button></div>
              {ctls.map((x) => <ControlInput key={`${story}-${ver}-${x.name}`} c={x} note={c.props.find((p) => p.name === x.name)?.note} value={x.name in edit ? (edit[x.name] === '__unset' ? undefined : edit[x.name]) : ready?.args[x.name]?.v ?? def(c.props.find((p) => p.name === x.name))} onChange={(v) => change(x.name, v)} />)}
              {ready && !ctls.length && <p className="text-[13px] leading-5 text-d-body">{ready.fixed ? 'This example runs on its own sample data. Use it directly in the preview.' : 'Nothing to set here. Use it directly in the preview.'}</p>}
              <p className="border-t border-d-border pt-3 text-[12px] leading-5 text-d-muted">The preview is the real React component: click, type and hover it.</p>
            </aside>
          </div>
        </>)}

        {tab === 'in-ticlick' && <InProduct c={c} />}

        {tab === 'instructions' && (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Panel title="Overview" className="md:col-span-2"><p className="whitespace-pre-line text-[14px] leading-6 text-d-body">{c.note ? rich(c.note) : 'No description in the code yet.'}</p>{c.frozen && <p className="mt-3 text-[14px] leading-6 text-[var(--d-warn)]">Locked component: it changes only after Saeed unlocks it.</p>}</Panel>
            {names.current.length > 0 && <Panel title="Variants and states" className="md:col-span-2"><ul className="grid grid-cols-1 gap-x-8 gap-y-2 text-[14px] leading-6 text-d-body lg:grid-cols-2">{names.current.map((s) => <li key={s.key}><button onClick={() => { pick(s.key); setTab('playground'); }} className="font-medium text-d-accent hover:underline">{s.name}</button>{s.note && <span> — {rich(s.note)}</span>}</li>)}</ul></Panel>}
            <Panel title={`Where it is used`}>{c.pages.length ? <ul className="flex list-disc flex-col gap-2 pl-5 text-[14px] leading-6 text-d-body">{c.pages.map((p, i) => <li key={i}>{p.label ?? pageName(p.r)}{p.via && <span className="text-d-muted"> — {/^\d+$/.test(p.via) ? 'click a row' : `after “${p.via}”`}</span>}</li>)}</ul> : <p className="text-[14px] text-d-body">No page found yet.</p>}</Panel>
            <Panel title="General rules"><ul className="flex list-disc flex-col gap-2 pl-5 text-[14px] leading-6 text-d-body"><li>Use tokens for colours, spacing and radius, not raw values.</li><li>Icons come from the Vuesax set.</li><li>English only, left to right, light mode only.</li><li>A change to a component applies everywhere it is used.</li></ul></Panel>
            {live && <Panel title="Accessibility check" className="md:col-span-2"><p className="mb-3 text-[13px] text-d-muted">Runs now on the first example (axe, WCAG 2.2 A and AA rules). It covers what can be checked automatically.</p>
              {!axe ? <p className="text-[14px] text-d-body">Checking…</p> : axe.error ? <p className="text-[14px] text-d-body">The check could not run on this example.</p> : <><p className="text-[14px] text-d-body"><b className="text-[var(--d-ok)]">{axe.passes} rules passed</b>{axe.violations.length ? <> · <b className="text-[var(--d-bad)]">{axe.violations.length} to fix</b></> : ' · nothing to fix'}</p>
                <ul className="mt-2 flex list-disc flex-col gap-1.5 pl-5 text-[14px] leading-6 text-d-body">{axe.violations.map((v: any) => <li key={v.id}>{v.help} <span className="text-d-muted">({v.impact}, {v.n} {v.n === 1 ? 'place' : 'places'})</span></li>)}</ul></>}
              <Frame url={src('frame', { ...base, s: c.stories[0]?.key || undefined, axe: '1' })} title="Accessibility check" tabIndex={-1} aria-hidden onMsg={(m) => { if (m.t === 'a11y') setAxe(m); if (m.t === 'error') setAxe({ error: 1 }); }} style={{ position: 'fixed', left: -3000, top: 0, width: 1280, height: 800, border: 0 }} /></Panel>}
          </div>)}

        {tab === 'code' && (<>
          <CodeBlock title="Import" code={PORTAL ? `import { ${c.tag} } from '${c.file!.replace(/^src\//, './').replace(/\.tsx$/, '')}'` : `import { ${c.tag} } from '@/${(c.file ?? '').replace('packages/ds/src/', '').replace(/\/[^/]+\.tsx$/, '')}';`} />
          {live && <CodeBlock title={cur?.source || (code && !ready?.fixed) ? cur?.name || 'Example' : 'Component source'} code={shown || 'Loading…'} />}
          {live && !ready && <Frame url={src('frame', base)} title="Example" aria-hidden tabIndex={-1} onMsg={onMsg} style={{ position: 'fixed', left: -3000, top: 0, width: 1280, height: 800, border: 0 }} />}
          {selects.map((x) => <GridFrame key={x.name} prop={x.name} options={x.options!} url={src('frame', { ...base, grid: x.name, o: x.options!.join('|') })} />)}
          {c.props.length > 0 && <div className="overflow-x-auto rounded-2xl border border-d-border bg-d-panel">
            <table className="w-full min-w-[640px] text-left text-[14px]"><caption className="px-5 pb-3 pt-4 text-left text-[16px] font-semibold text-d-text">Props</caption>
              <thead className="bg-d-bg text-[12px] uppercase tracking-wider text-d-muted"><tr>{['Prop', 'Type / values', 'Default', 'Notes'].map((t) => <th key={t} scope="col" className="px-5 py-3 font-medium">{t}</th>)}</tr></thead>
              <tbody>{c.props.map((p) => <tr key={p.name} className="border-t border-d-border align-top"><th scope="row" className="whitespace-nowrap px-5 py-3 text-left font-mono text-[13px] font-normal text-d-accent">{p.name}{p.required && <span className="text-[var(--d-bad)]" title="Required"> *</span>}</th>
                <td className="max-w-[340px] px-5 py-3 text-d-body">{p.options ? p.options.map((o) => <code key={o} className="mb-1 mr-1.5 inline-block rounded bg-d-bg px-1.5 py-0.5 font-mono text-[12px]">{o}</code>) : <code className="break-words font-mono text-[12px]">{p.type || '—'}</code>}</td>
                <td className="px-5 py-3 font-mono text-[12px] text-d-muted">{p.def ?? '—'}</td><td className="px-5 py-3 text-[13px] leading-5 text-d-body">{rich(p.note)}</td></tr>)}</tbody></table></div>}
          {PORTAL && c.source && shown !== c.source && <CodeBlock title={`Source · ${c.file}`} code={c.source} />}
        </>)}
      </section>

      <nav aria-label="Pagination" className="grid grid-cols-1 gap-4 border-t border-d-border pt-8 sm:grid-cols-2">
        {prev ? <a href={`#${prev.id}`} className="rounded-2xl border border-d-border p-4 hover:border-d-accent"><span className="text-[12px] text-d-muted">← Previous</span><p className="text-[15px] font-semibold text-d-text">{words(prev.name)}</p></a> : <span />}
        {next && <a href={`#${next.id}`} className="rounded-2xl border border-d-border p-4 text-right hover:border-d-accent"><span className="text-[12px] text-d-muted">Next →</span><p className="text-[15px] font-semibold text-d-text">{words(next.name)}</p></a>}
      </nav>
    </div>);
};
const GridFrame = ({ prop, options, url }: { prop: string; options: string[]; url: string }) => {
  const [h, setH] = React.useState(260);
  return <div className="flex flex-col gap-3"><h3 className="text-[16px] font-semibold text-d-text">{prop} <span className="text-[13px] font-normal text-d-muted">{options.length} values</span></h3><div className="overflow-hidden rounded-2xl bg-white"><Frame url={url} title={`Every value of ${prop}`} onMsg={(m) => { if (m.t === 'size') setH(m.h + 8); }} style={{ width: '100%', height: h, border: 0, display: 'block' }} /></div></div>;
};

/* ───────── foundations, home ───────── */
const Foundation = ({ id, data }: { id: string; data: Data }) => {
  const f = data.foundations.find((x) => x.id === id), [h, setH] = React.useState(600);
  if (!f) return <Missing />;
  return <article className="mx-auto flex max-w-[1240px] flex-col gap-8 px-4 py-6 sm:px-10 sm:py-10"><header className="flex flex-col gap-3"><span className="text-[12px] font-medium uppercase tracking-[.14em] text-d-accent">Foundations</span><h1 className="text-[30px] font-semibold text-d-text sm:text-[44px]">{f.name}</h1>{f.note && <p className="text-[16px] text-d-body">{rich(f.note)}</p>}</header>
    <div className="overflow-hidden rounded-2xl border border-d-border bg-white"><Frame url={PORTAL ? src('frame', { foundation: f.key }) : src('frame', { f: f.file, c: f.key, s: f.key, bg: 'card', narrow: '1' })} title={f.name} onMsg={(m) => { if (m.t === 'size') setH(m.h + 8); }} style={{ width: '100%', height: h, border: 0, display: 'block' }} /></div></article>;
};
const Missing = () => <div className="p-10"><h1 className="text-[28px] font-semibold text-d-text">Component not found</h1><p className="mt-2 text-d-body">It may have been renamed. <a href="#home" className="font-medium text-d-accent underline">Back to all components</a></p></div>;

/** A small live picture; it loads when it is near the screen and stops when it leaves. */
const Thumb = ({ c }: { c: Comp }) => {
  const ref = React.useRef<HTMLDivElement>(null), [on, setOn] = React.useState(false), live = PORTAL ? c.live : c.stories.length > 0;
  React.useEffect(() => { let t = 0; const o = new IntersectionObserver(([e]) => { clearTimeout(t); t = window.setTimeout(() => setOn(e!.isIntersecting), e!.isIntersecting ? 150 : 1500); }, { rootMargin: '120px' }); o.observe(ref.current!); return () => { clearTimeout(t); o.disconnect(); }; }, []);
  return <div ref={ref} className="pointer-events-none relative flex h-44 items-center justify-center overflow-hidden bg-[#F9F8FA]">
    {live ? on && <iframe src={src('frame', { f: c.storyFile, c: c.tag, s: c.stories[0]?.key || undefined, thumb: '1' })} title="" aria-hidden tabIndex={-1} style={{ border: 0, width: '200%', height: '200%', transform: 'scale(.5)', flexShrink: 0 }} />
      : <span className="px-4 text-center text-[13px] text-[#6D5E88]">{c.group === 'Pages' ? 'Full page' : `See it ${TXT.where.toLowerCase().replace('ticlick', 'Ticlick')}`}</span>}</div>;
};
const Home = ({ data }: { data: Data }) => (
  <div className="mx-auto flex max-w-[1240px] flex-col gap-10 px-4 py-6 sm:px-6 lg:gap-14 lg:px-10 lg:py-10">
    <header className="relative overflow-hidden rounded-[28px] border border-d-border bg-d-panel px-5 py-8 sm:px-12 sm:py-14">
      <div className="pointer-events-none absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full opacity-60 blur-3xl" style={{ background: `radial-gradient(circle, ${PORTAL ? 'rgba(89,98,237,.35)' : 'rgba(91,49,170,.35)'}, transparent 65%)` }} />
      <div className="pointer-events-none absolute -bottom-32 right-40 h-[320px] w-[320px] rounded-full opacity-50 blur-3xl" style={{ background: 'radial-gradient(circle, rgba(253,129,0,.30), transparent 65%)' }} />
      <div className="relative flex flex-col gap-6">
        <TiclickLogo height={44} className="text-d-text" />
        <h1 className="max-w-[760px] text-[32px] font-semibold leading-[40px] tracking-tight text-d-text sm:text-[52px] sm:leading-[60px]">{TXT.head}</h1>
        <p className="max-w-[640px] text-[17px] leading-7 text-d-body">Every component as it is now: a live playground, its place in the real {PORTAL ? 'portal' : 'system'}, and its React code.</p>
        <div className="flex flex-wrap gap-3">
          <a href={`#${data.components.find((c) => /^(button|btn)$/.test(c.id))?.id ?? data.components[0]!.id}`} className="rounded-xl bg-[#5B31AA] px-5 py-3 text-[14px] font-medium text-white hover:bg-[#7C5ABB]">Browse components</a>
          <a href={TXT.live} target="_blank" rel="noreferrer" className="rounded-xl border border-d-border px-5 py-3 text-[14px] font-medium text-d-text hover:border-d-accent">{TXT.liveLabel} ↗</a>
          <a href={TXT.figma} target="_blank" rel="noreferrer" className="rounded-xl border border-d-border px-5 py-3 text-[14px] font-medium text-d-text hover:border-d-accent">Figma ↗</a>
        </div>
        <a href="https://saeed.design" target="_blank" rel="noreferrer" className="mt-2 flex w-fit items-center gap-4 rounded-2xl border border-d-border bg-d-bg px-5 py-4 hover:border-d-accent">
          <img src={photo} alt="Saeed Gamal" width={56} height={56} className="h-14 w-14 rounded-full object-cover ring-2 ring-[var(--d-accent-soft)]" />
          <span className="flex flex-col"><span className="text-[11px] font-medium uppercase tracking-wider text-d-muted">Designed & built by</span><span className="text-[18px] font-semibold text-d-text">Saeed Gamal</span><span className="text-[14px] text-d-body">Sr. Product Designer · <span className="text-d-accent underline">saeed.design</span> ↗</span></span></a>
        <div className="mt-2 flex flex-wrap gap-x-10 gap-y-4">{([[data.components.length, 'Components'], ...(PORTAL ? [[data.components.filter((c) => c.live).length, 'With a playground']] : [[data.components.reduce((n, c) => n + c.stories.length, 0).toLocaleString('en-US'), 'Live examples']]), [new Date(data.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }), 'Last update']] as [React.ReactNode, string][]).map(([n, l]) => <div key={l}><p className="text-[28px] font-semibold text-d-text">{n}</p><p className="text-[13px] text-d-muted">{l}</p></div>)}</div>
      </div>
    </header>
    <section className="flex flex-col gap-5"><SectionTitle title="Foundations" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{data.foundations.map((f) => <a key={f.id} href={`#foundation-${f.id}`} className="group flex items-center gap-4 rounded-2xl border border-d-border bg-d-panel p-5 hover:border-d-accent"><span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--d-accent-soft)] text-[18px] text-d-accent">{({ colors: '●', typography: 'Aa', 'control-heights': '↕', radii: '◜', elevation: '▢', icons: '✦' } as Record<string, string>)[f.id] ?? '◆'}</span><span className="text-[15px] font-semibold text-d-text group-hover:text-d-accent">{f.name}</span></a>)}</div></section>
    {data.groups.map((g) => { const l = data.components.filter((c) => c.group === g); return (
      <section key={g} className="flex flex-col gap-5"><SectionTitle title={g} sub={`${l.length} ${g === 'Pages' ? 'pages' : 'components'}`} />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">{l.map((c) => (
          <a key={c.id} href={`#${c.id}`} className="group flex flex-col overflow-hidden rounded-2xl border border-d-border bg-d-panel transition hover:-translate-y-0.5 hover:border-d-accent hover:shadow-lg"><Thumb c={c} />
            <div className="flex items-center justify-between gap-2 border-t border-d-border px-4 py-3.5"><span className="truncate text-[15px] font-semibold text-d-text group-hover:text-d-accent">{words(c.name)}</span>{c.frozen && <Pill tone="warn">Locked</Pill>}</div></a>))}</div></section>); })}
  </div>);

/* ───────── shell ───────── */
export const App = () => {
  const [data, setData] = React.useState<Data | null>(null), [bad, setBad] = React.useState(false);
  const [route, setRoute] = React.useState<Route>(parse), [q, setQ] = React.useState(''), [navOpen, setNavOpen] = React.useState(false), [mode, toggle] = useMode();
  const search = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => { document.title = PORTAL ? 'Student Portal — Ticlick Design System' : 'Ticlick Design System'; fetch(`/${K}.json`).then((r) => { if (!r.ok) throw 0; return r.json(); }).then(setData).catch(() => setBad(true)); }, []);
  React.useEffect(() => {
    const h = () => { setRoute(parse()); setNavOpen(false); document.getElementById('main')?.scrollTo(0, 0); };
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setNavOpen(false); if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); search.current?.focus(); } };
    addEventListener('hashchange', h); addEventListener('keydown', k);
    return () => { removeEventListener('hashchange', h); removeEventListener('keydown', k); };
  }, []);
  const comp = route.page === 'component' ? data?.components.find((c) => c.id === route.id) : undefined, s = q.trim().toLowerCase().replace(/\s/g, '');
  const item = (href: string, label: React.ReactNode, active: boolean, extra?: React.ReactNode) => <a key={href} href={href} aria-current={active ? 'page' : undefined} className={cx('flex items-center justify-between rounded-lg px-3 py-[7px] text-[14px] transition-colors', active ? 'bg-[var(--d-accent-soft)] font-medium text-d-accent' : 'text-d-body hover:bg-[var(--d-hover)] hover:text-d-text')}><span className="truncate">{label}</span>{extra}</a>;
  const product = <span className="flex shrink-0 gap-0.5 rounded-xl border border-d-border bg-d-bg p-1" role="group" aria-label="Product">{[['/', 'System', !PORTAL], ['/portal', 'Portal', PORTAL]].map(([h, l, on]) => <a key={l as string} href={h as string} aria-current={on ? 'true' : undefined} className={cx('rounded-lg px-3 py-1.5 text-[13px] font-medium', on ? 'bg-[#5B31AA] text-white' : 'text-d-body hover:text-d-text')}>{l}</a>)}</span>;
  return (
    <div className="flex h-[100dvh] flex-col bg-d-bg font-sans">
      <header className="z-20 flex h-16 shrink-0 items-center gap-2 border-b border-d-border bg-d-panel px-3 sm:gap-4 sm:px-5">
        <button onClick={() => setNavOpen(!navOpen)} aria-label="Menu" aria-expanded={navOpen} aria-controls="docs-nav" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-d-border text-d-body hover:border-d-accent lg:hidden"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg></button>
        <a href="#home" aria-label="Overview" className="hidden shrink-0 items-center gap-3 text-d-text sm:flex lg:w-[244px]"><TiclickLogo height={22} /><span className="hidden h-5 w-px bg-d-border lg:inline-block" /><span className="hidden text-[14px] font-medium text-d-body lg:inline">Design System</span></a>
        {product}
        <div className="relative min-w-0 flex-1 md:max-w-[340px]"><input ref={search} value={q} onChange={(e) => { setQ(e.target.value); if (e.target.value) setNavOpen(true); }} onKeyDown={(e) => { const m = s && data?.components.find((c) => c.name.toLowerCase().includes(s)); if (e.key === 'Enter' && m) { location.hash = m.id; setNavOpen(false); } }} aria-label="Search components" placeholder="Search…" className="h-10 w-full rounded-xl border border-d-border bg-d-bg px-4 text-[14px] text-d-text outline-none placeholder:text-d-muted focus:border-d-accent md:pr-14" /><kbd className="absolute right-3 top-2.5 hidden rounded-md border border-d-border px-1.5 text-[11px] text-d-muted md:block">⌘K</kbd></div>
        <span className="hidden flex-1 md:block" />
        <a href="https://saeed.design" target="_blank" rel="noreferrer" className="hidden rounded-full bg-[var(--d-accent-soft)] px-3 py-1 text-[12px] font-medium text-d-accent xl:inline">by Saeed Gamal · Sr. Product Designer ↗</a>
        <a href={TXT.live} target="_blank" rel="noreferrer" className="hidden rounded-lg px-3 py-2 text-[14px] text-d-body hover:bg-[var(--d-hover)] hover:text-d-text md:inline">{TXT.liveLabel}</a>
        <button onClick={toggle} aria-label={mode === 'dark' ? 'Light mode' : 'Dark mode'} title={mode === 'dark' ? 'Light mode' : 'Dark mode'} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-d-border text-d-body hover:border-d-accent hover:text-d-accent">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{mode === 'dark' ? <><circle cx="12" cy="12" r="4.5" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></> : <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />}</svg></button>
      </header>
      <div className="relative flex min-h-0 flex-1">
        {navOpen && <button aria-label="Close menu" onClick={() => setNavOpen(false)} className="fixed inset-0 top-16 z-30 bg-black/40 lg:hidden" />}
        <aside id="docs-nav" aria-label="Components" className={cx('w-[264px] shrink-0 overflow-auto border-r border-d-border bg-d-panel px-3 py-5', 'max-lg:fixed max-lg:bottom-0 max-lg:left-0 max-lg:top-16 max-lg:z-40 max-lg:w-[min(300px,85vw)] max-lg:shadow-2xl max-lg:transition-transform', navOpen ? 'max-lg:translate-x-0' : 'max-lg:invisible max-lg:-translate-x-full')}>
          {!s && <>{item('#home', <span className="flex items-center gap-2"><TiclickMark size={16} />Overview</span>, route.page === 'home')}
            <p className="mb-1 mt-5 px-3 text-[11px] font-medium uppercase tracking-[.14em] text-d-muted">Foundations</p>{data?.foundations.map((f) => item(`#foundation-${f.id}`, f.name, route.page === 'foundation' && route.id === f.id))}</>}
          {data?.groups.map((g) => { const l = data.components.filter((c) => c.group === g && c.name.toLowerCase().replace(/\s/g, '').includes(s)); return l.length ? <React.Fragment key={g}><p className="mb-1 mt-5 px-3 text-[11px] font-medium uppercase tracking-[.14em] text-d-muted">{g} · {l.length}</p>{l.map((c) => item(`#${c.id}`, words(c.name), comp === c, c.frozen ? <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--d-warn)]" title="Locked" /> : undefined))}</React.Fragment> : null; })}
          {s && data && !data.components.some((c) => c.name.toLowerCase().replace(/\s/g, '').includes(s)) && <p className="px-3 text-[14px] text-d-muted">No component matches “{q}”.</p>}
          {!PORTAL && !s && <div className="mt-8 border-t border-d-border px-3 pt-4 text-[12px] leading-5 text-d-muted"><span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[var(--d-warn)]" />Locked: changes only after Saeed unlocks it.</div>}
        </aside>
        <main id="main" className="min-w-0 flex-1 overflow-auto">
          {bad && <div className="p-10"><p className="text-d-body">The component list did not load.</p><button onClick={() => location.reload()} className="mt-3 rounded-xl bg-[#5B31AA] px-5 py-3 text-[14px] font-medium text-white">Try again</button></div>}
          {!data && !bad && <div aria-busy="true" aria-label="Loading" className="mx-auto max-w-[1240px] p-10"><div className="h-72 animate-pulse rounded-[28px] bg-d-panel" /></div>}
          {data && route.page === 'home' && <Home data={data} />}
          {data && route.page === 'foundation' && <Foundation key={route.id} id={route.id} data={data} />}
          {data && route.page === 'component' && (comp ? <ComponentPage key={comp.id} c={comp} data={data} /> : <Missing />)}
          {data && <footer className="border-t border-d-border px-4 py-6 text-[12px] text-d-muted sm:px-10">Ticlick Design System · {TXT.product} · built from <a href={`${REPO}/commit/${data.commit}`} target="_blank" rel="noreferrer" className="font-mono underline">{data.branch}@{data.commit}</a> · Designed & built by <a href="https://saeed.design" target="_blank" rel="noreferrer" className="font-medium text-d-accent underline">Sr. Product Designer Saeed Gamal — saeed.design</a></footer>}
        </main>
      </div>
    </div>);
};

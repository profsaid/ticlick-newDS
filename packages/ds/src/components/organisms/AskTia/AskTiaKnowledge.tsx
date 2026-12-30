import { Select } from '@/components/atoms/Select';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { clsx } from 'clsx';
import './AskTia.css';
import { TiaIcons as I, TiaVi } from './icons';
import { useTiaUi } from './tiaUi';
import { Icon } from '@/components/atoms/Icon';

/* ------------------------------------------------------------------ the centred dialog (tx-mo / tx-md) */
export interface TiaDialogProps {
  title: string;
  sub?: ReactNode;
  /** `sm` = the small confirm dialog. */
  size?: 'sm';
  /** Tab row under the title (`.tx-kt`). */
  tabs?: ReactNode;
  /** Buttons (`TiaDialogButton`). */
  foot?: ReactNode;
  children?: ReactNode;
  /** Closed with × / Esc / a click outside. With typed text the first try only warns ("press Esc or × again to discard it"). */
  onClose: () => void;
}
/** A dialog that sits over the Tia column. Esc and × close it; if text was typed the first try only shows a hint. No tooltip jumps on Close: focus starts in the first field. */
export function TiaDialog({ title, sub, size, tabs, foot, children, onClose }: TiaDialogProps) {
  const ui = useTiaUi();
  const warned = useRef(false);
  const body = useRef<HTMLDivElement>(null);
  const md = useRef<HTMLDivElement>(null);
  useEffect(() => { const t = window.setTimeout(() => (body.current?.querySelector<HTMLElement>('input:not([type=file]),textarea') ?? md.current)?.focus(), 30); return () => window.clearTimeout(t); }, []);
  const dirty = () => [...(body.current?.querySelectorAll<HTMLInputElement>('input:not([type=file]),textarea') ?? [])].some((e) => e.value.trim() && e.type !== 'hidden');
  const close = () => {
    if (!warned.current && dirty()) { warned.current = true; ui.hint('You have unsaved text — press Esc or × again to discard it'); return; }
    onClose();
  };
  const node = (
    <div id="tiaM" className="tx-mo" role="dialog" aria-modal="true" aria-label={title}
      onInput={() => { warned.current = false; }} onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); close(); } }}>
      <div ref={md} tabIndex={-1} className={clsx('tx-md', size)}>
        <div className="tx-mh"><div><h3>{title}</h3>{sub ? <p>{sub}</p> : null}</div><button type="button" className="tx-hb" id="tiaMx" aria-label="Close" onClick={close}>{I.close}</button></div>
        {tabs}
        <div className="tx-mb" id="tiaMb" ref={body}>{children}</div>
        <div className="tx-mf">{foot}</div>
      </div>
    </div>
  );
  return createPortal(node, document.getElementById('tia') ?? document.body);
}
/** A dialog button: `p` = primary, `s` = secondary. */
export const TiaDialogButton = ({ kind = 'p', ...r }: { kind?: 'p' | 's'; children: ReactNode; onClick?: () => void; disabled?: boolean; id?: string }) => (
  <button type="button" className={clsx('tx-mbtn', kind)} {...r} />
);

/* ------------------------------------------------------------------ data */
export type TiaKbTab = 'files' | 'texts' | 'faqs' | 'urls';
export interface TiaKb {
  id: string;
  name: string;
  desc: string;
  active: boolean;
  files: string[];
  texts: string[];
  faqs: string[];
  urls: string[];
  /** Tab open in the detail view. */
  tab: TiaKbTab;
}
export const tiaKbCount = (k: TiaKb) => k.files.length + k.texts.length + k.faqs.length + k.urls.length;

/* ------------------------------------------------------------------ list */
export interface TiaKnowledgeBaseProps {
  bases: TiaKb[];
  onAdd?: () => void;
  onOpen?: (index: number) => void;
  onEdit?: (index: number) => void;
  onDelete?: (index: number) => void;
}
/** Knowledge Base list (v1.8): search + "Add Base", rows with ⋯ menu (Add to agent, Edit, Delete), the empty state. */
export function TiaKnowledgeBase({ bases, onAdd, onOpen, onEdit, onDelete }: TiaKnowledgeBaseProps) {
  const ui = useTiaUi();
  const [q, setQ] = useState('');
  const [menu, setMenu] = useState<number | null>(null);
  const [dlg, setDlg] = useState<{ kind: 'del' | 'agent'; i: number } | null>(null);
  useEffect(() => {
    if (menu === null) return undefined;
    const off = () => setMenu(null);
    const t = window.setTimeout(() => document.addEventListener('click', off, { once: true }), 0);
    return () => { window.clearTimeout(t); document.removeEventListener('click', off); };
  }, [menu]);
  const v = q.toLowerCase();
  const m = bases.map((k, i) => ({ k, i })).filter((x) => x.k.name.toLowerCase().includes(v));
  const dk = dlg ? bases[dlg.i] : undefined;
  return (
    <>
      <div style={{ display: 'flex', gap: 8 }}>
        <input className="inp !h-10" id="tiaKbs" placeholder="Search in knowledge base" aria-label="Search in knowledge base" style={{ flex: 1 }} value={q} onChange={(e) => setQ(e.target.value)} />
        <button type="button" className="btn btn-p h-10 px-3" id="tiaKbAdd" onClick={onAdd}>Add Base</button>
      </div>
      <div id="tiaKbL" style={{ display: 'grid', gap: 8 }}>
        {!bases.length ? (
          <div className="tx-kbe"><div className="ill">{I.kb}</div><h3>No Knowledge Base Yet</h3><button type="button" className="btn btn-p h-10 px-4" id="tiaKbAdd2" onClick={onAdd}>Add Knowledge Base</button></div>
        ) : m.length ? m.map(({ k, i }) => {
          const n = tiaKbCount(k);
          return (
            <div key={k.id} className="tx-kbw">
              <button type="button" className="tx-kbi" onClick={() => onOpen?.(i)}>
                <b><span>{k.name}</span><span className={clsx('pill !h-6 !text-xs', k.active ? 'bg-green-100 text-green-500' : 'bg-grey-100 text-grey-700')}>{k.active ? 'Active' : 'Inactive'}</span></b>
                <small>{k.desc || 'No description'}</small>
                <small>{n} source{n === 1 ? '' : 's'} · No agents attached</small>
              </button>
              <button type="button" className="tx-kbx" aria-label={`More options for ${k.name}`} aria-haspopup="menu" onClick={(e) => { e.stopPropagation(); setMenu(menu === i ? null : i); }}>⋯</button>
              <div className="tx-kbm" role="menu" hidden={menu !== i}>
                <button type="button" role="menuitem" onClick={() => { setMenu(null); setDlg({ kind: 'agent', i }); }}>Add this knowledge base to agent</button>
                <button type="button" role="menuitem" onClick={() => { setMenu(null); onEdit?.(i); }}>Edit</button>
                <button type="button" role="menuitem" className="d" onClick={() => { setMenu(null); setDlg({ kind: 'del', i }); }}>Delete</button>
              </div>
            </div>
          );
        }) : <p className="tx-note">No knowledge base matches "{q}".</p>}
      </div>
      {dlg && dk && dlg.kind === 'del' ? (
        <TiaDialog size="sm" title="Delete this knowledge base?" sub="All its sources are removed. This can't be undone." onClose={() => setDlg(null)}
          foot={<><TiaDialogButton id="tiaKdYes" onClick={() => { const i = dlg.i; setDlg(null); onDelete?.(i); ui.hint('Knowledge base deleted'); }}>Delete</TiaDialogButton><TiaDialogButton kind="s" id="tiaKdNo" onClick={() => setDlg(null)}>Cancel</TiaDialogButton></>} />
      ) : null}
      {dlg && dk && dlg.kind === 'agent' ? (
        <TiaDialog size="sm" title="Add this knowledge base to agent" sub={`Pick the agents that should answer from ${dk.name}.`} onClose={() => setDlg(null)}
          foot={<><TiaDialogButton disabled>Add</TiaDialogButton><TiaDialogButton kind="s" id="tiaKdNo" onClick={() => setDlg(null)}>Cancel</TiaDialogButton></>}>
          <div className="inp" style={{ height: 40, color: 'var(--c-grey-600)', display: 'flex', alignItems: 'center' }}>No more agents to add.</div>
        </TiaDialog>
      ) : null}
    </>
  );
}

/* ------------------------------------------------------------------ detail */
const TABS: [TiaKbTab, string, string][] = [['files', 'Files', 'kfile'], ['texts', 'Rich Texts', 'ktext'], ['faqs', 'FAQs', 'kfaq'], ['urls', 'Web Crawler', 'kweb']];
const EMPTY: Record<TiaKbTab, [string, string, string]> = {
  files: ['No files yet', 'Upload PDF, DOCX, Markdown, text or HTML files and the agent answers from them once indexed.', 'Add File'],
  texts: ['No texts yet', 'Write pages of context the agent should know, formatted the way you want it read.', 'Add Text'],
  faqs: ['No FAQs yet', 'Add the questions customers ask most, with the answer you want given every time.', 'Add FAQ'],
  urls: ['No URLs yet', 'Point the crawler at your site and the pages join the knowledge base.', 'Add URL'],
};
const MODAL_T: Record<TiaKbTab, [string, string]> = { files: ['Add Files', 'Train your model on files'], texts: ['Add Rich Text', ''], faqs: ['Add FAQ', 'Train Your Model On FAQs'], urls: ['Add URL', ''] };

export interface TiaKnowledgeBaseDetailProps {
  kb: TiaKb;
  /** The base changed (a tab switched, a source added or removed). */
  onChange: (kb: TiaKb) => void;
}
/** One base: tabs (Files / Rich Texts / FAQs / Web Crawler), search + Filter + "+ Add …", the sources, empty states, and the Add dialogs. */
export function TiaKnowledgeBaseDetail({ kb, onChange }: TiaKnowledgeBaseDetailProps) {
  const ui = useTiaUi();
  const [q, setQ] = useState('');
  const [adding, setAdding] = useState(false);
  const tab = kb.tab;
  const T = TABS.find((t) => t[0] === tab) as [TiaKbTab, string, string];
  const list = kb[tab];
  const v = q.trim().toLowerCase();
  const m = list.map((s, i) => ({ s, i })).filter((x) => !v || x.s.toLowerCase().includes(v));
  const E = EMPTY[tab];
  useEffect(() => { setQ(''); setAdding(false); }, [tab]);
  return (
    <>
      <div className="tx-kt" role="tablist">
        {TABS.map((t) => <button key={t[0]} type="button" role="tab" aria-selected={t[0] === tab} onClick={() => onChange({ ...kb, tab: t[0] })}><TiaVi name={t[2]} size={18} />{t[1]}</button>)}
      </div>
      <div className="tx-kb2">
        <div className="tx-sf">
          <label><TiaVi name="ksearch" size={18} /><input id="tiaKdS" placeholder={`Search in ${T[1]}`} aria-label={`Search in ${T[1]}`} autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} /></label>
          <button type="button" id="tiaKdF" aria-haspopup="menu" onClick={() => ui.hint('Filter options are not captured from the live system yet')}><Icon name="v:filterQ" size={18} />Filter</button>
        </div>
        <button type="button" className="tx-add" id="tiaKdAdd" onClick={() => setAdding(true)}>{I.plus}{E[2]}</button>
      </div>
      <div className="tx-kc" id="tiaKdP">
        {m.length ? m.map((x) => (
          <div key={`${x.s}-${x.i}`} className="tx-src">{I.tick}<span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{x.s}</span>
            <button type="button" className="tx-x" aria-label={`Remove ${x.s}`} onClick={() => onChange({ ...kb, [tab]: list.filter((_, k) => k !== x.i) })}>×</button></div>
        )) : list.length ? (
          <div className="tx-kbe"><div className="ico"><TiaVi name={T[2]} size={22} /></div><h3>No results</h3><p className="tx-note">Nothing in {T[1]} matches "{q.trim()}".</p></div>
        ) : (
          <div className="tx-kbe"><div className="ico"><TiaVi name={T[2]} size={22} /></div><h3>{E[0]}</h3><p className="tx-note">{E[1]}</p></div>
        )}
      </div>
      {adding ? (
        <TiaKbAddDialog tab={tab} onClose={() => setAdding(false)} onAdd={(names, more) => {
          onChange({ ...kb, [tab]: [...list, ...names] });
          if (more) ui.sound('done'); else setAdding(false);
          ui.hint(more ? 'Added — add another' : `Added to ${T[1]}`);
        }} />
      ) : null}
    </>
  );
}

const Er = ({ show, children }: { show: boolean; children: ReactNode }) => <span className="tx-er" hidden={!show}>{children}</span>;

/** The Add dialog of one tab. `onAdd` gets what was added; `more` = "Confirm & Add another" (the dialog stays, cleared). */
function TiaKbAddDialog({ tab, onClose, onAdd }: { tab: TiaKbTab; onClose: () => void; onAdd: (names: string[], more: boolean) => void }) {
  const [round, setRound] = useState(0);
  const [mode, setMode] = useState<'single' | 'import'>('single');
  const add = (names: string[], more: boolean) => { onAdd(names, more); if (more) setRound((n) => n + 1); };
  const MT = MODAL_T[tab];
  const faqTabs = tab === 'faqs' ? (
    <div className="tx-kt" role="tablist">
      {(['single', 'import'] as const).map((k) => <button key={k} type="button" role="tab" aria-selected={mode === k} onClick={() => setMode(k)}>{k === 'single' ? 'Single FAQ' : 'Import FAQs'}</button>)}
    </div>
  ) : undefined;
  return (
    <Body key={`${tab}-${mode}-${round}`} tab={tab} mode={mode} title={MT[0]} sub={MT[1]} tabs={faqTabs} onClose={onClose} add={add} />
  );
}

function Body({ tab, mode, title, sub, tabs, onClose, add }: { tab: TiaKbTab; mode: 'single' | 'import'; title: string; sub: string; tabs: ReactNode; onClose: () => void; add: (names: string[], more: boolean) => void }) {
  const F1 = (go: (more: boolean) => void, ok = true) => <TiaDialogButton id="tiaAd1" disabled={!ok} onClick={() => go(false)}>Confirm &amp; Close</TiaDialogButton>;
  const F2 = (go: (more: boolean) => void) => <>{F1(go)}<TiaDialogButton kind="s" id="tiaAd2" onClick={() => go(true)}>Confirm &amp; Add another</TiaDialogButton></>;
  /* files */
  const [files, setFiles] = useState<File[]>([]);
  const [big, setBig] = useState(false);
  const fi = useRef<HTMLInputElement>(null);
  /* text */
  const [tn, setTn] = useState(''); const [tb, setTb] = useState(''); const [tnBad, setTnBad] = useState(false);
  const tnEl = useRef<HTMLInputElement>(null);
  /* faq */
  const [qq, setQq] = useState(''); const [qa, setQa] = useState(''); const [bad, setBad] = useState<[boolean, boolean]>([false, false]);
  const qqEl = useRef<HTMLInputElement>(null); const qaEl = useRef<HTMLTextAreaElement>(null);
  const [imp, setImp] = useState<File | null>(null);
  /* url */
  const [url, setUrl] = useState(''); const [crawl, setCrawl] = useState('Extract URLs in this domain'); const [urlBad, setUrlBad] = useState(false);
  const urlEl = useRef<HTMLInputElement>(null);
  const tick = I.tick;

  if (tab === 'files') {
    return (
      <TiaDialog title={title} sub={sub} tabs={tabs} onClose={onClose} foot={F1((more) => add(files.map((f) => f.name), more), !!files.length)}>
        <input ref={fi} type="file" id="tiaFi" accept=".pdf,.docx,.md,.txt,.html,.htm" multiple hidden onChange={(e) => {
          const a = [...(e.target.files ?? [])];
          setBig(a.some((f) => f.size > 20 * 1048576)); setFiles(a.filter((f) => f.size <= 20 * 1048576));
        }} />
        <button type="button" className="tx-drop" id="tiaFd" onClick={() => fi.current?.click()}><b>Click to upload</b> or drag and drop<small>PDF, DOCX, MD, TXT, HTML, HTM. Max 20MB</small></button>
        <Er show={big}>File is larger than 20 MB</Er>
        <div id="tiaFl" style={{ display: 'grid', gap: 6 }}>{files.map((f) => <div key={f.name} className="tx-src">{tick}<span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.name}</span></div>)}</div>
      </TiaDialog>
    );
  }
  if (tab === 'texts') {
    const go = (more: boolean) => { const n = tn.trim(); setTnBad(!n); if (!n) { tnEl.current?.focus(); return; } add([n], more); };
    return (
      <TiaDialog title={title} sub={sub} tabs={tabs} onClose={onClose} foot={F2(go)}>
        <label className="tx-fld"><span>Text Name <span className="tx-req">*</span></span><input ref={tnEl} className="inp" id="tiaTn" maxLength={80} autoComplete="off" value={tn} onChange={(e) => setTn(e.target.value)} /><Er show={tnBad}>Text name is required</Er></label>
        <label className="tx-fld" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}><span>Text</span><textarea className="inp" id="tiaTb" placeholder="Enter your text here…" style={{ flex: 1, minHeight: 200 }} value={tb} onChange={(e) => setTb(e.target.value)} /></label>
      </TiaDialog>
    );
  }
  if (tab === 'faqs') {
    if (mode === 'import') {
      const go = (more: boolean) => { if (imp) add([imp.name], more); };
      return (
        <TiaDialog title={title} sub={sub} tabs={tabs} onClose={onClose} foot={F2(go)}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--c-grey-1000)' }}><span>Upload Multiple FAQs</span>
            <button type="button" className="tx-lnk2" id="tiaQt" onClick={() => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['Question,Answer\n'], { type: 'text/csv' })); a.download = 'faq-template.csv'; a.click(); }}>Download template</button></div>
          <input type="file" id="tiaQf" accept=".xlsx,.xls,.xlsm,.csv" hidden onChange={(e) => setImp(e.target.files?.[0] ?? null)} />
          <button type="button" className="tx-drop" id="tiaQd" onClick={() => document.getElementById('tiaQf')?.click()}><b>Click to upload</b> or drag and drop<small>Supports .xlsx, .xls, .xlsm and .csv files</small></button>
          <div id="tiaQl">{imp ? <div className="tx-src">{tick}<span>{imp.name}</span></div> : null}</div>
        </TiaDialog>
      );
    }
    const go = (more: boolean) => {
      const q = qq.trim(), a = qa.trim();
      setBad([!q, !a]);
      if (!q || !a) { (q ? qaEl.current : qqEl.current)?.focus(); return; }
      add([q], more);
    };
    return (
      <TiaDialog title={title} sub={sub} tabs={tabs} onClose={onClose} foot={F2(go)}>
        <div className="tx-fld">
          <div className="tx-qa">
            <label className="tx-qr"><TiaVi name="kq" size={20} /><input ref={qqEl} id="tiaQq" maxLength={200} placeholder="Add Question" aria-label="Question" autoComplete="off" value={qq} onChange={(e) => setQq(e.target.value)} /></label>
            <label className="tx-qr"><TiaVi name="ka" size={20} /><textarea ref={qaEl} id="tiaQa" rows={1} placeholder="Add Answer" aria-label="Answer" value={qa}
              onChange={(e) => { setQa(e.target.value); e.currentTarget.style.height = 'auto'; e.currentTarget.style.height = `${e.currentTarget.scrollHeight}px`; }} /></label>
          </div>
          <Er show={bad[0]}>Question is required</Er><Er show={bad[1]}>Answer is required</Er>
        </div>
      </TiaDialog>
    );
  }
  const go = (more: boolean) => {
    const u = url.trim(); let ok = false;
    try { ok = /^https?:$/.test(new URL(/^[a-z]+:\/\//i.test(u) ? u : `https://${u}`).protocol) && /\./.test(u); } catch { ok = false; }
    setUrlBad(!ok);
    if (!ok) { urlEl.current?.focus(); return; }
    add([u], more);
  };
  return (
    <TiaDialog title={title} sub={sub} tabs={tabs} onClose={onClose} foot={F2(go)}>
      <label className="tx-fld"><span>URL <span className="tx-req">*</span></span><input ref={urlEl} className="inp" id="tiaUu" inputMode="url" placeholder="https://" autoComplete="off" value={url} onChange={(e) => setUrl(e.target.value)} /><Er show={urlBad}>Enter a valid URL</Er></label>
      <label className="tx-fld"><span>Crawl</span><Select className="inp" id="tiaUm" aria-label="Crawl" value={crawl} onChange={setCrawl} options={['Extract URLs in this domain', 'Extract URLs under this path', 'This exact URL only']} /></label>
    </TiaDialog>
  );
}

/* ------------------------------------------------------------------ new / edit */
export interface TiaNewKnowledgeBaseProps {
  /** Edit mode: the base to change ("Save" instead of "Continue"). */
  kb?: Pick<TiaKb, 'name' | 'desc' | 'active'>;
  onSubmit?: (value: { name: string; desc: string; active: boolean }) => void;
  onCancel?: () => void;
}
/** New Knowledge Base form (also Edit): name (required), description, agents (none to add), Active switch, Continue / Save and Cancel. */
export function TiaNewKnowledgeBase({ kb, onSubmit, onCancel }: TiaNewKnowledgeBaseProps) {
  const [name, setName] = useState(kb?.name ?? '');
  const [desc, setDesc] = useState(kb?.desc ?? '');
  const [active, setActive] = useState(kb?.active ?? true);
  const [bad, setBad] = useState(false);
  const nm = useRef<HTMLInputElement>(null);
  useEffect(() => { const t = window.setTimeout(() => nm.current?.focus(), 50); return () => window.clearTimeout(t); }, []);
  return (
    <form className="tx-frm" id="tiaKbF" noValidate style={{ padding: 0 }} onSubmit={(e) => { e.preventDefault(); const n = name.trim(); setBad(!n); if (!n) { nm.current?.focus(); return; } onSubmit?.({ name: n, desc: desc.trim(), active }); }}>
      <label className={clsx('tx-fld', bad && 'bad')}>
        <span>Knowledge Base Name <span className="tx-req">*</span></span>
        <input ref={nm} className="inp" name="kn" autoComplete="off" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
        <span className="tx-er" hidden={!bad}>Name is required</span>
      </label>
      <label className="tx-fld"><span>Description</span><textarea className="inp" name="kd" placeholder="e.g. What this base covers…" maxLength={300} value={desc} onChange={(e) => setDesc(e.target.value)} /></label>
      <div className="tx-fld">
        <span>Agents</span><span className="tx-fh">Pick the agents that answer from this base</span>
        <div className="inp" style={{ height: 40, color: 'var(--c-grey-600)', display: 'flex', alignItems: 'center' }}>No more agents to add.</div>
        <span className="tx-fh">An agent answers only from the bases attached to it.</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: 500, color: 'var(--c-grey-1000)' }}>
        Active<button type="button" className="tx-sw" role="switch" aria-checked={active} aria-label="Active" id="tiaKbSw" onClick={() => setActive(!active)} />
      </div>
      <div className="tx-act" style={{ padding: 0 }}>
        <button type="submit" className="btn btn-p h-10 px-4">{kb ? 'Save' : 'Continue'}</button>
        <button type="button" className="btn btn-w h-10 px-4" id="tiaKbCx" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Avatar } from '@/components/atoms/Avatar';
import { Icon } from '@/components/atoms/Icon';
import { IconButton } from '@/components/atoms/IconButton';
import { DocGlyph, DOC_PILL } from '@/components/molecules/DocumentStatusIcon';
import type { DocStatus } from '@/components/molecules/DocumentStatusIcon';
import { inlineOverlay } from '@/components/molecules/Modal';
import { RejectReasonPanel } from '@/components/organisms/RejectDialog';

/** The participant whose documents are reviewed. */
export interface ViewerParticipant {
  /** Record id; its digits drive the sample file size and page count (prototype `n0`). */
  id: string;
  name: string;
  /** Record code, e.g. `#12699`. */
  code: string;
  /** Program name, or "2 school programs" for a Study Abroad student. */
  program: string;
  /** Stage the documents are required for ("Profile stage"). */
  stage: string;
}

/** One document of the list (prototype `r.docs[name]`). */
export interface ViewerDocument {
  name: string;
  /** Approved, Pending, Rejected, Not uploaded (a reminder date makes it "Notified") — or, for provided documents, Visible / Internal. */
  status: DocStatus | 'Not sent';
  /** Date of the last action, as shown. */
  at?: string;
  /** Who uploaded it (empty = the participant). */
  by?: string;
  /** Who approved it. Default "Saeed Gamal". */
  okBy?: string;
  /** Rejection reason. */
  why?: string;
  /** Date a reminder was sent. */
  rem?: string;
  /** Version number of a second upload after a rejection (shows `v2`, "View previous version"). */
  ver?: number;
  /** Reason the earlier version was rejected. */
  prevWhy?: string;
  /** Date the earlier version was rejected. */
  prevAt?: string;
}

export interface DocumentViewerProps {
  participant: ViewerParticipant;
  /** Documents of the list, in order. Required documents of the participant, or the documents the admin provides when `provided`. */
  documents: ViewerDocument[];
  /** The list is the admin-provided documents ("1 of 2 provided documents"; no approve / reject). */
  provided?: boolean;
  /** Name of the document shown first. Default: the first. */
  current?: string;
  /** Start in reject mode (reason panel open; prototype `o.reject`). */
  reject?: boolean;
  /** Zoom % (50 – 200). */
  zoom?: number;
  /** Rotation in degrees. */
  rotation?: number;
  /** Page of a multi-page PDF. */
  page?: number;
  /** Show the loading skeleton instead of the page (the prototype shows it for 350 ms after opening a document). */
  loading?: boolean;
  /** Show the earlier, rejected version. */
  showPrevious?: boolean;
  /** Reason text at the start of reject mode (one reason per line). */
  reason?: string;
  /** Approve (`next`: Approve & next). */
  onApprove?: (doc: string, next: boolean) => void;
  /** Reject / revoke with a reason. */
  onReject?: (doc: string, reason: string, notify: boolean) => void;
  /** Send reminder / Send again. */
  onRemind?: (doc: string) => void;
  /** Upload for them / Replace file / Upload. */
  onUpload?: (doc: string) => void;
  /** Make internal / Show to … */
  onPrivacy?: (doc: string) => void;
  /** Download in the toolbar. */
  onDownload?: (doc: string) => void;
  /** The shown document changed. */
  onNavigate?: (doc: string) => void;
  /** Close (x), Esc, Close button, backdrop. */
  onClose?: () => void;
  /** Draw inside the page (stories / docs). */
  inline?: boolean;
  inlineHeight?: number;
}


interface FileInfo { name: string; type: string; size: string; pages: number; img: boolean }
const fileOf = (r: ViewerParticipant, dd: string): FileInfo => {
  const n0 = +String(r.id).replace(/\D/g, '') || 0;
  const img = dd === 'Photo';
  const first = r.name.split(' ')[0];
  return { name: `${dd.replace(/ /g, '_')}_${first}.${img ? 'jpg' : 'pdf'}`, type: img ? 'JPG image' : 'PDF document', size: `${(img ? 0.4 + (n0 % 7) / 10 : 0.9 + (n0 % 11) / 5).toFixed(1)} MB`, pages: img ? 1 : 1 + (n0 % 3), img };
};

const PRIV_L: Record<string, string> = { Visible: 'Visible to student', Internal: 'Internal only' };

function Pill({ s }: { s: string }) {
  const [cls, c, g] = DOC_PILL[s as DocStatus] ?? ['bg-grey-100 text-grey-700', 'var(--raw-6d5e88)', 'dot'];
  return <span className={`doc-pill ${cls}`}>{g === 'none' ? null : <DocGlyph kind={g} color={c} />}{s}</span>;
}

function Preview({ f, dim, r, doc, page }: { f: FileInfo; dim?: boolean; r: ViewerParticipant; doc: string; page: number }) {
  return (
    <div className={dim ? 'opacity-50 grayscale' : ''}>
      {f.img ? (
        <div className="dv-page dv-photo">
          <div className="w-[240px] h-[300px] rounded-md bg-gradient-to-b from-primary-100 to-primary-200 flex items-end justify-center overflow-hidden">
            <svg width="200" height="250" viewBox="0 0 120 150" aria-hidden="true"><circle cx="60" cy="58" r="30" fill="var(--c-primary-500)" /><path d="M8 150c4-34 26-52 52-52s48 18 52 52z" fill="var(--c-primary-500)" /></svg>
          </div>
          <div className="text-[11px] text-grey-500 mt-3">{f.name}</div>
        </div>
      ) : (
        <div className="dv-page">
          <div className="flex items-center justify-between mb-5"><div className="w-24 h-3 rounded bg-primary-200" /><div className="w-10 h-10 rounded-full border-2 border-primary-200" /></div>
          <div className="text-[13px] font-semibold text-grey-900 mb-1">{doc}{f.pages > 1 ? ` · page ${page}` : ''}</div>
          <div className="text-[11px] text-grey-500 mb-4">{r.name} · {r.code}</div>
          {[92, 84, 96, 70, 88, 60, 94, 78, 90, 52].map((w, i) => <div key={i} className="h-2 rounded bg-grey-100 mb-2.5" style={{ width: `${(w + page * 7 * i) % 60 + 40}%` }} />)}
          <div className="grid grid-cols-2 gap-3 mt-5">{[1, 2, 3, 4].map((k) => <div key={k}><div className="h-1.5 w-12 rounded bg-grey-200 mb-1.5" /><div className="h-2.5 rounded bg-grey-100" /></div>)}</div>
        </div>
      )}
    </div>
  );
}

/** Prototype `docViewer(r, d)` — the document review dialog: header with the status pill and 1 of N navigation, toolbar (zoom, rotate, download, pages, previous version), page canvas, side panel (file, rejection reason, reject reasons, history) and the footer actions per status (Approve / Approve & next / Reject / Revoke approval / Upload for them / Send reminder / provided-document actions). */
export function DocumentViewer({
  participant: r, documents, provided: adm = false, current, reject = false, zoom: z0 = 100, rotation = 0, page: p0 = 1, loading = false, showPrevious = false, reason = '',
  onApprove, onReject, onRemind, onUpload, onPrivacy, onDownload, onNavigate, onClose, inline, inlineHeight = 800,
}: DocumentViewerProps) {
  const [name, setName] = useState(current ?? documents[0]?.name ?? '');
  const [zoom, setZoom] = useState(z0);
  const [rot, setRot] = useState(rotation);
  const [page, setPage] = useState(p0);
  const [rej, setRej] = useState(reject);
  const [why, setWhy] = useState(reason);
  const [notify, setNotify] = useState(true);
  const [prev, setPrev] = useState(showPrevious);
  const [load, setLoad] = useState(loading);
  const [err, setErr] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const first = r.name.split(' ')[0];
  const L = documents;
  const i = Math.max(0, L.findIndex((x) => x.name === name));
  const v = L[i];
  const f = fileOf(r, name);
  const noFile = v.status === 'Not uploaded' || v.status === 'Not sent';
  const up = !noFile;
  const s = v.status === 'Not uploaded' && v.rem ? 'Notified' : v.status === 'Not sent' ? 'Not uploaded' : v.status;
  const pending = L.filter((x) => x.status === 'Pending').length;
  const nextPending = (() => { for (let j = i + 1; j < L.length; j++) if (L[j].status === 'Pending') return j; return -1; })();

  useEffect(() => {
    if (!load) return undefined;
    const t = window.setTimeout(() => setLoad(false), 350);
    return () => window.clearTimeout(t);
  }, [load, name]);

  const go = (j: number) => {
    if (j < 0 || j >= L.length) return;
    setName(L[j].name); setZoom(100); setRot(0); setPage(1); setRej(false); setWhy(''); setPrev(false); setErr(false); setLoad(true);
    onNavigate?.(L[j].name);
  };
  const doReject = () => {
    if (!why.trim()) { setErr(true); return; }
    onReject?.(name, why.trim(), notify);
  };
  const onKey = (e: KeyboardEvent) => {
    if ((e.target as HTMLElement).matches('textarea,input')) return;
    if (e.key === 'Escape') onClose?.();
    if (e.key === 'ArrowLeft') go(i - 1);
    if (e.key === 'ArrowRight') go(i + 1);
    if (adm) return;
    if ((e.key === 'a' || e.key === 'A') && v.status === 'Pending' && !rej) onApprove?.(name, false);
    if ((e.key === 'r' || e.key === 'R') && ['Pending', 'Approved'].includes(v.status) && !rej) setRej(true);
  };
  useEffect(() => { if (!inline) (root.current?.querySelector<HTMLElement>('[data-dv=app]') ?? root.current?.querySelector<HTMLElement>('.dv-foot .btn-p'))?.focus(); }, [name, inline]);

  const hist: [string, string, string][] = [];
  if (adm) {
    if (up) hist.push([`Uploaded by ${v.by || 'Admin'} · ${v.status === 'Internal' ? 'internal only' : `visible to ${first}`}`, v.at || '—', v.status === 'Internal' ? 'var(--c-grey-600)' : 'var(--c-green-500)']);
  } else {
    if (v.rem) hist.push([`Reminder sent to ${first}`, v.rem, 'var(--c-blue-700)']);
    if (v.status === 'Approved') hist.push([`Approved by ${v.okBy || 'Saeed Gamal'}`, v.at ?? '', 'var(--c-green-500)']);
    if (v.status === 'Rejected') hist.push([`Rejected · ${v.why || 'No reason'}`, v.at ?? '', 'var(--c-red-600)']);
    if (up) hist.push([v.ver ? `New version uploaded by ${v.by || first}` : `Uploaded by ${v.by || first}`, v.at || '—', 'var(--c-primary-1000)']);
    if (v.ver) hist.push([`Earlier version rejected · ${v.prevWhy}`, v.prevAt || '—', 'var(--c-grey-400)']);
  }
  const keys: React.ReactNode[] = adm ? [] : [
    ...(v.status === 'Pending' && !rej ? [<><kbd>A</kbd> approve</>] : []),
    ...(['Pending', 'Approved'].includes(v.status) && !rej ? [<><kbd>R</kbd> reject</>] : []),
  ];
  keys.push(<><kbd><Icon name="v:chevL" size={10} /></kbd><kbd><Icon name="v:chevR" size={10} /></kbd> documents</>);
  const byTxt = v.by ? `${v.by} · Admin` : `${first} · Participant`;

  const tools = (
    <div className="dv-tools">
      <button type="button" data-dv="zout" aria-label="Zoom out" onClick={() => setZoom(Math.max(50, zoom - 25))}>−</button>
      <span className="tabular-nums w-12 text-center">{zoom}%</span>
      <button type="button" data-dv="zin" aria-label="Zoom in" onClick={() => setZoom(Math.min(200, zoom + 25))}>+</button>
      <span className="w-px h-5 bg-primary-200 mx-1" />
      <button type="button" data-dv="rot" aria-label="Rotate" data-tip="Rotate" onClick={() => setRot((rot + 90) % 360)}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7" /></svg>
      </button>
      <button type="button" data-dv="dl" aria-label="Download" data-tip="Download" onClick={() => onDownload?.(name)}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14" /></svg>
      </button>
      {f.pages > 1 ? (
        <>
          <span className="w-px h-5 bg-primary-200 mx-1" />
          <button type="button" data-dv="pgp" disabled={page <= 1} aria-label="Previous page" onClick={() => setPage(Math.max(1, page - 1))}><Icon name="v:chevL" size={14} /></button>
          <span className="text-xs tabular-nums">Page {page} of {f.pages}</span>
          <button type="button" data-dv="pgn" disabled={page >= f.pages} aria-label="Next page" onClick={() => setPage(Math.min(f.pages, page + 1))}><Icon name="v:chevR" size={14} /></button>
        </>
      ) : null}
      {v.ver ? (
        <>
          <span className="ml-auto" />
          <button type="button" className={`!w-auto px-2.5 text-xs font-medium ${prev ? 'text-primary-1000' : ''}`} data-dv="ver" aria-pressed={prev} onClick={() => setPrev(!prev)}>{prev ? 'Show new version' : 'View previous version'}</button>
        </>
      ) : null}
    </div>
  );

  return (
    <div
      className="overlay"
      data-docv=""
      style={inline ? inlineOverlay(inlineHeight) : undefined}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }}
      onKeyDown={onKey}
    >
      <div className="dv" role="dialog" aria-modal="true" aria-label={`${name} — ${r.name}`} ref={root}>
        <header className="dv-head">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar name={r.name} size={36} />
            <div className="min-w-0 leading-tight">
              <div className="flex items-center gap-2">
                <span className="text-base font-semibold text-grey-1000 truncate">{name}</span>
                <Pill s={s} />
                {v.ver ? <span className="doc-pill bg-primary-100 text-primary-1000" data-tip="Second upload after a rejection">v{v.ver}</span> : null}
              </div>
              <div className="text-xs text-grey-600 mt-0.5 truncate">{r.name} · {r.code} · {r.program}</div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-xs text-grey-600 mr-1 tabular-nums" data-tip={adm ? 'Documents you provide' : `${pending} pending review`}>
              {i + 1} of {L.length} {adm ? 'provided documents' : 'required documents'}{!adm && pending ? ` · ${pending} pending` : ''}
            </span>
            <IconButton icon="v:chevL" iconSize={18} size="36" aria-label="Previous document" data-tip="Previous (←)" disabled={i <= 0} onClick={() => go(i - 1)} />
            <IconButton icon="v:chevR" iconSize={18} size="36" aria-label="Next document" data-tip="Next (→)" disabled={i >= L.length - 1} onClick={() => go(i + 1)} />
            <span className="w-px h-6 bg-primary-200 mx-1" />
            <IconButton icon="v:x" iconSize={18} size="36" aria-label="Close" data-tip="Close (Esc)" onClick={onClose} />
          </div>
        </header>
        <div className="dv-body">
          <section className="dv-stage">
            {load && up ? (
              <div className="dv-canvas">
                <div className="dv-page animate-pulse">
                  <div className="w-24 h-3 rounded bg-primary-100 mb-6" />
                  {[90, 70, 85, 60, 80, 50].map((w, k) => <div key={k} className="h-2 rounded bg-grey-100 mb-3" style={{ width: `${w}%` }} />)}
                </div>
              </div>
            ) : up ? (
              <>
                {tools}
                <div className="dv-canvas">
                  <div style={{ transform: `scale(${zoom / 100}) rotate(${rot}deg)`, transition: 'transform 180ms' }}>
                    {prev ? (
                      <>
                        <div className="text-center text-xs font-medium text-red-600 mb-2">Previous version · rejected {v.prevAt || ''}</div>
                        <Preview f={f} dim r={r} doc={name} page={page} />
                      </>
                    ) : <Preview f={f} dim={v.status === 'Rejected'} r={r} doc={name} page={page} />}
                    {v.status === 'Rejected' && !prev ? <div className="text-center text-xs font-medium text-red-600 mt-2">Rejected file — waiting for a new upload</div> : null}
                  </div>
                </div>
              </>
            ) : (
              <div className="dv-canvas">
                <div className="flex flex-col items-center gap-2 text-center">
                  <Icon name="v:file" size={40} color="var(--c-primary-400)" />
                  <div className="text-sm font-semibold text-grey-1000">Not uploaded yet</div>
                  <div className="text-xs text-grey-600 max-w-[280px]">
                    {adm ? `Upload ${name} for ${first} and choose if they can see it.` : v.rem ? `Reminder sent ${v.rem}. ${first} hasn't uploaded it yet.` : `${first} hasn't uploaded this document. Send a reminder or upload it for them.`}
                  </div>
                </div>
              </div>
            )}
          </section>
          <aside className="dv-side">
            <div className="dv-sec">
              <div className="dv-h">File</div>
              {up ? (
                <div className="flex items-center gap-3 rounded-xl border border-primary-200 p-3">
                  <span className={`w-9 h-9 rounded-lg ${f.img ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-600'} inline-flex items-center justify-center text-[10px] font-bold`}>{f.img ? 'JPG' : 'PDF'}</span>
                  <div className="min-w-0"><div className="text-sm font-medium text-grey-1000 truncate">{f.name}</div><div className="text-xs text-grey-600">{f.type} · {f.size}</div></div>
                </div>
              ) : <div className="text-sm text-grey-500">No file yet</div>}
              <dl className="dv-dl">
                {adm ? (
                  <>
                    <dt>Uploaded</dt><dd>{up ? v.at || '—' : '—'}</dd>
                    {up ? <><dt>Uploaded by</dt><dd>{v.by || 'Admin'}</dd><dt>Who can see it</dt><dd>{PRIV_L[v.status] || '—'}</dd></> : null}
                  </>
                ) : (
                  <>
                    <dt>{up ? 'Uploaded' : 'Reminder'}</dt><dd>{up ? v.at || '—' : v.rem || 'Not sent yet'}</dd>
                    {up ? <><dt>Uploaded by</dt><dd>{byTxt}</dd></> : null}
                    {v.status === 'Approved' ? <><dt>Approved by</dt><dd>{v.okBy || 'Saeed Gamal'}</dd></> : null}
                    <dt>Required for</dt><dd>{r.stage} stage</dd>
                  </>
                )}
              </dl>
            </div>
            {v.status === 'Rejected' ? (
              <div className="dv-sec"><div className="rounded-xl bg-red-50 border border-red-100 p-3"><div className="text-xs font-semibold text-red-600 mb-1">Rejection reason</div><div className="text-sm text-grey-900">{v.why || '—'}</div></div></div>
            ) : null}
            {v.ver && v.status === 'Pending' ? (
              <div className="dv-sec"><div className="rounded-xl bg-yellow-50 border border-yellow-200 p-3"><div className="text-xs font-semibold text-yellow-800 mb-1">Previous version was rejected</div><div className="text-sm text-grey-900">{v.prevWhy}</div></div></div>
            ) : null}
            {rej ? (
              <RejectReasonPanel
                heading={v.status === 'Approved' ? 'Why are you revoking the approval?' : 'Why are you rejecting it?'}
                firstName={first}
                value={why}
                onChange={(t) => { setWhy(t); setErr(false); }}
                notify={notify}
                onNotifyChange={setNotify}
                error={err}
                autoFocus={!inline}
              />
            ) : null}
            <div className="dv-sec flex-1">
              <div className="dv-h">History</div>
              {hist.length ? (
                <ol className="dv-tl">
                  {hist.map(([t, w, c], k) => <li key={k}><span style={{ background: c }} /><div><div className="text-sm text-grey-900">{t}</div><div className="text-[11px] text-grey-500">{w}</div></div></li>)}
                </ol>
              ) : <div className="text-sm text-grey-500">Nothing yet</div>}
            </div>
          </aside>
        </div>
        <footer className="dv-foot">
          <span className="text-xs text-grey-500 hidden md:inline">Shortcuts: {keys.map((k, j) => <span key={j}>{j ? ' · ' : ''}{k}</span>)}</span>
          <div className="flex gap-2 ml-auto">
            {adm ? (!up ? (
              <>
                <button type="button" className="btn btn-w h-10 px-4" onClick={onClose}>Close</button>
                <button type="button" className="btn btn-p h-10 px-5" onClick={() => onUpload?.(name)}>Upload</button>
              </>
            ) : (
              <>
                <button type="button" className="btn btn-w h-10 px-4" onClick={() => onUpload?.(name)}>Replace file</button>
                <button type="button" className="btn btn-w h-10 px-4" onClick={() => onPrivacy?.(name)}>{v.status === 'Internal' ? `Show to ${first}` : 'Make internal'}</button>
                <button type="button" className="btn btn-p h-10 px-5" onClick={onClose}>Close</button>
              </>
            )) : rej ? (
              <>
                <button type="button" className="btn btn-w h-10 px-4" onClick={() => setRej(false)}>Cancel</button>
                <button type="button" className="btn h-10 px-4 bg-red-600 text-white hover:bg-red-700" onClick={doReject}>{v.status === 'Approved' ? 'Revoke and reject' : 'Reject document'}</button>
              </>
            ) : !up ? (
              <>
                <button type="button" className="btn btn-w h-10 px-4" onClick={() => onUpload?.(name)}>Upload for them</button>
                <button type="button" className="btn btn-p h-10 px-5" onClick={() => onRemind?.(name)}>{v.rem ? 'Send again' : 'Send reminder'}</button>
              </>
            ) : v.status === 'Approved' ? (
              <>
                <button type="button" className="btn btn-w h-10 px-4 !text-red-600" onClick={() => setRej(true)}>Revoke approval</button>
                <button type="button" className="btn btn-p h-10 px-5" onClick={onClose}>Close</button>
              </>
            ) : v.status === 'Rejected' ? (
              <>
                <button type="button" className="btn btn-w h-10 px-4" onClick={() => onUpload?.(name)}>Upload for them</button>
                <button type="button" className="btn btn-w h-10 px-4" onClick={() => onRemind?.(name)}>Send reminder</button>
                <button type="button" className="btn btn-p h-10 px-5" onClick={onClose}>Close</button>
              </>
            ) : (
              <>
                <button type="button" className="btn btn-w h-10 px-4 !text-red-600" onClick={() => setRej(true)}>Reject</button>
                {nextPending >= 0 ? <button type="button" className="btn btn-gr h-10 px-4" onClick={() => onApprove?.(name, true)}>Approve &amp; next</button> : null}
                <button type="button" className="btn btn-gr h-10 px-5" data-dv="app" onClick={() => onApprove?.(name, false)}><DocGlyph kind="tick" color="var(--raw-00b637)" />Approve</button>
              </>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}

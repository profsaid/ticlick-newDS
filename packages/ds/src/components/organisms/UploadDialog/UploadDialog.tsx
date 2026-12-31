import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Icon } from '@/components/atoms/Icon';
import { IconButton } from '@/components/atoms/IconButton';
import { TextInput } from '@/components/atoms/TextInput';
import { DocGlyph, DOC_PILL } from '@/components/molecules/DocumentStatusIcon';
import type { DocStatus } from '@/components/molecules/DocumentStatusIcon';
import { FileDropzone } from '@/components/molecules/FileDropzone';
import type { DropzoneFile } from '@/components/molecules/FileDropzone';
import { SegmentedControl } from '@/components/molecules/SegmentedControl';
import { inlineOverlay } from '@/components/molecules/Modal';
import { NotifyToggle } from './NotifyToggle';

/** Value of the "Other document · type a name" choice (prototype `DOC_OTHER`). */
export const DOC_OTHER = '__other';

/** One required document of the participant, with what is stored now (prototype `r.docs[name]`). */
export interface UploadDocOption {
  /** Document name, e.g. `Passport`. */
  name: string;
  /** Current status. `Not uploaded` with `reminder` is shown as `Notified`. */
  status?: DocStatus | 'Not sent';
  /** Upload date as shown ("12 Nov 2026"). */
  at?: string;
  /** Reminder date: a `Not uploaded` document that was already asked for. */
  reminder?: string;
}

export type UploadPrivacy = 'Visible' | 'Internal';

export interface UploadResult {
  /** Chosen document (`DOC_OTHER` is replaced by the typed name). */
  document: string;
  /** `true` when "Other document". */
  other: boolean;
  privacy: UploadPrivacy;
  notify: boolean;
  file: DropzoneFile;
}

export interface UploadDialogProps {
  /** Full name of the participant (single upload). Leave empty for a bulk upload and give `count`. */
  participant?: string;
  /** Bulk: number of selected participants ("Upload a document to 3 participants"). */
  count?: number;
  /** Required documents offered for a single participant (the "Required by the program · upload for them" group). Bulk uploads offer only "Other document". */
  documents?: UploadDocOption[];
  /** Selected document: a name from `documents` or `DOC_OTHER`. Default `DOC_OTHER`. */
  doc?: string;
  /** Document menu open at the start. */
  defaultOpen?: boolean;
  /** Search text of the document menu at the start. */
  defaultQuery?: string;
  /** Document name typed for "Other document". */
  defaultName?: string;
  /** A file already chosen (shows the file card). */
  file?: DropzoneFile | null;
  /** Upload progress 0–100 at the start (-1 = not started). Pressing Upload ticks it in steps of 25 every 180 ms, as the prototype does. */
  progress?: number;
  /** The upload failed (red card). */
  failed?: boolean;
  /** Error line under the zone, e.g. "Only PDF, JPG or PNG files". */
  error?: string;
  /** "Enter a document name" shown under the name field. */
  nameError?: boolean;
  /** Privacy choice for an "Other document". */
  privacy?: UploadPrivacy;
  /** "Notify …" ticked. Default `true`. */
  notify?: boolean;
  /** A file is dragged over the zone. */
  drag?: boolean;
  /** Upload finished (progress reached 100). */
  onUpload?: (r: UploadResult) => void;
  /** Close (x), Cancel, Esc, backdrop. */
  onClose?: () => void;
  /** Draw inside the page (stories / docs). */
  inline?: boolean;
  inlineHeight?: number;
}

const disp = (d?: UploadDocOption) => (!d?.status ? '' : d.status === 'Not uploaded' && d.reminder ? 'Notified' : d.status === 'Not sent' ? 'Not uploaded' : d.status);

function Pill({ d }: { d?: UploadDocOption }) {
  const s = disp(d) as DocStatus | '';
  if (!s) return null;
  const [cls, c, g] = DOC_PILL[s] ?? ['bg-grey-100 text-grey-700', 'var(--raw-6d5e88)', 'dot'];
  return <span className={`doc-pill ${cls} !h-5 !text-[11px]`}>{g === 'none' ? null : <DocGlyph kind={g} color={c} />}{s}</span>;
}

/** Prototype `uploadDlg(o)` — "Upload a document to …": document picker (with "Other document · type a name"), drop zone / file card with progress, replace warning, privacy for provided documents, notify toggle. One participant or many (`bulkUploadModal`). */
export function UploadDialog({
  participant, count = 1, documents = [], doc: docIn = DOC_OTHER, defaultOpen = false, defaultQuery = '', defaultName = '', file: fileIn = null, progress = -1, failed = false,
  error = '', nameError = false, privacy = 'Visible', notify = true, drag, onUpload, onClose, inline, inlineHeight = 640,
}: UploadDialogProps) {
  const one = !!participant;
  const first = participant ? participant.split(' ')[0] : '';
  const n = one ? 1 : count;
  const [doc, setDoc] = useState(docIn);
  const [open, setOpen] = useState(defaultOpen);
  const [q, setQ] = useState(defaultQuery);
  const [oname, setOname] = useState(defaultName);
  const [file, setFile] = useState<DropzoneFile | null>(fileIn);
  const [prog, setProg] = useState(progress);
  const [fail, setFail] = useState(failed);
  const [nameErr, setNameErr] = useState(nameError);
  const [priv, setPriv] = useState<UploadPrivacy>(privacy);
  const [notif, setNotif] = useState(notify);
  const timer = useRef<number>();
  const q0 = useRef<HTMLInputElement>(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => { if (open) { const e = q0.current; if (e) { e.focus(); e.setSelectionRange(e.value.length, e.value.length); } } }, [open]);

  const adm = doc === DOC_OTHER;
  const cur = one && !adm ? documents.find((d) => d.name === doc) : undefined;
  const replace = !!(one && cur?.status && !['Not uploaded', 'Not sent'].includes(cur.status));
  const busy = prog >= 0 && prog < 100;
  const list = documents.filter((d) => !q || d.name.toLowerCase().includes(q.toLowerCase()));
  const showGroup = one && list.length > 0;

  const go = () => {
    if (!file || busy) return;
    if (adm && !oname.trim()) { setNameErr(true); return; }
    setProg(0); setFail(false);
    const tick = (p: number) => {
      setProg(p);
      if (p < 100) timer.current = window.setTimeout(() => tick(p + 25), 180);
      else onUpload?.({ document: adm ? oname.trim() : doc, other: adm, privacy: priv, notify: notif, file });
    };
    timer.current = window.setTimeout(() => tick(25), 180);
  };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { if (open) setOpen(false); else onClose?.(); } };
  /* Esc also closes while nothing inside the dialog has the focus (the prototype listens on the page). */
  useEffect(() => {
    if (inline) return;
    const esc = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape' && !(e.target as HTMLElement).closest?.('[data-upl]')) onClose?.(); };
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [inline, onClose]);
  const shown = file ?? null;

  return (
    <div
      className="overlay"
      data-upl=""
      style={inline ? inlineOverlay(inlineHeight) : undefined}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }}
      onClick={(e) => { if (open && !(e.target as HTMLElement).closest('.ff')) setOpen(false); }}
      onKeyDown={onKey}
    >
      <div className="modal !p-0" style={{ width: 560, maxWidth: 'calc(100vw - 32px)' }} role="dialog" aria-modal="true" aria-label="Upload a document">
        <div className="flex items-start justify-between gap-3 px-6 pt-6">
          <h3 className="text-xl font-semibold text-grey-1000">{one ? `Upload a document to ${participant}` : `Upload a document to ${n} participants`}</h3>
          <IconButton icon="p:x" iconSize={16} size="32" radius="lg" aria-label="Close" onClick={onClose} />
        </div>
        <div className="px-6 pt-4 pb-2 flex flex-col gap-4">
          <div className={`ff !mb-0 ${open ? 'open' : ''}`}>
            <div className="ff-lbl">Document</div>
            <button type="button" className={`ff-btn ${open ? 'on' : ''} set`} aria-haspopup="listbox" aria-expanded={open} onClick={() => { setOpen(!open); setQ(''); }}>
              <span className="flex-1 min-w-0 truncate text-left">{adm ? 'Other document' : doc}</span>
              <Pill d={cur} />
              <span className="ff-chev" style={{ transform: `rotate(${open ? 180 : 0}deg)` }}><Icon name="v:chevD" size={16} /></span>
            </button>
            {open ? (
              <div className="ff-menu" role="listbox">
                <div className="ff-srch"><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search documents…" aria-label="Search documents" ref={q0} /></div>
                <div className="ff-list">
                  <button type="button" className={`opt ${adm ? 'on' : ''}`} role="option" aria-selected={adm} onClick={() => { setDoc(DOC_OTHER); setOpen(false); setPriv('Visible'); }}>
                    <span className="flex-1 min-w-0 truncate text-left">Other document · type a name</span>
                    {adm ? <Icon name="v:tickCircle" size={16} color="var(--c-primary-1000)" /> : null}
                  </button>
                  {showGroup ? (
                    <>
                      <div className="px-2.5 pt-2 pb-1 text-[11px] font-semibold text-grey-500 uppercase tracking-wide">Required by the program · upload for them</div>
                      {list.map((d) => (
                        <button key={d.name} type="button" className={`opt ${doc === d.name ? 'on' : ''}`} role="option" aria-selected={doc === d.name} onClick={() => { setDoc(d.name); setOpen(false); setPriv('Visible'); }}>
                          <span className="flex-1 min-w-0 truncate text-left">{d.name}</span>
                          <Pill d={d} />
                          {doc === d.name ? <Icon name="v:tickCircle" size={16} color="var(--c-primary-1000)" /> : null}
                        </button>
                      ))}
                    </>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
          {adm ? (
            <div>
              <label className="text-sm font-medium text-grey-900 mb-1.5 block" htmlFor="uon">Document name <span className="text-red-600">*</span></label>
              <TextInput id="uon" value={oname} placeholder="e.g. Flight ticket, Contract, Visa guide" maxLength={60} error={nameErr} onChange={(e) => { setOname(e.target.value); if (nameErr) setNameErr(false); }} />
              {nameErr ? <div className="text-xs text-red-600 mt-1" role="alert">Enter a document name</div> : null}
            </div>
          ) : null}
          <FileDropzone
            variant="document"
            file={shown}
            progress={prog}
            failed={fail}
            drag={drag}
            error={error || undefined}
            onFiles={(f) => { setFile({ name: f[0].name, size: f[0].size }); setFail(false); }}
            onRemoveFile={() => { setFile(null); setFail(false); }}
            onReplace={() => setFile(null)}
          />
          {replace && !busy ? (
            <div className="rounded-xl bg-yellow-50 border border-yellow-200 px-3 py-2 text-xs text-yellow-800">
              {`This replaces the ${doc} uploaded on ${cur?.at || '—'} (${cur?.status === 'Approved' ? 'approved' : String(cur?.status).toLowerCase()}).`}
            </div>
          ) : null}
          {adm ? (
            <div>
              <div className="text-sm font-medium text-grey-900 mb-1.5">Who can see it</div>
              <SegmentedControl
                aria-label="Privacy"
                value={priv}
                onChange={(v) => setPriv(v as UploadPrivacy)}
                options={(['Visible', 'Internal'] as const).map((x) => ({
                  value: x,
                  label: x === 'Visible' ? (one ? `Visible to ${first}` : 'Visible to students') : 'Internal only',
                  icon: <DocGlyph kind={x === 'Visible' ? 'eye' : 'lock'} color={priv === x ? 'var(--c-primary-1000)' : 'var(--c-grey-600)'} />,
                }))}
              />
              <div className="text-xs text-grey-600 mt-1.5">{priv === 'Visible' ? 'It shows in the student’s Documents.' : 'Only your team sees it. You can change this later.'}</div>
            </div>
          ) : null}
          {adm && priv === 'Internal' ? null : (
            <NotifyToggle checked={notif} onToggle={() => setNotif(!notif)}>
              {one ? (adm ? `Notify ${first} — they get the file and a notification` : `Notify ${first} that you uploaded it`) : 'Notify each participant — they get the file and a notification'}
            </NotifyToggle>
          )}
        </div>
        <div className="flex justify-end gap-3 px-6 pb-6 pt-4">
          <button type="button" className="btn btn-w h-11 px-5" onClick={onClose}>Cancel</button>
          <button type="button" className={`btn btn-p h-11 px-5 ${!file || busy ? 'opacity-50 pointer-events-none' : ''}`} aria-disabled={!file || busy ? 'true' : undefined} onClick={go}>
            {busy ? 'Uploading…' : one ? 'Upload' : `Upload to ${n}`}
          </button>
        </div>
      </div>
    </div>
  );
}

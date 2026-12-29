import { Fragment, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import './AskTia.css';
import { TiaIcons as I, TiaVi } from './icons';
import { TiaAvatar3D, tiaSparks } from './TiaAvatar3D';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';

/** What the user said: right-aligned bubble. `fly` = the entrance from the composer. */
export function TiaUserBubble({ children, fly = true }: { children: ReactNode; fly?: boolean }) {
  return <div className={clsx('tx-mu', fly && 'fly')} dir="auto">{children}</div>;
}
/** A PDF the user sent with the message: file chip (name, size) and the text under it. */
export function TiaUserFile({ name, size, children, fly = true }: { name: string; size: string; children?: ReactNode; fly?: boolean }) {
  return (
    <div className={clsx('tx-mu', fly && 'fly')} dir="auto">
      <span className="tx-mf"><TiaVi name="file" size={14} /><b>{name}</b><small>{size}</small></span>
      {children ? <div>{children}</div> : null}
    </div>
  );
}

/** A sent message with several files (prototype `filesBubble`): the first four, then "+N more files". */
export function TiaUserFiles({ files, children, fly = true }: { files: { name: string; size: string; sheet?: boolean }[]; children?: ReactNode; fly?: boolean }) {
  return (
    <div className={clsx('tx-mu', fly && 'fly')} dir="auto">
      <span className="tx-mfs">
        {files.slice(0, 4).map((x, i) => <span key={i} className="tx-mfc"><TiaVi name={x.sheet ? 'task' : 'file'} size={14} /><b>{x.name}</b><small>{x.size}</small></span>)}
        {files.length > 4 ? <small>+{files.length - 4} more files</small> : null}
      </span>
      {children ? <div>{children}</div> : null}
    </div>
  );
}

/** Tia's face: a ring that spins while she works (`live`) and pulses while she speaks. The 3D head lives inside while it is the newest message. */
export function AskTiaRing({ live, speaking, head3d = false, children }: { live?: boolean; speaking?: boolean; head3d?: boolean; children?: ReactNode }) {
  return <span className={clsx('tx-ring', live && 'live', speaking && 'speak')}>{children ?? <TiaAvatar3D mode="head" active={head3d} />}</span>;
}

export type AskTiaMessagePhase = 'working' | 'done' | 'error' | 'stopped';
export interface AskTiaMessageProps {
  /** `working` = ring spins, shimmer status · `done` = "Checked n sources" (needs `steps`) · `error` = red "Something went wrong" · `stopped` = no status. */
  phase?: AskTiaMessagePhase;
  /** Shimmer text while working ("Looking through your leads…"). */
  status?: string;
  /** Sources Tia checked; shown under a collapsible "Checked n sources". */
  steps?: string[];
  /** This message owns the 3D head (the newest one). */
  head3d?: boolean;
  /** Voice read-aloud is on this message. */
  speaking?: boolean;
  /** Opened by default (stories). */
  stepsOpen?: boolean;
  /** Red status text for `phase="error"`. Default "Something went wrong"; also "You're offline", "Stopped at “…”". */
  errorText?: string;
  children?: ReactNode;
}

/** One answer of Tia: head ring, status line, sources, then her blocks (text, stats, table, cards, chips, copy). */
export function AskTiaMessage({ phase = 'done', status = 'Thinking…', steps, head3d, speaking, stepsOpen = false, errorText = 'Something went wrong', children }: AskTiaMessageProps) {
  const [open, setOpen] = useState(stepsOpen);
  const n = steps?.length ?? 0;
  return (
    <div className="tx-mt">
      <div className="tx-who">
        <AskTiaRing live={phase === 'working'} speaking={speaking} head3d={head3d} />
        {phase === 'working' ? <span className="tx-status"><span className="tx-shim">{status}</span></span> : null}
        {phase === 'done' && n ? (
          <span className="tx-status"><button type="button" className="tx-stog" aria-expanded={open} onClick={() => setOpen(!open)}>Checked {n} source{n > 1 ? 's' : ''} {I.chev}</button></span>
        ) : null}
        {phase === 'error' ? <span className="tx-status"><span style={{ color: 'var(--c-red-800)' }}>{errorText}</span></span> : null}
      </div>
      {phase === 'done' && n ? <ul className="tx-steps" hidden={!open}>{steps!.map((s) => <li key={s}>{I.tick}{s}</li>)}</ul> : null}
      {children}
    </div>
  );
}

/** A paragraph of Tia's reply (bold with `<b>`). */
export const TiaText = ({ children }: { children?: ReactNode }) => <div className="tx-txt" dir="auto">{children}</div>;

export interface TiaStat { value: ReactNode; label: string; warn?: boolean; onClick?: () => void }
/** 2×2 grid of figures; each one is a button. */
export function TiaStatGrid({ stats }: { stats: TiaStat[] }) {
  return (
    <div className="tx-stats">
      {stats.map((s) => <button key={s.label} type="button" className={clsx('tx-stat', s.warn && 'warn')} onClick={s.onClick}><b>{s.value}</b><span>{s.label}</span></button>)}
    </div>
  );
}

/** The grey status pill used in the mini table. */
export const TiaPill = ({ children }: { children?: ReactNode }) => (children ? <span className="pill bg-grey-100 text-grey-800">{children}</span> : <span className="text-grey-400">—</span>);
/** Footer link of a block ("Open in Leads with this filter →"). */
export const TiaLink = ({ children, onClick }: { children: ReactNode; onClick?: () => void }) => <button type="button" className="tx-lnk" onClick={onClick}>{children}</button>;

export interface TiaRecordCardProps { title: string; small?: string; rows: [string, ReactNode][]; gaps?: string[] }
/** One record as label / value rows, with the gaps to act on as orange tags. */
export function TiaRecordCard({ title, small, rows, gaps }: TiaRecordCardProps) {
  return (
    <div className="tx-blk">
      <h4>{title} {small ? <small>{small}</small> : null}</h4>
      <dl className="tx-rec">{rows.map(([k, v]) => <Fragment key={k}><dt>{k}</dt><dd>{v}</dd></Fragment>)}</dl>
      {gaps?.length ? <div className="tx-gap">{gaps.map((g) => <span key={g}>{g}</span>)}</div> : null}
    </div>
  );
}

export interface TiaDraftCardProps { title: string; small?: string; text: string; onCopy?: () => void; note?: string }
/** A message Tia drafted: not sent, copy or edit it. */
export function TiaDraftCard({ title, small, text, onCopy, note = 'Not sent — copy it or edit it.' }: TiaDraftCardProps) {
  const [copied, setCopied] = useState<'' | 'Copied' | 'Copy failed'>('');
  const copy = () => { try { void navigator.clipboard.writeText(text); setCopied('Copied'); } catch { setCopied('Copy failed'); } onCopy?.(); window.setTimeout(() => setCopied(''), 1400); };
  return (
    <div className="tx-blk">
      <h4>{title} {small ? <small>{small}</small> : null}</h4>
      <div className="tx-draft">{text}</div>
      <div className="tx-ft"><span style={{ color: 'var(--c-grey-600)' }}>{note}</span><button type="button" className="tx-lnk" onClick={copy}>{copied || 'Copy'}</button></div>
    </div>
  );
}

/** Follow-up chips under an answer (`fu` = left aligned). */
export function TiaChips({ items, onPick, onHover, follow }: { items: string[]; onPick?: (text: string) => void; onHover?: (el: HTMLElement) => void; follow?: boolean }) {
  return (
    <div className={clsx('tx-chips', follow && 'fu')}>
      {items.map((c, i) => <button key={c} type="button" className="tx-c" style={{ animationDelay: `${(follow ? 0 : 0.9) + i * 0.04}s` }} onClick={() => onPick?.(c)} onMouseEnter={(e) => onHover?.(e.currentTarget)}>{c}</button>)}
    </div>
  );
}

export type TiaBasedPart = string | { label: string; onClick?: () => void };
/** "Based on" chips: where the answer came from. A plain string is split at "·" into grey chips; an object is a link chip. Then the "Your records only" line (`scope`). */
export function TiaBased({ parts, scope = true }: { parts: TiaBasedPart[]; scope?: boolean }) {
  const chips: ReactNode[] = [];
  parts.forEach((p, i) => {
    if (typeof p === 'string') p.split('·').map((x) => x.trim()).filter(Boolean).forEach((t, k) => chips.push(<span key={`${i}-${k}`} className="bc">{t}</span>));
    else chips.push(<span key={i} className="bc a"><button type="button" onClick={p.onClick}>{p.label}</button></span>);
  });
  return (
    <>
      <div className="tx-based"><span className="bl">Based on</span>{chips}</div>
      {scope ? <div className="tx-scope"><TiaVi name="lock" size={12} /> Your records only</div> : null}
    </>
  );
}

/* ------------------------------------------------------------------ the tools row under a reply (v1.3) */
const fullDate = (t: number) => {
  const d = new Date(t);
  return `${d.getDate()} ${d.toLocaleString('en', { month: 'short' })} ${d.getFullYear()}, ${d.toLocaleString('en', { hour: 'numeric', minute: '2-digit' })}`;
};
const agoTxt = (t: number) => {
  const s = (Date.now() - t) / 1000;
  if (s < 45) return 'just now';
  if (s < 90) return '1 minute ago';
  if (s < 3300) return `${Math.round(s / 60)} minutes ago`;
  if (s < 5400) return '1 hour ago';
  if (s < 84600) return `${Math.round(s / 3600)} hours ago`;
  return fullDate(t).split(',')[0];
};
let stopReading: (() => void) | null = null;
export interface TiaToolsProps {
  /** The reply's text (what Copy and Read aloud use). */
  text: string;
  /** When the reply was made (ms). */
  at: number;
  /** Thumbs state. */
  feedback?: 'up' | 'down' | null;
  onFeedback?: (value: 'up' | 'down' | null) => void;
  onSound?: (kind: 'tick') => void;
}
/** Hover tools under every reply: copy, read aloud, good / bad response, and "just now" (the full date on hover). */
export function TiaTools({ text, at, feedback = null, onFeedback, onSound }: TiaToolsProps) {
  const [copied, setCopied] = useState(false);
  const [reading, setReading] = useState(false);
  const [, tick] = useState(0);
  const t = useRef(0);
  useEffect(() => { const i = window.setInterval(() => tick((n) => n + 1), 20000); return () => { window.clearInterval(i); window.clearTimeout(t.current); }; }, []);
  useEffect(() => () => { if (stopReading === stopMe.current) stopReading = null; }, []);
  const stopMe = useRef<() => void>(() => setReading(false));
  stopMe.current = () => setReading(false);
  const copy = () => {
    try { void navigator.clipboard.writeText(text); } catch { /* clipboard blocked */ }
    setCopied(true); window.clearTimeout(t.current); t.current = window.setTimeout(() => setCopied(false), 1400);
  };
  const read = () => {
    const was = reading;
    try { speechSynthesis.cancel(); } catch { /* none */ }
    stopReading?.(); stopReading = null;
    if (was || !text) return;
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      const off = () => setReading(false);
      u.onend = u.onerror = off;
      stopReading = off; setReading(true);
      speechSynthesis.speak(u);
    } catch { /* none */ }
  };
  const fb = (v: 'up' | 'down') => { onFeedback?.(feedback === v ? null : v); onSound?.('tick'); };
  return (
    <div className="tx-tools">
      <button type="button" aria-label="Copy" data-tip="Copy" onClick={copy}><TiaVi name={copied ? 'tick' : 'copy'} size={16} /></button>
      <button type="button" className={clsx(reading && 'on')} data-tread="" aria-label="Read aloud" data-tip="Read aloud" onClick={read}><TiaVi name="von" size={16} /></button>
      <button type="button" className="tx-fb" aria-pressed={feedback === 'up'} aria-label="Good response" data-tip="Good response" onClick={() => fb('up')}><TiaVi name="like" size={16} /></button>
      <button type="button" className="tx-fb" aria-pressed={feedback === 'down'} aria-label="Bad response" data-tip="Bad response" onClick={() => fb('down')}><TiaVi name="dislike" size={16} /></button>
      <time className="tx-ago" data-tip={fullDate(at)}>{agoTxt(at)}</time>
    </div>
  );
}

/* ------------------------------------------------------------------ result cards (v1.6): one pattern for created / undone / cancelled / error / locked */
export type TiaResultTone = 'ok' | 'undo' | 'cancel' | 'err' | 'lock';
const TONE_IC: Record<TiaResultTone, string> = { ok: 'tick', undo: 'undo', cancel: 'x', err: 'warn', lock: 'lock' };
const initials = (n: string) => String(n || '?').trim().split(/\s+/).slice(0, 2).map((x) => x[0]).join('').toUpperCase();
export interface TiaResultCardProps {
  tone: TiaResultTone;
  /** Bold line ("Lead created"). */
  title: string;
  /** Grey line under it ("Congrats — a new lead is in your list."). */
  sub: string;
  /** The record: avatar (initials when `person`, else `icon`), name and meta line. */
  name?: string;
  meta?: string;
  person?: boolean;
  /** Vuesax icon name of a non-person record (`task`, `cal`, `bell` …). */
  icon?: string;
  /** Small grey tags. */
  chips?: (string | false | null | undefined)[];
  /** Record kind (`data-k`). */
  kind?: string;
  /** Buttons. */
  onOpen?: () => void;
  onDownload?: () => void;
  onRetry?: () => void;
  onUndo?: () => void;
  /** Little stars burst out of the card when it appears (a fresh success). */
  burst?: boolean;
}
export function TiaResultCard({ tone, title, sub, name, meta, person, icon = 'task', chips, kind, onOpen, onDownload, onRetry, onUndo, burst }: TiaResultCardProps) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => { if (burst && tone === 'ok') tiaSparks(el.current, 14, true); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const ch = (chips ?? []).filter(Boolean) as string[];
  const acts = !!(onOpen || onDownload || onRetry || onUndo);
  return (
    <div ref={el} className={clsx('tx-win', `t-${tone}`)} data-k={kind || ''} style={burst ? { position: 'relative' } : undefined}>
      <div className="tx-win-h"><span className="tx-win-ok"><TiaVi name={TONE_IC[tone]} size={16} /></span><div><b>{title}</b><span className="s">{sub}</span></div></div>
      {name ? <div className="tx-win-b"><span className={clsx('tx-win-av', !person && 'ic')}>{person ? initials(name) : <TiaVi name={icon} size={18} />}</span><div className="tx-win-n"><b>{name}</b><span>{meta || ''}</span></div></div> : null}
      {ch.length ? <div className="tx-win-c">{ch.map((x, i) => <span key={i}>{x}</span>)}</div> : null}
      {acts ? (
        <div className="tx-win-a">
          {onOpen ? <button type="button" className="o" onClick={onOpen}>Open</button> : null}
          {onDownload ? <button type="button" className="o" onClick={onDownload}>Download again</button> : null}
          {onRetry ? <button type="button" className="o" onClick={onRetry}>Retry</button> : null}
          {onUndo ? <button type="button" className="u" data-tundo="" onClick={onUndo}>Undo</button> : null}
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ list cards (v1.7 / v1.10) */
export interface TiaListRow {
  key: string;
  name: string;
  /** Second line ("Assigned to Aya Alaa"). */
  sub?: string;
  /** Right side: a status pill or a due date (`TiaListDate`). Only for clickable rows. */
  right?: ReactNode;
  /** A clickable row opens the record; without it the row is read-only. */
  onClick?: () => void;
}
export interface TiaListCardProps {
  /** Vuesax icon in the header (`user`, `clock`, `cal`, `building`, `task`, `receipt`). */
  icon?: string;
  title: string;
  /** "5 of 231" or just the count. */
  count: string | number;
  rows: TiaListRow[];
  /** The full-width "View all N in Leads" button (`TiaListOpen`). */
  footer?: ReactNode;
}
/** Record-list answer: header (icon, title, count pill), rows (avatar, name, sub line, status or date), full-width button. */
export function TiaListCard({ icon = 'user', title, count, rows, footer }: TiaListCardProps) {
  return (
    <div className="tx-blk lc">
      <div className="lc-h"><span className="lc-ic"><TiaVi name={icon} size={16} /></span><b>{title}</b><span className="lc-n">{count}</span></div>
      <ul className="lc-l">
        {rows.map((r) => (
          <li key={r.key}>
            {r.onClick ? (
              <button type="button" className="lc-r" onClick={r.onClick}>
                <span className="lc-av">{initials(r.name)}</span><span className="lc-m"><b>{r.name}</b><span>{r.sub}</span></span><span className="lc-x">{r.right}</span><i><TiaVi name="arrow" size={14} /></i>
              </button>
            ) : (
              <div className="lc-r st"><span className="lc-av">{initials(r.name)}</span><span className="lc-m"><b>{r.name}</b><span>{r.sub || ''}</span></span></div>
            )}
          </li>
        ))}
      </ul>
      {footer ? <div className="lc-f">{footer}</div> : null}
    </div>
  );
}
/** The due date in a list row (`lc-d`). */
export const TiaListDate = ({ children }: { children: ReactNode }) => <span className="lc-d">{children}</span>;
/** The full-width button at the foot of a list card. */
export const TiaListOpen = ({ children, onClick }: { children: ReactNode; onClick?: () => void }) => <button type="button" className="lc-open" onClick={onClick}><span>{children}</span><TiaVi name="arrow" size={16} /></button>;

/** The dashed box where a list or a search has nothing in it. */
export const TiaNil = ({ title, text, icon = 'user' }: { title: string; text: string; icon?: string }) => (
  <div className="tx-blk tx-nil"><span className="tx-nil-ic"><TiaVi name={icon} size={20} /></span><b>{title}</b><span>{text}</span></div>
);
/** "Not sure": Tia will not guess. */
export const TiaUnsure = ({ title = 'Not sure', children }: { title?: string; children: ReactNode }) => (
  <div className="tx-blk tx-unsure"><span className="tx-nil-ic"><TiaVi name="help" size={20} /></span><div><b>{title}</b><span>{children}</span></div></div>
);


/* ------------------------------------------------------------------ form fields (confirm card, new-lead form) */
export interface TiaField {
  key: string;
  label: string;
  kind?: 'text' | 'textarea' | 'date' | 'time' | 'number' | 'select' | 'email';
  value: string;
  options?: string[];
  required?: boolean;
  placeholder?: string;
  maxLength?: number;
  /** Earliest date (`YYYY-MM-DD`) for a `date` field. */
  min?: string;
  /** Name of the field for the dropdown's search placeholder ("Search programs…"). */
  menuField?: string;
}
export type TiaValues = Record<string, string>;
export type TiaErrors = Record<string, string>;

function TiaDropdown({ options, value, onChange, field }: { options: string[]; value: string; onChange: (v: string) => void; field?: string }) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  return (
    <>
      <button type="button" className="sel-btn" aria-haspopup="menu" aria-expanded={!!anchor} onClick={(e) => setAnchor(anchor ? null : e.currentTarget)}>
        <span>{value}</span>{I.chevD}
      </button>
      {anchor ? <DropdownMenu items={options} current={value} field={field} fit anchor={anchor} onClose={() => setAnchor(null)} onPick={(v) => { onChange(v); anchor.focus(); }} /> : null}
    </>
  );
}

const inputType = (k: TiaField['kind']) => (k === 'date' ? 'date' : k === 'time' ? 'time' : k === 'number' ? 'number' : k === 'email' ? 'email' : 'text');
function FieldRow({ f, v, original, error, half, onChange }: { f: TiaField; v: string; original?: string; error?: string; half?: boolean; onChange: (v: string) => void }) {
  return (
    <label className={clsx('tx-fld', original !== undefined && v !== original && 'chg', error && 'bad', half && 'h')}>
      <span>{f.label}{f.required ? <> <span className="tx-req">*</span></> : null}</span>
      {f.kind === 'select' ? <TiaDropdown options={f.options ?? []} value={v} onChange={onChange} field={f.menuField} />
        : f.kind === 'textarea' ? <textarea className="inp" maxLength={f.maxLength} value={v} onChange={(e) => onChange(e.target.value)} />
        : <input className="inp" type={inputType(f.kind)} {...(f.kind === 'number' ? { min: 0, step: 1 } : {})} autoComplete="off" placeholder={f.placeholder} maxLength={f.maxLength} min={f.kind === 'number' ? 0 : f.min} value={v} onChange={(e) => onChange(e.target.value)} />}
      {error ? <span className="tx-er">{error}</span> : null}
    </label>
  );
}

function useValues(fields: TiaField[]) {
  const [values, setValues] = useState<TiaValues>(() => Object.fromEntries(fields.map((f) => [f.key, f.value])));
  return [values, (k: string, v: string) => setValues((o) => ({ ...o, [k]: v }))] as const;
}

/** Confirm-card layout (`cfLay`): short fields (a dropdown, a date, a time, a number) pair up two per row; an odd one out goes full width. */
function halves(fields: TiaField[], values: TiaValues): boolean[] {
  const out = fields.map((f) => (f.kind === 'select' ? (values[f.key] ?? '').length <= 16 : f.kind === 'date' || f.kind === 'time' || f.kind === 'number'));
  let run: number[] = [];
  const flush = () => { if (run.length % 2) out[run[run.length - 1]] = false; run = []; };
  out.forEach((h, i) => { if (h) run.push(i); else flush(); });
  flush();
  return out;
}

export interface TiaConfirmCardProps {
  /** Header line ("Create lead"). */
  title: string;
  /** Second header line: the record ("Omar Khaled"). Default "Review and confirm". */
  name?: string;
  /** Vuesax icon of the header (`user`, `task`, `cal`, `bell`, `building`, `receipt`, `note`, `download`). */
  icon?: string;
  fields: TiaField[];
  /** Extra content under the fields (a note listing names). A function gets the current values (the invoice total follows the form). */
  note?: ReactNode | ((values: TiaValues) => ReactNode);
  /** Confirm pressed; the values as edited. Return errors per field key to show them under the fields. */
  onConfirm: (values: TiaValues) => TiaErrors | void;
  onCancel: () => void;
  /** Confirm pressed and the change is being saved (buttons lock, "Saving…"). */
  saving?: boolean;
  /** Text at the right of the buttons. Default "Expires in 23 hours". */
  expires?: string;
  /** Hover the Confirm button (Tia's eyes). */
  onHoverConfirm?: (el: HTMLElement) => void;
  /** More content after the fields (the list of a bulk import). */
  children?: ReactNode;
  /** Label of the confirm button. Default "Confirm". */
  okLabel?: string;
}
/** Tia asks before she changes anything: header (icon, title, record name, "Awaiting your OK"), 2-column fields (changed ones are highlighted), Confirm and Cancel with the expiry. */
export function TiaConfirmCard({ title, name, icon = 'task', fields, note, onConfirm, onCancel, saving, expires = 'Expires in 23 hours', onHoverConfirm, children, okLabel = 'Confirm' }: TiaConfirmCardProps) {
  const [values, set] = useValues(fields);
  const [errors, setErrors] = useState<TiaErrors>({});
  const h = halves(fields, values);
  return (
    <div className="tx-blk tx-conf cf2">
      <div className="cf-h">
        <span className="cf-ic"><TiaVi name={icon} size={18} /></span>
        <div className="cf-t"><b>{title}</b><span>{name || 'Review and confirm'}</span></div>
        <span className="cf-pill">{I.clock} Awaiting your OK</span>
      </div>
      <div className="cf-g">
        {fields.map((f, i) => <FieldRow key={f.key} f={f} v={values[f.key]} original={f.value} error={errors[f.key]} half={h[i]} onChange={(v) => set(f.key, v)} />)}
        {note ? <div className="tx-note">{typeof note === 'function' ? note(values) : note}</div> : null}
        {children}
      </div>
      <div className="cf-f">
        <div className="cf-b">
          <button type="button" className="btn btn-p h-10 px-4 tx-glow" data-ok="" disabled={saving} onClick={() => { const er = onConfirm(values); setErrors(er ?? {}); }} onMouseEnter={(e) => onHoverConfirm?.(e.currentTarget)}>{saving ? 'Saving…' : okLabel}</button>
          <button type="button" className="btn btn-w h-10 px-4" data-no="" disabled={saving} onClick={onCancel}>Cancel</button>
        </div>
        <span className="tx-exp">{I.clock} {expires}</span>
      </div>
    </div>
  );
}

export interface TiaFormCardProps {
  title: string;
  fields: TiaField[];
  submitLabel?: string;
  /** Returns the error per field key (empty = valid). Shown under the field, which turns red. */
  validate?: (values: TiaValues) => TiaErrors;
  onSubmit: (values: TiaValues) => void;
  /** Focus the first field when it appears. */
  autoFocus?: boolean;
}
/** A form Tia puts in the chat ("New lead", "New task" …): required fields, inline errors, Continue. */
export function TiaFormCard({ title, fields, submitLabel = 'Continue', validate, onSubmit, autoFocus = true }: TiaFormCardProps) {
  const [values, set] = useValues(fields);
  const [errors, setErrors] = useState<TiaErrors>({});
  const root = useRef<HTMLFormElement>(null);
  useEffect(() => { if (autoFocus) window.setTimeout(() => root.current?.querySelector<HTMLElement>('input,textarea')?.focus(), 60); }, [autoFocus]);
  return (
    <form ref={root} className="tx-blk" noValidate onSubmit={(e) => {
      e.preventDefault();
      const er = validate?.(values) ?? {};
      setErrors(er);
      if (Object.keys(er).length) { window.setTimeout(() => root.current?.querySelector<HTMLElement>('.bad input,.bad textarea')?.focus(), 0); return; }
      onSubmit(values);
    }}>
      <h4>{title}</h4>
      <div className="tx-frm">
        {fields.map((f) => <FieldRow key={f.key} f={f} v={values[f.key]} error={errors[f.key]} onChange={(v) => set(f.key, v)} />)}
        <button type="submit" className="btn btn-p h-9 px-4" style={{ justifySelf: 'start' }}>{submitLabel}</button>
      </div>
    </form>
  );
}

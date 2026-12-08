import { Fragment, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import './AskTia.css';
import { TiaIcons as I } from './icons';
import { TiaAvatar3D } from './TiaAvatar3D';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';

/** What the user said: right-aligned bubble. `fly` = the entrance from the composer. */
export function TiaUserBubble({ children, fly = true }: { children: ReactNode; fly?: boolean }) {
  return <div className={clsx('tx-mu', fly && 'fly')}>{children}</div>;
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
  children?: ReactNode;
}

/** One answer of Tia: head ring, status line, sources, then her blocks (text, stats, table, cards, chips, copy). */
export function AskTiaMessage({ phase = 'done', status = 'Thinking…', steps, head3d, speaking, stepsOpen = false, children }: AskTiaMessageProps) {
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
        {phase === 'error' ? <span className="tx-status"><span style={{ color: 'var(--c-red-800)' }}>Something went wrong</span></span> : null}
      </div>
      {phase === 'done' && n ? <ul className="tx-steps" hidden={!open}>{steps!.map((s) => <li key={s}>{I.tick}{s}</li>)}</ul> : null}
      {children}
    </div>
  );
}

/** A paragraph of Tia's reply (bold with `<b>`). */
export const TiaText = ({ children }: { children?: ReactNode }) => <div className="tx-txt">{children}</div>;

export interface TiaStat { value: ReactNode; label: string; warn?: boolean; onClick?: () => void }
/** 2×2 grid of figures; each one is a button. */
export function TiaStatGrid({ stats }: { stats: TiaStat[] }) {
  return (
    <div className="tx-stats">
      {stats.map((s) => <button key={s.label} type="button" className={clsx('tx-stat', s.warn && 'warn')} onClick={s.onClick}><b>{s.value}</b><span>{s.label}</span></button>)}
    </div>
  );
}

export interface TiaMiniRow { key: string; cells: ReactNode[]; onClick?: () => void }
export interface TiaMiniTableProps { title: string; small?: string; head: string[]; rows: TiaMiniRow[]; footer?: ReactNode }
/** Small table inside the chat: title bar with a count, 3 columns, clickable rows, optional footer link. */
export function TiaMiniTable({ title, small, head, rows, footer }: TiaMiniTableProps) {
  return (
    <div className="tx-blk">
      <h4>{title} {small ? <small>{small}</small> : null}</h4>
      <table className="tx-mini">
        <thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={r.key} onClick={r.onClick}>{r.cells.map((c, i) => <td key={i} className={i === 0 ? 'nm' : undefined}>{c}</td>)}</tr>)}</tbody>
      </table>
      {footer ? <div className="tx-ft">{footer}</div> : null}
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

/** The red box when something failed; Retry runs the request again. */
export function TiaErrorBox({ children, onRetry }: { children: ReactNode; onRetry?: () => void }) {
  return (
    <div className="tx-errbox">{I.warn}<div>{children}
      <div style={{ marginTop: 8 }}><button type="button" className="btn btn-w h-8 px-3 !text-xs" onClick={onRetry}>Retry</button></div>
    </div></div>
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

/** "Based on: …" line: the places the answer came from (links). */
export const TiaBased = ({ children }: { children: ReactNode }) => <div className="tx-based">Based on: {children}</div>;
export const TiaBasedLink = ({ children, onClick }: { children: ReactNode; onClick?: () => void }) => <button type="button" onClick={onClick}>{children}</button>;

/** Copy button under a reply, aligned with the text. Copies the reply's text (`text`). */
export function TiaCopy({ text }: { text: string }) {
  const [label, setLabel] = useState('Copy');
  const t = useRef(0);
  useEffect(() => () => window.clearTimeout(t.current), []);
  return (
    <div className="tx-tools"><button type="button" onClick={() => { try { void navigator.clipboard.writeText(text); setLabel('Copied'); } catch { setLabel('Copy failed'); } window.clearTimeout(t.current); t.current = window.setTimeout(() => setLabel('Copy'), 1400); }}>{label}</button></div>
  );
}

/** Small tags: "Awaiting your OK" (`wait`), "Cancelled" / "Undone" / "Sent" (`x`). */
export const TiaTag = ({ kind = 'x', children }: { kind?: 'wait' | 'x'; children: ReactNode }) => <div className={clsx('tx-tag', kind)}>{kind === 'wait' ? I.clock : null}{kind === 'wait' ? ' ' : ''}{children}</div>;
/** A muted result line: tag + text ("Cancelled — Create lead: nothing was changed."). */
export const TiaMuted = ({ tag, children }: { tag: string; children: ReactNode }) => <div className="tx-muted"><span className="tx-tag x">{tag}</span>{children}</div>;

/** The green "done" row; Undo reverts the change. */
export function TiaDoneRow({ children, onUndo }: { children: ReactNode; onUndo?: () => void }) {
  return <div className="tx-done">{I.tick} <span>{children}</span>{onUndo ? <button type="button" data-tundo="" onClick={onUndo}>Undo</button> : null}</div>;
}

/* ------------------------------------------------------------------ form fields (confirm card, new-lead form) */
export interface TiaField {
  key: string;
  label: string;
  kind?: 'text' | 'textarea' | 'date' | 'select' | 'email';
  value: string;
  options?: string[];
  required?: boolean;
  placeholder?: string;
  maxLength?: number;
  min?: string;
  /** Name of the field for the dropdown's search placeholder ("Search programs…"). */
  menuField?: string;
}
export type TiaValues = Record<string, string>;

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

function FieldRow({ f, v, original, error, onChange }: { f: TiaField; v: string; original?: string; error?: string; onChange: (v: string) => void }) {
  return (
    <label className={clsx('tx-fld', original !== undefined && v !== original && 'chg', error && 'bad')}>
      <span>{f.label}{f.required ? <> <span className="tx-req">*</span></> : null}</span>
      {f.kind === 'select' ? <TiaDropdown options={f.options ?? []} value={v} onChange={onChange} field={f.menuField} />
        : f.kind === 'textarea' ? <textarea className="inp" maxLength={f.maxLength} value={v} onChange={(e) => onChange(e.target.value)} />
        : <input className="inp" type={f.kind === 'date' ? 'date' : f.kind === 'email' ? 'email' : 'text'} autoComplete="off" placeholder={f.placeholder} maxLength={f.maxLength} min={f.min} value={v} onChange={(e) => onChange(e.target.value)} />}
      {error ? <span className="tx-er">{error}</span> : null}
    </label>
  );
}

function useValues(fields: TiaField[]) {
  const [values, setValues] = useState<TiaValues>(() => Object.fromEntries(fields.map((f) => [f.key, f.value])));
  return [values, (k: string, v: string) => setValues((o) => ({ ...o, [k]: v }))] as const;
}

export interface TiaConfirmCardProps {
  /** Card title ("Create lead — Omar Khaled"). */
  title: string;
  fields: TiaField[];
  /** Extra content under the fields (a note listing names). */
  note?: ReactNode;
  /** Confirm pressed; the values as edited. */
  onConfirm: (values: TiaValues) => void;
  onCancel: () => void;
  /** Confirm pressed and the change is being saved (buttons lock, "Saving…"). */
  saving?: boolean;
  /** Text at the right of the buttons. Default "Expires in 23 hours". */
  expires?: string;
  /** Hover the Confirm button (Tia's eyes). */
  onHoverConfirm?: (el: HTMLElement) => void;
}
/** Tia asks before she changes anything: an "Awaiting your OK" tag and a card with editable fields (changed ones are highlighted), Confirm and Cancel. */
export function TiaConfirmCard({ title, fields, note, onConfirm, onCancel, saving, expires = 'Expires in 23 hours', onHoverConfirm }: TiaConfirmCardProps) {
  const [values, set] = useValues(fields);
  return (
    <>
      <TiaTag kind="wait">Awaiting your OK</TiaTag>
      <div className="tx-blk tx-conf">
        <h4>{title}</h4>
        <div className="tx-frm">
          {fields.map((f) => <FieldRow key={f.key} f={f} v={values[f.key]} original={f.value} onChange={(v) => set(f.key, v)} />)}
          {note}
        </div>
        <div className="tx-act">
          <button type="button" className="btn btn-p h-9 px-4 tx-glow" disabled={saving} onClick={() => onConfirm(values)} onMouseEnter={(e) => onHoverConfirm?.(e.currentTarget)}>{saving ? 'Saving…' : 'Confirm'}</button>
          <button type="button" className="btn btn-w h-9 px-4" disabled={saving} onClick={onCancel}>Cancel</button>
          <span className="tx-exp">{expires}</span>
        </div>
      </div>
    </>
  );
}

export interface TiaFormCardProps {
  title: string;
  fields: TiaField[];
  submitLabel?: string;
  /** Returns the error per field key (empty = valid). Shown under the field, which turns red. */
  validate?: (values: TiaValues) => Record<string, string>;
  onSubmit: (values: TiaValues) => void;
  /** Focus the first field when it appears. */
  autoFocus?: boolean;
}
/** A form Tia puts in the chat ("New lead"): required fields, inline errors, Continue. */
export function TiaFormCard({ title, fields, submitLabel = 'Continue', validate, onSubmit, autoFocus = true }: TiaFormCardProps) {
  const [values, set] = useValues(fields);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const root = useRef<HTMLFormElement>(null);
  useEffect(() => { if (autoFocus) window.setTimeout(() => root.current?.querySelector('input')?.focus(), 50); }, [autoFocus]);
  return (
    <form ref={root} className="tx-blk" noValidate onSubmit={(e) => {
      e.preventDefault();
      const er = validate?.(values) ?? {};
      setErrors(er);
      if (Object.keys(er).length) { window.setTimeout(() => root.current?.querySelector<HTMLInputElement>('.bad input')?.focus(), 0); return; }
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

import { Fragment, useEffect, useRef, useState, type FormEvent } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { TextInput } from '@/components/atoms/TextInput';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import { TiaIcon } from './icons';
import type { AskTiaActions, TiaAction, TiaCell, TiaField, TiaMiniRow, TiaStat, TiaValues } from './types';

type Select = Extract<TiaField, { type: 'select' }>;

/** A dropdown field of a card (`sel-btn` + the shared dropdown menu). */
function SelectField({ f, value, onChange }: { f: Select; value: string; onChange: (v: string) => void }) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  return (
    <>
      <button type="button" className="sel-btn" aria-haspopup="menu" aria-expanded={!!anchor} onClick={(e) => setAnchor(anchor ? null : e.currentTarget)}>
        <span>{value}</span><Icon name="v:chevD" size={16} />
      </button>
      {anchor && <DropdownMenu items={f.options} current={value} fit field={f.field ?? ''} anchor={anchor} onClose={() => { const a = anchor; setAnchor(null); a.focus(); }} onPick={(v) => onChange(v)} />}
    </>
  );
}

/** The fields of a confirm card / the lead form, with the "changed" tint on the ones the user edited (`.chg`). `errors` marks a field bad and writes its message under it. */
function Fields({ fields, values, set, errors, original }: { fields: TiaField[]; values: TiaValues; set: (n: string, v: string) => void; errors?: Record<string, string>; original: TiaValues | null }) {
  return (
    <>
      {fields.map((f, i) => {
        if (f.type === 'note') return <div key={i} className="tx-note">{f.text}</div>;
        const v = values[f.name] ?? f.value;
        const bad = errors?.[f.name];
        const chg = original !== null && v !== (original[f.name] ?? f.value);
        const req = (f.type === 'text' || f.type === 'email') && f.required;
        return (
          <label key={f.name} className={clsx('tx-fld', chg && 'chg', bad && 'bad')}>
            <span>{f.label}{req ? <> <span className="tx-req">*</span></> : null}</span>
            {f.type === 'select' ? <SelectField f={f} value={v} onChange={(x) => set(f.name, x)} />
              : f.type === 'textarea' ? <textarea className="inp" maxLength={f.maxLength} value={v} onChange={(e) => set(f.name, e.target.value)} />
              : f.type === 'date' ? <TextInput type="date" value={v} min={f.min} onChange={(e) => set(f.name, e.target.value)} />
              : <TextInput type={f.type === 'email' ? 'email' : 'text'} autoComplete="off" maxLength={f.maxLength} placeholder={f.placeholder} value={v} onChange={(e) => set(f.name, e.target.value)} />}
            {bad ? <span className="tx-er">{bad}</span> : null}
          </label>
        );
      })}
    </>
  );
}
const initial = (fields: TiaField[]): TiaValues => Object.fromEntries(fields.flatMap((f) => (f.type === 'note' ? [] : [[f.name, f.value] as const])));

/** A confirm card: "Awaiting your OK" tag, the fields to check or change, Confirm (with Tia's light) and Cancel. Nothing is changed before Confirm. While saving both buttons are off. */
export function TiaConfirmCard({ id, title, fields, state = 'wait', onConfirm, onCancel }: { id: string; title: string; fields: TiaField[]; state?: 'wait' | 'saving'; onConfirm?: (id: string, v: TiaValues) => void; onCancel?: (id: string) => void }) {
  const [vals, setVals] = useState<TiaValues>(() => initial(fields));
  const [orig] = useState<TiaValues>(() => initial(fields));
  const saving = state === 'saving';
  return (
    <>
      <div className="tx-tag wait"><TiaIcon name="clock" /> Awaiting your OK</div>
      <div className="tx-blk tx-conf" data-kind={id}>
        <h4>{title}</h4>
        <div className="tx-frm"><Fields fields={fields} values={vals} set={(n, v) => setVals({ ...vals, [n]: v })} original={orig} /></div>
        <div className="tx-act">
          <button type="button" className="btn btn-p h-10 px-4 tx-glow" disabled={saving} onClick={() => onConfirm?.(id, vals)}>{saving ? 'Saving…' : 'Confirm'}</button>
          <button type="button" className="btn btn-w h-10 px-4" disabled={saving} onClick={() => onCancel?.(id)}>Cancel</button>
          <span className="tx-exp">Expires in 23 hours</span>
        </div>
      </div>
    </>
  );
}

/** The "New lead" form Tia draws when asked to add a lead (name and email are required; the message is under the field). */
export function TiaLeadForm({ id, fields, errors, onSubmit, autoFocus = true }: { id: string; fields: TiaField[]; errors?: Record<string, string>; onSubmit?: (id: string, v: TiaValues) => void; /** Focus the first field (or the first with an error) when the form appears, like the prototype. Default true. */ autoFocus?: boolean }) {
  const [vals, setVals] = useState<TiaValues>(() => initial(fields));
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => { if (autoFocus) form.current?.querySelector<HTMLElement>(errors && Object.keys(errors).length ? '.tx-fld.bad input' : 'input,textarea')?.focus(); }, [autoFocus, errors]);
  const submit = (e: FormEvent) => { e.preventDefault(); onSubmit?.(id, vals); };
  return (
    <form ref={form} className="tx-blk" noValidate onSubmit={submit}>
      <h4>New lead</h4>
      <div className="tx-frm">
        <Fields fields={fields} values={vals} set={(n, v) => setVals({ ...vals, [n]: v })} errors={errors} original={null} />
        <button className="btn btn-p h-10 px-4" style={{ justifySelf: 'start' }}>Continue</button>
      </div>
    </form>
  );
}

/** Stat tiles of a summary: each one is a button (opens the list, or asks Tia the next question). */
export function TiaStats({ items, onAction }: { items: TiaStat[]; onAction?: (a: TiaAction) => void }) {
  return (
    <div className="tx-stats">
      {items.map((s) => (
        <button key={s.label} type="button" className={clsx('tx-stat', s.warn && 'warn')} onClick={() => onAction?.(s.action)}><b>{s.value}</b><span>{s.label}</span></button>
      ))}
    </div>
  );
}

const Cell = ({ c }: { c: TiaCell }) => {
  if (c.kind === 'pill') return <td>{c.text ? <span className="pill bg-grey-100 text-grey-800">{c.text}</span> : <span className="text-grey-400">—</span>}</td>;
  if (c.kind === 'due') return <td style={{ color: 'var(--c-secondary-1100)', fontWeight: 500 }}>{c.text}</td>;
  return <td className={c.kind === 'nm' ? 'nm' : undefined}>{c.text}</td>;
};

/** A small table inside a reply (leads, overdue follow-ups): a row opens the lead; the footer link opens the full list. */
export function TiaMini({ title, small, head, rows, footer, onAction }: { title: string; small: string; head: string[]; rows: TiaMiniRow[]; footer?: { label: string; action: TiaAction }; onAction?: (a: TiaAction) => void }) {
  return (
    <div className="tx-blk">
      <h4>{title} <small>{small}</small></h4>
      <table className="tx-mini">
        <thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} onClick={() => r.openId && onAction?.({ kind: 'open', id: r.openId })}>{r.cells.map((c, j) => <Cell key={j} c={c} />)}</tr>
          ))}
        </tbody>
      </table>
      {footer ? <div className="tx-ft"><button type="button" className="tx-lnk" onClick={() => onAction?.(footer.action)}>{footer.label}</button></div> : null}
    </div>
  );
}

/** The record of one lead (label / value pairs) with the gaps to act on as orange chips. */
export function TiaRecord({ title, small, rows, gaps }: { title: string; small: string; rows: [string, string][]; gaps?: string[] }) {
  return (
    <div className="tx-blk">
      <h4>{title} <small>{small}</small></h4>
      <dl className="tx-rec">{rows.map(([k, v]) => <Fragment key={k}><dt>{k}</dt><dd>{v}</dd></Fragment>)}</dl>
      {gaps?.length ? <div className="tx-gap">{gaps.map((g) => <span key={g}>{g}</span>)}</div> : null}
    </div>
  );
}

/** A drafted message: text and a Copy link. It is never sent. */
export function TiaDraft({ title, small, text, onCopy }: { title: string; small: string; text: string; onCopy?: (el: HTMLElement) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState<string>('Copy');
  return (
    <div className="tx-blk">
      <h4>{title} <small>{small}</small></h4>
      <div className="tx-draft" ref={ref}>{text}</div>
      <div className="tx-ft">
        <span style={{ color: 'var(--c-grey-600)' }}>Not sent — copy it or edit it.</span>
        <button type="button" className="tx-lnk" onClick={() => { void copyText(ref.current?.innerText ?? '', setCopied); onCopy?.(ref.current as HTMLElement); }}>{copied}</button>
      </div>
    </div>
  );
}

/** Copy text; the button reads "Copied" (or "Copy failed") for 1.4 s. */
export function copyText(t: string, label: (s: string) => void): Promise<void> {
  const flash = (s: string) => { label(s); window.setTimeout(() => label('Copy'), 1400); };
  try { return navigator.clipboard.writeText(t).then(() => flash('Copied'), () => flash('Copy failed')); } catch { flash('Copy failed'); return Promise.resolve(); }
}

/** Green "done" row after a confirmed change; Undo reverts it. `open` adds an Open link (a new lead). */
export function TiaDone({ html, undo, open, onUndo, onOpen }: { html: string; undo?: boolean; open?: boolean; onUndo?: () => void; onOpen?: () => void }) {
  return (
    <div className="tx-done">
      <TiaIcon name="tick" /> <span><span dangerouslySetInnerHTML={{ __html: html }} />{open ? <> <button type="button" className="tx-lnk" style={{ marginLeft: 6 }} onClick={onOpen}>Open</button></> : null}</span>
      {undo ? <button type="button" onClick={onUndo}>Undo</button> : null}
    </div>
  );
}

/** Grey row after a card is closed: Cancelled · Undone · Sent. */
export function TiaMuted({ tag, text }: { tag: string; text: string }) {
  return <div className="tx-muted"><span className="tx-tag x">{tag}</span>{text}</div>;
}

/** Error box with Retry (the prototype's "I couldn't reach your leads right now"). */
export function TiaErrorBox({ text, retry, onRetry }: { text: string; retry?: string; onRetry?: (t: string) => void }) {
  return (
    <div className="tx-errbox">
      <TiaIcon name="warn" />
      <div>
        {text}
        {retry ? <div style={{ marginTop: 8 }}><button type="button" className="btn btn-w h-8 px-3 !text-xs" onClick={() => onRetry?.(retry)}>Retry</button></div> : null}
      </div>
    </div>
  );
}

export type { AskTiaActions };

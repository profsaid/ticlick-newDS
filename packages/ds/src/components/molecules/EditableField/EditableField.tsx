import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { phParse } from '@/components/molecules/PhoneEditor/phone';
import { renderFieldValue } from './fieldView';
import type { FieldType, FieldValue, FieldViewOptions } from './fieldView';

export * from './fieldView';

const MENU_TYPES: FieldType[] = ['single', 'multi', 'country', 'dd', 'date'];

/** Pen icon of the cell (`FC_PEN`). */
export const PenIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m13.26 3.6-8.21 8.69c-.31.33-.61.98-.67 1.43l-.37 3.24c-.13 1.17.71 1.97 1.87 1.77l3.22-.55c.45-.08 1.08-.41 1.39-.75l8.21-8.69c1.42-1.5 2.06-3.21-.15-5.3-2.2-2.07-3.87-1.34-5.29.16zM11.89 5.05a6.13 6.13 0 0 0 5.45 5.15M3 22h18" />
  </svg>
);
/** Lock icon of a locked cell (`FC_LOCK`). */
export const LockIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
    <path d="M6 10V8c0-3.31 1-6 6-6s6 2.69 6 6v2M17 22H7c-4 0-5-1-5-5v-2c0-4 1-5 5-5h10c4 0 5 1 5 5v2c0 4-1 5-5 5z" />
  </svg>
);
/** Copy icon of a copy-on-click cell (`COPY_ICO`). */
export const CopyIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="8" y="8" width="12" height="12" rx="2.5" /><path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8" />
  </svg>
);

export interface EditableFieldProps extends FieldViewOptions {
  /** Field type: sets the class `fc-<type>`, the affordance icon (chevron for pickers, pen for typed fields) and what the value looks like. */
  type: FieldType;
  /** Field name, used in the aria-labels ("Edit Email"). */
  label: string;
  /** The value. Empty ("", null, []) shows "—" and "+ Add" on hover. */
  value?: FieldValue;
  /** Locked: shows a lock on hover, no editor; Enter / click shows this message (the host toasts it). */
  lock?: string;
  /** Copy on click (e-mail, link, phone): click copies, the pen button edits. Shown only when there is a value. */
  copy?: boolean;
  /** Editor open on this cell (`fc-on`: white box, primary border). */
  editing?: boolean;
  /** Saved flash (green, 900 ms). */
  saved?: boolean;
  /** Content shown after the value (e.g. the interview time). */
  after?: ReactNode;
  /** Open the editor (click, Enter, F2, the pen button). */
  onOpen?: (cell: HTMLDivElement) => void;
  /** Copy cell clicked: the text that was copied. The component writes it to the clipboard; the host shows the "… copied" toast. */
  onCopy?: (text: string) => void;
  /** Locked cell clicked / Enter. */
  onLocked?: (message: string) => void;
  className?: string;
}

/**
 * Editable table / profile cell (`fc`, `fcView`): value or "—" (with "+ Add" on hover), hover background and affordance icon,
 * `fc-on` while editing, `fc-saved` flash, locked (not-allowed, lock icon), copy-on-click with a pen to edit.
 * Keyboard: Tab to focus, Enter or F2 opens (Enter copies on a copy cell).
 */
export function EditableField({ type, label, value, lock, copy, editing, saved, after, onOpen, onCopy, onLocked, className, options, cls, pill, render, oneTag, age }: EditableFieldProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => { if (!copied) return undefined; const t = window.setTimeout(() => setCopied(false), 900); return () => window.clearTimeout(t); }, [copied]);
  const menu = MENU_TYPES.includes(type);
  const raw = renderFieldValue(type, value, { options, cls, pill, render, oneTag, age });
  const view = raw && after ? <>{raw}{after}</> : raw;
  const doCopy = (text: string) => {
    try { void navigator.clipboard?.writeText(text); } catch { /* clipboard unavailable */ }
    setCopied(true);
    if (onCopy) onCopy(text);
    /* no host handler: tell the app (prototype `copyText` toasts "<label> copied") */
    else ref.current?.dispatchEvent(new CustomEvent('tc:copied', { bubbles: true, detail: { label } }));
  };
  const open = () => { if (ref.current) onOpen?.(ref.current); };
  /* locked cell pressed: the host's handler, or the app's toast (prototype `fcLocked`) */
  const locked = (m: string) => { if (onLocked) onLocked(m); else ref.current?.dispatchEvent(new CustomEvent('tc:locked', { bubbles: true, detail: { message: m } })); };
  const key = (ev: KeyboardEvent<HTMLDivElement>) => {
    if ((ev.target as HTMLElement).closest('.fc-pen')) return;
    if (ev.key === 'Enter' || ev.key === 'F2') {
      ev.preventDefault();
      if (lock) locked(lock);
      else if (copy && view && ev.key === 'Enter') doCopyFor();
      else open();
    }
  };
  const phone = type === 'phone' ? phParse(value) : null;
  const num = phone ? `${phone[0] ? `${phone[0]} ` : ''}${phone[1]}` : String(value ?? '');
  const doCopyFor = () => doCopy(num);
  const tip = type === 'long' && typeof value === 'string' && value ? value : undefined;

  if (lock) {
    return (
      <div ref={ref} className={clsx('fc fc-lock', className)} data-fc={label} tabIndex={0} data-act="fcLocked" title={lock} onClick={() => locked(lock)} onKeyDown={key}>
        {view || <span className="fc-empty">—</span>}<span className="fc-aff"><LockIcon /></span>
      </div>
    );
  }
  if ((type === 'phone' || copy) && view) {
    return (
      <div ref={ref} className={clsx('fc fc-phone fc-copy', copied && 'fc-copied', editing && 'fc-on', saved && 'fc-saved', className)} data-act="fcCopy" data-fc={label} data-num={num} tabIndex={0} role="button" aria-label={`Copy ${label} ${num}`} title="Click to copy" onClick={doCopyFor} onKeyDown={key}>
        <span className="fc-v">{view}</span>
        <span className="fc-cp" aria-hidden="true"><CopyIcon /></span>
        <button type="button" className="fc-pen" data-act="fcEdit" aria-label={`Edit ${label}`} title="Edit" onClick={(e) => { e.stopPropagation(); open(); }}><PenIcon /></button>
      </div>
    );
  }
  return (
    <div ref={ref} className={clsx('fc', `fc-${type}`, editing && 'fc-on', saved && 'fc-saved', className)} data-act="fcEdit" data-fc={label} tabIndex={0} role="button" aria-label={`Edit ${label}`} aria-haspopup={menu ? 'listbox' : 'dialog'} title={tip} onClick={open} onKeyDown={key}>
      {view ? <span className="fc-v">{view}</span> : <><span className="fc-empty">—</span><span className="fc-add">+ Add</span></>}
      <span className="fc-aff">{menu ? <Icon name="v:chevD" size={16} /> : <PenIcon />}</span>
    </div>
  );
}

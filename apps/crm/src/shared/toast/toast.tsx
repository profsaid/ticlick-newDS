import { useSyncExternalStore } from 'react';
import type { MouseEvent } from 'react';
import { Toast } from '@/components/molecules/Toast';
import { BigToast } from '@/components/molecules/BigToast';

/** The prototype's `toast(message, {undo})` for any screen: one small toast at a time, bottom centre. */
let cur: { id: number; message: string; undo?: () => void } | null = null;
let seq = 0;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
export function toast(message: string, undo?: () => void) { cur = { id: ++seq, message, undo }; emit(); }
const close = (id: number) => { if (cur?.id === id) { cur = null; emit(); } };

/** The prototype's `bigToast(…, {danger})` for deletes: "<Name> deleted" with Undo. */
let big: { id: number; message: string; view?: { label: string; onClick: () => void }; sub?: string; undoLabel?: string; undo?: () => void; variant: 'success' | 'danger' | 'archive'; icon?: string } | null = null;
export function deletedToast(name: string, undo?: () => void) { big = { id: ++seq, message: `${(name || 'Row').replace(/^./, (m) => m.toUpperCase())} deleted`, undo, variant: 'danger', icon: 'v:tickCircle' }; emit(); }
/** The prototype's `undoToast("… removed")`: the same red big toast with a free message ("Installment 2 removed"). */
export function removedToast(message: string, undo?: () => void, o: { undoLabel?: string } = {}) { big = { id: ++seq, message, undo, undoLabel: o.undoLabel, variant: 'danger' }; emit(); }
/** The prototype's `bigToast(message, undo)` without `danger`: the same card with the green tick ("… is now the default account"). */
export function bigToast(message: string, undo?: () => void, o: { sub?: string; undoLabel?: string; view?: { label: string; onClick: () => void } } = {}) { big = { id: ++seq, message, view: o.view, sub: o.sub, undo, undoLabel: o.undoLabel, variant: 'success' }; emit(); }
/** The prototype's `undoToast(message, undo)`: the big card; its look follows the words, and Undo answers "Undone". */
export function undoToast(message: string, undo: () => void, o: { undoLabel?: string } = {}) {
  const variant = /Trash|deleted|removed/.test(message) ? 'danger' : /archiv/i.test(message) ? 'archive' : 'success';
  big = { id: ++seq, message, undo, undoLabel: o.undoLabel, variant }; emit();
}
const closeBig = (id: number) => { if (big?.id === id) { big = null; emit(); } };
/** The prototype keeps one big toast: a status toast that follows takes its place. */
export function dismissBigToast() { big = null; emit(); }

/** Mounted once by the app providers. */
export function ToastHost() {
  const t = useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => cur);
  const b = useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => big);
  return (
    <>
      {t ? <Toast key={t.id} message={t.message} open autoClose onUndo={t.undo ? () => { t.undo?.(); close(t.id); } : undefined} onClose={() => close(t.id)} /> : null}
      {b ? <BigToast key={b.id} variant={b.variant} icon={b.icon} message={b.message} sub={b.sub} view={b.view} undoLabel={b.undoLabel} onUndo={b.undo ? () => { closeBig(b.id); b.undo?.(); toast('Undone'); /* every big toast's Undo answers so (prototype `bigToast`) */ } : undefined} onClose={() => closeBig(b.id)} /> : null}
    </>
  );
}

/**
 * The prototype's sample buttons that only answer with a toast (`data-act="toast" data-msg`): Add X → "Add X — not part of this flow",
 * Export → "Export started", eye → "Opened (prototype)", edit → "Edit — not part of this flow", trash → "Deleted (prototype)", Duplicate → "… duplicated (prototype)".
 * Put on a table card as `onClickCapture`; buttons that already do something are left alone.
 */
export function protoToastClick(e: MouseEvent, opts: { add?: string; duplicate?: string } = {}) {
  const b = (e.target as HTMLElement).closest<HTMLElement>('button');
  if (!b || b.closest('[role=dialog],[role=menu],.pop2,.popover')) return;
  const lab = (b.getAttribute('aria-label') ?? '').trim();
  const txt = (b.textContent ?? '').trim();
  let msg = '';
  if (b.dataset.msg) msg = b.dataset.msg /* the button says its own message (`data-msg`) */;
  else if (opts.add && txt === opts.add) msg = `${opts.add} — not part of this flow`;
  else if (txt === 'Export') msg = 'Export started';
  else if (b.closest('td')) {
    if (lab === 'eye' || lab === 'View') msg = 'Opened (prototype)';
    else if (lab === 'edit' || lab === 'Edit') msg = 'Edit — not part of this flow';
    else if (lab === 'trash' || lab === 'Delete') msg = 'Deleted (prototype)';
    else if (lab === 'Duplicate') msg = `${opts.duplicate ?? 'Program'} duplicated (prototype)`;
  }
  if (!msg) return;
  e.stopPropagation(); toast(msg);
}

/* Copy and locked cells of the design system announce themselves; the app answers with the prototype's toasts. */
if (typeof document !== 'undefined') {
  document.addEventListener('tc:copied', (e) => toast(`${(e as CustomEvent<{ label: string }>).detail.label} copied`));
  document.addEventListener('tc:undone', () => toast('Undone'));
  document.addEventListener('tc:locked', (e) => toast((e as CustomEvent<{ message: string }>).detail.message));
}

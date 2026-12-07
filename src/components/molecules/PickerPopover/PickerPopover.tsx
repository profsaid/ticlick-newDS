import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { clsx } from 'clsx';
import { useDismiss, useExpanded } from '@/components/molecules/Popover/usePlacement';

export interface PickerItem {
  /** Value passed to `onPick`; the search matches against it. */
  value: string;
  /** Row content (the prototype's `html`: avatar + name, a Tag pill, a checkbox square …). */
  content: ReactNode;
}

export interface PickerPopoverProps {
  /** Rows. */
  items: PickerItem[];
  /** Called with the row's `value` (and the footer's). Single mode closes first (`onClose`). */
  onPick?: (value: string) => void;
  /** Search placeholder, e.g. "Search employees…". The search field shows only when given. */
  search?: string;
  /** Multi pick: the popover stays open after a pick (the caller redraws the ticks). */
  multi?: boolean;
  /** Last row under a divider, red text (the prototype's single footer action, e.g. "Unassign"). */
  footer?: { label: string; value: string };
  /** The trigger. When given: portalled to `body`, `position:fixed`, 4 px under it (flipped above when it does not fit), clamped into the window. Without it the popover is drawn in the flow. */
  anchor?: HTMLElement | null;
  /** Shown / hidden. Default `true`. */
  open?: boolean;
  /** Esc, press outside (anchored) and after a single pick. */
  onClose?: () => void;
  /** Focus the search field on open (prototype does). Default: on in anchored mode, off inline. */
  autoFocus?: boolean;
  /** Initial search text (stories: shows the "No matches" state). */
  defaultQuery?: string;
  className?: string;
}

const W = 250;

/** Prototype `pickPop()` — generic picker: `.popover.pop2` 250 px wide, optional search with arrow-key navigation, list up to 260 px, optional footer action. */
export function PickerPopover({ items, onPick, search, multi, footer, anchor, open = true, onClose, autoFocus, defaultQuery, className }: PickerPopoverProps) {
  const ref = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState(defaultQuery ?? '');
  const [kb, setKb] = useState(0);
  const rows = items.filter((i) => !q || i.value.toLowerCase().includes(q.toLowerCase()));
  const kbi = Math.min(kb, Math.max(0, rows.length - 1));

  useExpanded(anchor, open);
  useDismiss(ref, anchor, open, onClose);
  useEffect(() => { if (open && search && (autoFocus ?? !!anchor)) input.current?.focus(); }, [open, search, autoFocus, anchor]);
  useLayoutEffect(() => {
    const p = ref.current;
    if (!p || !anchor || !open) return;
    const r = anchor.getBoundingClientRect();
    const left = Math.max(8, Math.min(r.left, innerWidth - (W + 8)));
    let top = r.bottom + 4;
    if (top + p.offsetHeight > innerHeight - 8) top = Math.max(8, r.top - p.offsetHeight - 4);
    p.style.left = `${left}px`;
    p.style.top = `${top}px`;
  }, [anchor, open, q, items]);

  const pick = (v: string) => { if (!multi) onClose?.(); onPick?.(v); };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setKb(Math.min(rows.length - 1, kbi + 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setKb(Math.max(0, kbi - 1)); }
    if (e.key === 'Enter') { e.preventDefault(); if (rows[kbi]) pick(rows[kbi].value); }
    if (e.key === 'Escape') onClose?.();
  };

  if (!open) return null;
  const style: CSSProperties = { width: W, ...(anchor ? null : { position: 'static' }) };
  const node = (
    <div ref={ref} className={clsx('popover pop2 !p-1.5', className)} style={style} role="menu">
      {search ? (
        <div className="px-1.5 pt-1 pb-1.5">
          <input
            ref={input}
            value={q}
            onChange={(e) => { setQ(e.target.value); setKb(0); }}
            onKeyDown={onKey}
            className="w-full h-9 px-2.5 rounded-lg border border-primary-200 bg-app-input text-[13px] outline-none focus:border-primary-1000"
            placeholder={search}
            aria-label={search}
          />
        </div>
      ) : null}
      <div className="max-h-[260px] overflow-y-auto">
        {rows.length ? rows.map((i, n) => (
          <button key={i.value} type="button" className={clsx('opt', n === kbi && 'kb')} role="menuitem" onClick={() => pick(i.value)}>{i.content}</button>
        )) : <div className="py-4 text-center text-xs text-grey-500">No matches</div>}
      </div>
      {footer ? (
        <div className="border-t border-primary-100 mt-1 pt-1">
          <button type="button" className="opt !text-red-600" onClick={() => pick(footer.value)}>{footer.label}</button>
        </div>
      ) : null}
    </div>
  );
  return anchor ? createPortal(node, document.body) : node;
}

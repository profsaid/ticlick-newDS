import { useLayoutEffect, useRef } from 'react';
import type { KeyboardEvent, ReactNode, RefObject } from 'react';
import { clsx } from 'clsx';

export interface EditorShellProps {
  /** Field type, gives the `fc-ed-<type>` class. */
  type: string;
  /** Field label: `aria-label="Edit <label>"`. */
  label: string;
  /** The cell the editor is anchored to. Without it (or with `inline`) the box is not positioned. */
  anchor?: HTMLElement | null;
  /** Draw in the page flow instead of `position: fixed` next to the cell (stories, docs, tests). */
  inline?: boolean;
  /** Box width in px. The prototype uses `max(type width, cell width)`: short / number = cell width, long 320, date 280, single / country / dropdown 250, multi 300, phone 300. */
  width?: number;
  /** `true` = the box covers the cell (short, number, long, phone); `false` = it opens below it (lists, date). */
  over?: boolean;
  /** Error message: shows the red frame and the `.fc-err` bubble. */
  error?: string;
  onKeyDown?: (e: KeyboardEvent<HTMLDivElement>) => void;
  tabIndex?: number;
  /** Ref to the box element (for outside-press detection). */
  boxRef?: RefObject<HTMLDivElement>;
  children: ReactNode;
  className?: string;
}

/** The floating `.fc-ed` box: `role="dialog"`, anchored below / over the cell (`fcOpen` → `place()`), red frame + message on error. */
export function EditorShell({ type, label, anchor, inline, width, over, error, onKeyDown, tabIndex, boxRef, children, className }: EditorShellProps) {
  const own = useRef<HTMLDivElement>(null);
  const ref = boxRef ?? own;
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || inline || !anchor) return;
    const b = anchor.getBoundingClientRect();
    const W = Math.max(width || 0, b.width);
    const x = Math.min(b.left, window.innerWidth - W - 12);
    el.style.left = `${Math.max(8, x)}px`;
    el.style.width = `${W}px`;
    if (over) {
      el.style.top = `${b.top}px`;
      el.style.minHeight = `${b.height}px`;
    } else {
      const h = el.offsetHeight || 300;
      const below = b.bottom + 4 + h < window.innerHeight;
      el.style.top = `${below ? b.bottom + 4 : Math.max(8, b.top - h - 4)}px`;
    }
  }, [anchor, inline, width, over, ref]);
  return (
    <div
      ref={ref}
      className={clsx('fc-ed', `fc-ed-${type}`, error && 'bad', className)}
      role="dialog"
      aria-label={`Edit ${label}`}
      style={inline ? { position: 'relative', width } : undefined}
      onKeyDown={onKeyDown}
      tabIndex={tabIndex}
    >
      {children}
      {error ? <div className="fc-err" role="alert">{error}</div> : null}
    </div>
  );
}

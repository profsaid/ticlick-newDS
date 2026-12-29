import type { DragEvent, KeyboardEvent, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

export interface SideProfileCardProps {
  /** Card title (also its id: `data-card`). */
  name: string;
  /** Count shown next to the title (`tab-n`), hidden while settings are open. */
  count?: number;
  /** Card body (`pvSec` output). Not drawn while settings are open. */
  children?: ReactNode;
  /** Settings mode: drag handle and eye button instead of "Open ›", no body. */
  setup?: boolean;
  /** The card is hidden (only visible in settings mode, dashed and faded). */
  hidden?: boolean;
  /** "Open ›" pressed. */
  onOpen?: (name: string) => void;
  /** Eye pressed in settings mode. */
  onToggleHidden?: (name: string) => void;
  /** Drag in progress: a line above (`a`) or below (`b`) this card marks where the dragged card lands (`drop-a`, `drop-b`). */
  dropMark?: 'a' | 'b';
  /** Arrow keys on the drag handle (-1 up, +1 down). */
  onMove?: (name: string, delta: -1 | 1) => void;
  onDragStart?: (e: DragEvent<HTMLDivElement>, name: string) => void;
  onDragOver?: (e: DragEvent<HTMLDivElement>, name: string) => void;
  onDrop?: (e: DragEvent<HTMLDivElement>, name: string) => void;
  onDragEnd?: (e: DragEvent<HTMLDivElement>, name: string) => void;
  /** No "Open ›". */
  plain?: boolean;
  /** Extra classes of the card. */
  className?: string;
}

/** One card of the side profile (prototype `pvCard`): title with count, "Open ›", body; in settings mode a drag handle and a show / hide eye. */
export function SideProfileCard({ name, count, children, setup, hidden, dropMark, onOpen, onToggleHidden, onMove, onDragStart, onDragOver, onDrop, onDragEnd, plain, className }: SideProfileCardProps) {
  if (!setup && hidden) return null;
  const key = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); onMove?.(name, e.key === 'ArrowUp' ? -1 : 1); }
  };
  return (
    <div
      data-v1=""
      className={clsx('rounded-xl border bg-white p-4 flex flex-col', setup && hidden ? 'border-dashed border-primary-200 opacity-50' : 'border-primary-200', dropMark && `drop-${dropMark}`, className)}
      data-card={name}
      draggable={setup || undefined}
      onDragStart={setup ? (e) => onDragStart?.(e, name) : undefined}
      onDragOver={setup ? (e) => onDragOver?.(e, name) : undefined}
      onDrop={setup ? (e) => onDrop?.(e, name) : undefined}
      onDragEnd={setup ? (e) => onDragEnd?.(e, name) : undefined}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-semibold text-grey-1000 inline-flex items-center gap-2" role="heading" aria-level={2}>
          {setup ? (
            <button type="button" className="drag-h w-6 h-8 -ml-1 inline-flex items-center justify-center text-grey-400 cursor-grab" data-pvdh data-c={name} aria-label={`Reorder ${name}: use arrow keys`} title="Drag to reorder" onKeyDown={key}>
              <svg width="12" height="16" viewBox="0 0 12 16" fill="currentColor" aria-hidden="true"><circle cx="3" cy="3" r="1.4" /><circle cx="9" cy="3" r="1.4" /><circle cx="3" cy="8" r="1.4" /><circle cx="9" cy="8" r="1.4" /><circle cx="3" cy="13" r="1.4" /><circle cx="9" cy="13" r="1.4" /></svg>
            </button>
          ) : null}
          {name}
          {count && !setup ? <span className="tab-n">{count}</span> : null}
        </span>
        {setup ? (
          <div className="flex items-center gap-1">
            <button type="button" className="iconbtn !w-8 !h-8 !rounded-lg" aria-pressed={!hidden} aria-label={`${hidden ? 'Show' : 'Hide'} ${name}`} onClick={() => onToggleHidden?.(name)}>
              <Icon name={hidden ? 'v:eyeOff' : 'v:eye'} size={16} />
            </button>
          </div>
        ) : plain ? null : (
          <button type="button" className="text-sm text-primary-1000 font-medium inline-flex items-center gap-1 hover:underline" onClick={() => onOpen?.(name)}>
            Open <Icon name="v:chevR" size={14} color="var(--c-primary-1000)" />
          </button>
        )}
      </div>
      {setup ? null : children}
    </div>
  );
}

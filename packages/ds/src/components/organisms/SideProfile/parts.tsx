import { useEffect, useRef, useState, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

/** Label + value line of a card (`row` of `pvSec`): grey label on the left, value right-aligned. */
export function PvRow({ label, children, shrinkLabel = true }: { label: ReactNode; children?: ReactNode; /** Label keeps its width (`shrink-0`). Old participant cards (`paxOld`) do not. Default true. */ shrinkLabel?: boolean }) {
  return (
    <div data-v1="" className="flex items-center justify-between gap-3 text-sm py-1">
      <span className={clsx('text-grey-600', shrinkLabel && 'shrink-0')}>{label}</span>
      <span className="text-grey-1000 font-medium text-right truncate min-w-0">{children}</span>
    </div>
  );
}

/** A label with an editable field on the right (`pvF`): the same cell as the table. */
export function PvField({ label, children }: { label: ReactNode; children?: ReactNode }) {
  return (
    <div data-v1="" className="flex items-center justify-between gap-3 text-sm py-1">
      <span className="text-grey-600 shrink-0">{label}</span>
      <div className="pv-fc">{children}</div>
    </div>
  );
}

/** Grey info line with the (i) icon (`empty` / `emptyC`). */
export function PvEmpty({ children, className = 'py-1.5' }: { children?: ReactNode; /** Vertical padding. */ className?: string }) {
  return (
    <div data-v1="" className={clsx(className, 'text-sm text-grey-500 flex items-center gap-2')}>
      <Icon name="v:info" size={16} color="var(--c-grey-500)" />{children}
    </div>
  );
}

/** Dashed "+ Add …" action inside an empty card. */
export function PvAddButton({ children, onClick }: { children?: ReactNode; onClick?: () => void }) {
  return (
    <button type="button" data-v1="" className="mt-1.5 h-8 px-3 rounded-lg border border-dashed border-primary-300 text-sm font-medium text-primary-1000 hover:bg-primary-50 self-start" onClick={onClick}>+ {children}</button>
  );
}

/** Thin progress bar (`bar`). */
export function PvBar({ percent, fill = 'bg-primary-1000', track = 'bg-primary-100', className = 'my-1.5' }: { percent: number; /** Fill colour class. */ fill?: string; /** Track colour class. */ track?: string; /** Margin classes (`my-1.5`; the Stages card uses `my-1`). */ className?: string }) {
  return (
    <div data-v1="" className={clsx('h-1.5 rounded-full overflow-hidden', track, className)}>
      <div className={clsx('h-full rounded-full', fill)} style={{ width: `${percent}%` }} />
    </div>
  );
}

/** Small counts line under a card body (`mini`): "Assigned 0 · Applied 2 …". */
export function PvMini({ items }: { items: [label: string, value: ReactNode][] }) {
  return (
    <div data-v1="" className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-grey-600 pt-1.5 mt-1.5 border-t border-primary-100">
      {items.map(([l, v]) => <span key={l}>{l} <b className="font-semibold text-grey-900">{v}</b></span>)}
    </div>
  );
}

/** Small pill (`pill`). */
export function PvPill({ children, className = 'bg-primary-100 text-primary-1000' }: { children?: ReactNode; /** Colour classes. */ className?: string }) {
  return <span data-v1="" className={clsx('pill !h-6', className)}>{children}</span>;
}

/** Recent activity line (`logs`): dot, text, how long ago. */
export function PvLogLine({ text, when }: { text: ReactNode; when: ReactNode }) {
  return (
    <div data-v1="" className="flex items-center gap-2 text-sm py-1">
      <span className="w-1.5 h-1.5 rounded-full bg-primary-400 shrink-0" />
      <span className="text-grey-900 flex-1 truncate">{text}</span>
      <span className="text-grey-500 text-xs shrink-0">{when}</span>
    </div>
  );
}

/** "Open tasks" line at the end of the Notes & Tasks card (`tasks`). */
export function PvTasksLine({ children }: { children?: ReactNode }) {
  return (
    <div data-v1="" className="flex items-center justify-between text-sm pt-2 mt-2 border-t border-primary-100">
      <span className="text-grey-600">Open tasks</span>
      <span className="text-grey-1000 font-medium">{children}</span>
    </div>
  );
}

/**
 * Prototype `pvQs` (13 Dec, note e): the application questions in the side profile's Application card — question over answer, 5 at a time,
 * "See more questions · <left>" adds 5 more and moves focus to the first one it adds.
 */
export function PvQuestions({ questions, onMore }: { questions: Array<[string, string]>; /** "See more questions" was pressed. */ onMore?: () => void }) {
  const [n, setN] = useState(5);
  const list = useRef<HTMLDivElement>(null);
  const focus = useRef<number | null>(null);
  useEffect(() => {
    if (focus.current == null) return;
    const q = list.current?.querySelectorAll<HTMLElement>('.pv-q')[focus.current];
    focus.current = null;
    if (q) { q.setAttribute('tabindex', '-1'); q.focus({ preventScroll: true }); }
  }, [n]);
  if (!questions.length) return null;
  const shown = questions.slice(0, n);
  const left = questions.length - shown.length;
  return (
    <div ref={list} className="pv-qs" role="list" aria-label="Application questions">
      {shown.map(([q, a], i) => <div key={i} className="pv-q" role="listitem"><div className="pv-q-l">{q}</div><div className="pv-q-a">{a || '—'}</div></div>)}
      {left ? (
        <button type="button" className="pv-q-more" onClick={() => { focus.current = n; setN(n + 5); onMore?.(); }}>
          See more questions<span className="text-grey-500 font-normal">· {left}</span><Icon name="v:chevD" size={14} color="currentColor" />
        </button>
      ) : null}
    </div>
  );
}

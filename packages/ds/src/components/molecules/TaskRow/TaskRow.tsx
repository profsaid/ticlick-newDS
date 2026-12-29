import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Avatar } from '@/components/atoms/Avatar';
import { Checkbox } from '@/components/atoms/Checkbox';
import { IconButton } from '@/components/atoms/IconButton';

export interface TaskRowProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Task text (truncated; full text as tooltip). */
  title: string;
  /** Done: checked, struck through, second line "Resolved by …". */
  done?: boolean;
  /** Open task: second line "Due 26 Nov 2026" (already formatted). */
  due?: string;
  /** Assignee / resolver name (avatar and, when done, "Resolved by <name>"). */
  by: string;
  /** Done task: when it was resolved ("22 Nov"). */
  resolvedAt?: string;
  /** Open and past its due date: shows the red Overdue pill. */
  overdue?: boolean;
  /** Checkbox toggled. */
  onToggle?: (done: boolean) => void;
  /** Trash pressed. */
  /** The second line as written, instead of the Due / Resolved by text. */
  meta?: string;
  /** No delete button (the student profile's tasks). */
  plain?: boolean;
  onDelete?: () => void;
}

/** Task row of the lead profile (prototype `lpNotes` task list): checkbox, title and due line, Overdue pill, assignee avatar, delete. */
export function TaskRow({ title, done, due, by, resolvedAt, overdue, onToggle, onDelete, meta, plain, className, ...rest }: TaskRowProps) {
  return (
    <div className={clsx('card !rounded-xl p-4 flex items-center gap-3 fade-in', className)} {...rest}>
      <Checkbox checked={!!done} onChange={(e) => onToggle?.(e.target.checked)} aria-label={`${done ? 'Reopen' : 'Mark done'}: ${title}`} />
      <div className="flex-1 min-w-0">
        <div className={clsx('text-sm font-medium truncate', done ? 'text-grey-500 line-through' : 'text-grey-1000')} data-tip={title}>{title}</div>
        <div className="text-xs text-grey-600">{meta ?? (done ? `Resolved by ${by}${resolvedAt ? ` · ${resolvedAt}` : ''}` : `Due ${due ?? ''}`)}</div>
      </div>
      {!done && overdue && <span className="pill !h-6 !px-2 !text-[11px] bg-red-100 text-red-600">Overdue</span>}
      <Avatar name={by} size={24} />
      {plain ? null : <IconButton size="32" icon="v:trash" iconSize={16} iconColor="var(--c-red-600)" aria-label="Delete task" data-tip="Delete" onClick={onDelete} />}
    </div>
  );
}

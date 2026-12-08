import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Tooltip } from '@/components/atoms/Tooltip';

/** Follow-up state of the notes of a record: red = overdue (wins), blue = upcoming or due today, none = no open follow-up. */
export interface NotesFollowUp {
  kind: 'overdue' | 'upcoming' | 'today';
  /** Date as shown, e.g. `28 Nov 2026`. */
  date: string;
}

export interface NotesCellProps {
  /** Number of notes. 0 shows "Add". */
  count: number;
  /** Latest note: tooltip "Latest 26 Nov 2026 by Aya Alaa". */
  latest?: { on: string; by: string };
  /** Open follow-up dot after the button. */
  followUp?: NotesFollowUp | null;
  /** The notes popup is open (`aria-expanded`). */
  open?: boolean;
  /** Button pressed: open the notes. */
  onOpen?: () => void;
  className?: string;
}

const followText = (f: NotesFollowUp) => `${f.kind === 'overdue' ? 'Overdue follow-up' : f.kind === 'today' ? 'Follow-up due today' : 'Upcoming follow-up'} · ${f.date}`;

/**
 * Notes column cell (prototype `noteC`, `mnC`): note icon + "n notes" or "Add". A dot after it carries the follow-up state:
 * red = overdue, blue = upcoming or due today, none = no open follow-up. The Meetings Note cell is the same button without the dot and tooltip.
 */
export function NotesCell({ count, latest, followUp, open = false, onOpen, className }: NotesCellProps) {
  const btn = (
    <button className="cell-edit !gap-1" aria-haspopup="dialog" aria-expanded={open} onClick={onOpen}>
      <Icon name="vx:note-text" size={16} color="var(--c-primary-1000)" />
      <span className={count ? 'text-grey-900' : 'text-grey-500'}>{count ? `${count} note${count > 1 ? 's' : ''}` : 'Add'}</span>
    </button>
  );
  return (
    <span className={clsx('inline-flex items-center gap-1.5', className)}>
      {count && latest ? <Tooltip content={`Latest ${latest.on} by ${latest.by}`}>{btn}</Tooltip> : btn}
      {followUp ? (
        <Tooltip content={followText(followUp)}>
          <span className={clsx('fu-dot', followUp.kind === 'overdue' ? 'bg-red-600' : 'bg-blue-600')} role="img" tabIndex={0} aria-label={followText(followUp)} />
        </Tooltip>
      ) : null}
    </span>
  );
}

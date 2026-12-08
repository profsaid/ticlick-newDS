import type { ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { PstIcon, exitReasonOf, exitText } from './shared';
import type { ExitRecord, ProgramStatus } from './shared';

const TONE: Record<ProgramStatus, string> = { Active: 'is-g', Completed: 'is-b', Exited: 'is-r' };

export interface ParticipantStatusTagProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'title'> {
  /** Status in this program. Default `Active`. */
  status?: ProgramStatus;
  /** Program name: the tooltip reads "Status in <program>". Default "this program". */
  program?: string;
  /** The exit record: Exited shows `· <reason>` after the status and the full reason in the tooltip / aria-label. */
  exit?: ExitRecord | null;
  /** Archived record: small archive-box mark after the status. */
  archived?: boolean;
  /** Withdrawal request waiting (Active only): amber dot. */
  withdrawalRequested?: boolean;
  /** The menu is open (`aria-expanded`, purple halo). */
  open?: boolean;
}

/** Prototype `pstTag(r)` — `.pst-tag` pill (Active green · Completed blue · Exited red) that opens the status menu. The chevron is always there; inside `.pv-drawer` the CSS shows it only on hover / focus / open. */
export function ParticipantStatusTag({
  status = 'Active', program, exit, archived, withdrawalRequested, open = false, className, type = 'button', ...rest
}: ParticipantStatusTagProps) {
  const why = status === 'Exited' ? exitText(exit) : '';
  return (
    <button
      type={type}
      className={clsx('pst-tag', TONE[status], className)}
      aria-haspopup="menu"
      aria-expanded={open}
      aria-label={`Participant status: ${status}${why ? `, ${why}` : ''}${archived ? ', archived' : ''}. Change status`}
      title={`Status in ${program || 'this program'}${why ? ` · ${why}` : ''}`}
      {...rest}
    >
      <i aria-hidden="true" />
      <span>{status}</span>
      {status === 'Exited' && exit ? <span className="pst-r">· {exitReasonOf(exit.reason).label}</span> : null}
      {archived ? <span className="pst-ar" title="Archived"><PstIcon name="archive-box" size={13} /></span> : null}
      {withdrawalRequested && status === 'Active' ? <b className="pst-dot" title="Withdrawal requested" /> : null}
      <Icon name="v:chevD" size={14} />
    </button>
  );
}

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
  /** Withdrawal request waiting (Active only): the tag turns orange and reads "Withdrawal requested" (9 Dec 20:46); the status stays Active until the request is accepted. */
  withdrawalRequested?: boolean;
  /** The menu is open (`aria-expanded`, purple halo). */
  open?: boolean;
}

/** Prototype `pstTag(r)` — `.pst-tag` pill (Active green · Completed blue · Exited red · Withdrawal requested orange) that opens the status menu. The chevron is always there; inside `.pv-drawer` the CSS shows it only on hover / focus / open. */
export function ParticipantStatusTag({
  status = 'Active', program, exit, archived, withdrawalRequested, open = false, className, type = 'button', ...rest
}: ParticipantStatusTagProps) {
  const why = status === 'Exited' ? exitText(exit) : '';
  const rq = !!withdrawalRequested && status === 'Active';
  return (
    <button
      type={type}
      className={clsx('pst-tag', rq ? 'is-o' : TONE[status], className)}
      aria-haspopup="menu"
      aria-expanded={open}
      aria-label={`Participant status: ${status}${rq ? ', withdrawal requested' : ''}${why ? `, ${why}` : ''}${archived ? ', archived' : ''}. Change status`}
      title={`Status in ${program || 'this program'}${rq ? ' · Active, withdrawal requested' : ''}${why ? ` · ${why}` : ''}`}
      {...rest}
    >
      <i aria-hidden="true" />
      <span>{rq ? 'Withdrawal requested' : status}</span>
      {status === 'Exited' && exit ? <span className="pst-r">· {exit.label ?? exitReasonOf(exit.reason).label}</span> : null}
      {archived ? <span className="pst-ar" title="Archived"><PstIcon name="archive-box" size={13} /></span> : null}
      <Icon name="v:chevD" size={14} />
    </button>
  );
}

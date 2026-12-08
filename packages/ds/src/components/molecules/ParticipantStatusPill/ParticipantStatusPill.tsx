import { clsx } from 'clsx';
import { exitReasonOf, exitText } from '@/components/molecules/ParticipantStatusTag/shared';
import type { ExitRecord, ProgramStatus } from '@/components/molecules/ParticipantStatusTag/shared';

export interface ParticipantStatusPillProps {
  /** Status in this program. Default `Active`. */
  status?: ProgramStatus;
  /** Exit record (Exited: the pill reads `Exited · <reason>`, the tooltip the full reason). */
  exit?: ExitRecord | null;
  /** Archived record: ` · Archived` after the text. */
  archived?: boolean;
  /** Withdrawal request waiting (Active only): orange "Withdrawal requested". */
  withdrawalRequested?: boolean;
  /** Extra class, e.g. `kbc-pstat` on a Kanban card (no left margin / divider). */
  className?: string;
}

/**
 * Prototype `pstatPill(r, x)` (v1.1.0): the small dot + text beside a participant's code (name cell, Kanban card).
 * Completed = blue · Exited = red `Exited · <reason>` · Active with a withdrawal request = orange `Withdrawal requested`; an Active participant without a request has no pill (nothing is drawn).
 * The caller leaves it out where the tab already says it (the prototype hides it on the Tracker's Completed / Exited / Archived views).
 */
export function ParticipantStatusPill({ status = 'Active', exit, archived, withdrawalRequested, className }: ParticipantStatusPillProps) {
  if (status === 'Active' && !withdrawalRequested) return null;
  const text = status === 'Active' ? 'Withdrawal requested' : status === 'Exited' ? `Exited · ${exitReasonOf(exit?.reason).label}` : status;
  const tone = status === 'Active' ? 'is-orange' : status === 'Exited' ? 'is-red' : 'is-blue';
  return (
    <span className={clsx('pstat', tone, className)} title={status === 'Exited' ? `Exited · ${exitText(exit)}` : text}>
      <i aria-hidden="true" />
      {text}{archived ? ' · Archived' : ''}
    </span>
  );
}

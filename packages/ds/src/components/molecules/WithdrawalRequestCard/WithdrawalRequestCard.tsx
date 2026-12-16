import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Button } from '@/components/atoms/Button';
import { PstIcon } from '@/components/molecules/ParticipantStatusTag/shared';

export interface WithdrawalRequestCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Date the student sent the request, e.g. `21 Nov 2026`. */
  at: string;
  /** The student's words (shown in curly quotes). */
  why: string;
  /** "Review and accept" → opens the exit dialog as Withdrawn · Student asked to withdraw. */
  onAccept?: () => void;
  /** Reject → asks for the reason (required, 13 Dec), then the participant stays active. */
  onReject?: () => void;
}

/** Prototype `.pst-req` block inside the status menu (`pstPop`): "Withdrawal requested · From the Student Portal · date", the student's words, red "Review and accept" / Reject.
 * 9 Dec 20:46: the logout icon (red) sits in line with the title and the primary button is red. */
export function WithdrawalRequestCard({ at, why, onAccept, onReject, className, ...rest }: WithdrawalRequestCardProps) {
  return (
    <div className={clsx('pst-req', className)} {...rest}>
      <div className="flex items-start gap-2">
        <span className="pst-req-i"><PstIcon name="logout" size={18} color="var(--raw-c81e1e)" /></span>
        <div className="min-w-0">
          <div className="font-medium text-grey-1000">Withdrawal requested</div>
          <div className="text-xs text-grey-600">From the Student Portal · {at}</div>
          <p className="text-xs text-grey-800 mt-1">“{why}”</p>
        </div>
      </div>
      <div className="flex gap-2 mt-2 pl-[26px]">
        <button type="button" className="btn btn-red h-8 px-3 !text-xs" onClick={onAccept}>Review and accept</button>
        <Button size="32" variant="white" onClick={onReject}>Reject</Button>
      </div>
    </div>
  );
}

import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { PstIcon } from '@/components/molecules/ParticipantStatusTag/shared';

export interface WithdrawalBannerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Date the student sent the request. */
  at: string;
  /** The student's words (shown in curly quotes). */
  why: string;
  /** Side profile placement: under the header card, the buttons on their own row under the text. */
  side?: boolean;
  /** "Review and accept" → the exit dialog as Withdrawn · Student asked to withdraw. */
  onAccept?: () => void;
  /** Reject → asks for the reason (required). */
  onReject?: () => void;
}

/**
 * Prototype `wdBanner(r, side)` (9 Dec 20:46): a withdrawal request gets more attention on the student's profile — a red banner on the full profile
 * (top of the header card) and the side profile (under the header card): logout icon, "Withdrawal requested · From the Student Portal · date",
 * the student's words, Reject / red "Review and accept". Shown only while the participant is Active and the request is open.
 */
export function WithdrawalBanner({ at, why, side, onAccept, onReject, className, ...rest }: WithdrawalBannerProps) {
  return (
    <div className={clsx('wd-ban', side && 'is-side', className)} role="region" aria-label="Withdrawal request" {...rest}>
      <span className="wd-ban-i"><PstIcon name="logout" size={20} color="var(--raw-c81e1e)" /></span>
      <div className="min-w-0 flex-1">
        <div className="wd-ban-t">Withdrawal requested</div>
        <div className="wd-ban-s">From the Student Portal · {at}</div>
        <p className="wd-ban-q">“{why}”</p>
      </div>
      <div className="wd-ban-a">
        <button type="button" className="btn btn-w h-9 px-3 !text-sm" onClick={onReject}>Reject</button>
        <button type="button" className="btn btn-red h-9 px-3 !text-sm" onClick={onAccept}>Review and accept</button>
      </div>
    </div>
  );
}

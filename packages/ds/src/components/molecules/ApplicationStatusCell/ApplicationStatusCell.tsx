import type { ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { APP_STATUS_COLORS, ProgressRing } from '@/components/atoms/ProgressRing';
import { Tooltip } from '@/components/atoms/Tooltip';

/** The 6 application statuses (prototype `APP_STS`). 13 Dec 16:40 (Saeed): Waiting screening added; Submit to partner + Pending approval = one status "Sent by partner";
 * names as in the Exit design doc. (7 Dec: Withdraw and Archive removed — leaving a program is the Exit status.) */
export const APPLICATION_STATUSES = ['Waiting screening', 'In progress', 'Under review', 'Returned', 'Sent by partner', 'Approved'] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];
/** The help line under each status in the status menu (prototype `APP_HELP`, 13 Dec 16:40: wording approved by Saeed). */
export const APPLICATION_STATUS_HELP: Record<ApplicationStatus, string> = {
  'Waiting screening': 'Applied and waiting for the screening call',
  'In progress': 'The participant is still filling it',
  'Under review': 'Submitted and waiting for a review',
  Returned: 'Sent back to the participant to fix',
  'Sent by partner': 'The partner approved it. Waiting for your final approval',
  Approved: 'Reviewed and approved',
};
/** The status menu rows (`DropdownMenu` items, menu `className="app-st"`): each status with its help line (prototype `H.appSt`, 9 Dec 20:29). */
export const APPLICATION_STATUS_ITEMS = APPLICATION_STATUSES.map((label) => ({ label, help: APPLICATION_STATUS_HELP[label] }));

export interface ApplicationStatusCellProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Application status. Sets the ring and word colour. */
  status: ApplicationStatus;
  /** Share of the application form that is answered, 0–100. */
  percent: number;
  /** The status menu is open (`aria-expanded`). The menu itself is `DropdownMenu` with `APPLICATION_STATUSES` and `current`. */
  open?: boolean;
}

/**
 * Application column cell (prototype `appCell`): progress ring (% of the form answered) + status word + chevron. Click opens the status menu.
 * The tooltip says "<n>% of the application form answered".
 */
export function ApplicationStatusCell({ status, percent, open = false, className, type = 'button', ...rest }: ApplicationStatusCellProps) {
  const c = APP_STATUS_COLORS[status] ?? 'var(--c-primary-1000)';
  return (
    <Tooltip content={`${percent}% of the application form answered`}>
      <button
        type={type}
        data-v1=""
        className={clsx('app-cell', className)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Application ${percent}% answered, status ${status} — change`}
        {...rest}
      >
        <ProgressRing percent={percent} color={c} />
        <span className="app-st" style={{ color: c }}>{status}</span>
        <Icon name="v:chevD" size={12} color="var(--c-grey-600)" />
      </button>
    </Tooltip>
  );
}

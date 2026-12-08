import type { ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { APP_STATUS_COLORS, ProgressRing } from '@/components/atoms/ProgressRing';
import { Tooltip } from '@/components/atoms/Tooltip';

/** The 6 application statuses (prototype `APP_STS`, v1.1.0: Withdraw and Archive removed — leaving a program is the Exit status). */
export const APPLICATION_STATUSES = ['In progress', 'Under Review', 'Return', 'Submit to partner', 'Pending approval', 'Approve'] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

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

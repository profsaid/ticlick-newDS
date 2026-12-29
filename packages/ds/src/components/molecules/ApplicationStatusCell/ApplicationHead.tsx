import type { ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import type { ApplicationStatus } from './ApplicationStatusCell';

/** Pill colours of the status in the Application header (prototype `APP_ST`). */
export const APPLICATION_HEAD_CLASS: Record<ApplicationStatus, string> = {
  'Waiting screening': 'bg-grey-100 text-grey-700',
  'In progress': 'bg-primary-100 text-primary-1000',
  'Under review': 'bg-orange-100 text-orange-700',
  Returned: 'bg-red-100 text-red-700',
  'Approved by partner': 'bg-blue-100 text-blue-700',
  'Returned to partner': 'bg-yellow-100 text-yellow-800',
  Approved: 'bg-green-100 text-green-700',
};

export interface ApplicationHeadProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Share of the application form answered, 0–100 (the same number as the table's ring cell). */
  percent: number;
  /** Application code, e.g. `APP-2611105` (the same code the table row shows). */
  code: string;
  /** Application status: sets the pill colour. */
  status: ApplicationStatus;
  /** The status menu is open (`aria-expanded`, purple halo). The menu is `DropdownMenu` with `APPLICATION_STATUSES` and `current`. */
  open?: boolean;
  /** Tooltip of the pill (`applicationStatusTip`). */
  tip?: string;
}

/**
 * Prototype `appHead(r)` (8 Dec): what follows the "Application" title in the Application tab header —
 * `(n%)` · application code · status pill with a chevron. The pill opens the application status menu (search + tick).
 * Also used by the Work & Travel application header.
 */
export function ApplicationHead({ percent, code, status, open = false, tip, className, type = 'button', ...rest }: ApplicationHeadProps) {
  return (
    <>
      <span className="text-xl font-medium text-grey-1000 ml-1">({percent}%)</span>
      <span className="text-sm text-grey-600 ml-2">{code}</span>
      <button type={type} className={clsx('app-hd', APPLICATION_HEAD_CLASS[status], className)} aria-haspopup="menu" aria-expanded={open} aria-label={`Application status ${status} — change`} data-tip={tip} {...rest}>
        {status}<Icon name="v:chevD" size={14} color="currentColor" />
      </button>
    </>
  );
}

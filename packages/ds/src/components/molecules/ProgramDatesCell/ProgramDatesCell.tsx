import type { ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Tooltip } from '@/components/atoms/Tooltip';

/** State of the program start and end date pair: set by the participant, one decision for both (prototype `dateSt`). */
export type DatesState = 'Waiting' | 'Approved' | 'Rejected';

/** Pill colours per state (prototype `DT_CLS`). */
export const DATES_CLASS: Record<DatesState, string> = {
  Waiting: 'bg-yellow-100 text-yellow-800',
  Approved: 'bg-green-100 text-green-700',
  Rejected: 'bg-red-100 text-red-600',
};
/** Tooltip wording per state (prototype `DT_LAB`). */
export const DATES_LABEL: Record<DatesState, string> = { Waiting: 'Waiting for your approval', Approved: 'Approved', Rejected: 'Rejected' };
const HOVER_RING: Record<DatesState, string> = { Waiting: 'hover:ring-yellow-300', Approved: 'hover:ring-green-200', Rejected: 'hover:ring-red-200' };

/** The wording of the tooltip: state, the rejection reason and "set by admin". */
export const datesTip = (state: DatesState, why?: string, byAdmin?: boolean) =>
  DATES_LABEL[state] + (state === 'Rejected' && why ? ` · ${why}` : '') + (byAdmin ? ' · set by admin' : '');

export interface ProgramDatesCellProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Start date as shown, e.g. `01 Jun 2027`. Empty (or `—`) with no end date shows "+ Add dates". */
  start?: string;
  /** End date as shown. */
  end?: string;
  /** Decision on the dates. */
  state?: DatesState;
  /** Rejection reason, shown in the tooltip. */
  why?: string;
  /** The admin entered the dates (tooltip adds "set by admin"). */
  byAdmin?: boolean;
  /** The dates popover is open (`aria-expanded`). The popover is `DatesLogPopover`. */
  open?: boolean;
}

const has = (v?: string) => !!v && v !== '—';

/** Program dates column (prototype `pdCell`): one pill "start – end" coloured by the decision (orange waiting, green approved, red rejected), or "+ Add dates" when the participant has not entered them. */
export function ProgramDatesCell({ start, end, state = 'Waiting', why, byAdmin, open = false, className, type = 'button', ...rest }: ProgramDatesCellProps) {
  if (!has(start) || !has(end)) {
    return (
      <button type={type} data-v1="" className={clsx('text-sm font-medium text-primary-1000 hover:underline inline-flex items-center gap-1', className)} aria-haspopup="dialog" aria-expanded={open} {...rest}>
        <Icon name="v:plus" size={14} color="var(--c-primary-1000)" />Add dates
      </button>
    );
  }
  const lab = datesTip(state, why, byAdmin);
  return (
    <Tooltip content={lab}>
      <button
        type={type}
        data-v1=""
        className={clsx('pill !h-7', DATES_CLASS[state], 'hover:ring-2', HOVER_RING[state], 'whitespace-nowrap', className)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`Program dates ${start} to ${end}: ${lab}`}
        {...rest}
      >
        {start} – {end}
      </button>
    </Tooltip>
  );
}

export interface DateStatePillProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Which date of the pair this pill shows. */
  which?: 'start' | 'end';
  /** The date as shown. Empty (or `—`) shows a dash. */
  date?: string;
  state?: DatesState;
  why?: string;
  open?: boolean;
}

/** One date of the pair as a pill (prototype `dateCell`: Actual start date / Actual end date columns). */
export function DateStatePill({ which = 'start', date, state = 'Waiting', why, open = false, className, type = 'button', ...rest }: DateStatePillProps) {
  if (!has(date)) return <span data-v1="" className="text-grey-500">–</span>;
  const lab = datesTip(state, why);
  return (
    <Tooltip content={lab}>
      <button
        type={type}
        data-v1=""
        className={clsx('pill !h-7', DATES_CLASS[state], 'hover:ring-2', HOVER_RING[state], className)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${which === 'start' ? 'Start' : 'End'} date ${date}: ${lab}`}
        {...rest}
      >
        {date}
      </button>
    </Tooltip>
  );
}

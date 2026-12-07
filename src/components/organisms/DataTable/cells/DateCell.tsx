import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

export interface DateCellProps {
  /** Days since the last update. 0 = Today, 1 = Yesterday, else "n days ago". 14+ days turns orange with an info icon, 30+ red. */
  days: number;
  /** What changed, on the second line ("Stage changed to Interview"). */
  what: string;
}

/** Relative date column (prototype `updC`, Last Update): "Today" / "Yesterday" / "n days ago" over what changed. Warns from 14 days (orange) and 30 days (red). */
export function DateCell({ days, what }: DateCellProps) {
  return (
    <div className="leading-tight min-w-0">
      <span className={clsx('cell', days >= 30 ? 'text-red-600' : days >= 14 ? 'text-yellow-600' : 'text-grey-900')}>
        {days === 0 ? 'Today' : days === 1 ? 'Yesterday' : `${days} days ago`}
        {days >= 14 ? <> <Icon name="v:info" size={13} color="currentColor" /></> : null}
      </span>
      <span className="sub2"><span className="cell">{what}</span></span>
    </div>
  );
}

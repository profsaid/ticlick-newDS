import { clsx } from 'clsx';

export interface MoreChipProps {
  /** How many values are hidden; shown as `+n`. */
  count: number;
  /** Optional tooltip text listing the hidden values (shown by the Tooltip mechanism through `data-tip`). */
  tip?: string;
  className?: string;
}

/** `+n` chip at the end of a multi-value cell (prototype `.fc-pill.fc-more`). */
export function MoreChip({ count, tip, className }: MoreChipProps) {
  return (
    <span className={clsx('fc-pill fc-more bg-grey-100 text-grey-700', className)} data-tip={tip}>
      +{count}
    </span>
  );
}

import { clsx } from 'clsx';

export interface CountBadgeProps {
  /** `tab` = orange number after a tab / heading label (`tab-n`) · `filter` = orange round badge on the Filter button (`fBadge`). */
  variant?: 'tab' | 'filter';
  /** The number. `tab` hides on null or ''; `filter` hides on 0. */
  count?: number | string | null;
  className?: string;
}

/** Count next to a tab label, or on the Filter button (prototype `tabN` / `fBadge`). */
export function CountBadge({ variant = 'tab', count, className }: CountBadgeProps) {
  if (variant === 'filter') {
    if (!count) return null;
    return (
      <span className={clsx('min-w-[20px] h-5 px-1.5 rounded-full bg-secondary-1000 text-grey-1000 text-[11px] inline-flex items-center justify-center', className)}>
        {count}
      </span>
    );
  }
  if (count == null || count === '') return null;
  return <> <span className={clsx('tab-n', className)}>{count}</span></>;
}

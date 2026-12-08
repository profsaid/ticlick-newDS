import type { ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

export interface QuickFilterChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Selected: primary tint, border and a tick icon. */
  on?: boolean;
}

/** One-click filter chip at the top of the filter panel (`.ff-chip`). */
export function QuickFilterChip({ on = false, children, className, type = 'button', ...rest }: QuickFilterChipProps) {
  return (
    <button type={type} className={clsx('ff-chip', on && 'on', className)} aria-pressed={on} {...rest}>
      {on ? <Icon name="v:tickCircle" size={14} color="var(--c-primary-1000)" /> : null}
      {children}
    </button>
  );
}

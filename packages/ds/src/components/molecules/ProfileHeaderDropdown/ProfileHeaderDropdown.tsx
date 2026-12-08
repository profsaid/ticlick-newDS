import type { ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

export interface ProfileHeaderDropdownProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Current value shown as the text (lead source, level, program …). */
  value: string;
  /** `pdd` (prototype `pDD`, square-arrow icon 16 px) or `dd` (lead header `dd`, chevron 14 px). Default `pdd`. */
  variant?: 'pdd' | 'dd';
  /** Menu is open (`aria-expanded`). The menu itself is DropdownMenu. */
  open?: boolean;
}

/** Small grey value in the profile header that opens a menu to change it (lead source, level, program). Trigger only. */
export function ProfileHeaderDropdown({ value, variant = 'pdd', open = false, className, type = 'button', ...rest }: ProfileHeaderDropdownProps) {
  return (
    <button
      type={type}
      className={clsx(variant === 'pdd' ? 'inline-flex items-center gap-1 text-sm text-grey-600 hover:text-primary-1000' : 'text-sm text-grey-600 inline-flex items-center gap-1 hover:text-primary-1000', className)}
      aria-haspopup="menu"
      aria-expanded={open}
      {...rest}
    >
      {value}
      {variant === 'pdd' ? <Icon name="vx:arrow-square-down" size={16} /> : <Icon name="v:chevD" size={14} />}
    </button>
  );
}

/** Bullet that separates two dropdowns in the profile header sub line. */
export function ProfileHeaderDot() {
  return <span className="w-[21px] text-center text-grey-600">•</span>;
}

import type { ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

/**
 * `default`: `.chip`, 40 px (prototype `chip()`, also the Stage / Placement chips with `!h-10`).
 * `compact`: `.chip` with `!h-8 !px-2.5 !rounded-lg !text-sm` (status-bar toolbar from `pageHead`).
 * `toolbar`: the `tbChip` filter chip used by `crumbHead` (32 px, 16 px icon).
 */
export type ProgramChipVariant = 'default' | 'compact' | 'toolbar';

export interface ProgramChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Chip text, e.g. a program name or `All programs`. */
  label: string;
  /** Number after the label, shown in brackets. */
  count?: number;
  /** Look, default `default`. */
  variant?: ProgramChipVariant;
  /** Leading icon name. Default `v:filterQ` (orange). */
  icon?: string;
  /** Icon size in px. Default 20 (16 for `toolbar`); the Stage / Placement chips use 18. */
  iconSize?: number;
  /** Menu is open (`aria-expanded`). The menu itself is DropdownMenu. */
  open?: boolean;
}

/** Program / filter chip that opens a menu: orange icon, label with count, chevron. */
export function ProgramChip({ label, count, variant = 'default', icon = 'v:filterQ', iconSize, open = false, className, type = 'button', ...rest }: ProgramChipProps) {
  if (variant === 'toolbar') {
    return (
      <button
        type={type}
        className={clsx('h-8 px-2.5 rounded-lg border border-primary-200 bg-white hover:bg-primary-50 inline-flex items-center gap-1.5 text-sm font-medium text-grey-900 shrink-0', className)}
        aria-haspopup="menu"
        aria-expanded={open}
        {...rest}
      >
        <Icon name={icon} size={iconSize ?? 16} color="var(--c-secondary-1000)" />
        <span>
          {label}
          {count != null && <> <span className="font-normal text-grey-600">({count})</span></>}
        </span>
        <Icon name="v:chevD" size={14} />
      </button>
    );
  }
  return (
    <button type={type} className={clsx('chip', variant === 'compact' && '!h-8 !px-2.5 !rounded-lg !text-sm', className)} aria-haspopup="menu" aria-expanded={open} {...rest}>
      <Icon name={icon} size={iconSize ?? 20} color="var(--c-secondary-1000)" />
      <span>
        {label}
        {count ? <> <span className="font-normal">({count})</span></> : null}
      </span>
      <Icon name="v:chevD" size={16} />
    </button>
  );
}

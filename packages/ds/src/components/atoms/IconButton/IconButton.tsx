import type { ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

/**
 * `bordered` = `.iconbtn` (page toolbars, drawers) · `status` = the 48px status-bar buttons · `ghost` = bare row-action buttons (`p-1 rounded`).
 */
export type IconButtonVariant = 'bordered' | 'status' | 'ghost';
/** Sizes of `.iconbtn` in px (default 40; the prototype overrides with `!w-* !h-*`). */
export type IconButtonSize = '28' | '32' | '36' | '40' | '48';
/** Corner radius of `.iconbtn` overrides: default 12px, `lg` 8px, `md` 6px. */
export type IconButtonRadius = 'xl' | 'lg' | 'md';

const SIZE: Record<IconButtonSize, string> = {
  '28': '!w-7 !h-7', '32': '!w-8 !h-8', '36': '!w-9 !h-9', '40': '', '48': '!h-12 !w-12',
};
const RADIUS: Record<IconButtonRadius, string> = { xl: '', lg: '!rounded-lg', md: '!rounded-md' };

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Registry icon name, e.g. `v:edit`. */
  icon: string;
  /** Icon size in px. Default 20. */
  iconSize?: number;
  /** Icon colour (CSS value or token, e.g. `var(--c-red-600)`). Defaults to the button text colour. */
  iconColor?: string;
  /** Visual variant. Default `bordered`. */
  variant?: IconButtonVariant;
  /** Button size for `bordered`. Default 40. */
  size?: IconButtonSize;
  /** Corner radius for `bordered`. */
  radius?: IconButtonRadius;
  /** Open / active look (`!bg-primary-100 !border-primary-300`, used by the board toggle). */
  active?: boolean;
  /** Danger hover (`hover:bg-red-100`) for `ghost`, used by Delete. */
  danger?: boolean;
  /** Required accessible name (icon-only control). */
  'aria-label': string;
}

/** Icon-only button. */
export function IconButton({
  icon, iconSize = 20, iconColor, variant = 'bordered', size = '40', radius = 'xl', active, danger, className, type = 'button', ...rest
}: IconButtonProps) {
  const cls =
    variant === 'bordered' ? clsx('iconbtn', SIZE[size], RADIUS[radius], active && '!bg-primary-100 !border-primary-300')
    : variant === 'status' ? 'w-12 h-12 flex items-center justify-center rounded-2xl border border-primary-200 hover:bg-primary-50'
    : clsx('p-1 rounded', danger ? 'hover:bg-red-100' : 'hover:bg-primary-100');
  return (
    <button type={type} className={clsx(cls, className)} {...rest}>
      <Icon name={icon} size={iconSize} color={iconColor} />
    </button>
  );
}

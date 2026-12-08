import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

/** Heights used with `.dash` in the prototype. */
export type DashedButtonSize = '40' | '44' | '48';
const SIZE: Record<DashedButtonSize, string> = {
  '40': 'h-10 px-4 inline-flex items-center gap-2',
  '44': 'h-11 inline-flex items-center justify-center gap-2',
  '48': 'h-12 inline-flex items-center justify-center gap-2',
};

export interface DashedButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Height. 40 is content-width (px-4); 44 / 48 are used for "Add option"-style rows. */
  size?: DashedButtonSize;
  /** Registry icon name before the label (prototype: `v:plus` 16px, primary colour). */
  icon?: string;
  /** Label. */
  children?: ReactNode;
}

/** Dashed "add" button (`.dash`): dashed primary border on a primary-50 surface. */
export function DashedButton({ size = '44', icon = 'v:plus', className, type = 'button', children, ...rest }: DashedButtonProps) {
  return (
    <button type={type} className={clsx('dash', SIZE[size], className)} {...rest}>
      {icon ? <Icon name={icon} size={16} color="var(--c-primary-1000)" /> : null}
      {children}
    </button>
  );
}

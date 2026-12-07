import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Spinner } from '@/components/atoms/Spinner';

/** Variants found in the prototype markup. Keys map to the prototype class (`btn-p` …); the last four are the inline colour sets used without a `btn-*` class. */
export type ButtonVariant =
  | 'primary' | 'white' | 'orange' | 'grey' | 'outline' | 'success' | 'softOrange'
  | 'text' | 'danger' | 'dangerSoft' | 'successSoft';

/** Heights used by the prototype (Tailwind h-8 … h-12). */
export type ButtonSize = '32' | '36' | '40' | '44' | '48';

const VARIANT: Record<ButtonVariant, string> = {
  primary: 'btn-p',
  white: 'btn-w',
  orange: 'btn-o',
  grey: 'btn-g',
  outline: 'btn-ol',
  success: 'btn-gr',
  softOrange: 'btn-sor',
  text: 'text-grey-600 hover:text-primary-1000',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  dangerSoft: 'bg-red-100 text-red-700 hover:bg-red-200',
  successSoft: 'bg-green-100 text-green-700 hover:bg-green-200',
};

const SIZE: Record<ButtonSize, string> = {
  '32': 'h-8 px-3 !text-xs',
  '36': 'h-9 px-4 !text-sm',
  '40': 'h-10 px-4',
  '44': 'h-11 px-4',
  '48': 'h-12 px-5',
};

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Visual variant. Default `primary` (`btn btn-p`). */
  variant?: ButtonVariant;
  /** Height: 32 / 36 / 40 / 44 / 48 px. Default 40. */
  size?: ButtonSize;
  /** Icon name from the icon registry, shown before the label (e.g. `v:add`). */
  iconLeft?: string;
  /** Icon name shown after the label. */
  iconRight?: string;
  /** Icon size in px (prototype: 16–20). Default 20. */
  iconSize?: number;
  /** Shows the spinner in place of the left icon (label is usually changed by the caller, e.g. "Enrolling…"). */
  loading?: boolean;
  /** Button label. */
  children?: ReactNode;
}

/** Prototype button: `<button class="btn btn-p h-10 px-4">`. Hover and focus-visible are CSS (`.btn:focus-visible`), disabled uses the native attribute. */
export function Button({
  variant = 'primary', size = '40', iconLeft, iconRight, iconSize = 20, loading, className, type = 'button', children, ...rest
}: ButtonProps) {
  return (
    <button type={type} className={clsx('btn', VARIANT[variant], SIZE[size], className)} {...rest}>
      {loading ? <Spinner /> : iconLeft ? <Icon name={iconLeft} size={iconSize} /> : null}
      {children}
      {iconRight ? <Icon name={iconRight} size={iconSize} /> : null}
    </button>
  );
}

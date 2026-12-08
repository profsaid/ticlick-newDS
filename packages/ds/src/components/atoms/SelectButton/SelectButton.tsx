import type { ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

export interface SelectButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'value'> {
  /** Selected text. Empty shows the placeholder. */
  value?: string;
  /** Placeholder (class `ph`, grey). */
  placeholder?: string;
  /** Menu open: `aria-expanded` true gives the primary border and ring. */
  open?: boolean;
  /** Error look (`.err`). */
  error?: boolean;
}

/** Select-style button (`.sel-btn`, `selField`) that opens a menu; 48px, chevron on the right. */
export function SelectButton({ value, placeholder = '', open = false, error, disabled, className, type = 'button', ...rest }: SelectButtonProps) {
  return (
    <button
      type={type}
      className={clsx('sel-btn', error && 'err', disabled && 'opacity-50 cursor-not-allowed', className)}
      disabled={disabled}
      aria-haspopup="menu"
      aria-expanded={open}
      {...rest}
    >
      <span className={value ? '' : 'ph'}>{value || placeholder}</span>
      <Icon name="v:chevD" size={16} color="var(--c-grey-800)" />
    </button>
  );
}

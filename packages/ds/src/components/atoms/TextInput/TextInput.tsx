import type { InputHTMLAttributes } from 'react';
import { clsx } from 'clsx';

/** Input heights used in the prototype: 48 (`.inp` default), 44 / 40 (`!h-11` / `!h-10` + `!text-sm`), 36 (`!h-9 !text-sm`). */
export type TextInputSize = '48' | '44' | '40' | '36';
const SIZE: Record<TextInputSize, string> = { '48': '', '44': '!h-11 !text-sm', '40': '!h-10 !text-sm', '36': '!h-9 !text-sm' };

export interface TextInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** Height. Default 48. */
  size?: TextInputSize;
  /** Error look: `!border-red-600`. Message text is the caller's job. */
  error?: boolean;
}

/** Text input (`.inp`): 48px, 12px radius, primary-200 border, primary focus ring. Disabled adds `opacity-50 cursor-not-allowed` like the prototype. */
export function TextInput({ size = '48', error, disabled, className, ...rest }: TextInputProps) {
  return (
    <input
      className={clsx('inp', SIZE[size], error && '!border-red-600', disabled && 'opacity-50 cursor-not-allowed', className)}
      disabled={disabled}
      aria-invalid={error ? true : undefined}
      {...rest}
    />
  );
}

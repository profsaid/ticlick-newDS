import type { TextareaHTMLAttributes } from 'react';
import { clsx } from 'clsx';

/** `cell` = the borderless in-cell editor (`.fc-ta`) · `note` = the bordered multi-line field of dialogs (reason, note, conditions). */
export type TextareaVariant = 'cell' | 'note';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Which prototype textarea. Default `note`. */
  variant?: TextareaVariant;
  /** Error look for `note` (red border). */
  error?: boolean;
}

/** Multi-line text field. */
export function Textarea({ variant = 'note', error, className, rows, ...rest }: TextareaProps) {
  const cls = variant === 'cell'
    ? 'fc-ta'
    : clsx('w-full rounded-xl border px-3 py-2 text-sm font-normal focus:border-primary-1000 focus:ring-0', error ? 'border-red-600' : 'border-primary-200');
  return <textarea rows={rows ?? (variant === 'cell' ? 5 : 3)} className={clsx(cls, className)} aria-invalid={error ? true : undefined} {...rest} />;
}

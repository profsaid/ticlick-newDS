import type { ButtonHTMLAttributes, InputHTMLAttributes } from 'react';
import { clsx } from 'clsx';

/**
 * `native` = `<input type="radio" class="mt-1">` (upload / "when" dialogs) ·
 * `filled` = the 20px account-switcher radio (`userPop`) ·
 * `pick` = the 16px "correct answer" radio button of the rule / question builder.
 */
export type RadioVariant = 'native' | 'filled' | 'pick';

export interface RadioProps {
  /** Which prototype radio to render. Default `native`. */
  variant?: RadioVariant;
  /** Selected state. */
  checked?: boolean;
  /** Disabled (native radio only; the prototype dims the row with `opacity-60`). */
  disabled?: boolean;
  /** Group name for `native`. */
  name?: string;
  /** Value for `native`. */
  value?: string;
  /** Accessible name (required for `pick`, which has no visible label). */
  'aria-label'?: string;
  /** Change handler for `native`. */
  onChange?: InputHTMLAttributes<HTMLInputElement>['onChange'];
  /** Click handler for `pick`. */
  onClick?: ButtonHTMLAttributes<HTMLButtonElement>['onClick'];
  className?: string;
}

/** Radio button in the three forms the prototype uses. */
export function Radio({ variant = 'native', checked = false, disabled, name, value, onChange, onClick, className, ...aria }: RadioProps) {
  if (variant === 'filled') {
    return checked
      ? <span className={clsx('w-5 h-5 rounded-full bg-primary-1000 inline-flex items-center justify-center shrink-0', className)}><span className="w-2 h-2 rounded-full bg-white" /></span>
      : <span className={clsx('w-5 h-5 rounded-full border-2 border-grey-300 shrink-0', className)} />;
  }
  if (variant === 'pick') {
    return (
      <button type="button" disabled={disabled} onClick={onClick} role="radio" aria-checked={checked} {...aria}
        className={clsx('w-4 h-4 rounded-full border', checked ? 'border-primary-1000' : 'border-grey-300', 'flex items-center justify-center shrink-0', className)}>
        {checked ? <span className="w-2 h-2 rounded-full bg-primary-1000" /> : null}
      </button>
    );
  }
  return <input type="radio" name={name} value={value} className={clsx('mt-1', className)} checked={checked} disabled={disabled} onChange={onChange ?? (() => undefined)} {...aria} />;
}

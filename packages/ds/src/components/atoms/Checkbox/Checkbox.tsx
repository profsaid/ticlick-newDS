import { useEffect, useRef } from 'react';
import type { InputHTMLAttributes } from 'react';
import { clsx } from 'clsx';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  /** Shows the dash (mixed) state, as the table "select all" does (`data-ind`). */
  indeterminate?: boolean;
}

/** Checkbox (`<input type="checkbox" class="ck">`): 18px, primary when checked or indeterminate. Give it an `aria-label` when there is no visible label. */
export function Checkbox({ indeterminate, className, ...rest }: CheckboxProps) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { if (ref.current) ref.current.indeterminate = !!indeterminate; }, [indeterminate]);
  return <input ref={ref} type="checkbox" className={clsx('ck', className)} data-ind={indeterminate ? '1' : undefined} {...rest} />;
}

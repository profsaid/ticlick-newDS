import { useEffect, useRef, type ChangeEvent } from 'react';
import { clsx } from 'clsx';
import { SaIcon } from './SaIcon';

export interface SaCheckboxProps {
  checked?: boolean;
  /** Some (not all) rows are selected: the box draws a dash. */
  indeterminate?: boolean;
  disabled?: boolean;
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
  'aria-label'?: string;
  className?: string;
}

/** Checkbox of the Study Abroad app (`label.cb` with a 16px drawn box, not the CRM's native `.ck`). */
export function SaCheckbox({ checked, indeterminate, disabled, onChange, className, 'aria-label': ariaLabel }: SaCheckboxProps) {
  const ref = useRef<HTMLInputElement>(null);
  const mixed = !!indeterminate && !checked;
  useEffect(() => { if (ref.current) ref.current.indeterminate = mixed; }, [mixed]);
  return (
    <label className={clsx('cb', disabled && 'dis', className)} onClick={(e) => e.stopPropagation()}>
      <input type="checkbox" className="sr-only" ref={ref} checked={!!checked} disabled={disabled} aria-label={ariaLabel} onChange={(e) => onChange?.(e)} />
      <span className={clsx('ck', (checked || indeterminate) && 'on')}>
        {mixed ? (
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><rect x=".5" y=".5" width="15" height="15" rx="3.5" fill="currentColor" stroke="currentColor" /><path d="M4.5 8h7" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" /></svg>
        ) : <SaIcon name={checked ? 'checkbox-on' : 'checkbox'} size={16} />}
      </span>
    </label>
  );
}

import type { ReactNode } from 'react';
import { clsx } from 'clsx';

export interface SaFieldProps {
  /** Label above the control. */
  label?: string;
  /** Marks the field required with a star. */
  required?: boolean;
  /** Error text (replaces the help text, red). */
  error?: string;
  /** Help text under the control. */
  help?: ReactNode;
  htmlFor?: string;
  children: ReactNode;
}

/** Label + control + error / help line used by the dialogs of the Study Abroad app (`Field`). */
export function SaField({ label, required, error, help, htmlFor, children }: SaFieldProps) {
  return (
    <div className={clsx('fld', error && 'has-err')}>
      {label && (
        <div className="row jsb g8">
          <label htmlFor={htmlFor}>{label}{required && <span className="req" aria-hidden="true"> *</span>}</label>
        </div>
      )}
      {children}
      {error ? <span className="ferr" role="alert">{error}</span> : help && <span className="fhelp">{help}</span>}
    </div>
  );
}

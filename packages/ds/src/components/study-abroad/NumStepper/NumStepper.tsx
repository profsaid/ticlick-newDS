import { SaIcon } from '../_shared/SaIcon';
import '../_shared/sa-base.css';
import './NumStepper.css';

export interface NumStepperProps {
  /** Row label, e.g. "Study gap (years)". */
  label: string;
  /** Current number. */
  value: number;
  /** Called with the new number. */
  onChange?: (value: number) => void;
  /** Smallest value (the "−" button is disabled at it). */
  min?: number;
  /** Largest value (the "+" button is disabled at it). */
  max?: number;
  /** Help text shown on the info icon's tooltip. */
  tip?: string;
}

/** Label + "−  n  +" stepper of the filter panel (`NumStepper`). */
export function NumStepper({ label, value, onChange, min = 0, max = 10, tip }: NumStepperProps) {
  return (
    <div className="sa-root row jsb g8 stepr">
      <span className="row g4 lbl14">
        {label}
        {tip && (
          <span data-tip={tip} className="mut infoi2">
            <SaIcon name="outline/info-circle" size={16} />
          </span>
        )}
      </span>
      <div className="stepbox">
        <button type="button" aria-label={'Decrease ' + label} disabled={value <= min} onClick={() => onChange?.(value - 1)}>−</button>
        <span className="tnum" aria-live="polite">{value}</span>
        <button type="button" aria-label={'Increase ' + label} disabled={value >= max} onClick={() => onChange?.(value + 1)}>+</button>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

export interface NumberStepperProps {
  /** Controlled value. Omit for uncontrolled. */
  value?: number;
  /** Initial value when uncontrolled. */
  defaultValue?: number;
  /** Lowest value; stepping clamps to it (as the prototype does). */
  min?: number;
  /** Highest value; stepping clamps to it. */
  max?: number;
  /** Called with the next value. */
  onChange?: (value: number) => void;
  /** Accessible name of the input. */
  'aria-label'?: string;
  className?: string;
}

/** Up / down stepper (`.fc-step`) used beside the in-cell number editor. Renders only the two stacked buttons, as the prototype does. */
export function NumberStepper({ value, defaultValue = 0, min = -Infinity, max = Infinity, onChange, className }: NumberStepperProps) {
  const [inner, setInner] = useState(defaultValue);
  const v = value ?? inner;
  const step = (d: number) => { const n = Math.min(max, Math.max(min, v + d)); setInner(n); onChange?.(n); };
  return (
    <span className={clsx('fc-step', className)}>
      <button type="button" aria-label="Increase" onClick={() => step(1)}><Icon name="v:chevD" size={14} /></button>
      <button type="button" aria-label="Decrease" onClick={() => step(-1)}><Icon name="v:chevD" size={14} /></button>
    </span>
  );
}

import { useState } from 'react';
import { clsx } from 'clsx';

/** `toggle` = the real switch (`.toggle`, `role="switch"`) · `sound` = the decorative 36×20 `.sfx-sw` inside the account menu's "Sound effects" row. */
export type SwitchVariant = 'toggle' | 'sound';

export interface SwitchProps {
  /** Which prototype switch. Default `toggle`. */
  variant?: SwitchVariant;
  /** Controlled value. Omit for uncontrolled. */
  checked?: boolean;
  /** Initial value when uncontrolled. */
  defaultChecked?: boolean;
  /** Called with the next value. */
  onChange?: (checked: boolean) => void;
  /** Text shown before the switch (`infoTg`: "All year round"). Also the accessible name. */
  label?: string;
  /** Accessible name when there is no visible label. */
  'aria-label'?: string;
  className?: string;
}

/** On/off switch. With `label` it renders the `infoTg` pattern (label text + toggle). */
export function Switch({ variant = 'toggle', checked, defaultChecked = false, onChange, label, className, 'aria-label': ariaLabel }: SwitchProps) {
  const [inner, setInner] = useState(defaultChecked);
  const on = checked ?? inner;
  const flip = () => { setInner(!on); onChange?.(!on); };
  if (variant === 'sound') return <span className={clsx('sfx-sw', on && 'on', className)} aria-hidden="true" />;
  const btn = (
    <button type="button" className={clsx('toggle', !label && className)} role="switch" aria-checked={on} aria-label={label ?? ariaLabel} onClick={flip} />
  );
  return label
    ? <span className={clsx('inline-flex items-center gap-2 text-sm text-grey-700', className)}>{label}{btn}</span>
    : btn;
}

import type { ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';

export interface ColorSwatchProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'color' | 'children'> {
  /** CSS colour of the swatch, e.g. `var(--raw-f04438)`. */
  color: string;
  /** Selected: a 2 px primary ring with 2 px offset. */
  on?: boolean;
  /** Accessible colour name; the prototype uses "Colour {hex}". */
  label?: string;
}

/** Round 22 px colour choice of the "New label" form (prototype `.lsw`). */
export function ColorSwatch({ color, on, label = 'Colour', className, style, ...rest }: ColorSwatchProps) {
  return (
    <button
      type="button"
      className={clsx('lsw', on && 'on', className)}
      style={{ background: color, ...style }}
      aria-label={label}
      aria-pressed={!!on}
      {...rest}
    />
  );
}

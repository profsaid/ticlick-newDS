import type { CSSProperties } from 'react';
import '../_shared/sa-base.css';
import './RangeSlider.css';

export interface RangeSliderProps {
  /** Current value. */
  value: number;
  /** Lowest value. */
  min: number;
  /** Highest value. */
  max: number;
  /** Step between values. */
  step: number;
  /** Called with the new value. */
  onChange?: (value: number) => void;
  /** Label above the track. */
  label: string;
  /** Turns a value into its caption, e.g. `egpShort`. */
  format: (value: number) => string;
}

/** Single-handle slider with min caption on the left and the current value on the right (`RangeSlider`). */
export function RangeSlider({ value, min, max, step, onChange, label, format }: RangeSliderProps) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="sa-root col g10">
      <label className="lbl14" style={{ color: 'var(--c-grey-900)' }}>{label}</label>
      <input
        type="range"
        className="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ '--v': pct + '%' } as CSSProperties}
        onChange={(e) => onChange?.(+e.target.value)}
        aria-label={label}
        aria-valuetext={format(value)}
      />
      <div className="row jsb tnum">
        <span style={{ color: 'var(--c-grey-600)' }}>{format(min)}</span>
        <span style={{ fontWeight: 500 }}>{format(value)}</span>
      </div>
    </div>
  );
}

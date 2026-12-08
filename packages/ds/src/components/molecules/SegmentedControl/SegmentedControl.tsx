import type { HTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';

/** Small 12 px glyphs the prototype draws inside the privacy segments (`docGlyph`). */
export function SegGlyph({ kind, color }: { kind: 'eye' | 'lock'; color: string }) {
  return kind === 'eye' ? (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

/** One segment. */
export interface SegmentOption {
  /** Value reported by `onChange`. */
  value: string;
  /** Visible label. */
  label: string;
  /** Optional icon / glyph drawn before the label. */
  icon?: ReactNode;
}

/**
 * `seg2`: compact radio group (`.seg2`, `role="radio"`) used in dialogs: upload privacy, document type, compare operator.
 * `plan`: 40 px segments in a tinted box (`planSeg`, Payments). `layout`: 32 px segments with icon (Table / Kanban).
 */
export type SegmentedVariant = 'seg2' | 'plan' | 'layout';

export interface SegmentedControlProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Segments. */
  options: SegmentOption[];
  /** Selected value. */
  value?: string;
  /** Called with the segment value. */
  onChange?: (value: string) => void;
  /** Look, default `seg2`. */
  variant?: SegmentedVariant;
  /** Accessible name of the group (`aria-label`). */
  'aria-label'?: string;
}

const BOX = 'inline-flex p-1 rounded-xl bg-primary-50 border border-primary-100';

/** Segmented control: one option selected at a time. */
export function SegmentedControl({ options, value, onChange, variant = 'seg2', className, ...rest }: SegmentedControlProps) {
  if (variant === 'seg2') {
    return (
      <div className={clsx('seg2', className)} role="radiogroup" {...rest}>
        {options.map((o) => {
          const on = o.value === value;
          return (
            <button key={o.value} type="button" role="radio" aria-checked={on} className={on ? 'on' : ''} onClick={() => onChange?.(o.value)}>
              {o.icon}
              {o.label}
            </button>
          );
        })}
      </div>
    );
  }
  const seg =
    variant === 'plan'
      ? (on: boolean) => clsx('h-10 px-4 rounded-lg text-sm font-medium transition', on ? 'bg-white text-primary-1000 shadow-sm' : 'text-grey-700 hover:text-grey-1000')
      : (on: boolean) => clsx('h-8 px-3 rounded-lg text-sm font-medium inline-flex items-center gap-1.5', on ? 'bg-white text-primary-1000 shadow-sm' : 'text-grey-700');
  return (
    <span className={clsx(BOX, variant === 'layout' && 'shrink-0', className)} role="group" {...rest}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button key={o.value} type="button" className={seg(on)} aria-pressed={on} onClick={() => onChange?.(o.value)}>
            {o.icon}
            {o.label}
          </button>
        );
      })}
    </span>
  );
}

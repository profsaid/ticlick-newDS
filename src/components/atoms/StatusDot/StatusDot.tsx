import { clsx } from 'clsx';

/** Dot colours of the dates log (prototype `DL_DOT`), by the first word of the action. */
export const DATES_LOG_DOT: Record<string, string> = {
  set: 'bg-primary-1000', approved: 'bg-green-500', rejected: 'bg-red-600', edited: 'bg-secondary-1000', added: 'bg-primary-1000',
};

export interface StatusDotProps {
  /** `placement` = 6 px dot in placement rows (`pl-dot`) · `dateLog` = 9 px dot on the dates-log timeline (`dl-dot`) · `followUp` = 8 px follow-up dot, red or blue (`fu-dot`). */
  variant: 'placement' | 'dateLog' | 'followUp';
  /** Background class (`bg-green-500`). `dateLog` falls back to `bg-grey-400`; `followUp` uses `bg-red-600` or `bg-blue-600` from `tone`. */
  className?: string;
  /** `followUp` only: colour. */
  tone?: 'red' | 'blue';
  /** `followUp` only: the follow-up text, used as accessible name and tooltip (`data-tip`). */
  label?: string;
}

/** Small round status dot (prototype `.pl-dot`, `.dl-dot`, `.fu-dot`). */
export function StatusDot({ variant, className, tone = 'red', label }: StatusDotProps) {
  if (variant === 'followUp') {
    return (
      <span
        className={clsx('fu-dot', tone === 'red' ? 'bg-red-600' : 'bg-blue-600', className)}
        role="img" tabIndex={0} aria-label={label} data-tip={label}
      />
    );
  }
  if (variant === 'dateLog') return <span className={clsx('dl-dot', className ?? 'bg-grey-400')} aria-hidden="true" />;
  return <span className={clsx('pl-dot', className)} />;
}

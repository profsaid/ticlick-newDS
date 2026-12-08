import { clsx } from 'clsx';

export interface InfoTipProps {
  /** Help text shown in the dark bubble below the icon on hover / focus. Also the accessible name. */
  text: string;
  className?: string;
}

/** Small ⓘ icon with a CSS-only help bubble (prototype `infoTip`, class `.itip`, text in `data-tipw`). */
export function InfoTip({ text, className }: InfoTipProps) {
  return (
    <span className={clsx('itip shrink-0 text-grey-600 hover:text-primary-1000 inline-flex', className)} tabIndex={0} role="img" aria-label={text} data-tipw={text}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5M12 8h.01" />
      </svg>
    </span>
  );
}

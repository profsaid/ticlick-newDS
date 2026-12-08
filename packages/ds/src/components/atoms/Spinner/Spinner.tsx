import { clsx } from 'clsx';

export interface SpinnerProps {
  className?: string;
}

/** Inline 16px spinner (`.spin`) used inside buttons while saving, e.g. "Enrolling…". White ring, so it sits on a coloured button. */
export function Spinner({ className }: SpinnerProps) {
  return <span className={clsx('spin', className)} aria-hidden="true" />;
}

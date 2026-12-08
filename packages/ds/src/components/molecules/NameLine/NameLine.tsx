import { clsx } from 'clsx';
import { Tooltip } from '@/components/atoms/Tooltip';

const ARCH_ICO = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20.5 7.27V17c0 2.5-1 3.5-3.5 3.5H7c-2.5 0-3.5-1-3.5-3.5V7.27M3 3h18v4.27H3zM9.5 12h5" />
  </svg>
);
const DUP_ICO = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M16 12.9v4.2c0 3.5-1.4 4.9-4.9 4.9H6.9C3.4 22 2 20.6 2 17.1v-4.2C2 9.4 3.4 8 6.9 8h4.2c3.5 0 4.9 1.4 4.9 4.9z" />
    <path d="M22 6.9v4.2c0 3.5-1.4 4.9-4.9 4.9H16v-3.1C16 9.4 14.6 8 11.1 8H8V6.9C8 3.4 9.4 2 12.9 2h4.2C20.6 2 22 3.4 22 6.9z" />
  </svg>
);

export interface NameLineProps {
  /** Name. */
  name: string;
  /** Code line under the name (lead id). */
  code: string;
  /** Archived marker (box icon, grey). */
  archived?: boolean;
  /** Duplicate marker (copy icon, orange): same email or phone as another lead. */
  duplicate?: boolean;
  className?: string;
}

/**
 * Name + code of a lead (prototype `nameCell`, `.nm-line`, `.nm-mk`). Markers sit centred on the name line, 14 px, 6 px gap;
 * the code line lines up with the name text (`nm-ind1` / `nm-ind2`).
 */
export function NameLine({ name, code, archived, duplicate, className }: NameLineProps) {
  const mk = (archived ? 1 : 0) + (duplicate ? 1 : 0);
  return (
    <div data-v1="" className={clsx('leading-tight', className)}>
      <span className="nm-line">
        {archived ? <Tooltip content="Archived"><span className="nm-mk text-grey-600" aria-label="Archived" role="img" tabIndex={0}>{ARCH_ICO}</span></Tooltip> : null}
        {duplicate ? <Tooltip content="Duplicate · same email or phone as another lead"><span className="nm-mk text-secondary-1100" aria-label="Duplicate lead" role="img" tabIndex={0}>{DUP_ICO}</span></Tooltip> : null}
        <span className="cell nm-t">{name}</span>
      </span>
      <span className={clsx('sub2', mk ? `nm-ind${mk}` : false)}><span className="cell">{code}</span></span>
    </div>
  );
}

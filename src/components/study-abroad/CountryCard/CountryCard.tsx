import { clsx } from 'clsx';
import { SaFlag } from '../_shared/SaFlag';
import { SaIcon } from '../_shared/SaIcon';
import { COUNTRIES } from '../_shared/saData';
import '../_shared/sa-base.css';
import './CountryCard.css';

export interface CountryCardProps {
  /** Country code of the catalogue (`DE`, `UK`, `NL` …). */
  code: string;
  /** Selected: purple border and a ticked circle instead of "+". */
  on?: boolean;
  /** Called when the card is pressed. */
  onToggle?: () => void;
  /** Second line, e.g. "3 Schools". */
  sub: string;
}

/** Selectable country tile of the catalog set-up wizard (`CountryCard`). */
export function CountryCard({ code, on, onToggle, sub }: CountryCardProps) {
  const c = COUNTRIES[code];
  return (
    <button type="button" className={clsx('sa-root cc', on && 'on')} aria-pressed={!!on} onClick={onToggle}>
      <SaFlag code={code} />
      <span className="col f1">
        <span className="nm ell">{c.name}</span>
        <span className="sb">{sub}</span>
      </span>
      <span className="add">{on ? <SaIcon name="bulk/tick-circle" size={24} color="var(--c-primary-1000)" /> : <SaIcon name="outline/add" size={24} />}</span>
    </button>
  );
}

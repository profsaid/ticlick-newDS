import { clsx } from 'clsx';
import { SaIcon } from '../_shared/SaIcon';
import type { Eligibility } from '../_shared/saData';
import '../_shared/sa-base.css';
import './EligibilityChip.css';

const ICON: Record<Eligibility['k'], string> = { meets: 'outline/tick-circle', check: 'outline/info-circle', close: 'outline/close-circle', no: 'outline/close-circle' };
const SHORT: Record<Eligibility['k'], string> = { meets: 'Meets requirements', close: 'Close', no: "Doesn't meet yet", check: 'Check Eligibility' };

export interface EligibilityChipProps {
  /** Result of the eligibility check: `k` picks the colour, `label` is the full wording ("Close · IELTS 6.0, needs 6.5"). */
  eligibility: Pick<Eligibility, 'k' | 'label'>;
  /** Short wording only ("Close") — used in compare tables and Tia results. */
  short?: boolean;
  className?: string;
}

/** Pill that says whether a student meets a program's requirements (`EligChip`). */
export function EligibilityChip({ eligibility, short, className }: EligibilityChipProps) {
  return (
    <span className={clsx('sa-root elig', eligibility.k, className)}>
      <SaIcon name={ICON[eligibility.k]} size={20} />
      {short ? SHORT[eligibility.k] : eligibility.label}
    </span>
  );
}

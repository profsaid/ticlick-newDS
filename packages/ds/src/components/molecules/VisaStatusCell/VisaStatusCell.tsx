import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { VISA_PILL, type VisaStatus } from '@/utils/visa';

/** The status as a pill; "Not started" is plain grey text (prototype `visaC`). `small` = the 20 px pill of the table cell. */
export function VisaStatusPill({ status, small }: { status: VisaStatus; small?: boolean }) {
  if (status === 'Not started') return <span className="text-grey-600 text-sm">Not started</span>;
  return <span className={clsx('pill whitespace-nowrap', small ? '!h-5 !py-0 !leading-5 !text-xs !px-2 inline-flex items-center' : '!h-7', VISA_PILL[status] ?? 'bg-grey-100 text-grey-700')}>{status}</span>;
}

export interface VisaStatusCellProps {
  status: VisaStatus;
  /** Participant name (accessible labels). */
  name: string;
  /** Second line under the pill, e.g. "Attempt 2 · 3 Dec 2026". */
  sub?: string;
  /** Label of the date in the accessible name ("Interview", "Result" …). */
  subLabel?: string;
  /** Unlock button of a locked stage (shown on row hover). */
  onUnlock?: () => void;
  /** Opens the visa section. */
  onOpen?: () => void;
}

/** "Visa status" table cell (prototype `ceVisaCell`): locked = padlock, "Not started" and Unlock; otherwise the pill with its date, opening the visa section. */
export function VisaStatusCell({ status, name, sub, subLabel, onUnlock, onOpen }: VisaStatusCellProps) {
  if (status === 'Not started') {
    return (
      <span className="inline-flex items-center gap-2 max-w-full" data-vs-lock="">
        <span className="text-grey-500 shrink-0 inline-flex"><Icon name="vx:lock" size={16} /></span>
        <span className="text-grey-600 text-sm">Not started</span>
        <button type="button" className="vs-unl btn h-7 px-2.5 !text-xs !bg-primary-100 !text-primary-1000 !border-primary-100" aria-label={`Unlock the Visa stage for ${name}`} onClick={(e) => { e.stopPropagation(); onUnlock?.(); }}>Unlock</button>
      </span>
    );
  }
  return (
    <button type="button" className="vs-go flex flex-col items-start justify-center gap-0.5 max-w-full text-left" aria-label={`Visa status: ${status}${sub ? `, ${subLabel ?? ''} ${sub.replace(/^(Unlocked|Attempt \d+) · /, '') /* the line's prefix is not part of the name */}` : ''}. Open the visa section`} onClick={(e) => { e.stopPropagation(); onOpen?.(); }}>
      <VisaStatusPill status={status} small />
      {sub ? <span className="text-[11px] leading-4 text-grey-600">{sub}</span> : null}
    </button>
  );
}

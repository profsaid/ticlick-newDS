import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

export type ExitRefundChoice = 'none' | 'now' | 'later';
const CHOICES: Array<[ExitRefundChoice, string, string]> = [
  ['none', 'No refund', 'Nothing goes back to the student'],
  ['now', 'Refund now', 'Opens the refund after you confirm'],
  ['later', 'Refund later', 'Shows as Refund pending in Exited'],
];

export interface ExitRefundProps {
  /** What the student paid for this program, already formatted, e.g. "$3,078.00". */
  paid: string;
  /** Per invoice with payments: number and amount paid. */
  invoices: Array<{ no: string; paid: string }>;
  value: ExitRefundChoice | null;
  onChange: (v: ExitRefundChoice) => void;
}

/** Prototype exit dialog "Refund" block: what was paid and the required choice No refund / Refund now / Refund later. */
export function ExitRefund({ paid, invoices, value, onChange }: ExitRefundProps) {
  return (
    <div className="mt-4 rounded-xl border border-primary-200 bg-primary-50/40 p-4">
      <div className="text-sm font-medium text-grey-1000">Refund</div>
      <div className="text-xs text-grey-600 mt-0.5">Paid for this program: <b className="font-medium text-grey-900">{paid}</b>{invoices.map((i) => <span key={i.no}> · {i.no} {i.paid}</span>)}</div>
      <div className="grid grid-cols-3 gap-2 mt-3" role="radiogroup" aria-label="Refund">
        {CHOICES.map(([id, title, help]) => (
          <button key={id} type="button" role="radio" aria-checked={value === id} className={clsx('rf-o text-left rounded-xl border border-primary-200 bg-white px-3 py-2.5 hover:bg-primary-50', value === id && '!border-primary-1000 !bg-primary-100')} onClick={() => onChange(id)}>
            <span className="block text-sm font-medium text-grey-1000">{title}</span><span className="block text-xs text-grey-600 mt-0.5">{help}</span>
          </button>
        ))}
      </div>
      <p className={clsx('text-xs text-grey-600 mt-2 flex items-center gap-1.5', value && 'hidden')}><Icon name="v:info" size={14} color="var(--c-grey-600)" /><span>Choose what happens with the payments to continue.</span></p>
    </div>
  );
}

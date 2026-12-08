import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Tooltip } from '@/components/atoms/Tooltip';

/** Invoice state; empty = no invoice yet. */
export type InvoiceState = 'Paid' | 'Partially Paid' | 'Unpaid' | 'Open' | '';

/** `1500` → `$1,500` (prototype `$$m`). */
export const invoiceMoney = (n: number) => `$${n.toLocaleString('en-US')}`;

export interface InvoiceCellProps {
  /** Invoice state. Empty shows only the "+" that creates an invoice. */
  invoice?: InvoiceState;
  /** Invoice total in dollars. */
  total?: number;
  /** Paid so far in dollars. */
  paid?: number;
  /** Participant name, for the aria-label of the "+" button. */
  name?: string;
  /** "+" pressed: create the invoice (no invoice yet) or add a payment (balance left). */
  onAdd?: () => void;
  className?: string;
}

/**
 * Invoice column cell (prototype `invCell`): the amount as text, the colour carries the state, the word is in the tooltip.
 * Paid = green, partly paid = orange "paid / total", unpaid = red. "+" records a payment, or creates the invoice when there is none.
 */
export function InvoiceCell({ invoice = '', total = 0, paid = 0, name = '', onAdd, className }: InvoiceCellProps) {
  const add = (label: string, tip: string) => (
    <Tooltip content={tip}>
      <button type="button" data-v1="" className="inv-add" aria-haspopup="dialog" aria-label={label} onClick={onAdd}><Icon name="v:plus" size={14} /></button>
    </Tooltip>
  );
  if (!invoice) return add(`Create an invoice for ${name}`, 'Create invoice');
  const [cls, txt, tip] =
    invoice === 'Paid' || paid >= total
      ? ['text-green-700', invoiceMoney(total), `Paid · ${invoiceMoney(total)}`]
      : paid > 0
        ? ['text-secondary-1100', `${invoiceMoney(paid)} / ${invoiceMoney(total)}`, `Partially paid · ${invoiceMoney(paid)} of ${invoiceMoney(total)} · ${invoiceMoney(total - paid)} remaining`]
        : ['text-red-600', invoiceMoney(total), `Unpaid · ${invoiceMoney(total)} due`];
  return (
    <span data-v1="" className={clsx('inline-flex items-center gap-2 min-w-0', className)}>
      <Tooltip content={tip}><span className={clsx('text-sm font-medium truncate', cls)} tabIndex={0}>{txt}</span></Tooltip>
      {paid < total ? add(`Add a payment for ${name}`, 'Add payment') : null}
    </span>
  );
}

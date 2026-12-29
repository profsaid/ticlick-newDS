import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { InvoiceCell } from '@/components/molecules/InvoiceCell';
import { ledgerMoney } from '@/utils/ledger';
import { openAddPayment } from './LedgerHost';
import { invoiceTotals, ledgerOf } from './store';

/**
 * The tracker's Invoice cell of a Cultural Exchange record, read from the invoice ledger (prototype `invCell` override):
 * "n of m paid · v voided" once an invoice is voided, otherwise the amount; a click opens the side profile on its Payments card.
 */
export function InvoiceLedgerCell({ id, name, onOpen }: { id: string; name: string; onOpen?: () => void }) {
  const l = ledgerOf(id);
  if (!l) return null;
  const t = invoiceTotals(l);
  const open = (e: { stopPropagation: () => void }) => { e.stopPropagation(); onOpen?.(); };
  if (t.voided) {
    return (
      <span className="inline-flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
        <span className={clsx('text-sm cursor-pointer hover:underline', t.settled === t.count ? 'text-green-700' : t.settled ? 'text-secondary-1100' : 'text-red-600')} role="button" tabIndex={0}
          data-tip={`${ledgerMoney(t.total - t.paid)} left`} onClick={open} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(e); } }}>{t.settled} of {t.count} paid · {t.voided} voided</span>
        {t.settled < t.count ? <button type="button" className="inv-add" aria-haspopup="dialog" aria-label={`Add a payment for ${name}`} data-tip="Add payment" onClick={(e) => { e.stopPropagation(); openAddPayment(id); }}><Icon name="v:plus" size={14} /></button> : null}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center" role="button" tabIndex={0} aria-label={`Open the invoices of ${name}`}
      onClick={(e) => { e.stopPropagation(); if (!(e.target as HTMLElement).closest('.inv-add')) onOpen?.(); }}
      onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && !(e.target as HTMLElement).closest('.inv-add')) { e.preventDefault(); open(e); } }}>
      <InvoiceCell invoice={t.paid >= t.total - 0.001 ? 'Paid' : t.paid > 0 ? 'Partially Paid' : 'Unpaid'} total={t.total} paid={t.paid} name={name} onAdd={() => openAddPayment(id)} />
    </span>
  );
}

import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { invDue, invKept, invRefunded, invStatus, ledgerDate, ledgerMoney, payLeft, refunded, type Invoice, type Payment } from '@/utils/ledger';
import { LedgerPill } from '@/utils/ledgerPill';

export interface InvoiceLogProps {
  invoices: Invoice[];
  /** ⋮ of an invoice. */
  onInvoiceMenu?: (invoice: Invoice, anchor: HTMLElement) => void;
  /** ⋮ of a payment. */
  onPaymentMenu?: (payment: Payment, anchor: HTMLElement) => void;
  onAddPayment?: (invoice: Invoice) => void;
}

const Kebab = ({ label, onClick }: { label: string; onClick: (el: HTMLElement) => void }) => (
  <button type="button" className="iconbtn !w-8 !h-8 !rounded-lg shrink-0" aria-label={label} aria-haspopup="menu" onClick={(e) => { e.stopPropagation(); onClick(e.currentTarget); }}>
    <Icon name="v:kebab" size={16} />
  </button>
);
const Add = ({ onClick }: { onClick: () => void }) => <button type="button" className="text-sm font-medium text-primary-1000 hover:underline" onClick={onClick}>Add payment</button>;

/** Prototype `ceLog(r)` (28 Dec): the Payments card of a Cultural Exchange student as an invoice log — each invoice with its payments, void / restore, add payment. */
export function InvoiceLog({ invoices, onInvoiceMenu, onPaymentMenu, onAddPayment }: InvoiceLogProps) {
  const live = invoices.filter((i) => !i.void);
  const voided = invoices.length - live.length;
  const paid = live.filter((i) => invDue(i) <= 0).length;
  return (
    <>
      <div className="flex items-start justify-between gap-3 text-sm py-1"><span className="text-grey-600">Invoices</span><span className="text-grey-1000 font-medium">{paid} of {live.length} paid{voided ? ` · ${voided} voided` : ''}</span></div>
      <div className="mt-2 flex flex-col gap-2" data-celog="">
        {invoices.map((i) => {
          const vo = !!i.void, strike = vo ? 'line-through decoration-grey-500' : '', left = invDue(i);
          return (
            <div key={i.no} className={clsx('rounded-xl border p-3', vo ? 'border-grey-200 bg-grey-50' : 'border-primary-200 bg-white')} data-inv={i.no}>
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap"><span className={clsx('text-sm font-medium', vo ? 'text-grey-500' : 'text-grey-1000', strike)}>{i.no}{i.title ? ` · ${i.title}` : ''}</span><LedgerPill status={invStatus(i)} /></div>
                  <div className={clsx('text-xs mt-0.5', vo ? 'text-grey-500' : 'text-grey-600')}>
                    <span className={strike || undefined}>{ledgerMoney(i.amount)}</span> · due {ledgerDate(i.due)}
                    {!vo && left > 0 && invKept(i) > 0 ? <> · <b className="font-medium text-grey-800">{ledgerMoney(left)} left</b></> : null}
                    {invRefunded(i) > 0 ? ` · Kept ${ledgerMoney(invKept(i))}` : ''}
                  </div>
                  {i.void ? <div className="text-xs text-grey-600 mt-1">Voided · {i.void.reason} · {ledgerDate(i.void.on)}{i.void.note ? ` · ${i.void.note}` : ''}</div> : null}
                </div>
                <Kebab label={`Invoice actions ${i.no}`} onClick={(el) => onInvoiceMenu?.(i, el)} />
              </div>
              {vo ? null : i.payments.length ? (
                <div className="mt-2 flex flex-col border-t border-primary-100">
                  {i.payments.map((p, k) => (
                    <div key={p.no} className={clsx('flex items-center gap-2 py-1.5 text-sm', k && 'border-t border-primary-50')}>
                      <span className="shrink-0"><Icon name="v:tickCircle" size={16} color={p.refunds.length ? '#6B7280' : '#057A55'} /></span>
                      <div className="min-w-0 flex-1">
                        <span className="font-medium text-grey-1000">{ledgerMoney(p.amt)}</span>
                        <span className="text-grey-600"> · {ledgerDate(p.date)}{p.method ? ` · ${p.method}` : ''}{p.file ? ' · receipt' : ''}</span>
                        {p.refunds.length ? <div className="text-xs text-grey-600">Refunded {ledgerMoney(refunded(p))} · Kept {ledgerMoney(payLeft(p))}</div> : null}
                        {p.note ? <div className="text-xs text-grey-500 truncate">{p.note}</div> : null}
                      </div>
                      <Kebab label={`Payment actions ${p.no}`} onClick={(el) => onPaymentMenu?.(p, el)} />
                    </div>
                  ))}
                  {left > 0 ? <div className="pt-2 border-t border-primary-100 flex justify-end"><Add onClick={() => onAddPayment?.(i)} /></div> : null}
                </div>
              ) : (
                <div className="mt-2 pt-2 border-t border-primary-100 flex items-center justify-between gap-2"><span className="text-xs text-grey-500">No payments yet</span>{left > 0 ? <Add onClick={() => onAddPayment?.(i)} /> : null}</div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}

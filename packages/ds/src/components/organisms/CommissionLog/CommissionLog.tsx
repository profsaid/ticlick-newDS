import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

export type CommissionInvoiceStatus = 'Paid' | 'Partly paid' | 'Unpaid' | 'Voided';
export interface CommissionPayment { amount: string; /** "12 Dec 2026 · Card · receipt" */ meta: string; note?: string }
export interface CommissionInvoice {
  no: string;
  year: number;
  status: CommissionInvoiceStatus;
  amount: string;
  due: string;
  /** Amount still to pay, on a partly paid invoice. */
  left?: string;
  /** "Voided · reason · date · note". */
  voided?: string;
  payments: CommissionPayment[];
}
export interface CommissionLogProps {
  /** The "Commission" row above the invoices: what the table cell shows. */
  summary: ReactNode;
  invoices: CommissionInvoice[];
  onInvoiceMenu?: (no: string, anchor: HTMLElement) => void;
  onPaymentMenu?: (no: string, index: number, anchor: HTMLElement) => void;
  onAddPayment?: (no: string) => void;
}

const PILL: Record<CommissionInvoiceStatus, string> = { Paid: 'bg-green-100 text-green-700', 'Partly paid': 'bg-yellow-100 text-yellow-800', Unpaid: 'bg-grey-100 text-grey-700', Voided: 'bg-grey-100 text-grey-600' };

const Kebab = ({ label, onClick }: { label: string; onClick: (el: HTMLElement) => void }) => (
  <button type="button" className="iconbtn !w-8 !h-8 !rounded-lg shrink-0" aria-label={label} aria-haspopup="menu" onClick={(e) => { e.stopPropagation(); onClick(e.currentTarget); }}>
    <Icon name="v:kebab" size={16} />
  </button>
);
const Add = ({ onClick }: { onClick: () => void }) => <button type="button" className="text-sm font-medium text-primary-1000 hover:underline" onClick={onClick}>Add payment</button>;

/** Prototype `saComLog` (27 Dec): the Commission card of a Study Abroad application — one section per invoice (one invoice a year), its payments under it, ⋮ per invoice and per payment. */
export function CommissionLog({ summary, invoices, onInvoiceMenu, onPaymentMenu, onAddPayment }: CommissionLogProps) {
  return (
    <>
      <div className="flex items-start justify-between gap-3 text-sm py-1"><span className="text-grey-600">Commission</span>{summary}</div>
      <div className="mt-2 flex flex-col gap-2" data-comlog="">
        {invoices.map((x) => {
          const vo = x.status === 'Voided', strike = vo ? 'line-through decoration-grey-500' : '';
          return (
            <div key={x.no} className={clsx('rounded-xl border p-3', vo ? 'border-grey-200 bg-grey-50' : 'border-primary-200 bg-white')} data-inv={x.no}>
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap"><span className={clsx('text-sm font-medium', vo ? 'text-grey-500' : 'text-grey-1000', strike)}>Year {x.year} · {x.no}</span><span className={clsx('pill !h-6 !text-[12px]', PILL[x.status])}>{x.status}</span></div>
                  <div className={clsx('text-xs mt-0.5', vo ? 'text-grey-500' : 'text-grey-600')}><span className={strike || undefined}>{x.amount}</span> · due {x.due}{x.left ? <> · <b className="font-medium text-grey-800">{x.left} left</b></> : null}</div>
                  {x.voided ? <div className="text-xs text-grey-600 mt-1">{x.voided}</div> : null}
                </div>
                <Kebab label="Invoice actions" onClick={(el) => onInvoiceMenu?.(x.no, el)} />
              </div>
              {vo ? null : x.payments.length ? (
                <div className="mt-2 flex flex-col border-t border-primary-100">
                  {x.payments.map((p, k) => (
                    <div key={k} className={clsx('flex items-center gap-2 py-1.5 text-sm', k && 'border-t border-primary-50')}>
                      <span className="text-green-700 shrink-0"><Icon name="v:tickCircle" size={16} color="#057A55" /></span>
                      <div className="min-w-0 flex-1">
                        <span className="font-medium text-grey-1000">{p.amount}</span><span className="text-grey-600"> · {p.meta}</span>
                        {p.note ? <div className="text-xs text-grey-500 truncate">{p.note}</div> : null}
                      </div>
                      <Kebab label="Payment actions" onClick={(el) => onPaymentMenu?.(x.no, k, el)} />
                    </div>
                  ))}
                  {x.status !== 'Paid' ? <div className="pt-2 border-t border-primary-100 flex justify-end"><Add onClick={() => onAddPayment?.(x.no)} /></div> : null}
                </div>
              ) : (
                <div className="mt-2 pt-2 border-t border-primary-100 flex items-center justify-between gap-2"><span className="text-xs text-grey-500">No payments yet</span><Add onClick={() => onAddPayment?.(x.no)} /></div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}

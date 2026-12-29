/**
 * The invoice ledger of one student in one program (prototype "Refund" + "Void invoice" layer): invoices with their payment schedule,
 * the payments made, refunds, cancelled due balances and voided invoices. Pure types and math; the app keeps the records.
 */
export interface Refund { no: string; amt: number; usd: number; date: string; method: string; ref?: string; file?: string; reason?: string; note?: string; by: string }
export interface Payment { no: string; inv: Invoice; item: number; date: string; method: string; ref: string; cur: string; amt: number; usd: number; refunds: Refund[]; note?: string; file?: string }
/** One scheduled part of an invoice: Deposit / Installment n / Final payment (or Full payment). */
export interface LedgerItem { name: string; amount: number; due: string; cancelled: number }
export interface VoidRecord { reason: string; note: string; on: string; by: string }
export interface Invoice {
  no: string; title: string; kind: string; amount: number; created: string; due: string; items: LedgerItem[];
  /** Due balance cancelled from the Refund drawer. */ cx: number; cxBy?: { by: string; date: string; amt: number; note: string };
  payments: Payment[]; void?: VoidRecord;
}
export type RefundState = '' | 'Refunded' | 'Refund pending' | 'No refund';

export const REFUND_METHODS = ['Bank transfer', 'Cash', 'Check', 'E-wallet transfer'];
export const VOID_REASONS = ['Student left the university', 'University refused to pay', 'Other'];

export const ledgerMoney = (n: number, c = 'USD') => (c === 'USD' ? '$' : `${c} `) + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** `yyyy-mm-dd` → `7 Nov 2026` (prototype `uaDate` / `fcFmtDate`). */
export const ledgerDate = (v: string) => { if (!v) return '—'; const d = new Date(`${v}T00:00`); return `${d.getDate()} ${d.toLocaleString('en', { month: 'short' })} ${d.getFullYear()}`; };
/** Today + `n` days as `yyyy-mm-dd` (prototype `uaAdd`). */
export const isoAdd = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

export const refunded = (p: Payment) => p.refunds.reduce((s, x) => s + x.amt, 0);
export const refundedUsd = (p: Payment) => p.refunds.reduce((s, x) => s + x.usd, 0);
export const payLeft = (p: Payment) => Math.max(0, +(p.amt - refunded(p)).toFixed(2));
/** A payment with any refund is "Refunded"; what is not refunded is Kept. */
export const payState = (p: Payment) => (p.refunds.length ? 'Refunded' : '');
export const invPaid = (i: Invoice) => i.payments.reduce((s, p) => s + p.usd, 0);
export const invRefunded = (i: Invoice) => i.payments.reduce((s, p) => s + refundedUsd(p), 0);
export const itemPaid = (i: Invoice, k: number) => i.payments.filter((p) => p.item === k).reduce((t, p) => t + p.usd, 0);
export const itemDue = (i: Invoice, k: number) => Math.max(0, +(i.items[k].amount - itemPaid(i, k) - i.items[k].cancelled).toFixed(2));
export const invCancelled = (i: Invoice) => i.items.reduce((t, x) => t + x.cancelled, 0) + (i.cx || 0);
export const invKept = (i: Invoice) => +(invPaid(i) - invRefunded(i)).toFixed(2);
export const invDue = (i: Invoice) => (i.void ? 0 : Math.max(0, +(i.amount - invKept(i) - invCancelled(i)).toFixed(2)));
export function invStatus(i: Invoice): string {
  if (i.void) return 'Voided';
  const rf = invRefunded(i), pd = invPaid(i);
  if (rf > 0) return 'Refunded';
  if (invDue(i) <= 0) return pd <= 0 && invCancelled(i) > 0 ? 'Cancelled' : 'Paid';
  if (i.items.some((x, k) => itemDue(i, k) > 0 && x.due < isoAdd(0))) return 'Overdue';
  return pd > 0 ? 'Partially paid' : 'Unpaid';
}
export const allPayments = (inv: Invoice[]) => inv.flatMap((i) => i.payments);

const TONE: Record<string, string> = {
  Paid: 'bg-green-100 text-green-700', 'Partially paid': 'bg-yellow-100 text-yellow-800', Unpaid: 'bg-grey-100 text-grey-700', Overdue: 'bg-red-100 text-red-700', Voided: 'bg-grey-100 text-grey-600',
  Due: 'bg-yellow-100 text-yellow-800', 'Will be cancelled': 'bg-red-100 text-red-700', Cancelled: 'bg-grey-100 text-grey-700', 'Partially refunded': 'bg-orange-100 text-orange-700',
  Refunded: 'bg-primary-100 text-primary-1000', 'Refund pending': 'bg-orange-100 text-orange-700', 'No refund': 'bg-grey-100 text-grey-700',
};
/** Classes of the ledger's status pill (prototype `pill(t, sm)`). */
export const ledgerPillClass = (t: string, small = true) => `pill ${small ? '!h-6 !text-[12px] !px-2.5' : ''} ${TONE[t] ?? 'bg-grey-100 text-grey-700'} whitespace-nowrap`;

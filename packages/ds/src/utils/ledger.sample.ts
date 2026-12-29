import { isoAdd, type Invoice, type Payment } from './ledger';

/** Sample invoices for the ledger stories. */
export function sampleInvoices(): Invoice[] {
  const make = (no: string, title: string, amounts: number[], offs: number[]): Invoice => ({
    no, title, kind: '', amount: amounts.reduce((a, b) => a + b, 0), created: isoAdd(-60), due: isoAdd(offs[offs.length - 1]),
    items: amounts.map((amount, k) => ({ name: k === 0 ? 'Deposit' : k === amounts.length - 1 ? 'Final payment' : `Installment ${k + 1}`, amount, due: isoAdd(offs[k]), cancelled: 0 })),
    cx: 0, payments: [],
  });
  const a = make('#INV-26-0880', 'Summer Work and Travel', [750, 750, 750, 750], [-40, -10, 20, 50]);
  const pay: Payment = { no: '#PY-26-1380', inv: a, item: 0, date: isoAdd(-35), method: 'Bank transfer', ref: 'TRX-48120', cur: 'USD', amt: 750, usd: 750, refunds: [] };
  a.payments.push(pay);
  const b = make('#INV-26-0881', '', [150], [-5]);
  b.void = { reason: 'University refused to pay', note: '', on: isoAdd(-6), by: 'Admin' };
  return [a, b];
}

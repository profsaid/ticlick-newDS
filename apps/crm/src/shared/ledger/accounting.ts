/** Accounting › Invoices / Payments from the invoice ledger (prototype `pgAccounting` override): the columns of the extracted page, the rows of the records Accounting lists. */
import { allPayments, invCancelled, invDue, invKept, invRefunded, invStatus, ledgerDate, ledgerMoney, payLeft, payState, refunded } from '@/utils/ledger';
import type { CellDesc, FixtureRow, TableFixture } from '@crm/shared/table/cells';
import { accountingIds, ledgerOf, type Ledger } from './store';

const txt = (t: string): CellDesc => (t === '—' ? { k: 'dash', t } : { k: 'txt', t, cls: 'cell' });
const who = (name: string): CellDesc => ({ k: 'who', name, sub: '' });
const books = (): Ledger[] => accountingIds().map((id) => ledgerOf(id)).filter((l): l is Ledger => !!l);

export function invoiceTable(fx: TableFixture): TableFixture {
  const rows: FixtureRow[] = books().flatMap((l) => l.inv.map((i) => ({ l, i })))
    .sort((a, b) => b.i.created.localeCompare(a.i.created))
    .map(({ l, i }) => ({
      id: i.no, cls: '', cells: [
        { k: 'linv', t: i.no, sub: i.void ? `${i.void.reason} · ${ledgerDate(i.void.on)}` : '' },
        who(l.rec.name), txt(ledgerDate(i.created)), txt(ledgerDate(i.due)), txt(i.title || '—'),
        { k: 'lamt', t: i.amount.toFixed(2), vo: !!i.void },
        { k: 'lbal', t: invDue(i).toFixed(2), lines: [...(invRefunded(i) > 0 ? [`Kept ${ledgerMoney(invKept(i))}`] : []), ...(invCancelled(i) ? [`${ledgerMoney(invCancelled(i))} cancelled`] : [])] },
        { k: 'lpill', t: invStatus(i) },
        { k: 'linvacts', id: l.rec.id, no: i.no },
      ],
    }));
  return { ...fx, rows };
}

export function paymentTable(fx: TableFixture): TableFixture {
  const rows: FixtureRow[] = books().flatMap((l) => allPayments(l.inv).map((p) => ({ l, p })))
    .sort((a, b) => b.p.date.localeCompare(a.p.date))
    .map(({ l, p }) => ({
      id: p.no, cls: '', cells: [
        { k: 'txt', t: p.no, cls: 'cell text-primary-1000 font-medium' }, txt(p.inv.no.slice(1)), who(l.rec.name), txt(ledgerDate(p.date)), txt(p.inv.title || '—'),
        { k: 'lpamt', t: ledgerMoney(p.amt, p.cur), back: p.refunds.length ? `−${ledgerMoney(refunded(p), p.cur)} refunded` : '' },
        txt(p.method),
        { k: 'lpst', t: payState(p), kept: p.refunds.length ? `Kept ${ledgerMoney(payLeft(p), p.cur)}` : '' },
        { k: 'lpacts', id: l.rec.id, no: p.no },
      ],
    }));
  return { ...fx, rows };
}

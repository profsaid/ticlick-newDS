/**
 * The invoice ledger of the session (prototype "Refund" + "Void invoice" layer): one source for the tracker's Invoice column, the side profile's Payments card,
 * the exit dialog's refund question, Accounting › Invoices / Payments and the Refund drawer.
 * A record's invoices are built the first time a screen asks for them, with numbers from shared counters — the same lazy order as the prototype.
 * Local to the session; when the backend exists, the functions that change a ledger become mutations through the data layer.
 */
import { useSyncExternalStore } from 'react';
import { useResource, type ResourceKey } from '@crm/data';
import {
  allPayments, invDue, invKept, isoAdd, ledgerMoney, refunded, payLeft,
  type Invoice, type Payment, type RefundState,
} from '@/utils/ledger';
import type { RefundResult } from '@/components/organisms/RefundDrawer';
import type { LedgerPaymentValue } from '@/components/organisms/InvoiceDialogs';
import type { ExitRefundChoice } from '@/components/molecules/ExitRefund';
import { paxRecordNow } from '@crm/shared/status/paxStatus';
import { paxEditNow } from '@crm/shared/status/paxEdits';

export const ADMIN = 'Saeed Gamal';

type CeSeed = [string, string, string, string, string, string, number, number, string];
export interface SaSeed { id: string; stuId: string; name: string; school: string; program: string; assigned: string; pst: string; lastActive: boolean }
interface Seeds { ce: CeSeed[]; /** Applications / All Participants records (`CA…`): known to the ledger, not listed in Accounting. */ ca: CeSeed[]; sa: SaSeed[] }
export interface LedgerRecord { id: string; name: string; program: string; stage: string; assigned: string; invoice: string; total: number; paid: number; pstat: string; sa?: boolean; lastActive: boolean }
export interface Ledger { rec: LedgerRecord; inv: Invoice[]; /** The answer to the exit dialog's refund question. */ st: '' | 'pending' | 'none'; /** Text of the row's "Last update" after a change in the ledger. */ updWhat?: string }

let seeds: Seeds | null = null;
let ce = new Map<string, CeSeed>();
let sa = new Map<string, SaSeed>();
const books = new Map<string, Ledger>();
/** Records whose invoice was created in this session (tracker "Create Invoice"). */
const created = new Map<string, { invoice: string; total: number; paid: number }>();
let nI = 880, nP = 1380, nR = 1;
let general = true;

const subs = new Set<() => void>();
let version = 0;
const bump = () => { version += 1; subs.forEach((f) => f()); };
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
const snap = () => version;

function load(data: Seeds) {
  if (seeds === data) return;
  seeds = data;
  ce = new Map([...data.ce, ...data.ca].map((r) => [r[0], r]));
  sa = new Map(data.sa.map((r) => [r.id, r]));
}

/** The seeds (read through the data layer) and the ledger's version: a component that reads a ledger calls this and re-renders on every change. */
export function useLedger(enabled = true): { ready: boolean; version: number } {
  const v = useSyncExternalStore(subscribe, snap, snap);
  const q = useResource('ledger-seeds' as ResourceKey, { enabled });
  if (q.data) load(q.data as unknown as Seeds);
  return { ready: !!seeds, version: v };
}

/** A Study Abroad application the seeds don't list (the Tracker's records): registered so its ledger can be built. */
export function addSaRecord(s: SaSeed) { if (!sa.has(s.id) && !ce.has(s.id)) sa.set(s.id, s); }

const recordOf = (id: string): LedgerRecord | undefined => {
  const c = ce.get(id);
  if (c) {
    const [, name, program, stage, assigned, invoice, total, paid, pstat] = c;
    return { id, name, program, stage, assigned, invoice, total, paid, pstat, lastActive: true, ...created.get(id) };
  }
  const s = sa.get(id);
  if (s) return { id, name: s.name, program: s.program, stage: '', assigned: s.assigned, invoice: '', total: 0, paid: 0, pstat: s.pst, sa: true, lastActive: s.lastActive };
  return undefined;
};

/** Cultural Exchange record with an invoice (prototype `ceOn`): its Payments card, Invoice cell and Add payment read the ledger. */
export const ceOn = (id: string) => { const r = recordOf(id); return !!r && !r.sa && !!r.invoice; };

const statusNow = (r: LedgerRecord) => (r.sa ? r.pstat : paxRecordNow(r.program, r.id)?.status ?? r.pstat);
export const isExited = (id: string) => { const r = books.get(id)?.rec ?? recordOf(id); return !!r && statusNow(r) === 'Exited'; };

const idNumber = (id: string) => +id.replace(/\D/g, '') || 0;
const pad = (n: number) => String(n).padStart(4, '0');
const METHODS = ['Bank transfer', 'Cash', 'E-wallet transfer'];

function makeInvoice(title: string, kind: string, back: number, plan: Array<[number, number]>): Invoice {
  const n = plan.length;
  const items = plan.map(([amount, off], k) => ({ name: n === 1 ? 'Full payment' : k === 0 ? 'Deposit' : k === n - 1 ? 'Final payment' : `Installment ${k + 1}`, amount, due: isoAdd(off), cancelled: 0 }));
  return { no: `#INV-26-0${String(nI++).padStart(3, '0')}`, title, kind, amount: items.reduce((t, x) => t + x.amount, 0), created: isoAdd(-back), due: items[n - 1].due, items, cx: 0, payments: [] };
}
function pay(inv: Invoice, item: number, usd: number, daysBack: number, i: number, n: number): Payment {
  const p: Payment = { no: `#PY-26-${pad(nP++)}`, inv, item, date: isoAdd(-daysBack), method: METHODS[(n + i) % 3], ref: `TRX-${48120 + n * 7 + i}`, cur: 'USD', amt: usd, usd, refunds: [] };
  inv.payments.push(p);
  return p;
}
/** Pays `paid` into the schedule, item by item. */
function payPlan(inv: Invoice, paid: number, n: number, base: number) {
  let left = paid;
  inv.items.forEach((x, k) => {
    if (left <= 0) return;
    const v = Math.min(x.amount, left);
    left -= v;
    pay(inv, k, v, 50 - k * 15 + (n % 10), base + k, n);
  });
}

function build(r: LedgerRecord): Ledger {
  const n = idNumber(r.id), k = n % 4, isSA = !!r.sa;
  const inv: Invoice[] = [];
  const fees = makeInvoice('', 'fees', 70 + (n % 20), (isSA ? [-60, -40, -20] : [-50, -30]).map((d): [number, number] => [100, d - (n % 20)]));
  inv.push(fees);
  payPlan(fees, isSA ? (n % 4 === 3 ? 0 : n % 4 === 2 ? 100 : 300) : (n % 5 === 4 ? 0 : 200), n, 0);
  if (!isSA) {
    const q = Math.round(r.total / 4 / 50) * 50, amounts = [q, q, q, r.total - 3 * q];
    const prog = makeInvoice(r.program || 'Program', 'program', 60 + (n % 20), amounts.map((v, j): [number, number] => [v, -45 + j * 30 + (n % 10)]));
    inv.push(prog);
    payPlan(prog, k === 3 ? amounts[0] + amounts[1] : r.paid, n, 1);
  }
  if (k === 1) { const x = makeInvoice('', 'extra', 35 + (n % 10), [[150, -(10 + (n % 5))]]); inv.push(x); payPlan(x, 150, n, 5); }
  else if (k === 2) { const x = makeInvoice('', 'extra', 30 + (n % 10), [[100, -20], [75, 10 + (n % 10)], [75, 40]]); inv.push(x); payPlan(x, 100, n, 6); }
  else if (k === 3) {
    inv.push(makeInvoice('', 'extra', 40 + (n % 10), [[60, -(5 + (n % 5))], [60, 25]]));
    const y = makeInvoice('', 'extra', 90 + (n % 10), [[100, -80], [100, -50], [100, -20], [100, -5]]);
    inv.push(y); payPlan(y, 400, n, 8);
  } else if (isSA) inv.push(makeInvoice('', 'extra', 10 + (n % 5), [[75, 10], [75, 40]]));
  if (!isSA && n % 8 === 3) {
    const x = inv.find((i) => i.kind === 'extra' && !i.payments.length);
    if (x) x.void = { reason: 'University refused to pay', note: '', on: isoAdd(-6), by: ADMIN };
  }
  let st: Ledger['st'] = '';
  const rec = { ...r };
  if (statusNow(r) === 'Exited') {
    const m = n % 3;
    if (m === 0) st = 'pending';
    else if (m === 2) st = 'none';
    else {
      const p = inv.flatMap((i) => i.payments)[0];
      if (p) p.refunds.push({ no: `#RF-26-${pad(nR++)}`, amt: p.amt / 2, usd: p.usd / 2, date: isoAdd(-2), method: p.method, ref: '', by: rec.assigned || ADMIN });
      else st = 'none';
    }
    if (n % 2 === 0) rec.assigned = ADMIN;
  }
  return { rec, inv, st };
}

/** The ledger of a record, built on first use. `undefined` until the seeds are there, or for a record the ledger doesn't know. */
export function ledgerOf(id: string): Ledger | undefined {
  let l = books.get(id);
  if (l) return l;
  const r = recordOf(id);
  if (!r) return undefined;
  l = build(r);
  books.set(id, l);
  return l;
}
/** A ledger only if a screen has already built it (does not build). */
export const builtLedger = (id: string) => books.get(id);
/** The records Accounting lists (prototype `recs()`): 24 exited and 12 other Cultural Exchange participants, then 14 Study Abroad applications. */
export function accountingIds(): string[] {
  if (!seeds) return [];
  const exited: string[] = [], other: string[] = [];
  for (const r of seeds.ce) {
    const list = statusNow({ sa: false, id: r[0], program: r[2], pstat: r[8] } as LedgerRecord) === 'Exited' ? exited : other;
    list.push(r[0]);
  }
  return [...exited.slice(0, 24), ...other.slice(0, 12), ...seeds.sa.map((r) => r.id)];
}

/** The admin assigned to the record now (an Assigned to change wins over the data). */
const assignedOf = (l: Ledger) => (l.rec.sa ? l.rec.assigned : paxEditNow(l.rec.program, l.rec.id)?.assigned ?? l.rec.assigned);
/** The general admin can always refund; the admin assigned to the student too; anyone else doesn't see Refund. */
export const canRefund = (id: string) => { if (general) return true; const l = ledgerOf(id); return !!l && assignedOf(l) === ADMIN; };

export function refundState(id: string): RefundState {
  const l = ledgerOf(id);
  if (!l) return '';
  if (allPayments(l.inv).some((p) => p.refunds.length)) return 'Refunded';
  return l.st === 'pending' ? 'Refund pending' : l.st === 'none' ? 'No refund' : '';
}
/** The pill next to an exited student's status tag (none for "No refund"). */
export function refundPill(id: string): string {
  if (!isExited(id)) return '';
  const s = refundState(id);
  return s && s !== 'No refund' ? s : '';
}
export const findPayment = (id: string, no: string) => allPayments(ledgerOf(id)?.inv ?? []).find((p) => p.no === no);
export const findInvoice = (id: string, no: string) => ledgerOf(id)?.inv.find((i) => i.no === no);

/** Every invoice paid or voided, on an Active Cultural Exchange participant: the counts for "Move to Completed?", else `undefined`. */
export function allSettled(id: string): { paid: number; voided: number } | undefined {
  const l = ledgerOf(id);
  if (!l || l.rec.sa || statusNow(l.rec) !== 'Active' || !l.inv.length || !l.inv.every((i) => i.void || invDue(i) <= 0)) return undefined;
  const paid = l.inv.filter((i) => !i.void).length;
  return { paid, voided: l.inv.length - paid };
}
/** Non-void totals and what is kept of them (the tracker's Invoice column). */
export function invoiceTotals(l: Ledger) {
  const live = l.inv.filter((i) => !i.void);
  return { total: live.reduce((t, i) => t + i.amount, 0), paid: live.reduce((t, i) => t + invKept(i), 0), count: live.length, settled: live.filter((i) => invDue(i) <= 0).length, voided: l.inv.length - live.length };
}

/* ---------- changes (each returns its undo) ---------- */
type Undo = () => void;
const done = (l: Ledger, updWhat: string | undefined, undo: Undo): Undo => { const prev = l.updWhat; if (updWhat) l.updWhat = updWhat; bump(); return () => { undo(); l.updWhat = prev; bump(); }; };

export function refund(id: string, r: RefundResult): Undo {
  const l = ledgerOf(id)!;
  const before = l.inv.map((i) => ({ refunds: i.payments.map((p) => p.refunds.slice()), cancelled: i.items.map((x) => x.cancelled), cx: i.cx }));
  const st = l.st;
  let n = 0;
  for (const x of r.refunds) {
    const p = findPayment(id, x.no);
    if (!p) continue;
    p.refunds.push({ no: `#RF-26-${pad(nR++)}`, amt: x.amount, usd: (p.usd * x.amount) / p.amt, date: r.date, method: r.method, ref: r.ref, file: r.file, note: r.note, by: ADMIN });
    n += 1;
  }
  for (const no of r.cancel) {
    const i = l.inv.find((x) => x.no === no);
    if (!i) continue;
    const d = invDue(i);
    if (d > 0) { i.cx += d; i.cxBy = { by: ADMIN, date: isoAdd(0), amt: d, note: r.note }; }
  }
  if (n && l.st) l.st = '';
  return done(l, undefined, () => {
    l.inv.forEach((i, a) => { i.payments.forEach((p, b) => { p.refunds = before[a].refunds[b]; }); i.items.forEach((x, b) => { x.cancelled = before[a].cancelled[b]; }); i.cx = before[a].cx; });
    l.st = st;
  });
}

export function addPayment(id: string, v: LedgerPaymentValue): Undo {
  const l = ledgerOf(id)!, i = l.inv.find((x) => x.no === v.invoice)!;
  const k = Math.max(0, i.items.findIndex((x, j) => x.amount - i.payments.filter((p) => p.item === j).reduce((t, p) => t + p.usd, 0) - x.cancelled > 0.004));
  const p = pay(i, k, v.amount, 0, 9, idNumber(id));
  Object.assign(p, { date: v.date, method: v.method, note: v.note, ref: '' });
  return done(l, 'Payment recorded', () => { i.payments = i.payments.filter((x) => x !== p); });
}
export function editPayment(id: string, no: string, v: LedgerPaymentValue): Undo {
  const l = ledgerOf(id)!, p = findPayment(id, no)!;
  const prev = { amt: p.amt, usd: p.usd, date: p.date, method: p.method, note: p.note };
  Object.assign(p, { amt: v.amount, usd: v.amount, date: v.date, method: v.method, note: v.note });
  return done(l, undefined, () => { Object.assign(p, prev); });
}
export function removePayment(id: string, no: string): { message: string; undo: Undo } | undefined {
  const l = ledgerOf(id), p = findPayment(id, no);
  if (!l || !p || p.refunds.length) return undefined;
  const i = p.inv, at = i.payments.indexOf(p);
  if (at < 0) return undefined;
  i.payments.splice(at, 1);
  return { message: `Payment of ${ledgerMoney(p.amt)} removed from ${i.no}`, undo: done(l, undefined, () => { i.payments.splice(at, 0, p); }) };
}
export function voidInvoice(id: string, no: string, v: { reason: string; note: string }): Undo {
  const l = ledgerOf(id)!, i = l.inv.find((x) => x.no === no)!;
  i.void = { reason: v.reason, note: v.note, on: isoAdd(0), by: ADMIN };
  return done(l, 'Invoice voided', () => { delete i.void; });
}
export function restoreInvoice(id: string, no: string): Undo | undefined {
  const l = ledgerOf(id), i = l?.inv.find((x) => x.no === no);
  if (!l || !i?.void) return undefined;
  const v = i.void;
  delete i.void;
  return done(l, 'Invoice restored', () => { i.void = v; });
}
/** An invoice made with the tracker's "Create Invoice". */
export function createInvoice(id: string, total: number): Undo {
  created.set(id, { invoice: 'Unpaid', total: Math.round(total), paid: 0 });
  books.delete(id);
  const l = ledgerOf(id);
  if (l) l.updWhat = 'Invoice created';
  bump();
  return () => { created.delete(id); books.delete(id); bump(); };
}
export const createdInvoice = (id: string) => created.get(id);
/** After "Mark as exit" with an answer to the refund question. */
export function afterExit(id: string, choice: ExitRefundChoice) {
  const l = ledgerOf(id);
  if (!l) return;
  l.st = choice === 'none' ? 'none' : 'pending';
  bump();
  if (choice === 'now') window.setTimeout(() => openRefundNow?.(id), 700);
}
let openRefundNow: ((id: string) => void) | undefined;
export const onRefundNow = (f: ((id: string) => void) | undefined) => { openRefundNow = f; };
export { refunded, payLeft };

/** Prototype `window.REF.asGeneral(false)`: preview an admin who is not the general admin. */
if (typeof window !== 'undefined') (window as unknown as { REF: { asGeneral: (v: boolean) => void } }).REF = { asGeneral: (v) => { general = !!v; bump(); } };

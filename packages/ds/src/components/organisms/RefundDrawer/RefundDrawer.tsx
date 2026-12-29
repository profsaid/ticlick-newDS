import { useState, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { FileChip } from '@/components/molecules/FileChip';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import { DrawerDialog } from '@/components/organisms/DrawerDialog';
import { UaInput } from '@/components/organisms/AddPaymentDrawer/UaForm';
import {
  REFUND_METHODS, allPayments, invCancelled, invKept, invPaid, invRefunded, invStatus, isoAdd, itemDue, itemPaid, ledgerDate, ledgerMoney, payLeft, payState, refunded,
  type Invoice, type Payment,
} from '@/utils/ledger';
import { LedgerPill } from '@/utils/ledgerPill';

export interface RefundResult {
  /** The payments picked and how much of each is refunded. */
  refunds: Array<{ no: string; amount: number }>;
  /** Invoices whose due balance is cancelled. */
  cancel: string[];
  date: string;
  method: string;
  ref: string;
  file: string;
  note: string;
  /** Total refunded and total due cancelled, in $. */
  refundTotal: number;
  cancelTotal: number;
}

export interface RefundDrawerProps {
  /** Student's name. */
  name: string;
  program?: string;
  /** The student's invoices in this program. */
  invoices: Invoice[];
  /** Opened from one payment (Accounting › Payments): that payment alone, under its invoice, already picked. */
  only?: string;
  /** The signed-in admin may refund. Default `true`. */
  canRefund?: boolean;
  onConfirm?: (r: RefundResult) => void;
  onClose?: () => void;
  /** A receipt was rejected (too large / wrong type). */
  onError?: (message: string) => void;
  /** The receipt was removed; `undo` puts it back. */
  onFileRemoved?: (undo: () => void) => void;
  open?: boolean;
  motion?: 'auto' | 'none';
  inline?: boolean;
  inlineHeight?: number;
}

type Sel = Record<string, { mode: 'full' | 'custom'; v: string }>;

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-xl bg-primary-50 px-3 py-2.5 min-w-0"><div className="text-xs text-grey-600">{label}</div><div className="text-sm font-semibold text-grey-1000 truncate" title={value}>{value}</div></div>
);
const Spacer = () => <span className="w-[18px] shrink-0" aria-hidden="true" />;

/** Prototype "Refund" drawer (21–28 Dec): every invoice with its payments (paid and still due), full / custom amounts, "Cancel due balance" per invoice, the refund's date, method, reference, receipt and note. */
export function RefundDrawer({ name, program, invoices, only, canRefund = true, onConfirm, onClose, onError, onFileRemoved, open, motion, inline, inlineHeight }: RefundDrawerProps) {
  const all = allPayments(invoices);
  const one = only ? all.find((p) => p.no === only) : undefined;
  const [sel, setSel] = useState<Sel>(() => (one && payLeft(one) > 0 ? { [one.no]: { mode: 'full', v: '' } } : {}));
  const [cx, setCx] = useState<Record<string, boolean>>({});
  const [date, setDate] = useState(() => isoAdd(0));
  const [method, setMethod] = useState('');
  const [ref, setRef] = useState('');
  const [file, setFile] = useState('');
  const [note, setNote] = useState('');
  const [menu, setMenu] = useState<HTMLElement | null>(null);

  const shown: Invoice[] = one ? [{ ...one.inv, payments: [one], items: one.inv.items.map((x) => ({ ...x, amount: 0, cancelled: 0 })) }] : invoices;
  const P = allPayments(shown);
  const paid = P.reduce((s, p) => s + p.amt, 0);
  const back = P.reduce((s, p) => s + refunded(p), 0);
  const picked = (p: Payment) => { const s = sel[p.no]; return s ? (s.mode === 'full' ? payLeft(p) : Math.min(payLeft(p), +s.v || 0)) : 0; };
  const selRefund = (i: Invoice) => i.payments.reduce((t, p) => t + picked(p), 0);
  const dueAfter = (i: Invoice) => (i.void ? 0 : Math.max(0, +(i.amount - (invKept(i) - selRefund(i)) - invCancelled(i)).toFixed(2)));
  const cancelTotal = Object.keys(cx).reduce((t, no) => { const i = invoices.find((x) => x.no === no); return t + (i ? dueAfter(i) : 0); }, 0);
  const selTotal = all.reduce((t, p) => { const s = sel[p.no]; return t + (s ? (s.mode === 'full' ? payLeft(p) : +s.v || 0) : 0); }, 0);
  const invalid = (() => {
    const ps = all.filter((p) => sel[p.no]);
    if (!ps.length && !(cancelTotal > 0)) return 'Choose a payment to refund or a due balance to cancel';
    for (const p of ps) {
      const s = sel[p.no];
      if (s.mode !== 'custom') continue;
      const v = +s.v;
      if (!v || v <= 0) return `Enter the amount for ${p.no}`;
      if (v > payLeft(p) + 0.004) return `${p.no}: up to ${ledgerMoney(payLeft(p), p.cur)}`;
    }
    if (ps.length) { if (!date) return 'Pick the refund date'; if (!method) return 'Pick the refund method'; }
    return '';
  })();
  const hasDue = !one && shown.some((i) => dueAfterNone(i) > 0);
  const off = !canRefund || (!all.length && !hasDue) || !!invalid;
  const label = selTotal > 0 && cancelTotal > 0 ? 'Refund and confirm' : selTotal > 0 ? `Refund ${ledgerMoney(selTotal)}` : cancelTotal > 0 ? `Cancel ${ledgerMoney(cancelTotal)} due` : 'Refund';

  const confirm = () => {
    if (off) return;
    const refunds = all.filter((p) => sel[p.no]).map((p) => ({ no: p.no, amount: sel[p.no].mode === 'full' ? payLeft(p) : +(+sel[p.no].v).toFixed(2) })).filter((x) => x.amount > 0);
    onConfirm?.({ refunds, cancel: Object.keys(cx), date, method, ref, file, note, refundTotal: selTotal, cancelTotal });
  };
  const pick = (no: string, on: boolean) => setSel((s) => { const n = { ...s }; if (on) n[no] = { mode: 'full', v: '' }; else delete n[no]; return n; });
  const toggleCx = (no: string) => setCx((c) => { const n = { ...c }; if (n[no]) delete n[no]; else n[no] = true; return n; });

  const payRow = (p: Payment) => {
    const s = sel[p.no], lf = payLeft(p), dis = !canRefund || lf <= 0;
    const over = !!s && +s.v > lf + 0.004;
    const item = p.inv.items[p.item];
    return (
      <div key={p.no} className={clsx('rounded-xl border p-3', s ? 'border-primary-1000 bg-primary-50/60' : 'border-primary-100 bg-white')}>
        <label className={clsx('flex items-start gap-3', dis ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer')}>
          <input type="checkbox" className="ck mt-0.5" checked={!!s} disabled={dis} aria-label={`Refund ${p.no}`} onChange={(e) => pick(p.no, e.target.checked)} />
          <span className="flex-1 min-w-0">
            <span className="flex items-center gap-2"><span className="text-sm font-medium text-grey-1000">{p.no}</span><LedgerPill status={payState(p) || 'Paid'} /></span>
            <span className="block text-xs text-grey-600 mt-0.5">{item ? `${item.name} · ` : ''}Paid {ledgerDate(p.date)} · {p.method}{p.ref ? ` · ${p.ref}` : ''}</span>
          </span>
          <span className="text-right shrink-0">
            <span className="block text-sm font-semibold text-grey-1000 tnum">{ledgerMoney(p.amt, p.cur)}</span>
            {p.refunds.length ? <span className="block text-xs text-grey-600">Kept {ledgerMoney(lf, p.cur)}</span> : null}
          </span>
        </label>
        {p.refunds.map((x) => (
          <div key={x.no} className="flex items-center gap-2 text-xs text-grey-600 mt-2 pl-[30px]">
            <Icon name="vx:rotate-left" size={14} color="var(--c-grey-600)" /><span className="flex-1 min-w-0 truncate">{x.no} · {ledgerDate(x.date)} · {x.method} · {x.by}</span><span className="tnum">−{ledgerMoney(x.amt, p.cur)}</span>
          </div>
        ))}
        {s ? (
          <div className="mt-3 pl-[30px] flex flex-col gap-2">
            <div className="grid grid-cols-2 w-full h-10 p-1 rounded-xl bg-white border border-primary-200 gap-1" role="radiogroup" aria-label="Amount">
              {(['full', 'custom'] as const).map((m) => (
                <button key={m} type="button" role="radio" aria-checked={s.mode === m} className={clsx('h-full min-w-0 px-3 rounded-lg text-sm font-medium truncate', s.mode === m ? 'bg-primary-100 text-primary-1000' : 'text-grey-700 hover:text-primary-1000')}
                  onClick={(e) => { setSel((x) => ({ ...x, [p.no]: { ...x[p.no], mode: m } })); if (m === 'custom') { const box = e.currentTarget.parentElement?.parentElement; window.setTimeout(() => box?.querySelector('input')?.focus(), 0); } }}>
                  {m === 'full' ? `Full ${ledgerMoney(lf, p.cur)}` : 'Custom amount'}
                </button>
              ))}
            </div>
            {s.mode === 'custom' ? (
              <div className="flex flex-col gap-1">
                <div className={clsx('h-10 w-full rounded-xl focus-within:ring-2 focus-within:ring-primary-200 border bg-white flex items-center px-3 gap-1', over ? 'border-red-600' : 'border-primary-200')}>
                  <span className="text-sm text-grey-600">$</span>
                  <input inputMode="decimal" className="flex-1 min-w-0 h-full !outline-none !shadow-none !ring-0 !border-0 !p-0 text-sm bg-transparent" placeholder={`e.g. ${Math.round(lf / 2)}`} value={s.v} aria-label={`Refund amount for ${p.no}`}
                    onChange={(e) => { const v = e.target.value.replace(/[^\d.]/g, ''); setSel((x) => ({ ...x, [p.no]: { ...x[p.no], v } })); }} />
                </div>
                <span className={clsx('text-xs text-red-600', !over && 'hidden')} role="alert">Up to {ledgerMoney(lf, p.cur)}</span>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    );
  };
  const dueRow = (i: Invoice, k: number) => {
    const x = i.items[k], on = !!cx[i.no] || (i.cx > 0 && dueAfterNone(i) <= 0), d = itemDue(i, k), pd = itemPaid(i, k), od = x.due < isoAdd(0);
    const st = on ? 'line-through text-grey-500' : 'text-grey-1000';
    return (
      <div className={clsx('rounded-xl border border-dashed border-primary-200 p-3', on ? 'bg-grey-50' : 'bg-white')}>
        <div className="flex items-start gap-3">
          <Spacer />
          <span className="flex-1 min-w-0">
            <span className="flex items-center gap-2"><span className={clsx('text-sm font-medium', st)}>{x.name === 'Deposit' ? 'Student Decision' /* prototype 24 Dec renames any text that is exactly the SA stage "Deposit", this one included */ : x.name}</span><LedgerPill status={cx[i.no] ? 'Will be cancelled' : on ? 'Cancelled' : od ? 'Overdue' : 'Due'} /></span>
            <span className={clsx('block text-xs text-grey-600 mt-0.5', on && 'line-through')}>Due {ledgerDate(x.due)}{pd > 0 ? ` · ${ledgerMoney(pd)} of ${ledgerMoney(x.amount)} paid` : ''}</span>
          </span>
          <span className={clsx('text-sm font-semibold tnum shrink-0', st)}>{ledgerMoney(d)}</span>
        </div>
      </div>
    );
  };
  const afterRow = (i: Invoice) => {
    if (i.void) return null;
    const sr = selRefund(i), k = +(invKept(i) - sr).toFixed(2), d = Math.max(0, +(i.amount - k - invCancelled(i)).toFixed(2)), on = !!cx[i.no];
    if (!sr && d <= 0) return null;
    return (
      <div className={clsx('mt-3 rounded-xl px-3 py-2.5', on ? 'bg-red-50/60 border border-red-200' : 'bg-grey-50 border border-primary-100')} data-rfafter={i.no}>
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-xs text-grey-600 flex-1 min-w-0">{sr ? 'After refund' : 'Now'}: <b className="font-medium text-grey-1000">Kept {ledgerMoney(k)}</b> · <span className={on ? 'line-through' : undefined}>Balance due <b className={clsx('font-medium', on ? 'text-grey-500' : 'text-grey-1000')}>{ledgerMoney(d)}</b></span>{on ? <> <LedgerPill status="Will be cancelled" /></> : null}</span>
          {canRefund && d > 0 ? (on
            ? <button type="button" className="h-8 inline-flex items-center gap-1.5 text-sm font-medium text-primary-1000 hover:underline" onClick={() => toggleCx(i.no)}><Icon name="vx:rotate-left" size={14} color="var(--c-primary-1000)" />Undo</button>
            : <button type="button" className="h-8 px-3 rounded-lg border border-red-200 bg-white inline-flex items-center gap-1.5 text-sm font-medium text-red-600 hover:bg-red-50" aria-label={`Cancel due balance ${ledgerMoney(d)} on ${i.no}`} onClick={() => toggleCx(i.no)}><Icon name="v:x" size={14} color="var(--c-red-600)" strokeWidth={2} />Cancel due balance</button>
          ) : null}
        </div>
      </div>
    );
  };
  const invCard = (i: Invoice): ReactNode => (i.void ? (
    <div key={i.no} className="rounded-2xl border border-grey-200 bg-grey-50 p-3">
      <div className="flex items-center gap-2"><span className="text-sm font-semibold text-grey-500 line-through">{i.no}</span><span className="text-sm text-grey-500 truncate flex-1 min-w-0">{i.title ? `· ${i.title}` : ''}</span><LedgerPill status="Voided" /></div>
      <div className="text-xs text-grey-500 mt-1"><span className="line-through">{ledgerMoney(i.amount)}</span> · {i.void.reason} · {ledgerDate(i.void.on)}</div>
    </div>
  ) : (
    <div key={i.no} className="rounded-2xl border border-primary-200 p-3">
      <div className="flex items-center gap-2"><span className="text-sm font-semibold text-grey-1000">{i.no}</span><span className="text-sm text-grey-700 truncate flex-1 min-w-0">{i.title ? `· ${i.title}` : ''}</span><LedgerPill status={invStatus(one ? one.inv : i)} /></div>
      {one ? null : <div className="text-xs text-grey-600 mt-1">Invoice {ledgerMoney(i.amount)} · Paid {ledgerMoney(invPaid(i))}{invRefunded(i) > 0 ? ` · Refunded ${ledgerMoney(invRefunded(i))} · Kept ${ledgerMoney(invKept(i))}` : ''}{invCancelled(i) ? ` · ${ledgerMoney(invCancelled(i))} cancelled` : ''}</div>}
      <div className="flex flex-col gap-2 mt-3">
        {one ? payRow(one) : i.items.map((x, k) => (
          <div key={k} className="contents">
            {i.payments.filter((p) => p.item === k).map(payRow)}
            {itemDue(i, k) > 0 ? dueRow(i, k) : null}
            {x.cancelled > 0 ? (
              <div className="rounded-xl border border-primary-100 bg-grey-50 px-3 py-2.5 flex items-center gap-3"><Spacer /><span className="flex-1 min-w-0 text-sm text-grey-500 line-through truncate">{x.name} · Due {ledgerDate(x.due)}</span><span className="text-xs text-grey-600 shrink-0">{ledgerMoney(x.cancelled)} cancelled</span></div>
            ) : null}
          </div>
        ))}
      </div>
      {one ? null : afterRow(i)}
    </div>
  ));

  return (
    <>
      <DrawerDialog title="Refund" open={open} motion={motion} inline={inline} inlineHeight={inlineHeight} onClose={onClose}
        actions={[{ label, variant: 'primary', onClick: confirm, disabled: off, className: off ? '!bg-primary-1000 !text-white !opacity-50 !cursor-not-allowed pointer-events-none' : undefined }]}>
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3"><div className="min-w-0"><div className="text-base font-semibold text-grey-1000 truncate">{name}</div><div className="text-xs text-grey-600 truncate">{program}</div></div></div>
          <div className="grid grid-cols-3 gap-2 mt-3">
            <Stat label="Paid" value={ledgerMoney(paid > 0.004 ? paid : 0)} />
            <Stat label="Refunded" value={ledgerMoney(back > 0.004 ? back : 0)} />
            <Stat label="Kept" value={ledgerMoney(paid - back > 0.004 ? paid - back : 0)} />
          </div>
          <div className="text-sm font-medium text-grey-1000">{one ? 'Payment to refund' : hasDue ? 'Choose payments to refund or due balances to cancel' : 'Choose the payments to refund'}</div>
          {P.length || hasDue ? null : <div className="rounded-2xl border border-dashed border-primary-200 py-10 text-center"><div className="font-semibold text-grey-1000">No payments to refund</div><div className="text-sm text-grey-600 mt-1">Nothing has been paid for this program yet.</div></div>}
          {shown.map(invCard)}
          {P.length || hasDue ? (
            <>
              <div className="h-px bg-primary-200" />
              <div className="flex flex-col gap-4">
                {Object.keys(sel).length ? (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <label className="block text-sm font-medium text-grey-1000">Refund date <span className="text-red-600">*</span><UaInput type="date" className="mt-1.5" value={date} onChange={(e) => setDate(e.target.value)} /></label>
                      <div>
                        <div className="text-sm font-medium text-grey-1000 mb-1.5">Refund method <span className="text-red-600">*</span></div>
                        <button type="button" className="h-11 w-full rounded-xl border border-primary-200 bg-white px-3 flex items-center justify-between gap-2 text-sm text-left" aria-haspopup="menu" aria-expanded={!!menu} onClick={(e) => setMenu(menu ? null : e.currentTarget)}>
                          <span className={clsx('truncate', method ? 'text-grey-1000' : 'text-grey-500')}>{method || 'Select a method'}</span><Icon name="v:chevD" size={16} />
                        </button>
                      </div>
                    </div>
                    <label className="block text-sm font-medium text-grey-1000">Reference <span className="font-normal text-grey-600">(optional)</span><input className="inp mt-1.5" value={ref} placeholder="e.g. TRX-48120" onChange={(e) => setRef(e.target.value)} /></label>
                    <div>
                      <div className="text-sm font-medium text-grey-1000 mb-1.5">Receipt <span className="font-normal text-grey-600">(optional)</span></div>
                      <FileChip name={file} hint="JPG, PNG, PDF · Max 5 MB" accept=".jpg,.jpeg,.png,.pdf" label="Upload receipt"
                        onFile={(f) => { if (f.size > 5242880) onError?.('The file is larger than 5 MB'); else if (!/\.(jpe?g|png|pdf)$/i.test(f.name)) onError?.('Receipt accepts JPG, PNG or PDF'); else setFile(f.name); }}
                        onRemove={() => { const v = file; setFile(''); onFileRemoved?.(() => setFile(v)); }} />
                    </div>
                  </>
                ) : null}
                <label className="block text-sm font-medium text-grey-1000">Note <span className="font-normal text-grey-600">(optional)</span><textarea rows={2} className="inp mt-1.5 !h-auto py-2.5 resize-none" placeholder="Anything the team should know" value={note} onChange={(e) => setNote(e.target.value)} /></label>
                <p className={clsx('text-xs text-grey-600 flex items-center gap-1.5', !invalid && 'hidden')} aria-live="polite"><Icon name="v:info" size={14} color="var(--c-grey-600)" /><span>{invalid}</span></p>
              </div>
            </>
          ) : null}
        </div>
      </DrawerDialog>
      {menu ? <DropdownMenu anchor={menu} open items={REFUND_METHODS} current={method} fit search={false} onClose={() => setMenu(null)} onPick={(v) => { setMenu(null); setMethod(v); }} /> : null}
    </>
  );
}

/** What is left to pay on an invoice before anything picked in the drawer. */
function dueAfterNone(i: Invoice) { return i.void ? 0 : Math.max(0, +(i.amount - invKept(i) - invCancelled(i)).toFixed(2)); }

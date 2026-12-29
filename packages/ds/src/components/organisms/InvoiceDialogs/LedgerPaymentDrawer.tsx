import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/atoms/Icon';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import { DrawerDialog } from '@/components/organisms/DrawerDialog';
import { UaGrid, UaInput, UaNote, UaOptions } from '@/components/organisms/AddPaymentDrawer/UaForm';
import { invDue, invKept, isoAdd, ledgerMoney, type Invoice, type Payment } from '@/utils/ledger';
import { AttachField } from './AttachField';

const METHODS = ['Bank transfer', 'Card', 'Cash', 'Other'];

export interface LedgerPaymentValue { invoice: string; amount: number; date: string; method: string; note: string }

export interface LedgerPaymentDrawerProps {
  /** Student's name. */
  name: string;
  /** Invoices a payment can go to (for Add payment: those with something left to pay). */
  invoices: Invoice[];
  /** Invoice picked on open. */
  invoice?: string;
  /** Edit this payment instead of adding one. */
  payment?: Payment;
  onSave?: (v: LedgerPaymentValue) => void;
  onClose?: () => void;
  open?: boolean;
  motion?: 'auto' | 'none';
  inline?: boolean;
  inlineHeight?: number;
}

const Label = ({ children, required }: { children: string; required?: boolean }) => <span>{children}{required ? <> <span className="text-red-600" aria-hidden="true">*</span></> : null}</span>;
const field = 'flex flex-col gap-1.5 text-sm font-medium text-grey-900';

/** Prototype `ledAddPay` / "Edit payment" (28 Dec): the payment drawer of the invoice ledger. */
export function LedgerPaymentDrawer({ name, invoices, invoice, payment, onSave, onClose, open, motion, inline, inlineHeight }: LedgerPaymentDrawerProps) {
  const edit = !!payment;
  const [sel, setSel] = useState(() => (invoice && invoices.some((i) => i.no === invoice) ? invoice : invoices[0]?.no));
  const inv = edit ? payment!.inv : invoices.find((i) => i.no === sel) ?? invoices[0];
  const left = invDue(inv);
  const [amount, setAmount] = useState(() => String(edit ? payment!.amt : left));
  const [date, setDate] = useState(() => (edit ? payment!.date || isoAdd(0) : isoAdd(0)));
  const methods = edit && !METHODS.includes(payment!.method) ? [payment!.method, ...METHODS] : METHODS;
  const [method, setMethod] = useState(() => (edit ? payment!.method || 'Bank transfer' : 'Bank transfer'));
  const [note, setNote] = useState(() => (edit ? payment!.note || '' : ''));
  const [error, setError] = useState('');
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!inline) root.current?.querySelector<HTMLElement>('input,button')?.focus({ preventScroll: true }); }, [inline]);

  const label = (i: Invoice) => `${i.no}${i.title ? ` · ${i.title}` : ''} · ${ledgerMoney(invDue(i))} left of ${ledgerMoney(i.amount)}`;
  const save = () => {
    const a = +amount;
    if (!(a > 0)) return setError('Enter an amount above $0');
    if (edit) { const max = left + payment!.usd; if (a > max + 0.001) return setError(`The amount is more than the ${ledgerMoney(max)} this invoice allows`); }
    else if (a > left + 0.001) return setError(`The amount is more than the ${ledgerMoney(left)} remaining`);
    onSave?.({ invoice: inv.no, amount: a, date: date || (edit ? payment!.date : isoAdd(0)), method, note: edit ? note.trim() : note });
  };

  return (
    <>
      <DrawerDialog title={edit ? 'Edit payment' : 'Add payment'} autoFocus={false} open={open} motion={motion} inline={inline} inlineHeight={inlineHeight} onClose={onClose}
        actions={[{ label: 'Cancel', onClick: onClose }, { label: edit ? 'Save changes' : 'Save payment', variant: 'primary', onClick: save }]}>
        <div ref={root} className="flex flex-col gap-4">
          <UaNote>
            {edit ? `${inv.no}${inv.title ? ` · ${inv.title}` : ''} · ${ledgerMoney(inv.amount)} · ${name}`
              : <>{name} · {inv.no} · paid {ledgerMoney(invKept(inv))} of {ledgerMoney(inv.amount)} · <b>{ledgerMoney(left)} remaining</b></>}
          </UaNote>
          {!edit && invoices.length > 1 ? (
            <div className={field}><Label required>Invoice</Label>
              <button type="button" className="w-full h-11 px-3 rounded-xl border border-primary-200 bg-white text-left text-sm text-grey-1000 inline-flex items-center justify-between gap-2" aria-haspopup="listbox" onClick={(e) => { e.stopPropagation(); setMenu(menu ? null : e.currentTarget); }}>
                <span className="truncate">{label(inv)}</span><Icon name="v:chevD" size={16} color="var(--c-grey-800)" />
              </button>
            </div>
          ) : null}
          <UaGrid>
            <label className={field}><Label required>Amount ($)</Label><UaInput key={inv.no} type="number" min={1} step={1} value={amount} aria-required="true" aria-invalid={!edit && error ? true : undefined} onChange={(e) => setAmount(e.target.value)} /></label>
            <label className={field}><Label>Paid on</Label><UaInput type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          </UaGrid>
          {error ? <div className="text-xs text-red-600 -mt-2" role="alert">{error}</div> : null}
          <div className={field}><Label>Method</Label><UaOptions values={methods} value={method} onPick={setMethod} /></div>
          {edit ? null : <div className={field}><Label>Receipt (optional)</Label><AttachField label="Attach receipt" /></div>}
          <label className={field}><Label>Note (optional)</Label>
            {edit ? <textarea className="inp w-full" rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
              : <textarea className="w-full rounded-xl border border-primary-200 px-3 py-2 text-sm font-normal" rows={2} value={note} placeholder="e.g. second installment" onChange={(e) => setNote(e.target.value)} />}
          </label>
        </div>
      </DrawerDialog>
      {menu ? <DropdownMenu anchor={menu} open items={invoices.map(label)} current={label(inv)} fit onClose={() => setMenu(null)}
        onPick={(v) => { setMenu(null); const f = invoices.find((x) => label(x) === v); if (f && f.no !== inv.no) { setSel(f.no); setAmount(String(invDue(f))); setError(''); } }} /> : null}
    </>
  );
}

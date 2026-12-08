import { useState } from 'react';
import { Textarea } from '@/components/atoms/Textarea';
import { DrawerDialog } from '@/components/organisms/DrawerDialog';
import { UaField, UaGrid, UaInput, UaNote, UaOptions } from './UaForm';

export const PAYMENT_METHODS = ['Bank transfer', 'Card', 'Cash', 'Other'];

export interface PaymentValues {
  amount: string;
  /** `yyyy-mm-dd`. */
  paidOn: string;
  method: string;
  note: string;
}

export interface AddPaymentDrawerProps {
  /** Participant's full name. */
  name: string;
  /** Invoice total in $. */
  total: number;
  /** Already paid in $. */
  paid: number;
  /** Values at the start. Default: amount = what is left, today, Bank transfer, no note. */
  values?: Partial<PaymentValues>;
  /** Today as `yyyy-mm-dd` (the default "Paid on"). */
  today?: string;
  /** Error under the amount ("Enter an amount above $0" / "The amount is more than the $… remaining"). */
  error?: string;
  /** Save payment pressed with a valid amount (> 0 and ≤ what is left). */
  onSave?: (v: PaymentValues & { amountNumber: number }) => void;
  /** Cancel, close (x), Esc, backdrop. */
  onClose?: () => void;
  open?: boolean;
  motion?: 'auto' | 'none';
  inline?: boolean;
  inlineHeight?: number;
}

const usd = (n: number) => `$${n.toLocaleString('en-US')}`;

/** Prototype `payDlg(r)` (6 Dec) — "Add payment" drawer: a summary line (paid of total, remaining), amount ≤ remaining, paid-on date, method chips, optional note. Built on `DrawerDialog`. */
export function AddPaymentDrawer({ name, total, paid, values, today = '', error = '', onSave, onClose, open, motion, inline, inlineHeight }: AddPaymentDrawerProps) {
  const left = total - paid;
  const [v, setV] = useState<PaymentValues>({ amount: String(left || ''), paidOn: today, method: 'Bank transfer', note: '', ...values });
  const [err, setErr] = useState(error);
  const save = () => {
    const a = +v.amount;
    if (!(a > 0)) { setErr('Enter an amount above $0'); return; }
    if (a > left) { setErr(`The amount is more than the ${usd(left)} remaining`); return; }
    onSave?.({ ...v, amountNumber: a });
  };
  return (
    <DrawerDialog
      title="Add payment"
      open={open}
      motion={motion}
      inline={inline}
      inlineHeight={inlineHeight}
      onClose={onClose}
      actions={[{ label: 'Cancel', onClick: onClose }, { label: 'Save payment', variant: 'primary', onClick: save }]}
    >
      <div className="flex flex-col gap-4">
        <UaNote>{name} · paid {usd(paid)} of {usd(total)} · <b>{usd(left)} remaining</b></UaNote>
        <UaGrid>
          <UaField label={<span>Amount ($) <span className="text-red-600" aria-hidden="true">*</span></span>}>
            <UaInput type="number" value={v.amount} min={1} max={left} step={1} aria-required="true" aria-invalid={err ? true : undefined} onChange={(e) => { setV({ ...v, amount: e.target.value }); setErr(''); }} />
          </UaField>
          <UaField label={<span>Paid on</span>}>
            <UaInput type="date" value={v.paidOn} onChange={(e) => setV({ ...v, paidOn: e.target.value })} />
          </UaField>
        </UaGrid>
        {err ? <div className="text-xs text-red-600 -mt-2" role="alert">{err}</div> : null}
        <UaField label={<span>Method</span>}><UaOptions values={PAYMENT_METHODS} value={v.method} onPick={(m) => setV({ ...v, method: m })} /></UaField>
        <UaField label={<span>Note (optional)</span>}>
          <Textarea rows={2} value={v.note} placeholder="e.g. second installment" onChange={(e) => setV({ ...v, note: e.target.value })} />
        </UaField>
      </div>
    </DrawerDialog>
  );
}

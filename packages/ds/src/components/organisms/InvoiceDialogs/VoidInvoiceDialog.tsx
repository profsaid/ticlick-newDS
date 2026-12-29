import { useRef, useState } from 'react';
import { Modal } from '@/components/molecules/Modal';
import { UaNote, UaOptions } from '@/components/organisms/AddPaymentDrawer/UaForm';
import { VOID_REASONS, ledgerDate, ledgerMoney, type Invoice } from '@/utils/ledger';

export interface VoidInvoiceDialogProps {
  /** Student's name. */
  name: string;
  invoice: Invoice;
  onVoid?: (v: { reason: string; note: string }) => void;
  onClose?: () => void;
  open?: boolean;
  inline?: boolean;
  inlineHeight?: number;
}

const field = 'flex flex-col gap-1.5 text-sm font-medium text-grey-900';
const Req = () => <> <span className="text-red-600" aria-hidden="true">*</span></>;

/** Prototype "Void invoice?" (28 Dec): a reason (chips, or your own), an optional note; the invoice stays in the record as Voided. */
export function VoidInvoiceDialog({ name, invoice, onVoid, onClose, open, inline, inlineHeight }: VoidInvoiceDialogProps) {
  const [reason, setReason] = useState(VOID_REASONS[0]);
  const [other, setOther] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const save = () => {
    if (reason === 'Other' && !other.trim()) return setError('Write the reason');
    onVoid?.({ reason: reason === 'Other' ? other.trim() : reason, note: note.trim() });
  };
  return (
    <Modal title="Void invoice?" open={open} inline={inline} inlineHeight={inlineHeight} onClose={onClose}
      actions={[{ label: 'Cancel', onClick: onClose }, { label: 'Void invoice', variant: 'danger', onClick: save, saves: false /* prototype: the side profile comes back to show the log */ }]}>
      <div className="flex flex-col gap-4">
        <UaNote>{invoice.no}{invoice.title ? ` · ${invoice.title}` : ''} · {ledgerMoney(invoice.amount)} · due {ledgerDate(invoice.due)} · {name}</UaNote>
        <div className={field}><span>Reason<Req /></span>
          <UaOptions values={VOID_REASONS} value={reason} onPick={(v) => { setReason(v); if (v === 'Other') window.setTimeout(() => input.current?.focus(), 0); }} />
        </div>
        <div className={reason === 'Other' ? undefined : 'hidden'}>
          <label className={field}><span>Other reason<Req /></span><input ref={input} className="inp w-full" maxLength={120} value={other} placeholder="Why this invoice won't be paid" onChange={(e) => setOther(e.target.value)} /></label>
          {error ? <p className="text-xs text-red-600 mt-1" role="alert">{error}</p> : null}
        </div>
        <label className={field}><span>Note (optional)</span><textarea className="inp w-full" maxLength={500} value={note} placeholder="Anything the team should know" onChange={(e) => setNote(e.target.value)} /></label>
        <p className="text-sm text-grey-600">The invoice stays in the record as Voided and no longer counts as due. You can restore it later.</p>
      </div>
    </Modal>
  );
}

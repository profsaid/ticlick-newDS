import { useEffect, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { Modal } from '@/components/molecules/Modal';
import { StatusAnimIcon, playStatusSound, reducedMotion } from '@/components/molecules/ParticipantStatusTag/shared';

export interface InvoicesDoneDialogProps {
  name: string;
  program?: string;
  paid: number;
  voided: number;
  onStay?: () => void;
  onComplete?: () => void;
  open?: boolean;
  inline?: boolean;
  inlineHeight?: number;
}

/** Prototype `askDone` (28 Dec): every invoice is paid or voided, ask to move the student to Completed. */
export function InvoicesDoneDialog({ name, program, paid, voided, onStay, onComplete, open = true, inline, inlineHeight }: InvoicesDoneDialogProps) {
  /* prototype 17 Dec popup icons: a "move" popup shows the animated arrow; on confirm it pops, then the popup closes */
  const [busy, setBusy] = useState(false);
  const timer = useRef(0);
  useEffect(() => { if (open && !inline) playStatusSound('open'); return () => window.clearTimeout(timer.current); }, [open, inline]);
  const confirm = () => {
    if (busy) return;
    setBusy(true);
    playStatusSound('complete');
    timer.current = window.setTimeout(() => onComplete?.(), reducedMotion() ? 60 : 560);
  };
  return (
    <Modal title={`Move ${name} to Completed?`} open={open} inline={inline} inlineHeight={inlineHeight} onClose={onStay}
      actions={[{ label: 'Stay', onClick: onStay, disabled: busy, saves: false /* the side profile comes back */ }, { label: 'Move to Completed', variant: 'primary', onClick: confirm, disabled: busy, saves: false }]}>
      <div className={clsx('pst-mi is-m', busy && 'done')} aria-hidden="true"><StatusAnimIcon kind="m" /></div>
      <div className="flex flex-col gap-3">
        <p className="text-grey-700">Every invoice for <b className="font-medium">{program || 'this program'}</b> is now paid or voided.</p>
        <div className="flex flex-wrap gap-2">
          {paid ? <span className="pill !h-7 bg-green-100 text-green-700">{paid} paid</span> : null}
          {voided ? <span className="pill !h-7 bg-grey-100 text-grey-700">{voided} voided</span> : null}
        </div>
      </div>
    </Modal>
  );
}

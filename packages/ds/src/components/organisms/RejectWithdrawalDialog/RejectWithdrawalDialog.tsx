import { useEffect, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Modal } from '@/components/molecules/Modal';
import { reducedMotion, type WithdrawalRequest } from '@/components/molecules/ParticipantStatusTag/shared';

export interface RejectWithdrawalDialogProps {
  /** Participant name. */
  name: string;
  /** Program name. */
  program?: string;
  /** The request being rejected: its date and the student's words are shown above the Reason box. */
  request?: WithdrawalRequest | null;
  /** Called with the typed reason (trimmed, never empty). */
  onConfirm?: (why: string) => void;
  /** Cancel, close (x), Esc and backdrop. */
  onCancel?: () => void;
  open?: boolean;
  /** Backdrop as a block in the page (stories / docs). */
  inline?: boolean;
  inlineHeight?: number;
}

/**
 * Prototype 13 Dec (f) `pstDo('wReject')`: "Reject withdrawal request" — name · program, the request from the Student Portal,
 * and a required "Reason" box. An empty Reason shows "Enter a reason." under the box and keeps the dialog open.
 */
export function RejectWithdrawalDialog({ name, program, request, onConfirm, onCancel, open = true, inline, inlineHeight }: RejectWithdrawalDialogProps) {
  const [why, setWhy] = useState('');
  const [err, setErr] = useState(false);
  const [shown, setShown] = useState(false);
  const box = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (!open || inline) return undefined;
    const t = window.setTimeout(() => box.current?.focus(), reducedMotion() ? 0 : 120);
    return () => window.clearTimeout(t);
  }, [open, inline]);
  useEffect(() => {
    setShown(false);
    if (!err) return undefined;
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, [err]);
  const confirm = () => {
    const t = why.trim();
    if (!t) { setErr(true); box.current?.focus(); return; }
    onConfirm?.(t);
  };
  return (
    <Modal title="Reject withdrawal request" open={open} inline={inline} inlineHeight={inlineHeight} autoFocus={false} onClose={onCancel}
      actions={[{ label: 'Cancel', onClick: onCancel }, { label: 'Reject request', variant: 'primary', onClick: confirm }]}>
      <p className="text-grey-700">{name} · {program || 'this program'}</p>
      {request ? <>
        <p className="text-sm text-grey-600 mt-2">Request from the Student Portal · {request.at}</p>
        <p className="text-sm text-grey-800 mt-1">“{request.why}”</p>
      </> : null}
      <label className="block mt-4 text-sm font-medium text-grey-800">
        Reason <span className="text-red-600" aria-hidden="true">*</span>
        <textarea ref={box} data-wrj rows={3} dir="auto" required aria-required="true" className={clsx('ex-in ex-ta mt-1.5', err && 'err')} placeholder="Why is the request rejected?" value={why}
          onChange={(e) => { setWhy(e.target.value); if (e.target.value.trim()) setErr(false); }} />
      </label>
      <p className={clsx('ex-err', err && shown && 'show')} data-for="wrj" role="alert">{err ? <><Icon name="v:info" size={14} color="var(--c-red-600)" /><span>Enter a reason.</span></> : null}</p>
    </Modal>
  );
}

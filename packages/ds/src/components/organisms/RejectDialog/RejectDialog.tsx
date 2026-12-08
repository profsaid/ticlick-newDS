import { useState } from 'react';
import { Checkbox } from '@/components/atoms/Checkbox';
import { Textarea } from '@/components/atoms/Textarea';
import { Modal } from '@/components/molecules/Modal';
import { APPLICATION_REJECT_REASONS } from './reasons';

export interface RejectDialogProps {
  /** Full name of the student, e.g. "Omar Khaled". */
  name: string;
  /** Number of school applications that close ("All 3 school applications will close."). */
  applications: number;
  /** Reasons offered as chips. Default: the prototype's five (`SA_REJ`). */
  reasons?: string[];
  /** Chosen reason at the start. */
  reason?: string;
  /** Note at the start. */
  note?: string;
  /** "Notify … by email and in the portal" ticked. Default `true`. */
  notify?: boolean;
  /** Show "Pick a reason." (Reject pressed without a reason, or "Other" without a note). */
  error?: boolean;
  /** Reject pressed with a reason (and a note when the reason is "Other"). */
  onReject?: (r: { reason: string; note: string; notify: boolean }) => void;
  /** Cancel, close (x), Esc, backdrop. */
  onClose?: () => void;
  open?: boolean;
  inline?: boolean;
  inlineHeight?: number;
}

/** Prototype `saRejectDlg(r)` — "Reject <name>'s application?" (Study Abroad): red notice, one reason chip (radio), note (required for "Other"), notify. Focus starts on Cancel. */
export function RejectDialog({
  name, applications, reasons = APPLICATION_REJECT_REASONS, reason: r0 = '', note: n0 = '', notify: nf0 = true, error: e0 = false, onReject, onClose, open, inline, inlineHeight,
}: RejectDialogProps) {
  const [why, setWhy] = useState(r0);
  const [note, setNote] = useState(n0);
  const [notify, setNotify] = useState(nf0);
  const [err, setErr] = useState(e0);
  const first = name.split(' ')[0];
  const submit = () => {
    const t = note.trim();
    if (!why || (why === 'Other' && !t)) { setErr(true); return; }
    onReject?.({ reason: why, note: t, notify });
  };
  return (
    <Modal
      title={`Reject ${name}'s application?`}
      wide
      focusIndex={0}
      open={open}
      inline={inline}
      inlineHeight={inlineHeight}
      onClose={onClose}
      actions={[{ label: 'Cancel', onClick: onClose }, { label: 'Reject application', variant: 'danger', onClick: submit }]}
    >
      <div className="flex flex-col gap-4">
        <div className="rounded-xl bg-red-50 px-3 py-2.5 text-sm text-red-700">All {applications} school application{applications === 1 ? '' : 's'} will close.</div>
        <div>
          <div className="text-sm font-medium text-grey-900 mb-2">Reason <span className="text-red-600">*</span></div>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Reason">
            {reasons.map((x) => (
              <button
                key={x}
                type="button"
                role="radio"
                aria-checked={why === x}
                className={`h-9 px-3 rounded-xl border text-sm ${why === x ? 'border-primary-1000 bg-primary-100 text-primary-1000 font-medium' : 'border-primary-200 bg-white text-grey-800 hover:bg-primary-50'}`}
                onClick={() => setWhy(x)}
              >{x}</button>
            ))}
          </div>
          {err ? <div className="text-xs text-red-600 mt-1.5" role="alert">Pick a reason.</div> : null}
        </div>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-grey-900">
          Note for {first}{why === 'Other' ? <> <span className="text-red-600">*</span></> : ' (optional)'}
          <Textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What should they fix or know?" />
        </label>
        <label className="flex items-center gap-2 text-sm text-grey-800">
          <Checkbox checked={notify} onChange={(e) => setNotify(e.target.checked)} />Notify {first} by email and in the portal
        </label>
      </div>
    </Modal>
  );
}

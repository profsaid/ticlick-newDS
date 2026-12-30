import { Select } from '@/components/atoms/Select';
import { useState } from 'react';
import { Icon } from '@/components/atoms/Icon';
import { Modal } from '@/components/molecules/Modal';

export type ChannelKind = 'WhatsApp' | 'Email' | 'Call';

export const CALL_OUTCOMES = ['Answered', 'No answer', 'Busy', 'Wrong number'];

export interface ChannelDialogProps {
  /** Which channel. */
  kind: ChannelKind;
  /** Lead's full name. */
  name: string;
  /** Phone number (Call). */
  phone?: string;
  /** E-mail address (Email). */
  email?: string;
  /** WhatsApp number (WhatsApp). */
  whatsapp?: string;
  /** Email subject at the start. */
  subject?: string;
  /** Message text at the start. */
  message?: string;
  /** Call outcome at the start. */
  outcome?: string;
  /** Call note at the start. */
  note?: string;
  /** Error line under the message ("Enter a subject" / "Write a message"). */
  error?: string;
  /** Send pressed with valid input (WhatsApp / Email). */
  onSend?: (r: { subject: string; message: string }) => void;
  /** Log call pressed. */
  onLogCall?: (r: { outcome: string; note: string }) => void;
  /** Copy pressed (Call). */
  onCopy?: () => void;
  /** Cancel, close (x), Esc, backdrop. */
  onClose?: () => void;
  open?: boolean;
  inline?: boolean;
  inlineHeight?: number;
}

/** Prototype `lpChannel(kind)` — the lead profile's contact dialogs: "WhatsApp message to …", "Email …" (subject + message, validation line) and "Call …" (phone with Copy, outcome, note). */
export function ChannelDialog({
  kind, name, phone = '', email = '', whatsapp = '', subject: s0 = '', message: m0 = '', outcome: o0 = 'Answered', note: n0 = '', error = '', onSend, onLogCall, onCopy, onClose, open, inline, inlineHeight,
}: ChannelDialogProps) {
  const [subject, setSubject] = useState(s0);
  const [message, setMessage] = useState(m0);
  const [outcome, setOutcome] = useState(o0);
  const [note, setNote] = useState(n0);
  const [err, setErr] = useState(error);
  const first = name.split(' ')[0];
  const mail = kind === 'Email';

  if (kind === 'Call') {
    return (
      <Modal title={`Call ${name}`} wide open={open} inline={inline} inlineHeight={inlineHeight} onClose={onClose}
        actions={[{ label: 'Cancel', onClick: onClose }, { label: 'Log call', variant: 'primary', onClick: () => onLogCall?.({ outcome, note: note.trim() }) }]}>
        <div className="flex flex-col gap-3">
          <div className="rounded-xl border border-primary-200 p-3 flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center"><Icon name="v:phone" size={20} color="var(--c-green-500)" strokeWidth={2} /></span>
            <div className="flex-1 min-w-0"><div className="text-xs text-grey-600">Phone number</div><div className="text-base font-medium text-grey-1000">{phone}</div></div>
            <button type="button" className="btn btn-w h-10 px-3 !text-sm" onClick={onCopy}><Icon name="v:copy" size={16} />Copy</button>
          </div>
          <label className="text-sm font-medium text-grey-900">Call outcome
            <Select className="inp mt-1.5" aria-label="Call outcome" value={outcome} onChange={setOutcome} options={CALL_OUTCOMES} />
          </label>
          <label className="text-sm font-medium text-grey-900">Call note <span className="text-grey-500 font-normal">(optional)</span>
            <textarea className="inp !h-24 py-2 mt-1.5" placeholder="What did you talk about?" value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
        </div>
      </Modal>
    );
  }

  const send = () => {
    if (mail && !subject.trim()) { setErr('Enter a subject'); return; }
    if (!message.trim()) { setErr('Write a message'); return; }
    setErr('');
    onSend?.({ subject: subject.trim(), message: message.trim() });
  };
  return (
    <Modal title={(mail ? 'Email ' : 'WhatsApp message to ') + name} wide open={open} inline={inline} inlineHeight={inlineHeight} onClose={onClose}
      actions={[{ label: 'Cancel', onClick: onClose }, { label: 'Send', variant: 'primary', onClick: send }]}>
      <div className="flex flex-col gap-3">
        <div className="text-xs text-grey-600">To</div>
        <div className="rounded-xl bg-grey-50 px-3 py-2 text-sm text-grey-900 -mt-2">{mail ? email : whatsapp}</div>
        {mail ? (
          <label className="text-sm font-medium text-grey-900">Subject <span className="text-red-600">*</span>
            <input className="inp mt-1.5" autoFocus maxLength={120} placeholder="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
          </label>
        ) : null}
        <label className="text-sm font-medium text-grey-900">Message <span className="text-red-600">*</span>
          <textarea className="inp !h-32 py-2 mt-1.5" autoFocus={!mail} placeholder={`Hi ${first}, …`} value={message} onChange={(e) => setMessage(e.target.value)} />
        </label>
        <div role="alert" className="text-xs text-red-600 min-h-[16px]">{err}</div>
      </div>
    </Modal>
  );
}

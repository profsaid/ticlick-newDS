import { useState } from 'react';
import { Checkbox } from '@/components/atoms/Checkbox';
import { DOCUMENT_REJECT_REASONS, reasonLines, toggleReason } from './reasons';

export interface RejectReasonPanelProps {
  /** Heading (`dv-h`): "Why are you rejecting it?" or, for an approved document, "Why are you revoking the approval?". */
  heading?: string;
  /** First name of the participant (placeholder and notify line). */
  firstName: string;
  /** Quick reasons shown as chips. Default: the prototype's six. */
  reasons?: string[];
  /** Text of the reason box, one reason per line. Controlled when given. */
  value?: string;
  /** Starting text when uncontrolled. */
  defaultValue?: string;
  /** Text changed (typed, or a chip pressed). */
  onChange?: (value: string) => void;
  /** "Notify … to upload a new file" ticked. Default `true`. */
  notify?: boolean;
  onNotifyChange?: (notify: boolean) => void;
  /** Show "Pick a reason or write one." (Reject pressed with an empty box). */
  error?: boolean;
  /** Focus the reason box on mount. */
  autoFocus?: boolean;
}

/** The document reject block of the document viewer's side panel (prototype `st.rej` section of `docViewer`): reason chips that write into the text box, one line per reason, typed text kept; the box; the notify tick. */
export function RejectReasonPanel({
  heading = 'Why are you rejecting it?', firstName, reasons = DOCUMENT_REJECT_REASONS, value, defaultValue = '', onChange, notify = true, onNotifyChange, error, autoFocus,
}: RejectReasonPanelProps) {
  const [own, setOwn] = useState(defaultValue);
  const text = value ?? own;
  const set = (v: string) => { setOwn(v); onChange?.(v); };
  const lines = reasonLines(text);
  return (
    <div className="dv-sec">
      <div className="dv-h">{heading}</div>
      <div className="flex flex-wrap gap-1.5 mb-2">
        {reasons.map((q) => {
          const on = lines.includes(q);
          return <button key={q} type="button" className={`dv-chip ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => set(toggleReason(text, q))}>{q}</button>;
        })}
      </div>
      <textarea className="inp !h-20 !py-2 resize-none !text-sm" value={text} onChange={(e) => set(e.target.value)} placeholder={`Pick a reason above or write one for ${firstName}`} aria-label="Reason" autoFocus={autoFocus} />
      {error ? <div className="text-xs text-red-600 mt-1" role="alert">Pick a reason or write one.</div> : null}
      <label className="flex items-center gap-2 text-sm text-grey-800 mt-2">
        <Checkbox checked={notify} onChange={(e) => onNotifyChange?.(e.target.checked)} />Notify {firstName} to upload a new file
      </label>
    </div>
  );
}

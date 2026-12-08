import { clsx } from 'clsx';
import { Modal } from '@/components/molecules/Modal';

export interface NextFollowUpDialogProps {
  /** Date in the field, `YYYY-MM-DD` (the browser date input's value). */
  value?: string;
  /** The participant already has a follow-up date: the footer offers Clear instead of Cancel. */
  hasDate?: boolean;
  /** Save pressed with no date: red border on the field. */
  error?: boolean;
  /** Typing or picking a date. */
  onChange?: (value: string) => void;
  /** Save pressed. */
  onSave?: () => void;
  /** Clear pressed (only when `hasDate`). */
  onClear?: () => void;
  /** Cancel, close (x), Esc and backdrop. */
  onCancel?: () => void;
  open?: boolean;
  /** Draw the backdrop as a block in the page (stories / docs). */
  inline?: boolean;
  inlineHeight?: number;
}

/**
 * Prototype `nfuSet` (v1.1.0): the "Next follow-up" dialog opened from the Next Follow Up card of the participant profile —
 * one date field, [Clear | Cancel] and Save. The first footer button has focus.
 */
export function NextFollowUpDialog({ value = '', hasDate, error, onChange, onSave, onClear, onCancel, open = true, inline, inlineHeight }: NextFollowUpDialogProps) {
  return (
    <Modal
      title="Next follow-up"
      open={open}
      inline={inline}
      inlineHeight={inlineHeight}
      focusIndex={0}
      onClose={onCancel}
      actions={[hasDate ? { label: 'Clear', onClick: onClear } : { label: 'Cancel', onClick: onCancel }, { label: 'Save', variant: 'primary', onClick: onSave }]}
    >
      <label className="block text-sm font-medium text-grey-800">
        Date
        <input type="date" data-nfu="" className={clsx('ex-in mt-1.5', error && '!border-red-500')} value={value} onChange={(e) => onChange?.(e.target.value)} />
      </label>
    </Modal>
  );
}

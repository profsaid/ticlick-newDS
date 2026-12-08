import { Textarea } from '@/components/atoms/Textarea';
import { Modal } from '@/components/molecules/Modal';
import '../_shared/sa-base.css';
import './TiaModal.css';

export interface TiaModalProps {
  /** Brief typed by the user. */
  value: string;
  /** Filters Tia understood from the brief, e.g. "Germany", "Master's". Empty shows the hint. */
  chips?: string[];
  onChange?: (value: string) => void;
  /** Called by "Apply filters". */
  onApply?: () => void;
  onClose?: () => void;
  open?: boolean;
  /** Draw inside the story frame. */
  inline?: boolean;
  /** Character limit. */
  max?: number;
}

/** "Ask Tia" dialog: write a student brief and see the filters Tia turns it into (`TiaModal`). */
export function TiaModal({ value, chips = [], onChange, onApply, onClose, open = true, inline, max = 400 }: TiaModalProps) {
  return (
    <Modal
      title="Ask Tia"
      open={open}
      inline={inline}
      onClose={onClose}
      actions={[{ label: 'Cancel', variant: 'white', onClick: onClose }, { label: 'Apply filters', disabled: !chips.length, onClick: onApply }]}
    >
      <div className="sa-root col g16">
        <span className="mut">Describe what the student is looking for. Tia turns it into filters.</span>
        <div className="col g4">
          <label className="lbl14" htmlFor="tia-brief">Student brief</label>
          <Textarea id="tia-brief" value={value} maxLength={max} rows={4} placeholder="e.g. Master's in engineering in Germany, budget 600k EGP a year, IELTS 6, wants a scholarship" onChange={(e) => onChange?.(e.target.value)} />
          <span className="mut t12 tnum" style={{ alignSelf: 'flex-end' }}>{value.length} / {max}</span>
        </div>
        <div className="col g8">
          <span className="lbl14">Tia understood</span>
          {chips.length ? <div className="row g8 wrap">{chips.map((c) => <span key={c} className="mpill">{c}</span>)}</div> : <span className="mut">Mention a country, level, field, budget or IELTS score.</span>}
        </div>
      </div>
    </Modal>
  );
}

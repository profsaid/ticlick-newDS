import { Modal } from '@/components/molecules/Modal';
import { SelectButton } from '@/components/atoms/SelectButton';
import { Textarea } from '@/components/atoms/Textarea';
import { SaField } from '../_shared/SaField';
import '../_shared/sa-base.css';
import './ReportDialog.css';

/** Fields a user can report as incorrect. */
export const REPORT_FIELDS = ['Tuition fees', 'Intakes & deadlines', 'Entry requirements', 'Recognition in Egypt', 'School details', 'Something else'];

export interface ReportDialogProps {
  /** Shown or hidden. */
  open?: boolean;
  /** Called by Cancel, the close button and Escape. */
  onClose?: () => void;
  /** What is being reported ("Technical University of Munich"). */
  subject: string;
  /** Chosen field ("What is incorrect?"). */
  field?: string;
  /** Called when the select is pressed. */
  onPickField?: () => void;
  /** Details text. */
  text?: string;
  /** Called on every keystroke of the details. */
  onText?: (value: string) => void;
  /** Field errors: `f` = no field chosen, `t` = details shorter than 10 characters. */
  errors?: { f?: string; t?: string };
  /** Called by "Send report". */
  onSubmit?: () => void;
  /** Draw inside the story frame instead of over the page. */
  inline?: boolean;
}

/** "Report incorrect info" dialog: which field is wrong and what the right value is (`ReportModal`). */
export function ReportDialog({ open = true, onClose, subject, field = '', onPickField, text = '', onText, errors = {}, onSubmit, inline }: ReportDialogProps) {
  return (
    <Modal
      title="Report incorrect info"
      open={open}
      onClose={onClose}
      inline={inline}
      wide
      actions={[{ label: 'Cancel', variant: 'white', onClick: onClose }, { label: 'Send report', variant: 'primary', onClick: onSubmit }]}
    >
      <div className="sa-root col g16">
        <span className="mut">{subject}</span>
        <SaField label="What is incorrect?" required error={errors.f}>
          <SelectButton value={field} placeholder="Select" error={!!errors.f} onClick={onPickField} />
        </SaField>
        <div className="col g4">
          <div className="row g12"><label className="lbl14" htmlFor="rep-t">Details</label><span className="cnt" aria-live="polite">Characters remaining : {600 - text.length}</span></div>
          <Textarea id="rep-t" value={text} maxLength={600} error={!!errors.t} placeholder="e.g. The 2027 tuition on the school website is € 6,500 per semester, not € 6,000." onChange={(e) => onText?.(e.target.value)} />
          {errors.t && <span className="ferr">{errors.t}</span>}
        </div>
      </div>
    </Modal>
  );
}

import { Modal } from '@/components/molecules/Modal';
import { Banner } from '@/components/molecules/Banner';
import { SelectButton } from '@/components/atoms/SelectButton';
import { EligibilityChip } from '../EligibilityChip';
import { SaField } from '../_shared/SaField';
import type { Eligibility } from '../_shared/saData';
import '../_shared/sa-base.css';

export interface StartApplicationDialogProps {
  /** Shown or hidden. */
  open?: boolean;
  /** Called by Cancel, the close button and Escape. */
  onClose?: () => void;
  /** Program name and school ("MSc Mechanical Engineering · Technical University of Munich"). */
  subject: string;
  /** Whether the program has an open intake; without one the dialog shows an error banner and no fields. */
  hasOpenIntake?: boolean;
  /** Chosen participant's name (empty = placeholder). */
  participant?: string;
  /** Chosen intake wording ("October 2027"). */
  intake?: string;
  /** Field errors. */
  errors?: { s?: string; i?: string };
  /** Eligibility of the chosen participant for this program. */
  eligibility?: Pick<Eligibility, 'k' | 'label'> | null;
  /** Called when the participant / intake select is pressed. */
  onPickParticipant?: () => void;
  onPickIntake?: () => void;
  /** Called by "Start application". */
  onStart?: () => void;
  /** Draw inside the story frame instead of over the page. */
  inline?: boolean;
}

/** Dialog that starts a school application for a participant on a program and intake (`StartApplication`). */
export function StartApplicationDialog({
  open = true, onClose, subject, hasOpenIntake = true, participant = '', intake = '', errors = {}, eligibility, onPickParticipant, onPickIntake, onStart, inline,
}: StartApplicationDialogProps) {
  return (
    <Modal
      title="Start application"
      open={open}
      onClose={onClose}
      inline={inline}
      wide
      actions={[{ label: 'Cancel', variant: 'white', onClick: onClose }, { label: 'Start application', variant: 'primary', disabled: !hasOpenIntake, onClick: onStart }]}
    >
      <div className="sa-root col g16">
        <span className="mut">{subject}</span>
        {hasOpenIntake ? (
          <>
            <SaField label="Participant" required error={errors.s}><SelectButton value={participant} placeholder="Select" error={!!errors.s} onClick={onPickParticipant} /></SaField>
            <SaField label="Intake" required error={errors.i}><SelectButton value={intake} placeholder="Select" error={!!errors.i} onClick={onPickIntake} /></SaField>
            {eligibility && <div><EligibilityChip eligibility={eligibility} /></div>}
          </>
        ) : (
          <Banner tone="danger" layout="strip">There are no open intakes for this program right now.</Banner>
        )}
      </div>
    </Modal>
  );
}

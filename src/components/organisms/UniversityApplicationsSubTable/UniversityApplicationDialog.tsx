import { useState } from 'react';
import { Checkbox } from '@/components/atoms/Checkbox';
import { Modal } from '@/components/molecules/Modal';
import { UaField, UaFile, UaGrid, UaInput, UaNote, UaOptions, UaTextarea } from '@/components/organisms/AddPaymentDrawer';

/** The dialogs the next-action button and the ⋮ menu open (prototype `uaNext` / `uaMenu`). */
export type UaDialogStep =
  | 'Mark submitted' | 'School decision' | 'Student decision' | 'Deferral answer' | 'Record deposit' | 'Mark enrolled' | 'Add confirmation document'
  | 'Change priority' | 'Request deferral' | 'Close application';

export const SCHOOL_ANSWERS = ['Offer', 'Waitlisted', 'Interview requested', 'More info requested', 'Deferred by school', 'Rejected'];
export const STUDENT_ANSWERS = ['Accept', 'Decline', 'Defer'];
const CONFIRMATION_TYPES = ['I-20 (USA)', 'CAS (UK)', 'CoE (Australia)', 'Letter of acceptance', 'Enrolment confirmation', 'Other'];

export interface UniversityApplicationDialogProps {
  /** Which dialog. */
  step: UaDialogStep;
  /** Student's name. */
  student: string;
  /** Program name (Change priority). */
  major?: string;
  /** Currency symbol of the application ("£"). */
  currency?: string;
  /** Deposit amount (Record deposit starts with it). */
  deposit?: number;
  /** Application fee text ("£70"): adds the fee question to Mark submitted. */
  fee?: string;
  /** Current channel (Mark submitted). */
  channel?: string;
  /** Intake the student asked to move to (Deferral answer). */
  deferTo?: string;
  /** Default confirmation type (Add confirmation document), e.g. "CAS (UK)". */
  confirmationType?: string;
  /** Number of other open applications of the student (Student decision › Accept). */
  otherOpen?: number;
  /** Number of applications of the student (Change priority) and the current priority. */
  applications?: number;
  priority?: number;
  /** Starting answer of School decision / Student decision. */
  answer?: string;
  /** Today as `yyyy-mm-dd` for the date fields. */
  today?: string;
  /** Primary button pressed. */
  onSave?: () => void;
  /** Cancel, close (x), Esc, backdrop. */
  onClose?: () => void;
  open?: boolean;
  inline?: boolean;
  inlineHeight?: number;
}

/** Prototype `uaNext(r)` and the dialogs of `uaMenu(anchor, r)` — one dialog per step of a school application: Mark submitted, School decision (offer, waitlisted, interview, more info, deferred, rejected), Student decision (accept, decline, defer), Deferral answer, Record deposit, Add confirmation document, Mark enrolled, Change priority, Request deferral, Close application. */
export function UniversityApplicationDialog({
  step, student, major = '', currency = '£', deposit = 0, fee = '', channel = 'Direct', deferTo = '', confirmationType = 'Letter of acceptance', otherOpen = 0, applications = 2, priority = 1,
  answer, today = '', onSave, onClose, open, inline, inlineHeight = 760,
}: UniversityApplicationDialogProps) {
  const [ans, setAns] = useState(answer ?? (step === 'School decision' ? 'Offer' : step === 'Student decision' ? 'Accept' : step === 'Deferral answer' ? 'Approved' : ''));
  const [ch, setCh] = useState(channel);
  const [feeSt, setFeeSt] = useState('Paid by student');
  const [offer, setOffer] = useState('Conditional');
  const [method, setMethod] = useState('Bank transfer');
  const [ctype, setCtype] = useState(confirmationType);
  const [others, setOthers] = useState('Withdraw them');
  const [intake, setIntake] = useState('Jan 2028');
  const [reason, setReason] = useState('Grades below requirement');
  const [who, setWho] = useState('Student');
  const [closeReason, setCloseReason] = useState('Withdrawn by student');
  const [prio, setPrio] = useState(String(priority));
  const first = student;
  let title: string = step;
  let confirm: string = step;
  let body: React.ReactNode = null;
  let danger = false;

  if (step === 'Mark submitted') {
    confirm = 'Mark submitted';
    body = (
      <div className="flex flex-col gap-4">
        <UaGrid><UaField label="Submitted on"><UaInput type="date" defaultValue={today} /></UaField><UaField label="Response expected, if the school said"><UaInput type="date" /></UaField></UaGrid>
        <UaGrid>
          <UaField label="Channel"><UaOptions values={['Direct', 'ApplyBoard', 'Edvoy']} value={ch} onPick={setCh} /></UaField>
          <UaField label="School reference"><UaInput type="text" placeholder="e.g. ASU-77120" /></UaField>
        </UaGrid>
        {fee ? <><UaField label={`Application fee of ${fee} charged by the school`}><UaOptions values={['Paid by student', 'Paid by agency', 'Not paid yet', 'Waived']} value={feeSt} onPick={setFeeSt} /></UaField><UaNote>Most schools only start reviewing once the fee is paid.</UaNote></> : null}
        <UaField label="Submission proof"><UaFile>Attach proof</UaFile></UaField>
      </div>
    );
  } else if (step === 'School decision') {
    confirm = 'Save';
    body = (
      <div className="flex flex-col gap-4">
        <UaField label="What did the school answer?"><UaOptions values={SCHOOL_ANSWERS} value={ans} onPick={setAns} /></UaField>
        <div className="flex flex-col gap-4">
          {ans === 'Offer' ? (
            <>
              <UaField label="Offer type"><UaOptions values={['Conditional', 'Unconditional']} value={offer} onPick={setOffer} /></UaField>
              <UaGrid><UaField label="Decision date"><UaInput type="date" defaultValue={today} /></UaField><UaField label="Student must accept by *"><UaInput type="date" /></UaField></UaGrid>
              <UaGrid><UaField label={`Deposit amount (${currency})`}><UaInput type="number" min={0} placeholder="Leave empty if no deposit" /></UaField><UaField label="Deposit due"><UaInput type="date" /></UaField></UaGrid>
              <UaField label="Conditions, with due dates"><UaTextarea placeholder="One per line, e.g. IELTS 6.5 by 1 Jun 2027" /></UaField>
              <UaField label="Offer letter *"><UaFile>Attach offer letter</UaFile></UaField>
              <label className="flex items-center gap-2 text-sm text-grey-800"><Checkbox defaultChecked /> Show the offer and letter to the student in the portal</label>
            </>
          ) : null}
          {ans === 'Waitlisted' ? <UaField label="Review date, if the school gave one"><UaInput type="date" /></UaField> : null}
          {ans === 'Interview requested' ? <><UaField label="Interview date and time"><UaInput type="datetime-local" /></UaField><UaNote>Creates an appointment for the student.</UaNote></> : null}
          {ans === 'More info requested' ? <><UaField label="What the school asked for"><UaTextarea /></UaField><UaField label="Due date"><UaInput type="date" /></UaField></> : null}
          {ans === 'Deferred by school' ? <UaField label="New intake"><UaOptions values={['Jan 2028', 'Sep 2028']} value={intake} onPick={setIntake} /></UaField> : null}
          {ans === 'Rejected' ? (
            <>
              <UaField label="Reason"><UaOptions values={['Grades below requirement', 'English below requirement', 'Program full', 'Documents incomplete', 'Applied too late', 'No reason given']} value={reason} onPick={setReason} /></UaField>
              <UaField label="Note"><UaTextarea /></UaField>
              <UaField label="Rejection letter (optional)"><UaFile>Attach letter</UaFile></UaField>
            </>
          ) : null}
        </div>
      </div>
    );
  } else if (step === 'Student decision') {
    confirm = 'Save';
    body = (
      <div className="flex flex-col gap-4">
        <UaField label="What did the student decide?"><UaOptions values={STUDENT_ANSWERS} value={ans} onPick={setAns} /></UaField>
        <div className="flex flex-col gap-4">
          {ans === 'Accept' ? (
            <>
              <UaField label="Decision date"><UaInput type="date" defaultValue={today} /></UaField>
              {otherOpen ? <><UaNote>{first} has {otherOpen} other open application{otherOpen > 1 ? 's' : ''}. What should happen to {otherOpen > 1 ? 'them' : 'it'}?</UaNote><UaOptions values={['Withdraw them', 'Keep as backup']} value={others} onPick={setOthers} /></> : null}
            </>
          ) : null}
          {ans === 'Decline' ? <><UaField label="Reason"><UaTextarea /></UaField><UaNote>Adds a to-do: inform the school.</UaNote></> : null}
          {ans === 'Defer' ? <><UaField label="Requested intake"><UaOptions values={['Jan 2028', 'Sep 2028']} value={intake} onPick={setIntake} /></UaField><UaField label="Reason"><UaTextarea /></UaField></> : null}
        </div>
      </div>
    );
  } else if (step === 'Deferral answer') {
    confirm = 'Save';
    body = (
      <div className="flex flex-col gap-4">
        <UaNote>Asked to move to <b>{deferTo}</b>.</UaNote>
        <UaField label="What did the school answer?"><UaOptions values={['Approved', 'Rejected', 'Student cancelled']} value={ans} onPick={setAns} /></UaField>
      </div>
    );
  } else if (step === 'Record deposit') {
    confirm = 'Record deposit';
    body = (
      <div className="flex flex-col gap-4">
        <UaGrid><UaField label={`Amount paid (${currency})`}><UaInput type="number" defaultValue={deposit} /></UaField><UaField label="Paid on"><UaInput type="date" defaultValue={today} /></UaField></UaGrid>
        <UaField label="Method"><UaOptions values={['Bank transfer', 'Card', 'Other']} value={method} onPick={setMethod} /></UaField>
        <UaField label="Payment proof (optional)"><UaFile>Attach receipt</UaFile></UaField>
        <UaNote>Paying the deposit confirms the place. No signed offer is needed.</UaNote>
      </div>
    );
  } else if (step === 'Mark enrolled') {
    confirm = 'Mark enrolled';
    body = (
      <div className="flex flex-col gap-4">
        <UaGrid><UaField label="Enrolment date"><UaInput type="date" defaultValue={today} /></UaField><UaField label="Student number"><UaInput type="text" /></UaField></UaGrid>
        <UaField label="Enrolment proof"><UaFile>Attach proof</UaFile></UaField>
      </div>
    );
  } else if (step === 'Add confirmation document') {
    title = 'Add confirmation document';
    confirm = 'Save document';
    body = (
      <div className="flex flex-col gap-4">
        <UaField label="Type"><UaOptions values={CONFIRMATION_TYPES} value={ctype} onPick={setCtype} /></UaField>
        <UaField label="Number (CAS number, SEVIS ID or CoE number)"><UaInput type="text" placeholder="Required for CAS, I-20 and CoE" /></UaField>
        <UaGrid><UaField label="Issued on"><UaInput type="date" defaultValue={today} /></UaField><UaField label="File"><UaFile>Attach document</UaFile></UaField></UaGrid>
      </div>
    );
  } else if (step === 'Change priority') {
    confirm = 'Save';
    body = (
      <div className="flex flex-col gap-3">
        <UaNote>{student} has {applications} applications. Priority 1 is the first choice.</UaNote>
        <UaField label={`New priority for ${major}`}><UaOptions values={Array.from({ length: applications }, (_, i) => String(i + 1))} value={prio} onPick={setPrio} /></UaField>
      </div>
    );
  } else if (step === 'Request deferral') {
    confirm = 'Request deferral';
    body = (
      <div className="flex flex-col gap-4">
        <UaField label="Who asked"><UaOptions values={['Student', 'School']} value={who} onPick={setWho} /></UaField>
        <UaField label="Requested intake"><UaOptions values={['Jan 2028', 'Sep 2028']} value={intake} onPick={setIntake} /></UaField>
        <UaField label="Reason"><UaTextarea /></UaField>
        <UaNote>The status stays the same until the school answers. The row shows “Deferral answer” as its next action.</UaNote>
      </div>
    );
  } else {
    confirm = 'Close application'; danger = true;
    body = (
      <div className="flex flex-col gap-4">
        <UaField label="Reason"><UaOptions values={['Withdrawn by student', 'Accepted another offer', 'Deadline passed', 'Visa refused', 'Not eligible', 'Other']} value={closeReason} onPick={setCloseReason} /></UaField>
        <UaField label="Note"><UaTextarea /></UaField>
        <label className="flex items-center gap-2 text-sm text-grey-800"><Checkbox defaultChecked /> Add a to-do: inform the school</label>
        <UaNote>Closed applications leave every tab except Closed, and can be reopened.</UaNote>
      </div>
    );
  }
  return (
    <Modal
      title={title}
      wide
      open={open}
      inline={inline}
      inlineHeight={inlineHeight}
      onClose={onClose}
      actions={[{ label: 'Cancel', onClick: onClose }, { label: confirm, variant: danger ? 'danger' : 'primary', onClick: onSave }]}
    >
      {body}
    </Modal>
  );
}

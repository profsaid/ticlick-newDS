import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { UniversityApplicationsSubTable, UniversityApplicationRow, UniversityApplicationMenu } from './UniversityApplicationsSubTable';
import type { UniversityApplication } from './UniversityApplicationsSubTable';
import { UniversityApplicationDialog } from './UniversityApplicationDialog';

const PIPELINE: UniversityApplication[] = [
  { id: 'SS30', school: 'University of Florence', cc: 'IT', country: 'Italy', major: 'Doctor of Medicine', level: 'Bachelor', intake: 'Sep 2027', status: 'Preparing', detail: 'Collecting documents', appDl: '2026-12-12', cur: '€', fee: '€50', ch: 'ApplyBoard', upd: '1w ago' },
  { id: 'SS31', school: 'University of Bologna', cc: 'IT', country: 'Italy', major: 'MA Interior Design', level: 'Master', intake: 'Feb 2027', status: 'Submitted', detail: 'Waiting for school', appDl: '2026-12-07', next: '2026-12-20', nextT: 'Expected response', cur: '€', fee: '€70', ch: 'Edvoy', sub: '2026-11-29', upd: 'Today' },
  { id: 'SS32', school: 'University of Genoa', cc: 'IT', country: 'Italy', major: 'BSc Business Management', level: 'Bachelor', intake: 'Oct 2027', status: 'Offer received', detail: 'Waiting for student', appDl: '2026-12-08', acceptBy: '2026-12-12', offer: 'Conditional', met: '1 of 3 met', cur: '€', dep: 2500, ch: 'Direct', sub: '2026-11-28', upd: 'Yesterday' },
];
const WON: UniversityApplication[] = [
  { id: 'SS30', school: 'University of Florence', cc: 'IT', country: 'Italy', major: 'Doctor of Medicine', level: 'Bachelor', intake: 'Sep 2027', status: 'Offer accepted', detail: 'Deposit due', depDue: '2026-12-05', offer: 'Unconditional', cur: '€', dep: 2200, fee: '€50', ch: 'ApplyBoard', sub: '2026-11-20', upd: '2d ago' },
  { id: 'SS31', school: 'University of Bologna', cc: 'IT', country: 'Italy', major: 'MA Interior Design', level: 'Master', intake: 'Feb 2027', status: 'Confirmed', detail: 'Confirmation document received', doc: 'Letter of acceptance', offer: 'Conditional', met: '3 of 3 met', cur: '€', dep: 2200, depPaid: 2200, fee: '€70', ch: 'Edvoy', sub: '2026-11-18', upd: '1w ago' },
  { id: 'SS32', school: 'University of Genoa', cc: 'IT', country: 'Italy', major: 'BSc Business Management', level: 'Bachelor', intake: 'Oct 2027', status: 'Enrolled', detail: 'Enrolment confirmed', doc: 'Letter of acceptance', offer: 'Unconditional', cur: '€', dep: 2500, depPaid: 2500, ch: 'Direct', sub: '2026-10-30', upd: '5d ago' },
];
const MIXED: UniversityApplication[] = [
  { id: 'SS30', school: 'University of Florence', cc: 'IT', country: 'Italy', major: 'Doctor of Medicine', level: 'Bachelor', intake: 'Sep 2027', status: 'Shortlisted', detail: 'Not started', appDl: '2026-12-30', cur: '€', fee: '€50', ch: 'ApplyBoard', upd: 'Today' },
  { id: 'SS31', school: 'University of Bologna', cc: 'IT', country: 'Italy', major: 'MA Interior Design', level: 'Master', intake: 'Feb 2027', status: 'Offer received', detail: 'Deferral requested', deferTo: 'Jan 2028', acceptBy: '2026-12-09', offer: 'Conditional', met: '1 of 3 met', cur: '€', dep: 1800, ch: 'Edvoy', sub: '2026-11-12', upd: 'Yesterday' },
  { id: 'SS32', school: 'University of Genoa', cc: 'IT', country: 'Italy', major: 'BSc Business Management', level: 'Bachelor', intake: 'Oct 2027', status: 'Closed', detail: 'Rejected by school', cur: '€', ch: 'Direct', sub: '2026-11-01', upd: '1w ago' },
];
const AWAIT: UniversityApplication[] = [
  { id: 'SS30', school: 'University of Florence', cc: 'IT', country: 'Italy', major: 'Doctor of Medicine', level: 'Bachelor', intake: 'Sep 2027', status: 'Preparing', detail: 'Collecting documents', appDl: '2026-12-12', cur: '€', fee: '€50', ch: 'ApplyBoard', upd: 'Today', awaiting: true },
  { id: 'SS31', school: 'University of Bologna', cc: 'IT', country: 'Italy', major: 'MA Interior Design', level: 'Master', intake: 'Feb 2027', status: 'Submitted', detail: 'Waiting for school', appDl: '2026-12-07', next: '2026-12-20', nextT: 'Expected response', cur: '€', fee: '€70', ch: 'Edvoy', sub: '2026-11-29', upd: 'Today' },
  { id: 'SS32', school: 'University of Genoa', cc: 'IT', country: 'Italy', major: 'BSc Business Management', level: 'Bachelor', intake: 'Oct 2027', status: 'Closed', detail: 'Rejected by school', cur: '€', ch: 'Direct', sub: '2026-11-01', upd: '1w ago' },
];

const DOCS = { approved: 5, total: 5 };
/** The Study Abroad table page runs under `body.tnew` (13 px cells); the story adds it while it is shown. */
const Frame = ({ children }: { children: React.ReactNode }) => {
  useEffect(() => { document.body.classList.add('tnew'); return () => document.body.classList.remove('tnew'); }, []);
  return <FrameBox>{children}</FrameBox>;
};
const FrameBox = ({ children }: { children: React.ReactNode }) => (
  <div style={{ width: 1300 }}><table className="tbl" style={{ width: 1300 }}><tbody>{children}</tbody></table></div>
);

const meta = {
  title: 'Organisms/UniversityApplicationsSubTable',
  component: UniversityApplicationsSubTable,
  decorators: [(S) => <Frame><S /></Frame>],
  args: { applications: PIPELINE, documents: DOCS, counsellor: 'Saad Mohamed', span: 3, today: '2026-12-07' },
  argTypes: {
    applications: { control: 'object' },
    documents: { control: 'object' },
    counsellor: { control: 'text' },
    span: { control: 'number' },
    today: { control: 'text' },
    openId: { control: 'text' },
    onOpen: { control: false },
    onNext: { control: false },
    onMenu: { control: false },
    onReview: { control: false },
  },
} satisfies Meta<typeof UniversityApplicationsSubTable>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Preparing, Submitted and Offer received: next actions "Mark submitted", "School decision", "Student decision". */
export const InProgress: Story = {};
/** Offer accepted (deposit overdue), Confirmed with a document, Enrolled ("Open"). */
export const WonApplications: Story = { args: { applications: WON } };
/** Shortlisted ("Start"), an offer with a deferral request ("Deferral answer"), a closed application ("Reopen"). */
export const MixedWithClosed: Story = { args: { applications: MIXED } };
/** A row that is not reviewed yet: "Awaiting review" and the "Review application" button. */
export const AwaitingReview: Story = { args: { applications: AWAIT } };
/** No counsellor assigned and documents still missing. */
export const Unassigned: Story = { args: { counsellor: undefined, documents: { approved: 2, total: 5 } } };
/** The group of an open row is highlighted (`sa-on`), the row itself selected. */
export const OpenRow: Story = { args: { openId: 'SS31' } };

/** One school application as a compact row (the student's schools pop-up, `uaRow`). */
export const ApplicationRow: StoryObj = {
  decorators: [(S) => <div style={{ width: 360 }}><S /></div>],
  render: () => <><UniversityApplicationRow u={PIPELINE[0]} /><UniversityApplicationRow u={PIPELINE[1]} /><UniversityApplicationRow u={WON[2]} /></>,
};

/** The ⋮ menu of a row: change priority (several applications), edit, request deferral, reminder, documents, close. */
export const RowMenu: StoryObj = {
  decorators: [(S) => <div style={{ width: 300, height: 260 }}><S /></div>],
  render: () => <UniversityApplicationMenu anchor={null} application={PIPELINE[2]} several />,
};
/** A closed application: no "Request deferral" and no "Close application". */
export const RowMenuClosed: StoryObj = {
  decorators: [(S) => <div style={{ width: 300, height: 260 }}><S /></div>],
  render: () => <UniversityApplicationMenu anchor={null} application={MIXED[2]} />,
};
/** The menu anchored under a real ⋮ button, as in the table. */
export const RowMenuAnchored: StoryObj = {
  decorators: [(S) => <Frame><S /></Frame>],
  render: () => {
    const [a, setA] = useState<HTMLElement | null>(null);
    return (
      <>
        <UniversityApplicationsSubTable applications={[PIPELINE[2]]} documents={DOCS} counsellor="Saad Mohamed" today="2026-12-07" onMenu={(_, el) => setA(el)} />
        <UniversityApplicationMenu anchor={a} application={PIPELINE[2]} several open={!!a} onClose={() => setA(null)} />
      </>
    );
  },
};

const dlg = (step: React.ComponentProps<typeof UniversityApplicationDialog>['step'], extra: Partial<React.ComponentProps<typeof UniversityApplicationDialog>> = {}) => ({
  decorators: [(S: React.ComponentType) => <div style={{ width: 700 }}><S /></div>],
  render: () => <UniversityApplicationDialog step={step} student="Mariam Lotfy" today="2026-12-07" inline inlineHeight={820} {...extra} />,
}) as StoryObj;

/** "Mark submitted" with the application fee question. */
export const MarkSubmitted: StoryObj = dlg('Mark submitted', { fee: '€70', channel: 'Edvoy' });
/** "School decision" · Offer. */
export const SchoolDecisionOffer: StoryObj = dlg('School decision', { currency: '€' });
/** "School decision" · Rejected. */
export const SchoolDecisionRejected: StoryObj = dlg('School decision', { answer: 'Rejected' });
/** "School decision" · Interview requested. */
export const SchoolDecisionInterview: StoryObj = dlg('School decision', { answer: 'Interview requested' });
/** "Student decision" · Accept with other open applications. */
export const StudentDecisionAccept: StoryObj = dlg('Student decision', { otherOpen: 2 });
/** "Student decision" · Decline. */
export const StudentDecisionDecline: StoryObj = dlg('Student decision', { answer: 'Decline' });
/** "Deferral answer". */
export const DeferralAnswer: StoryObj = dlg('Deferral answer', { deferTo: 'Jan 2028' });
/** "Record deposit". */
export const RecordDeposit: StoryObj = dlg('Record deposit', { currency: '€', deposit: 2200 });
/** "Add confirmation document". */
export const AddConfirmationDocument: StoryObj = dlg('Add confirmation document', { confirmationType: 'Letter of acceptance' });
/** "Mark enrolled". */
export const MarkEnrolled: StoryObj = dlg('Mark enrolled');
/** "Change priority". */
export const ChangePriority: StoryObj = dlg('Change priority', { major: 'MA Interior Design', applications: 3, priority: 2 });
/** "Request deferral". */
export const RequestDeferral: StoryObj = dlg('Request deferral');
/** "Close application" (red button). */
export const CloseApplication: StoryObj = dlg('Close application');

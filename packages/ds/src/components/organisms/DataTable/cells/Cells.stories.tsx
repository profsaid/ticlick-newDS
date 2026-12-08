import type { Meta, StoryObj } from '@storybook/react';
import { CellFrame } from './CellFrame';
import { NameCell } from './NameCell';
import { AssigneeCell } from './AssigneeCell';
import { PartnerCell } from './PartnerCell';
import { ProgramsCell } from './ProgramsCell';
import { LabelsCell } from './LabelsCell';
import { NotesCell } from './NotesCell';
import { StageCell } from './StageCell';
import { StatusCell } from './StatusCell';
import { CountryCell } from './CountryCell';
import { SchoolCell } from './SchoolCell';
import { DateCell } from './DateCell';
import { DocumentCell } from './DocumentCell';
import { EnrollCell } from './EnrollCell';
import { ActionsCell } from './ActionsCell';
import { ParticipantStatusCell } from './ParticipantStatusCell';
import { ParticipantActionsCell } from './ParticipantActionsCell';
import { PhoneCell } from './PhoneCell';
import { EmailCell } from './EmailCell';
import { ScreeningInterviewCell } from './ScreeningInterviewCell';
import { AppointmentCell } from './AppointmentCell';

const PROGS = ['Travel in Turkey', 'WT USA', 'English in UK', 'Internship'];

const meta = {
  title: 'Organisms/DataTable/Cells',
  parameters: { layout: 'padded' },
} satisfies Meta;
export default meta;
type Story = StoryObj;

/* ----- Name */
/** Lead table: name over the lead id. */
export const NameLead: Story = { render: () => <CellFrame width={240}><NameCell name="Hana Adel" code="#LD-26979" /></CellFrame> };
/** Archived lead: grey box marker before the name. */
export const NameLeadArchived: Story = { render: () => <CellFrame width={240}><NameCell name="Hana Adel" code="#LD-26979" archived /></CellFrame> };
/** Duplicate lead: orange marker; the tooltip says why. */
export const NameLeadDuplicate: Story = { render: () => <CellFrame width={240}><NameCell name="Hana Adel" code="#LD-26979" duplicate /></CellFrame> };
/** Archived and duplicate: two markers, the code line indents. */
export const NameLeadArchivedDuplicate: Story = { render: () => <CellFrame width={240}><NameCell name="Hana Adel" code="#LD-26979" archived duplicate /></CellFrame> };
/** Application and tracking tables: name over the code, no markers. */
export const NamePlain: Story = { render: () => <CellFrame width={240}><NameCell variant="plain" name="Hana Adel" code="#APP-2610125" /></CellFrame> };
/** Participant tables: avatar, name, code (an Active participant has no status pill). */
export const NameParticipant: Story = { render: () => <CellFrame width={260}><NameCell variant="participant" name="Hana Adel" code="#APP-2610125" /></CellFrame> };
/** Active with a withdrawal request (v1.1.0): orange "Withdrawal requested" beside the code. An Active participant without a request shows nothing. */
export const NameParticipantWithdrawalRequested: Story = { render: () => <CellFrame width={320}><NameCell variant="participant" name="Hana Adel" code="#APP-2610125" withdrawalRequested /></CellFrame> };
/** Completed: blue "Completed" beside the code. */
export const NameParticipantCompleted: Story = { render: () => <CellFrame width={320}><NameCell variant="participant" name="Hana Adel" code="#APP-2610125" status="Completed" /></CellFrame> };
/** Exited: red "Exited · <reason>" beside the code (the tooltip adds the sub-reason). */
export const NameParticipantExited: Story = { render: () => <CellFrame width={320}><NameCell variant="participant" name="Hana Adel" code="#APP-2610125" status="Exited" exit={{ reason: 'canceled', sub: 'Rejected by the partner' }} /></CellFrame> };
/** Exited and archived: " · Archived" after the reason. */
export const NameParticipantExitedArchived: Story = { render: () => <CellFrame width={360}><NameCell variant="participant" name="Hana Adel" code="#APP-2610125" status="Exited" exit={{ reason: 'visa' }} archived /></CellFrame> };
/** Tracker's Completed / Exited / Archived tab: the tab already says it, so the pill is left out. */
export const NameParticipantStatusHidden: Story = { render: () => <CellFrame width={260}><NameCell variant="participant" name="Hana Adel" code="#APP-2610125" status="Exited" exit={{ reason: 'visa' }} statusHidden /></CellFrame> };

/* ----- Assigned to */
/** Assigned to: avatar and name; hover shows the chevron. */
export const AssigneeAssigned: Story = { render: () => <CellFrame><AssigneeCell value="Aya Alaa" /></CellFrame> };
/** Nobody assigned: dash, "+ Add" on hover. */
export const AssigneeEmpty: Story = { render: () => <CellFrame><AssigneeCell value="" /></CellFrame> };

/* ----- Partner */
export const PartnerSet: Story = { render: () => <CellFrame><PartnerCell value="Elif Campus German" /></CellFrame> };
export const PartnerEmpty: Story = { render: () => <CellFrame><PartnerCell value="" /></CellFrame> };

/* ----- Programs */
/** One program: a single grey tag. */
export const ProgramsOne: Story = { render: () => <CellFrame width={240}><ProgramsCell value={PROGS.slice(0, 1)} /></CellFrame> };
/** Several programs: one tag and "+n" (T-003); hover lists them all. */
export const ProgramsMany: Story = { render: () => <CellFrame width={240}><ProgramsCell value={PROGS} /></CellFrame> };
export const ProgramsEmpty: Story = { render: () => <CellFrame width={240}><ProgramsCell value={[]} /></CellFrame> };

/* ----- Labels */
export const LabelsOne: Story = { render: () => <CellFrame><LabelsCell value={['VIP']} /></CellFrame> };
/** Several labels: first chip and "+n". */
export const LabelsMany: Story = { render: () => <CellFrame><LabelsCell value={['Urgent', 'Scholarship', 'Docs missing']} /></CellFrame> };
export const LabelsEmpty: Story = { render: () => <CellFrame><LabelsCell value={[]} /></CellFrame> };

/* ----- Notes */
/** No notes: "Add". */
export const NotesNone: Story = { render: () => <CellFrame width={170}><NotesCell count={0} /></CellFrame> };
/** Notes, no open follow-up: no dot. */
export const NotesSome: Story = { render: () => <CellFrame width={170}><NotesCell count={3} latest={{ on: '26 Nov 2026', by: 'Aya Alaa' }} /></CellFrame> };
/** One note (singular). */
export const NotesOne: Story = { render: () => <CellFrame width={170}><NotesCell count={1} latest={{ on: '26 Nov 2026', by: 'Aya Alaa' }} /></CellFrame> };
/** Overdue follow-up: red dot (wins over upcoming). */
export const NotesFollowUpOverdue: Story = { render: () => <CellFrame width={170}><NotesCell count={2} latest={{ on: '26 Nov 2026', by: 'Aya Alaa' }} followUp={{ kind: 'overdue', date: '24 Nov 2026' }} /></CellFrame> };
/** Upcoming follow-up: blue dot. */
export const NotesFollowUpUpcoming: Story = { render: () => <CellFrame width={170}><NotesCell count={2} latest={{ on: '26 Nov 2026', by: 'Aya Alaa' }} followUp={{ kind: 'upcoming', date: '30 Nov 2026' }} /></CellFrame> };
/** Follow-up due today: blue dot. */
export const NotesFollowUpToday: Story = { render: () => <CellFrame width={170}><NotesCell count={2} latest={{ on: '26 Nov 2026', by: 'Aya Alaa' }} followUp={{ kind: 'today', date: '28 Nov 2026' }} /></CellFrame> };

/* ----- Stage */
/** Stage dropdown cell. */
export const StageEditable: Story = { render: () => <CellFrame width={200}><StageCell stage="Interview" /></CellFrame> };
/** Every step of the stage is done: a green tick right after the tag (r7). */
export const StageReadyTick: Story = { render: () => <CellFrame width={200}><StageCell stage="Interview" ready /></CellFrame> };
/** Travel never shows the ready tick. */
export const StageTravelNoTick: Story = { render: () => <CellFrame width={200}><StageCell stage="Travel" ready /></CellFrame> };
/** Plain stage tag of the Study Abroad tables. */
export const StageTag: Story = { render: () => <CellFrame width={200}><StageCell variant="tag" stage="Offer received" /></CellFrame> };
export const StageTagEmpty: Story = { render: () => <CellFrame width={200}><StageCell variant="tag" stage="" /></CellFrame> };

/* ----- Status */
export const StatusActive: Story = { render: () => <CellFrame width={170}><StatusCell value="Active" /></CellFrame> };
export const StatusPending: Story = { render: () => <CellFrame width={170}><StatusCell value="Pending" /></CellFrame> };
export const StatusOverdue: Story = { render: () => <CellFrame width={170}><StatusCell value="Overdue" /></CellFrame> };
export const StatusDraft: Story = { render: () => <CellFrame width={170}><StatusCell value="Draft" /></CellFrame> };
/** Lead status dropdown cell (grey tag). */
export const StatusEditable: Story = { render: () => <CellFrame width={170}><StatusCell variant="editable" value="Contacted" /></CellFrame> };

/* ----- Country */
export const CountrySingle: Story = { render: () => <CellFrame width={190}><CountryCell code="DE" /></CellFrame> };
/** Several countries: overlapping round flags. */
export const CountryFlags: Story = { render: () => <CellFrame width={190}><CountryCell codes={['IT', 'FR', 'ES']} /></CellFrame> };
/** More than three: "+n". */
export const CountryFlagsOverflow: Story = { render: () => <CellFrame width={190}><CountryCell codes={['DE', 'UK', 'IT', 'FR', 'ES']} /></CellFrame> };
export const CountryEmpty: Story = { render: () => <CellFrame width={190}><CountryCell codes={[]} /></CellFrame> };

/* ----- School */
export const School: Story = { render: () => <CellFrame width={260}><SchoolCell school="University of Manchester" city="Manchester" /></CellFrame> };

/* ----- Date (relative) */
export const DateToday: Story = { render: () => <CellFrame width={190}><DateCell days={0} what="Note added" /></CellFrame> };
export const DateYesterday: Story = { render: () => <CellFrame width={190}><DateCell days={1} what="Stage changed to Interview" /></CellFrame> };
export const DateDaysAgo: Story = { render: () => <CellFrame width={190}><DateCell days={6} what="Assigned to Aya Alaa" /></CellFrame> };
/** 14 days or more: orange with an info icon. */
export const DateWarning: Story = { render: () => <CellFrame width={190}><DateCell days={16} what="Assigned to Aya Alaa" /></CellFrame> };
/** 30 days or more: red. */
export const DateOverdue: Story = { render: () => <CellFrame width={190}><DateCell days={35} what="Assigned to Aya Alaa" /></CellFrame> };

/* ----- Document */
export const DocumentApproved: Story = { render: () => <CellFrame width={120}><DocumentCell document="Passport" status="Approved" approvedAt="12 Nov 2026" /></CellFrame> };
export const DocumentPending: Story = { render: () => <CellFrame width={120}><DocumentCell document="Passport" status="Pending" /></CellFrame> };
export const DocumentRejected: Story = { render: () => <CellFrame width={120}><DocumentCell document="Passport" status="Rejected" reason="Photo is blurry" /></CellFrame> };
/** Participant was reminded: bell. */
export const DocumentNotified: Story = { render: () => <CellFrame width={120}><DocumentCell document="Passport" status="Not uploaded" reminded /></CellFrame> };
export const DocumentNotUploaded: Story = { render: () => <CellFrame width={120}><DocumentCell document="Passport" status="Not uploaded" /></CellFrame> };
export const DocumentSent: Story = { render: () => <CellFrame width={120}><DocumentCell document="Flight ticket" status="Sent" /></CellFrame> };
export const DocumentOpened: Story = { render: () => <CellFrame width={120}><DocumentCell document="Flight ticket" status="Opened" /></CellFrame> };
export const DocumentDownloaded: Story = { render: () => <CellFrame width={120}><DocumentCell document="Flight ticket" status="Downloaded" /></CellFrame> };
export const DocumentVisible: Story = { render: () => <CellFrame width={120}><DocumentCell document="Flight ticket" status="Visible" /></CellFrame> };
export const DocumentInternal: Story = { render: () => <CellFrame width={120}><DocumentCell document="Flight ticket" status="Internal" /></CellFrame> };

/* ----- Enroll */
export const EnrollNotEnrolled: Story = { render: () => <CellFrame width={100}><EnrollCell /></CellFrame> };
/** Already enrolled: the tooltip says "Enroll in another program". */
export const EnrollEnrolled: Story = { render: () => <CellFrame width={100}><EnrollCell enrolled /></CellFrame> };

/* ----- Actions (always the last column) */
export const ActionsEditDeleteView: Story = { render: () => <CellFrame width={150} last><ActionsCell /></CellFrame> };
export const ActionsDeleteView: Story = { render: () => <CellFrame width={150} last><ActionsCell variant="delete-view" /></CellFrame> };
/** Programs table: Duplicate, Edit, Delete with tooltips. */
export const ActionsProgram: Story = { render: () => <CellFrame width={150} last><ActionsCell variant="program" /></CellFrame> };
/** Participants tables (v1.1.0): Preview and the ⋮ button; the trash icon moved into the Exited status menu. */
export const ActionsPreviewMore: Story = { render: () => <CellFrame width={150} last><ActionsCell variant="preview" /></CellFrame> };
/** The ⋮ menu is open (`aria-expanded`, the button keeps its hover tint in the prototype only on hover). */
export const ActionsPreviewMoreOpen: Story = { render: () => <CellFrame width={150} last><ActionsCell variant="preview" moreOpen /></CellFrame> };
/** Documents page: an Upload button before Preview. */
export const ActionsPreviewUpload: Story = { render: () => <CellFrame width={170} last><ActionsCell variant="preview" upload /></CellFrame> };

/* ----- Participant status column (Tracker, v1.1.0) */
/** Active: green tag, the chevron always shows in a table. */
export const ParticipantStatusActive: Story = { render: () => <CellFrame width={240}><ParticipantStatusCell status="Active" program="Travel in Turkey" /></CellFrame> };
/** Active with a withdrawal request: amber dot after the status. */
export const ParticipantStatusWithdrawalRequested: Story = { render: () => <CellFrame width={240}><ParticipantStatusCell status="Active" program="Travel in Turkey" withdrawalRequest={{ at: '23 Nov 2026', why: 'I want to join next year instead.' }} /></CellFrame> };
/** Completed: blue tag. */
export const ParticipantStatusCompleted: Story = { render: () => <CellFrame width={240}><ParticipantStatusCell status="Completed" program="Travel in Turkey" done={{ at: '20 Nov 2026', by: 'Saeed Gamal' }} /></CellFrame> };
/** Exited: red tag with the reason. */
export const ParticipantStatusExited: Story = { render: () => <CellFrame width={240}><ParticipantStatusCell status="Exited" program="Travel in Turkey" exit={{ reason: 'withdrawn', sub: 'Stopped responding', at: '18 Nov 2026', by: 'Saad Mohamed' }} /></CellFrame> };
/** Exited and archived: archive-box mark after the reason. */
export const ParticipantStatusExitedArchived: Story = { render: () => <CellFrame width={280}><ParticipantStatusCell status="Exited" program="Travel in Turkey" archived exit={{ reason: 'canceled', sub: 'Rejected by the agency', at: '18 Nov 2026', by: 'Saad Mohamed' }} /></CellFrame> };
/** Completed and archived. */
export const ParticipantStatusCompletedArchived: Story = { render: () => <CellFrame width={240}><ParticipantStatusCell status="Completed" program="Travel in Turkey" archived done={{ at: '20 Nov 2026', by: 'Saeed Gamal' }} /></CellFrame> };
/** Pressed: the status menu under the tag. */
export const ParticipantStatusMenuOpen: Story = { render: () => <CellFrame width={240}><ParticipantStatusCell status="Completed" program="Travel in Turkey" done={{ at: '20 Nov 2026', by: 'Saeed Gamal' }} defaultOpen /></CellFrame> };

/* ----- Participants actions column: the ⋮ menu by status (table menu, right-aligned under the button) */
/** Active row: Mark as complete · Mark as exit. */
export const ParticipantActionsActive: Story = { render: () => <CellFrame width={150} last><ParticipantActionsCell status="Active" program="Travel in Turkey" defaultOpen /></CellFrame> };
/** Completed row: Move back to active · Archive. */
export const ParticipantActionsCompleted: Story = { render: () => <CellFrame width={150} last><ParticipantActionsCell status="Completed" program="Travel in Turkey" done={{ at: '20 Nov 2026', by: 'Saeed Gamal' }} defaultOpen /></CellFrame> };
/** Exited row: Move back to active · Archive · Delete (the trash icon moved here). */
export const ParticipantActionsExited: Story = { render: () => <CellFrame width={150} last><ParticipantActionsCell status="Exited" program="Travel in Turkey" exit={{ reason: 'withdrawn', sub: 'Stopped responding', at: '18 Nov 2026', by: 'Saad Mohamed' }} defaultOpen /></CellFrame> };
/** Archived Exited row: Unarchive · Delete. */
export const ParticipantActionsArchived: Story = { render: () => <CellFrame width={150} last><ParticipantActionsCell status="Exited" archived program="Travel in Turkey" exit={{ reason: 'withdrawn', sub: 'Stopped responding', at: '18 Nov 2026', by: 'Saad Mohamed' }} defaultOpen /></CellFrame> };
/** Closed ⋮ menu: Preview and the kebab. */
export const ParticipantActionsClosed: Story = { render: () => <CellFrame width={150} last><ParticipantActionsCell status="Active" program="Travel in Turkey" /></CellFrame> };

/* ----- Phone / Email */
/** Phone: flag, code and number; click copies, the pen edits. */
export const PhoneSet: Story = { render: () => <CellFrame width={230}><PhoneCell value={['+20', '1001234567']} /></CellFrame> };
export const PhoneEmpty: Story = { render: () => <CellFrame width={230}><PhoneCell value={null} /></CellFrame> };
export const EmailSet: Story = { render: () => <CellFrame width={250}><EmailCell value="hana.adel@mail.com" /></CellFrame> };
export const EmailEmpty: Story = { render: () => <CellFrame width={250}><EmailCell value="" /></CellFrame> };

/* ----- Screening interview */
/** Date only. */
export const ScreeningDate: Story = { render: () => <CellFrame width={190}><ScreeningInterviewCell value="2026-11-28" /></CellFrame> };
/** Date and the 12-hour time of the appointment. */
export const ScreeningDateAndTime: Story = { render: () => <CellFrame width={190}><ScreeningInterviewCell value="2026-11-28" time="15:30" /></CellFrame> };
export const ScreeningEmpty: Story = { render: () => <CellFrame width={190}><ScreeningInterviewCell value="" /></CellFrame> };

/* ----- Appointment */
export const AppointmentPending: Story = { render: () => <CellFrame width={160}><AppointmentCell date="16 June 2026" state="pending" /></CellFrame> };
export const AppointmentConfirmed: Story = { render: () => <CellFrame width={160}><AppointmentCell date="16 June 2026" state="confirmed" /></CellFrame> };
export const AppointmentDeclined: Story = { render: () => <CellFrame width={160}><AppointmentCell date="16 June 2026" state="declined" /></CellFrame> };
export const AppointmentNoShow: Story = { render: () => <CellFrame width={160}><AppointmentCell date="16 June 2026" state="none" /></CellFrame> };
/** "Next appointment" column: the date in its colour, no tooltip. */
export const AppointmentNext: Story = { render: () => <CellFrame width={160}><AppointmentCell date="16 June 2026" state="confirmed" tip={false} /></CellFrame> };

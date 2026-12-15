import type { ControlsSpec } from './useTableControls';

const FLIGHTS = [{ label: 'Arrival Flight', col: 'Arrival Flight', type: 'dq' }, { label: 'Return Flight', col: 'Return Flight', type: 'dq' }] as const;
const NOTES = { label: 'Number of notes', col: 'Notes', type: 'notes' } as const;

/** Study Abroad Documents (`filterFields('saDocs')` / `grpList('saDocs')`, v1.2.0): Assignee, Application status and one filter per document (its status). */
const SA_DOCS = ['Passport', 'Photo', 'CV', 'Bank Statement', 'Medical Certificate'];
export const SA_CONTROLS: Record<'documents' | 'applications' | 'tracker' | 'school-applications', ControlsSpec> = {
  /** Study Abroad School Applications (`filterFields('saSch')` / `grpList('saSch')`): each field shows on the tabs whose table has that column (Status, Offer, Next deadline, Last update are not on every tab). Left out: School, Country (no column). */
  'school-applications': {
    filters: [
      { label: 'Assignee', col: 'Assigned to' }, { label: 'Status', col: 'Status' }, { label: 'Programs', col: 'Program' }, { label: 'Offers', col: 'Offer' }, { label: 'Intake', col: 'Intake' },
      { label: 'Next deadline', col: 'Next deadline', type: 'dq' }, { label: 'Last update', col: 'Last update', type: 'dq' },
    ],
    groups: [{ label: 'Status', col: 'Status' }, { label: 'Program', col: 'Program' }, { label: 'Offer', col: 'Offer' }],
  },
  /** Study Abroad Tracker (`filterFields('saTrack')` / `grpList('saTrack')`). Left out: Partner (no column). */
  tracker: {
    filters: [{ label: 'Assignee', col: 'Assigned to' }, { label: 'English Level', col: 'English Level' }, { label: 'Labels', col: 'Labels' }, { label: 'Screening Interviews', col: 'Screening Interviews', type: 'dq' }, { label: 'Appointments', col: 'Appointments', type: 'dq' }],
    groups: [{ label: 'Assigned to', col: 'Assigned to' }, { label: 'Program', col: 'Program' }, { label: 'English Level', col: 'English Level' }],
  },
  /** Study Abroad Applications (`filterFields('saApps')` / `grpList('saApps')`). Left out: School applications and Partner (the table has no cell with those values), Note created date and Note by. */
  applications: {
    filters: [
      { label: 'Assignee', col: 'Assigned to' }, { label: 'Application status', col: 'Application status' }, { label: 'Programs', col: 'Program' }, { label: 'Nationalities', col: 'Nationality' },
      { label: 'Labels', col: 'Labels' }, { label: 'Applied on', col: 'Applied on', type: 'dq' }, NOTES,
    ],
    groups: [{ label: 'Application status', col: 'Application status' }, { label: 'Program', col: 'Program' }, { label: 'Assigned to', col: 'Assigned to' }, { label: 'Nationality', col: 'Nationality' }],
  },
  documents: {
    filters: [{ label: 'Assignee', col: 'Assigned to' }, { label: 'Application status', col: 'Application status' }, ...SA_DOCS.map((d) => ({ label: d, col: d }))],
    groups: [{ label: 'Application status', col: 'Application status' }, ...SA_DOCS.map((d) => ({ label: d, col: d }))],
  },
};

/**
 * The Filter panel and Group by menu of each Cultural Exchange table, in the prototype's order (`filterFields` / `grpList` of v1.2.0, Travel in Turkey).
 * Left out because the table's cells do not carry the value: Assignee on All Participants and Documents-less pages, Note created date and Note by (the notes themselves),
 * Nationality, the "Documents" and "Payment Status" computed fields, and Age (a number, not a date).
 */
export const CONTROLS: Record<'applications' | 'all-participants' | 'placements' | 'documents' | 'tracker', ControlsSpec> = {
  applications: {
    filters: [
      { label: 'Assignee', col: 'Assigned to' }, { label: 'Stages', col: 'Stage' }, { label: 'Applications Status', col: 'Applications Status' }, { label: 'Partners', col: 'Partner' }, { label: 'Labels', col: 'Labels' },
      { label: 'Enrolled Date', col: 'Enrolled Date', type: 'dq' }, ...FLIGHTS, NOTES,
    ],
    groups: [{ label: 'Status', col: 'Applications Status' }, { label: 'Assigned to', col: 'Assigned to' }, { label: 'Partner', col: 'Partner' }, { label: 'Stage', col: 'Stage' }],
  },
  'all-participants': {
    filters: [
      { label: 'Stages', col: 'Stage' }, { label: 'Application', col: 'Application' }, { label: 'Level of English', col: 'Level of English' }, { label: 'Invoices', col: 'Invoice' }, { label: 'Labels', col: 'Labels' },
      { label: 'Enrolled Date', col: 'Enrolled Date', type: 'dq' }, { label: 'Date of Birth', col: 'Date of Birth', type: 'dq' }, ...FLIGHTS,
    ],
    groups: [{ label: 'Status', col: 'Application' }, { label: 'Stage', col: 'Stage' }, { label: 'Level of English', col: 'Level of English' }, { label: 'Invoice', col: 'Invoice' }],
  },
  placements: {
    filters: [
      { label: 'Assignee', col: 'Assigned to' }, { label: 'Stage', col: 'Stage' }, { label: 'Placement Status', col: 'Status' }, { label: 'Gender', col: 'Gender' }, { label: 'English Level', col: 'English Level' },
      { label: 'Visa Status', col: 'Visa status' }, { label: 'Labels', col: 'Labels' }, { label: 'Sponsor', col: 'Sponsor' }, { label: 'Host Company', col: 'Host company' }, { label: 'Partners', col: 'Partner' },
      { label: 'Participants Start Date', col: 'Start date', type: 'dq' }, { label: 'Participants End Date', col: 'End date', type: 'dq' }, ...FLIGHTS, NOTES,
    ],
    groups: [{ label: 'Placement status', col: 'Status' }, { label: 'Sponsor', col: 'Sponsor' }, { label: 'Assigned to', col: 'Assigned to' }, { label: 'Visa status', col: 'Visa status' }],
  },
  documents: {
    filters: [
      { label: 'Assignee', col: 'Assigned to' }, { label: 'Stages', col: 'Stage' }, { label: 'Passport', col: 'Passport' }, { label: 'Photo', col: 'Photo' }, { label: 'CV', col: 'CV' },
      { label: 'Bank Statement', col: 'Bank Statement' }, { label: 'Medical Certificate', col: 'Medical Certificate' }, { label: 'Last update', col: 'Last update', type: 'dq' }, ...FLIGHTS,
    ],
    groups: [
      { label: 'Assigned to', col: 'Assigned to' }, { label: 'Stage', col: 'Stage' }, { label: 'Passport', col: 'Passport' }, { label: 'Photo', col: 'Photo' }, { label: 'CV', col: 'CV' },
      { label: 'Bank Statement', col: 'Bank Statement' }, { label: 'Medical Certificate', col: 'Medical Certificate' },
    ],
  },
  tracker: {
    filters: [
      { label: 'Assignee', col: 'Assigned to' }, { label: 'Stages', col: 'Stage' }, { label: 'Partner', col: 'Partner' }, { label: 'Sponsor', col: 'Sponsor' }, { label: 'Placement Status', col: 'Placement' },
      { label: 'Label', col: 'Labels' }, { label: 'Invoice', col: 'Invoice' }, { label: 'Visa status', col: 'Visa status' }, { label: 'Enrolled date', col: 'Enrolled date', type: 'dq' },
      { label: 'Reached at', col: 'Reached at', type: 'dq' }, { label: 'Last update', col: 'Last update', type: 'dq' }, ...FLIGHTS, NOTES,
    ],
    groups: [{ label: 'Stage', col: 'Stage' }, { label: 'Visa status', col: 'Visa status' }, { label: 'Assigned to', col: 'Assigned to' }, { label: 'Placement', col: 'Placement' }, { label: 'Partner', col: 'Partner' }, { label: 'Sponsor', col: 'Sponsor' }],
  },
};


import type { RecordControlsSpec } from './useRecordControls';
/** Leads: the prototype's `filterFields('leads')` and `grpList('leads')`, by column key. Left out: Show only (the page is "Active only"), Duplicates, Last update, Note created date, Note by, Next follow-up date, Follow-up status (the records carry no such values), and Group by Created date (month) / Screening interview (week) / Next follow-up date. */
export const LEADS_CONTROLS: RecordControlsSpec = {
  filters: [
    { label: 'Assignee', col: 'assigned' }, { label: 'Statuses', col: 'status' }, { label: 'Sources', col: 'src' }, { label: 'Programs', col: 'prog' }, { label: 'Referrals', col: 'ref' }, { label: 'Labels', col: 'lbl' },
    { label: 'Screening meeting date', col: 'screen', type: 'dq' }, { label: 'Created date', col: 'created', type: 'dq' }, { label: 'Number of notes', col: 'ln', type: 'notes' },
    { label: 'Birth date', col: 'age', type: 'dq' }, { label: 'English level', col: 'eng' }, { label: 'Ranks', col: 'rank' },
  ],
  groups: [
    { label: 'Assigned to', col: 'assigned' }, { label: 'Statuses', col: 'status' }, { label: 'Programs', col: 'prog' }, { label: 'Sources', col: 'src' }, { label: 'Referrals', col: 'ref' }, { label: 'Ranks', col: 'rank' },
    { label: 'Labels', col: 'lbl' }, { label: 'Enrollment status', col: 'est' }, { label: 'English level', col: 'eng' }, { label: 'Gender', col: 'gender' }, { label: 'University', col: 'uni' },
  ],
};

/** Follow-ups: the prototype's `filterFields('follow')` and `grpList('follow')`. Left out: Screening meeting date (the table has no such column) and Note by (the records carry no note authors). */
export const FOLLOWUPS_CONTROLS: RecordControlsSpec = {
  filters: [
    { label: 'Assignee', col: 'assigned' }, { label: 'Statuses', col: 'lstatus' }, { label: 'Sources', col: 'src' }, { label: 'Programs', col: 'program' }, { label: 'Labels', col: 'lbl' },
    { label: 'Created date', col: 'created', type: 'dq' }, { label: 'Last update', col: 'upd', type: 'dq' }, { label: 'Follow-up status', col: 'fst' }, { label: 'Follow-up date', col: 'fdate', type: 'dq' },
    { label: 'Ranks', col: 'rank' }, { label: 'Number of notes', col: 'ln', type: 'notes' },
  ],
  groups: [{ label: 'Assigned to', col: 'assigned' }, { label: 'Rank', col: 'rank' }, { label: 'Follow-up status', col: 'fst' }, { label: 'Program', col: 'program' }],
};

const D = (label: string, col = label) => ({ label, col, type: 'dq' as const });
/**
 * Filter and Group by of the small list tables (`FixtureTable`), from the prototype's `filterFields` / `grpList` of v1.2.0, by the label of the table column they read.
 * Left out: Group by rows whose column the table does not have (Channel, Type on Commissions / Payments, Status / Availability on Host Companies …) and the prototype's date
 * fields on text columns (Program on Reminders / Commissions, Products on Invoices / Payments) — the date field only shows when the column holds dates.
 */
export const LIST_CONTROLS: Record<string, ControlsSpec> = {
  /** Study Abroad Schools and Majors (`filterFields('schools')` / `grpList('schools')`, `…('majors')`). Left out: Group by Level and Country on Majors (no column). */
  sa_schools: { filters: [{ label: 'Status', col: 'Status' }, { label: 'Countries', col: 'Country' }], groups: [{ label: 'Country', col: 'Country' }, { label: 'Status', col: 'Status' }] },
  sa_majors: { filters: [{ label: 'Tuition / year', col: 'Tuition / year' }, { label: 'Next intake', col: 'Next intake' }], groups: [{ label: 'School', col: 'School' }, { label: 'Tuition', col: 'Tuition / year' }] },
  tasks: { filters: [{ label: 'Assignee', col: 'Assigned to' }, { label: 'Status', col: 'Status' }, { label: 'Priorities', col: 'Priority' }, D('Date'), D('Due Date')], groups: [{ label: 'Statuses', col: 'Status' }, { label: 'Priority', col: 'Priority' }] },
  'reminders__all-reminders': { filters: [{ label: 'Status', col: 'Status' }, { label: 'Channels', col: 'Channel' }, D('Program'), D('Sent At')], groups: [] },
  'system-users__staff': { filters: [{ label: 'Roles', col: 'Role' }, D('Added Date')], groups: [{ label: 'Role', col: 'Role' }] },
  'system-users__partners': { filters: [D('Added Date')], groups: [] },
  'system-users__roles': { filters: [{ label: 'Types', col: 'Type' }, D('Created At')], groups: [{ label: 'Type', col: 'Type' }] },
  commissions: { filters: [{ label: 'Status', col: 'Status' }, { label: 'Types', col: 'Type' }, { label: 'Participants', col: 'Participant' }, D('Program'), D('Created')], groups: [{ label: 'Status', col: 'Status' }, { label: 'Type', col: 'Type' }, { label: 'Participant', col: 'Participant' }] },
  'accounting__invoices': { filters: [{ label: 'Status', col: 'Status' }, { label: 'Customers', col: 'Customer' }, D('Created'), D('Due Date'), D('Products')], groups: [{ label: 'Status', col: 'Status' }, { label: 'Customer', col: 'Customer' }] },
  'accounting__payments': { filters: [{ label: 'Invoices', col: 'Invoice' }, { label: 'Customers', col: 'Customer' }, D('Created'), D('Products')], groups: [] },
  'accounting__products': { filters: [D('Created')], groups: [] },
  'all-placements': { filters: [{ label: 'Status', col: 'Status' }, { label: 'Companies', col: 'Company' }, { label: 'Sponsors', col: 'Sponsor' }, { label: 'English Lvl', col: 'English Lvl' }, { label: 'Gender Preference', col: 'Gender Preference' }, { label: 'Availabilities', col: 'Availability' }, D('Deposit')], groups: [{ label: 'Status', col: 'Status' }, { label: 'English Lvl', col: 'English Lvl' }, { label: 'Gender Preference', col: 'Gender Preference' }, { label: 'Availability', col: 'Availability' }] },
  'host-companies': { filters: [{ label: 'Cities', col: 'City' }, { label: 'States', col: 'State' }], groups: [{ label: 'City', col: 'City' }, { label: 'State', col: 'State' }] },
  announcements: { filters: [{ label: 'Status', col: 'Status' }, { label: 'Types', col: 'Type' }, D('Created'), D('Share at'), D('Expire at')], groups: [{ label: 'Statuses', col: 'Status' }, { label: 'Type', col: 'Type' }] },
  universities: { filters: [{ label: 'Status', col: 'Status' }, { label: 'Account Manager', col: 'Account Manager' }, { label: 'Cities', col: 'City' }, { label: 'Countries', col: 'Country' }], groups: [{ label: 'Statuses', col: 'Status' }, { label: 'Account Manager', col: 'Account Manager' }, { label: 'City', col: 'City' }, { label: 'Country', col: 'Country' }] },
};

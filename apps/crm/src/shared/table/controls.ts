import type { ControlsSpec } from './useTableControls';

const FLIGHTS = [{ label: 'Arrival Flight', col: 'Arrival Flight', type: 'dq' }, { label: 'Return Flight', col: 'Return Flight', type: 'dq' }] as const;
const NOTES = { label: 'Number of notes', col: 'Notes', type: 'notes' } as const;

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

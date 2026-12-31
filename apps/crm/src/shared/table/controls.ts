import { VISA_STATUSES } from '@/utils/visa';
import type { ControlsSpec, FilterSpec, FixtureRowLike } from './useTableControls';
import { cellText, isoOfText } from './cells';

const FLIGHTS = [{ label: 'Destination flight', col: 'Destination flight', type: 'dq' }, { label: 'Return flight', col: 'Return flight', type: 'dq' }] as const;
const NOTES = { label: 'Number of notes', col: 'Notes', type: 'notes' } as const;
/* Filter panel fields the cells do not give directly (prototype `FSPEC` getters), read from the row's cells by column label */
const relIso = (t: string) => { const d = new Date(); const n = /^Today/.test(t) ? 0 : /^Yesterday/.test(t) ? 1 : Number(/^(\d+) days?/.exec(t)?.[1] ?? NaN); if (Number.isNaN(n)) return isoOfText(t); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10); };
const latestOf = (c: unknown) => /Latest (.+) by (.+)$/.exec(String((c as { tip?: string } | undefined)?.tip ?? ''));
const NOTE_PEOPLE = ['Mohamed Saeed', 'Ahmad Al-Mashaikh', 'Saad Mohamed', 'Aya Alaa', 'Ehab Mutaweaa'];
/* Choice lists the prototype's panel holds whatever the rows hold (`FC_DEF.assigned`, `LABELS`, `PRT`); `__none` = "None" */
const ASSIGNEES = [...NOTE_PEOPLE, '__none'];
const APP_VALUES = ['Waiting screening', 'In progress', 'Under review', 'Returned', 'Approved by partner', 'Returned to partner', 'Approved'];
const LABEL_LIST = ['Design', 'VIP', 'Urgent', 'Returning', 'Docs missing', '__none'];
const PARTNER_AUTHORS = ['Elif Campus German', 'Travel Gates', 'Global Bridge', 'CIEE'];
/* All Participants filters on the record's own fields, which its cells do not show; in the sample they follow the record number (`CA<n>`, prototype `S.T.ceApps`) */
const caNo = (r: FixtureRowLike) => Number(String(r.id).replace(/\D/g, '')) || 0;
const CA_ASSIGNEE = ['Mohamed Saeed', '', 'Ahmad Al-Mashaikh', 'Saad Mohamed', '', 'Aya Alaa', 'Ehab Mutaweaa'];
const CA_ENGLISH = ['Beginner', 'Intermediate', 'Advanced', ''];
const EX_STG = ['Profile', 'Ticket', 'Interview', 'Visa', 'Travel'];
const VISA_ST = [...VISA_STATUSES];
const PAY_ST = ['Paid', 'Partially Paid', 'Unpaid'];
const PLACE_ST = ['Unassigned', 'Selecting', 'Waiting approval', 'Approved', 'Rejected'];
const DOCS_F = ['Passport missing', 'Photo missing', 'CV missing', 'Bank Statement missing', 'Medical Certificate missing', 'Any Pending', 'Any Rejected', 'All Approved', 'Any not uploaded'];
/** Note created date · Number of notes · Note by, read from the Notes cell's "Latest <date> by <name>" (prototype `ndate` / `nby`). */
const NOTE_FIELDS: FilterSpec[] = [
  { label: 'Note created date', col: 'ndate', x: { type: 'dq', get: (_r, cell) => { const m = latestOf(cell('Notes')); return m ? isoOfText(m[1]) : ''; } } }, NOTES,
  { label: 'Note by', col: 'nby', x: { type: 'multi', values: [...NOTE_PEOPLE, ...PARTNER_AUTHORS], get: (_r, cell) => latestOf(cell('Notes'))?.[2] ?? '' } },
];
/** Last update by date presets, from "Today" / "12 days ago" (prototype `updIso`). */
const LAST_UPD: FilterSpec = { label: 'Last update', col: 'upd', x: { type: 'dq', get: (_r, cell) => relIso(cellText(cell('Last update'))) } };
/** Documents (prototype `doc`): a missing document, or the state of all of them. */
const DOC_NAMES = ['Passport', 'Photo', 'CV', 'Bank Statement', 'Medical Certificate'];
const DOCS_FIELD: FilterSpec = { label: 'Documents', col: 'doc', x: { type: 'multi', values: DOCS_F, get: (_r, cell) => {
  const st = DOC_NAMES.map((d) => [d, cellText(cell(d))] as const).filter(([, t]) => t);
  const out = st.filter(([, t]) => t === 'Not uploaded').map(([d]) => `${d} missing`);
  if (st.some(([, t]) => t === 'Pending')) out.push('Any Pending'); if (st.some(([, t]) => t === 'Rejected')) out.push('Any Rejected');
  if (st.length && st.every(([, t]) => t === 'Approved')) out.push('All Approved'); if (st.some(([, t]) => t === 'Not uploaded')) out.push('Any not uploaded');
  return out;
} } };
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
  /** Study Abroad Tracker (`filterFields('saSch')` / `grpList('saSch')` on `sa/tracker`): each field shows on the tabs whose table has its column, in the prototype's order.
   * Left out: the School and Country groups (no column). Archived is the last field, on Exited only; the Tracker page keeps it off the other tabs. */
  tracker: {
    filters: [
      { label: 'Assignee', col: 'Assigned to', force: true }, { label: 'Stages', col: 'Stage', force: true }, { label: 'Application status', col: 'Application status', force: true }, { label: 'Status', col: 'Status', force: true }, { label: 'Left at stage', col: 'Left at stage', force: true },
      { label: 'Passports', col: 'Passport', force: true }, { label: 'Photos', col: 'Photo', force: true }, { label: 'CVs', col: 'CV', force: true }, { label: 'Bank Statement', col: 'Bank Statement', force: true }, { label: 'Medical Certificate', col: 'Medical Certificate', force: true },
      { label: 'Application deadline', col: 'Application deadline', type: 'dq', force: true }, { label: 'Programs', col: 'Program', force: true }, { label: 'Exit reason', col: 'Exit reason', force: true }, { label: 'Offers', col: 'Offer', force: true },
      { label: 'School answer so far', col: 'School answer so far', force: true }, { label: 'Days waiting', col: 'Days waiting', force: true }, { label: 'Channels', col: 'Channel', force: true }, { label: 'University informed', col: 'University informed', force: true },
      { label: 'Closed by', col: 'Closed by', force: true }, { label: 'Refunds', col: 'Refund', force: true }, { label: 'Requests', col: 'Request', force: true }, { label: 'Visa status', col: 'Visa status', force: true }, { label: 'Intake', col: 'Intake', force: true },
      { label: 'Program starts', col: 'Program starts', type: 'dq', force: true }, { label: 'Destination flight', col: 'Destination flight', type: 'dq', force: true }, { label: 'Return flight', col: 'Return flight', type: 'dq', force: true },
      { label: 'Joined date', col: 'Joined date', type: 'dq', force: true }, { label: 'Rate', col: 'Rate', force: true }, { label: 'Submitted', col: 'Submitted', type: 'dq', force: true }, { label: 'School reference', col: 'School reference', force: true },
      { label: 'Offer date', col: 'Offer date', type: 'dq', force: true }, { label: 'Accept by', col: 'Accept by', type: 'dq', force: true }, { label: 'Deposit due', col: 'Deposit due', type: 'dq', force: true }, { label: 'Exited on', col: 'Exited on', type: 'dq', force: true },
      { label: 'Last update', col: 'Last update', x: { type: 'dq', ifColumn: true, get: (_r, cell) => relIso(cellText(cell('Last update'))) } },
      { label: 'Archived', col: 'Archived', x: { type: 'multi', values: ['Archived', 'Not archived'], get: (r) => ((r as { arch?: number }).arch ? 'Archived' : 'Not archived') } },
    ],
    groups: [
      { label: 'Status', col: 'Status' }, { label: 'Program', col: 'Program' }, { label: 'Stage', col: 'Stage' }, { label: 'Initial Offer', col: 'Offer' }, { label: 'Application status', col: 'Application status' },
      { label: 'Passport', col: 'Passport' }, { label: 'Photo', col: 'Photo' }, { label: 'CV', col: 'CV' }, { label: 'Bank Statement', col: 'Bank Statement' }, { label: 'Medical Certificate', col: 'Medical Certificate' },
      { label: 'Next deadline', col: 'Application deadline' }, { label: 'Channel', col: 'Channel' }, { label: 'School answer so far', col: 'School answer so far' }, { label: 'Days waiting', col: 'Days waiting' },
      { label: 'University informed', col: 'University informed' }, { label: 'Visa status', col: 'Visa status' }, { label: 'Request', col: 'Request' },
    ],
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
    groups: [{ label: 'Status', col: 'Application status' }, ...SA_DOCS.map((d) => ({ label: d, col: d }))],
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
      { label: 'Assignee', col: 'Assigned to', values: ASSIGNEES }, { label: 'Stages', col: 'Stage' }, { label: 'Applications Status', col: 'Applications Status', values: APP_VALUES }, { label: 'Partners', col: 'Partner' }, { label: 'Labels', col: 'Labels', values: LABEL_LIST },
      { label: 'Age', col: 'Age', type: 'dq', force: true }, { label: 'Enrolled Date', col: 'Enrolled Date', type: 'dq' }, ...FLIGHTS, ...NOTE_FIELDS,
    ],
    groups: [{ label: 'Status', col: 'Applications Status' }, { label: 'Assigned to', col: 'Assigned to' }, { label: 'Partner', col: 'Partner' }, { label: 'Stage', col: 'Stage' }],
  },
  'all-participants': {
    filters: [
      { label: 'Assignee', col: 'assigned', x: { type: 'multi', values: NOTE_PEOPLE, none: true, get: (r) => CA_ASSIGNEE[caNo(r) % 7]! } },
      { label: 'Stages', col: 'Stage' }, { label: 'Application', col: 'Application', values: APP_VALUES },
      { label: 'Level of English', col: 'eng', x: { type: 'multi', values: ['Beginner', 'Advanced'], get: (r) => CA_ENGLISH[caNo(r) % 4]! } },
      { label: 'Invoices', col: 'pay', x: { type: 'multi', values: ['Open', 'Partially Paid'], get: (r) => (caNo(r) % 3 === 0 ? 'Open' : 'Partially Paid') } }, { label: 'Labels', col: 'Labels', values: LABEL_LIST },
      { label: 'Enrolled Date', col: 'Enrolled Date', type: 'dq' }, { label: 'Date of Birth', col: 'Date of Birth', type: 'dq' }, ...FLIGHTS,
    ],
    groups: [{ label: 'Status', col: 'Application' }, { label: 'Stage', col: 'Stage' }, { label: 'Level of English', col: 'Level of English' }, { label: 'Invoice', col: 'Invoice' }],
  },
  placements: {
    filters: [
      { label: 'Assignee', col: 'Assigned to', values: ASSIGNEES }, { label: 'Stage', col: 'Stage' }, { label: 'Placement Status', col: 'Placement status', values: PLACE_ST }, { label: 'Gender', col: 'Gender', values: ['Male', 'Female'] }, { label: 'English Level', col: 'English Level' },
      { label: 'Visa Status', col: 'Visa status', values: VISA_ST }, { label: 'Labels', col: 'Labels', values: LABEL_LIST }, { label: 'Sponsor', col: 'Sponsor', values: ['CIEE', 'Intrax', 'InterExchange'] }, { label: 'Host Company', col: 'Placement status', x: { type: 'multi', ifColumn: true, values: ['Cedar Point', 'Six Flags', 'Hyatt Resort', 'Camp Pinewood'], get: (_r, cell) => (cell('Placement status') as { pv?: { items?: { host?: string }[] } } | undefined)?.pv?.items?.[0]?.host ?? '' } }, { label: 'Partners', col: 'Partner' },
      { label: 'Participants Start Date', col: 'Start date', type: 'dq' }, { label: 'Participants End Date', col: 'End date', type: 'dq' }, ...FLIGHTS, ...NOTE_FIELDS,
    ],
    groups: [{ label: 'Placement status', col: 'Placement status' }, { label: 'Sponsor', col: 'Sponsor' }, { label: 'Assigned to', col: 'Assigned to' }, { label: 'Visa status', col: 'Visa status' }],
  },
  documents: {
    filters: [
      { label: 'Assignee', col: 'Assigned to', values: ASSIGNEES }, DOCS_FIELD, { label: 'Stages', col: 'Stage' },
      { label: 'Placement Status', col: 'place', x: { type: 'multi', values: PLACE_ST, get: (_r, cell) => cellText(cell('Placement status')) } },
      { label: 'Payment Status', col: 'pay', x: { type: 'multi', values: PAY_ST, get: (r) => (r as { pay?: string }).pay ?? '' } },
      { label: 'Visa Status', col: 'visa', x: { type: 'multi', values: VISA_ST, get: (_r, cell) => cellText(cell('Visa status')) } },
      { label: 'Passport', col: 'Passport' }, { label: 'Photo', col: 'Photo' }, { label: 'CV', col: 'CV' },
      { label: 'Bank Statement', col: 'Bank Statement' }, { label: 'Medical Certificate', col: 'Medical Certificate' }, LAST_UPD, ...FLIGHTS,
    ],
    groups: [
      { label: 'Assigned to', col: 'Assigned to' }, { label: 'Stage', col: 'Stage' }, { label: 'Passport', col: 'Passport' }, { label: 'Photo', col: 'Photo' }, { label: 'CV', col: 'CV' },
      { label: 'Bank Statement', col: 'Bank Statement' }, { label: 'Medical Certificate', col: 'Medical Certificate' },
    ],
  },
  tracker: {
    filters: [
      { label: 'Assignee', col: 'Assigned to', values: ASSIGNEES }, { label: 'Stages', col: 'Stage', values: EX_STG }, { label: 'Partner', col: 'Partner' }, { label: 'Sponsor', col: 'Sponsor', values: ['CIEE', 'Intrax', 'InterExchange'] }, { label: 'Placement Status', col: 'Placement status', values: PLACE_ST },
      { label: 'Label', col: 'Labels', values: LABEL_LIST },
      { label: 'Invoice', col: 'pay', x: { type: 'multi', values: ['Paid', 'Partially Paid', 'Unpaid'], get: (r) => (r as { pay?: string }).pay ?? '' } }, { label: 'Visa status', col: 'Visa status', values: VISA_ST }, { label: 'Enrolled date', col: 'Enrolled date', type: 'dq' },
      { label: 'Reached at', col: 'Reached at', type: 'dq' }, LAST_UPD, { label: 'Applications Status', col: 'Applications Status' }, { label: 'Participant status', col: 'Participant status', x: { type: 'multi', ifColumn: true, derive: true,
        /* status and exit reason only: the refund and withdrawal-request tags are not part of the value (prototype `pstOf`) */
        get: (_r, cell) => cellText(cell('Participant status')).replace(/ (Refunded|Refund pending)$/, '').replace('Withdrawal requested', 'Active') } },
      /* the step columns of the open stage (prototype `autoSpec`: a choice column with two values or more) */
      ...['Flight booked', 'Ticket uploaded', 'Interview booked', 'Interview passed', 'Pre-departure briefing', 'Arrival confirmed'].map((l): FilterSpec => ({ label: l, col: l, x: { type: 'multi', ifColumn: true, derive: true, get: (_r, cell) => (cellText(cell(l)) === 'Done' ? 'Done' : 'Not done') } })),
      { label: 'Application form', col: 'Application', force: true }, { label: 'Passport copy', col: 'Passport', force: true }, { label: 'Photo', col: 'Photo', force: true },
      { label: 'Program Start & End Date', col: 'Program Start & End Date', type: 'dq', force: true }, ...FLIGHTS.map((f) => ({ ...f, force: true })), ...NOTE_FIELDS,
      /* 13 Dec (Saeed): Archived is no tab — it is the last field (prototype `ARCH_SP`). Nothing picked = archived records stay out (`pstArchOk`), applied by the Tracker page. */
      { label: 'Archived', col: 'Archived', x: { type: 'multi', values: ['Archived', 'Not archived'], get: (r) => ((r as { arch?: number }).arch ? 'Archived' : 'Not archived') } },
    ],
    groups: [{ label: 'Stage', col: 'Stage' }, { label: 'Visa status', col: 'Visa status' }, { label: 'Assigned to', col: 'Assigned to' }, { label: 'Placement status', col: 'Placement status' }, { label: 'Partner', col: 'Partner' }, { label: 'Sponsor', col: 'Sponsor' }],
  },
};


import type { RecordControlsSpec } from './useRecordControls';
/* Filter panel fields with no column (prototype `FSPEC`, `DUP_V`, `NOTE_BY`) */
const DUP_V = ['Duplicate email', 'Duplicate phone', 'Exclude duplicates - Email', 'Exclude duplicates - Phone number'];
const DUP_X: Record<string, string> = { 'Duplicate email': 'Exclude duplicates - Email', 'Exclude duplicates - Email': 'Duplicate email', 'Duplicate phone': 'Exclude duplicates - Phone number', 'Exclude duplicates - Phone number': 'Duplicate phone' };
const NOTE_BY = ['Mohamed Saeed', 'Ahmad Al-Mashaikh', 'Saad Mohamed', 'Aya Alaa', 'Ehab Mutaweaa'];
type LeadLike = { dup?: boolean; lnLatest?: { by: string; on: string; fu?: { date: string; done: boolean } } | null };
const fuStatus = (r: LeadLike) => { const f = r.lnLatest?.fu; if (!f) return ''; if (f.done) return 'Resolved'; const t = new Date().toISOString().slice(0, 10); return f.date < t ? 'Overdue' : f.date === t ? 'Due today' : 'Upcoming'; };
/** Duplicates (prototype `dupPass`): a duplicate lead counts as a duplicate e-mail and phone. */
export function dupPass(set: string[], r: LeadLike): boolean {
  const d = !!r.dup; const has = (x: string) => set.includes(x);
  const anyPos = has('Duplicate email') || has('Duplicate phone');
  if (anyPos && !d) return false;
  if ((has('Exclude duplicates - Email') || has('Exclude duplicates - Phone number')) && d) return false;
  return true;
}
/** Leads: the prototype's `filterFields('leads')` and `grpList('leads')`, by column key. Left out: Show only (the page is "Active only"), Duplicates, Last update, Note created date, Note by, Next follow-up date, Follow-up status (the records carry no such values), and Group by Created date (month) / Screening interview (week) / Next follow-up date. */
export const LEADS_CONTROLS: RecordControlsSpec = {
  filters: [
    { label: 'Assignee', col: 'assigned' },
    { label: 'Statuses', col: 'status' }, { label: 'Sources', col: 'src' }, { label: 'Programs', col: 'prog' }, { label: 'Referrals', col: 'ref' }, { label: 'Labels', col: 'lbl' },
    { label: 'Screening meeting date', col: 'screen', type: 'dq' }, { label: 'Created date', col: 'created', type: 'dq' }, { label: 'Last update', col: 'upd', type: 'dq' },
    { label: 'Duplicates', col: 'dup', x: { type: 'dup', values: DUP_V, excludes: DUP_X } },
    { label: 'Note created date', col: 'ndate', x: { type: 'dq', get: ((r: LeadLike) => (r.lnLatest ? [r.lnLatest.on] : [])) as never } }, { label: 'Number of notes', col: 'ln', type: 'notes' },
    { label: 'Note by', col: 'nby', x: { type: 'multi', values: NOTE_BY, get: ((r: LeadLike) => (r.lnLatest ? [r.lnLatest.by] : [])) as never } },
    { label: 'Next follow-up date', col: 'nfu', x: { type: 'dq', none: true, get: ((r: LeadLike) => (r.lnLatest?.fu && !r.lnLatest.fu.done ? r.lnLatest.fu.date : '')) as never } },
    { label: 'Follow-up status', col: 'fus', x: { type: 'multi', values: ['Overdue', 'Due today', 'Upcoming', 'Resolved'], none: true, get: ((r: LeadLike) => fuStatus(r)) as never } },
    { label: 'Birth date', col: 'age', type: 'dq' }, { label: 'English level', col: 'eng' }, { label: 'Ranks', col: 'rank' },
    { label: 'Show only', col: 'show', x: { type: 'radio', values: ['Show all', 'Active only', 'Archived only'], def: 'Active only' } },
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
    { label: 'Screening meeting date', col: 'screen', x: { type: 'dq', none: true, get: (() => '') as never } },
    { label: 'Created date', col: 'created', type: 'dq' }, { label: 'Last update', col: 'upd', type: 'dq' }, { label: 'Follow-up status', col: 'fst' }, { label: 'Follow-up date', col: 'fdate', type: 'dq' },
    { label: 'Note by', col: 'nby', x: { type: 'multi', values: NOTE_BY, get: ((r: LeadLike) => (r.lnLatest ? [r.lnLatest.by] : [])) as never } },
    { label: 'Ranks', col: 'rank' }, { label: 'Number of notes', col: 'ln', type: 'notes' },
  ],
  groups: [{ label: 'Assigned to', col: 'assigned' }, { label: 'Rank', col: 'rank' }, { label: 'Follow-up status', col: 'fst' }, { label: 'Program', col: 'program' }],
};

const D = (label: string, col = label) => ({ label, col, type: 'dq' as const, force: true }) /* the prototype offers these date fields even on text columns (Program, Products, Deposit) */;
/**
 * Filter and Group by of the small list tables (`FixtureTable`), from the prototype's `filterFields` / `grpList` of v1.2.0, by the label of the table column they read.
 * Left out: Group by rows whose column the table does not have (Channel, Type on Commissions / Payments, Status / Availability on Host Companies …) and the prototype's date
 * fields on text columns (Program on Reminders / Commissions, Products on Invoices / Payments) — the date field only shows when the column holds dates.
 */
export const LIST_CONTROLS: Record<string, ControlsSpec> = {
  /** Study Abroad Schools and Majors (`filterFields('schools')` / `grpList('schools')`, `…('majors')`). Left out: Group by Level and Country on Majors (no column). */
  sa_schools: { filters: [{ label: 'Status', col: 'Status' }, { label: 'Countries', col: 'Country' }], groups: [{ label: 'Country', col: 'Country' }, { label: 'Status', col: 'Status' }] },
  sa_majors: { filters: [{ label: 'Tuition / year', col: 'Tuition / year' }, { label: 'Next intake', col: 'Next intake' }], groups: [{ label: 'School', col: 'School' }, { label: 'Degree level', col: '', key: 'g:level' }, { label: 'Country', col: '', key: 'g:cc' }, { label: 'Tuition / year', col: 'Tuition / year' }] },
  tasks: { filters: [{ label: 'Assignee', col: 'Assigned to' }, { label: 'Status', col: 'Status' }, { label: 'Priorities', col: 'Priority' }, D('Date'), D('Due Date')], groups: [{ label: 'Statuses', col: 'Status' }, { label: 'Priority', col: 'Priority' }] },
  'reminders__all-reminders': { filters: [{ label: 'Status', col: 'Status' }, { label: 'Channels', col: 'Channel' }, D('Program'), D('Sent At')], groups: [] },
  'system-users__staff': { filters: [{ label: 'Roles', col: 'Role' }, D('Added Date')], groups: [{ label: 'Role', col: 'Role' }] },
  'system-users__partners': { filters: [D('Added Date')], groups: [] },
  'system-users__roles': { filters: [{ label: 'Types', col: 'Type' }, D('Created At')], groups: [{ label: 'Type', col: 'Type' }] },
  commissions: { filters: [{ label: 'Status', col: 'Status' }, { label: 'Types', col: 'Type' }, { label: 'Participants', col: 'Participant' }, D('Program'), D('Created')], groups: [{ label: 'Status', col: 'Status' }, { label: 'Type', col: 'Type' }, { label: 'Participant', col: 'Participant' }] },
  'accounting__invoices': { filters: [{ label: 'Status', col: 'Status' }, { label: 'Products', col: 'Products' }, D('Created'), D('Due Date')], groups: [{ label: 'Status', col: 'Status' }, { label: 'Products', col: 'Products' }] },
  'accounting__payments': { filters: [{ label: 'Status', col: 'Status' }, { label: 'Products', col: 'Products' }, { label: 'Methods', col: 'Method' }, D('Created')], groups: [] },
  'accounting__products': { filters: [D('Created')], groups: [] },
  'all-placements': { filters: [{ label: 'Status', col: 'Status' }, { label: 'Companies', col: 'Company' }, { label: 'Sponsors', col: 'Sponsor' }, { label: 'English Lvl', col: 'English Lvl' }, { label: 'Gender Preference', col: 'Gender Preference' }, { label: 'Availabilities', col: 'Availability' }, D('Deposit')], groups: [{ label: 'Status', col: 'Status' }, { label: 'English Lvl', col: 'English Lvl' }, { label: 'Gender Preference', col: 'Gender Preference' }, { label: 'Availability', col: 'Availability' }] },
  'host-companies': { filters: [{ label: 'Cities', col: 'City' }, { label: 'States', col: 'State' }], groups: [{ label: 'City', col: 'City' }, { label: 'State', col: 'State' }] },
  announcements: { filters: [{ label: 'Status', col: 'Status' }, { label: 'Types', col: 'Type' }, D('Created'), D('Share at'), D('Expire at')], groups: [{ label: 'Statuses', col: 'Status' }, { label: 'Type', col: 'Type' }] },
  universities: { filters: [{ label: 'Status', col: 'Status' }, { label: 'Account Manager', col: 'Account Manager' }, { label: 'Cities', col: 'City' }, { label: 'Countries', col: 'Country' }], groups: [{ label: 'Statuses', col: 'Status' }, { label: 'Account Manager', col: 'Account Manager' }, { label: 'City', col: 'City' }, { label: 'Country', col: 'Country' }] },
};

/** The Filter fields and Group by rows each Study Abroad Tracker tab offers (the prototype derives them from that tab's columns); `Exited pending` is the requests view. */
const TRACKER_TABS: Record<string, [filters: string, groups: string]> = {
  All: ['Assignee|Stages|Programs|Offers|Intake|Last update', 'Program|Stage|Initial Offer'],
  Shortlist: ['Assignee|Programs|Channels|Intake', 'Status|Program|Channel'],
  Preparing: ['Assignee|Application status|Status|Passports|Photos|CVs|Bank Statement|Medical Certificate|Application deadline|Channels|Intake|Last update', 'Status|Program|Application status|Passport|Photo|CV|Bank Statement|Medical Certificate|Next deadline|Channel'],
  'Uni Application': ['Assignee|Application deadline|Intake|Last update', 'Status|Program|Next deadline'],
  Offer: ['Assignee|Status|Programs|School answer so far|Days waiting|Intake|Submitted|School reference', 'Status|Program|School answer so far|Days waiting'],
  Deposit: ['Assignee|Status|Programs|Offers|University informed|Intake|Offer date|Accept by|Deposit due', 'Status|Program|Initial Offer|University informed'],
  'Final Offer': ['Assignee|University informed|Intake|Program starts|Last update', 'Status|Program|University informed'],
  Visa: ['Assignee|Visa status|Intake|Program starts|Last update', 'Status|Program|Visa status'],
  Flight: ['Assignee|Intake|Program starts|Destination flight|Return flight|Last update', 'Status|Program'],
  Commission: ['Assignee|Programs|Intake|Joined date|Last update', 'Status|Program'],
  Completed: ['Assignee|Intake|Joined date|Rate', 'Status|Program'],
  'Exited pending': ['Assignee|Programs|Requests', 'Program|Request'],
  Exited: ['Assignee|Left at stage|Programs|Exit reason|University informed|Closed by|Refunds|Intake|Exited on|Archived', 'Status|Program'],
};
/* The SA Tracker's choice lists, read from the open tab's rows as the prototype's `autoSpec` reads them: the record's text (not the cell's), "None" when a row has none, date presets when the texts parse as dates */
const blank = (t: string) => !t || t === '—' || t === '–';
const filterText = (c: unknown) => { const x = c as { ft?: string; t?: string } | undefined; const t = x?.ft ?? cellText(c as never); return blank(t) ? '' : t; };
/** Prototype `fuParse`: whatever the browser's `Date` takes, so "Sep 2027", "REF-48014" and "10%" are dates there too. */
const protoIso = (t: string) => { const d = new Date(t); return !t || Number.isNaN(d.getTime()) ? '' : new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
function saField(f: FilterSpec, tab: string, rows: { cells: unknown[] }[], at: (label: string) => number): FilterSpec {
  const col = f.col;
  const texts = (get: (c: unknown) => string) => rows.map((r) => get(r.cells[at(col)]));
  const multi = (get: (c: unknown) => string, fixed?: string[]): FilterSpec => {
    const all = texts(get); const values = fixed ?? [...new Set(all.filter(Boolean))];
    return { label: f.label, col, x: { type: 'multi', values: all.some((t) => !t) && !fixed ? [...values, '__none'] : values, get: (_r, cell) => get(cell(col)) } };
  };
  const dq: FilterSpec = { label: f.label, col, x: { type: 'dq', none: true, get: (_r, cell) => protoIso(filterText(cell(col))) } };
  switch (f.label) {
    case 'Assignee': return multi(filterText, ASSIGNEES);
    case 'Programs': return multi((c) => (c as { sv?: string } | undefined)?.sv ?? '');
    case 'Offers': case 'Days waiting': case 'Requests': return multi(filterText);
    case 'University informed': return multi((c) => /^(Not informed|Informed)/.exec(filterText(c))?.[1] ?? '', ['Informed', 'Not informed', '__none']);
    case 'Visa status': return multi(filterText, VISA_ST.filter((v) => v !== 'Not started'));
    case 'Intake': case 'School reference': case 'Rate': case 'Program starts': case 'Destination flight': case 'Return flight': return dq;
    case 'Application deadline': return tab === 'Preparing' || tab === 'Uni Application' ? multi(filterText) : f;
    default: return f;
  }
}
export function trackerControls(tab: string, fixture?: { cols: { label: string }[]; rows: { cells: unknown[] }[] }): ControlsSpec {
  const [f, g] = TRACKER_TABS[tab] ?? TRACKER_TABS.All!;
  const fields = f.split('|'), groups = g.split('|');
  const at = (label: string) => fixture?.cols.findIndex((c) => c.label === label) ?? -1;
  return { filters: SA_CONTROLS.tracker.filters.filter((x) => fields.includes(x.label)).map((x) => (fixture ? saField(x, tab, fixture.rows, at) : x)), groups: SA_CONTROLS.tracker.groups.filter((x) => groups.includes(x.label)) };
}

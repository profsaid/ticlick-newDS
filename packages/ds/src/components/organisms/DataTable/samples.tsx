import { Flag } from '@/components/atoms/Flag';
import { SCHOOL_COUNTRIES } from '@/components/organisms/SchoolsStep/schoolsFixture';
import programsFixture from '@ticlick/mocks/data/sample__programs.json';
import { Icon } from '@/components/atoms/Icon';
import leadsFixture from '@ticlick/mocks/data/sample__leads.json';
import followFixture from '@ticlick/mocks/data/sample__followups.json';
import trackerFixture from '@ticlick/mocks/data/sample__ce-tracker.json';
import { InvoiceCell, type InvoiceState } from '@/components/molecules/InvoiceCell';
import { PlacementCell, PLACEMENTS, type PlacementState } from '@/components/molecules/PlacementCell';
import { ProgramDatesCell, type DatesState } from '@/components/molecules/ProgramDatesCell';
import { ApplicationStatusCell, type ApplicationStatus } from '@/components/molecules/ApplicationStatusCell';
import { DocumentCell, type DocumentStatus } from './cells/DocumentCell';
import { StageCell } from './cells/StageCell';
import { EditableField, fcFmtDate } from '@/components/molecules/EditableField';
import { RankTag } from '@/components/atoms/RankTag';
import { FlightCell, type Flight } from '@/components/molecules/FlightCell';
import { NameCell, EmailCell, PhoneCell, AssigneeCell, ProgramsCell, LabelsCell, NotesCell, StatusCell, ActionsCell, EnrollCell, ScreeningInterviewCell, DateCell, PartnerCell, ParticipantStatusCell, ParticipantActionsCell } from './cells';
import type { DoneRecord, ExitRecord, ProgramStatus, WithdrawalRequest } from '@/components/molecules/ParticipantStatusTag/shared';
import { exitReasonOf } from '@/components/molecules/ParticipantStatusTag/shared';
import type { TrackerView } from '@/components/organisms/TrackerStatusTabs';
import { FitList } from './FitList';
import type { DataTableColumn, TableRow } from './types';

/** The first 25 leads of the prototype's Leads table (`fixtures/leads.json`, extracted from the prototype page). */
export interface LeadRow extends TableRow {
  name: string; code: string; email: string; assigned: string; status: string; rank: 'Hot' | 'Warm' | 'Cold'; prog: string[]; labels: string[]; progs: string[];
  src: string; created: string; upd: string; ln: number; mn: number; ref: string; si: { time: string } | null;
  lnLatest: { on: string; by: string; at: string } | null;
  f: { eng: string; uni: string; age: string; phone: [string, string]; wa: [string, string] | null; screen: string; gender: string; partner: string };
}
export const LEADS = leadsFixture as unknown as LeadRow[];
const LEAD_ICON = (n: string) => (n.startsWith('tc-') ? `tc:${n.slice(3)}` : `vx:${n}`);
const T = (c: DataTableColumn<LeadRow>) => c;
/** Leads columns in the prototype's order, widths and header icons. `wa` (Whatsapp Number) is hidden by default. */
export const LEAD_COLUMNS: DataTableColumn<LeadRow>[] = [
  T({ key: 'name', label: 'Lead', sortable: true, icon: LEAD_ICON('tc-lead'), render: (r) => <NameCell name={r.name} code={r.code} archived={r.archived} duplicate={r.dup} />, text: (r) => r.name }),
  T({ key: 'email', label: 'Email', width: 250, sortable: true, icon: 'vx:sms', copy: (r) => r.email, render: (r) => <EmailCell value={r.email} /> }),
  T({ key: 'phone', label: 'Phone Number', width: 230, icon: 'vx:call', render: (r) => <PhoneCell value={r.f.phone} />, text: (r) => r.f.phone.join(' ') }),
  T({ key: 'wa', label: 'Whatsapp Number', width: 230, hidden: true, icon: 'vx:call', render: (r) => <PhoneCell value={r.f.wa} label="Whatsapp Number" /> }),
  T({ key: 'assigned', label: 'Assigned to', sortable: true, icon: 'vx:user-tick', render: (r) => <AssigneeCell value={r.assigned} /> }),
  T({ key: 'gender', label: 'Gender', width: 120, icon: 'vx:profile-2user', render: (r) => <EditableField type="dd" label="Gender" value={r.f.gender} /> , text: (r) => r.f.gender }),
  T({ key: 'eng', label: 'English Level', width: 180, icon: LEAD_ICON('tc-english-level'), render: (r) => <EditableField type="dd" label="English Level" value={r.f.eng} />, text: (r) => r.f.eng }),
  T({ key: 'uni', label: 'University', width: 220, icon: LEAD_ICON('tc-university'), render: (r) => <EditableField type="dd" label="University" value={r.f.uni} />, text: (r) => r.f.uni }),
  T({ key: 'age', label: 'Age', width: 100, icon: 'vx:cake', filter: { kind: 'date', date: (r: LeadRow) => r.f.age }, render: (r) => <EditableField type="date" label="Age" value={r.f.age} age />, text: (r) => r.f.age }),
  T({ key: 'screen', label: 'Screening Interviews', width: 190, icon: LEAD_ICON('tc-embassy-interview'), filter: { kind: 'date', date: (r: LeadRow) => r.f.screen }, render: (r) => <ScreeningInterviewCell value={r.f.screen} time={r.si?.time} />, text: (r) => r.f.screen }),
  T({ key: 'mn', label: 'Meetings Note', width: 150, icon: 'vx:note-text', render: (r) => <NotesCell count={r.mn} />, text: (r) => String(r.mn) }),
  T({ key: 'ln', label: 'Lead Notes', width: 170, icon: 'vx:note-text', filter: { kind: 'notes', dates: (r: LeadRow) => (r.lnLatest ? [r.lnLatest.on] : []), count: (r: LeadRow) => r.ln }, render: (r) => <NotesCell count={r.ln} latest={r.lnLatest ? { on: r.lnLatest.at, by: r.lnLatest.by } : undefined} />, text: (r) => String(r.ln) }),
  T({ key: 'status', label: 'Status', width: 150, sortable: true, icon: 'vx:status', render: (r) => <StatusCell variant="editable" value={r.status} />, text: (r) => r.status }),
  T({ key: 'prog', label: 'Programs', width: 240, sortable: true, icon: 'vx:note-text', render: (r) => <ProgramsCell value={r.prog} />, text: (r) => r.prog.join(', '), filter: { kind: 'choice', values: (r: LeadRow) => r.prog } }),
  T({ key: 'rank', label: 'Ranks', width: 130, sortable: true, icon: LEAD_ICON('tc-ranking'), render: (r) => <EditableField type="single" label="Ranks" value={r.rank} render={(v) => <RankTag value={v as LeadRow['rank']} />} />, text: (r) => r.rank, groupLabel: (g) => (['Hot', 'Warm', 'Cold'].includes(g) ? <RankTag value={g as LeadRow['rank']} /> : g), groupOrder: ['Hot', 'Warm', 'Cold'] }),
  T({ key: 'lbl', label: 'Labels', icon: 'vx:tag', render: (r) => <LabelsCell value={r.labels} />, text: (r) => r.labels.join(', ') }),
  T({ key: 'ref', label: 'Referral', width: 210, icon: LEAD_ICON('tc-lead-source'), render: (r) => (r.ref ? <span className="cell">{r.ref}</span> : <span className="text-grey-500">—</span>), text: (r) => r.ref }),
  T({ key: 'src', label: 'Source', width: 150, sortable: true, icon: LEAD_ICON('tc-lead-source'), render: (r) => <EditableField type="short" label="Source" value={r.src} lock="Source is set automatically from the lead form" />, text: (r) => r.src }),
  T({ key: 'created', label: 'Created Date', width: 160, icon: 'vx:note-text', filter: { kind: 'date', date: (r: LeadRow) => r.created }, render: (r) => <span className="cell">{fcFmtDate(r.created)}</span>, text: (r) => r.created }),
  T({ key: 'upd', label: 'Last Update', width: 170, sortable: true, icon: 'vx:clock', filter: { kind: 'choice' }, render: (r) => <DateCell days={+r.upd} what="" />, text: (r) => r.upd }),
  T({ key: 'partner', label: 'Partner', width: 180, icon: LEAD_ICON('tc-partner'), render: (r) => <PartnerCell value={r.f.partner} />, text: (r) => r.f.partner }),
  T({ key: 'penr', label: 'Program Enrolled', width: 200, icon: LEAD_ICON('tc-enrolled'), render: (r) => (r.progs.length ? <FitList items={r.progs} /> : <span className="text-grey-500">—</span>), text: (r) => r.progs.join(', ') }),
  T({ key: 'est', label: 'Enroll Status', width: 150, icon: LEAD_ICON('tc-enrolled'), render: (r) => <span className={r.progs.length ? 'pill !h-7 bg-green-100 text-green-700' : 'pill !h-7 bg-grey-100 text-grey-700'}>{r.progs.length ? 'Enrolled' : 'Not Enrolled'}</span>, text: (r) => (r.progs.length ? 'Enrolled' : 'Not Enrolled') }),
  T({ key: 'enr', label: 'Enroll', sortable: true, icon: LEAD_ICON('tc-lead-convert'), render: (r) => <EnrollCell enrolled={!!r.progs.length} />, text: (r) => (r.progs.length ? 'Enrolled' : '') }),
  T({ key: 'act', label: 'Actions', sortable: true, render: () => <ActionsCell variant="full" /> }),
];

/** The prototype's Programs (Exchange) table, 40 rows (`fixtures/programs.json`). */
export interface ProgramRow extends TableRow { name: string; code: string; status: string; start: string; deadline: string; stages: number; responses: number; partners: number }
export const PROGRAMS = programsFixture as unknown as ProgramRow[];
const dash = <span className="text-grey-500">—</span>;
const countPill = (n: number, cls: string) => <span className={`pill !h-8 !px-3 !text-sm ${cls}`}>{n} <Icon name="v:p2u" size={16} /></span>;
export const PROGRAM_COLUMNS: DataTableColumn<ProgramRow>[] = [
  { key: 'name', label: 'Program', width: 230, sortable: true, filter: false, icon: 'tc:program-catalog', render: (r) => <NameCell variant="plain" name={r.name} code={r.code} />, text: (r) => r.name },
  { key: 'status', label: 'Status', sortable: true, icon: 'vx:status', render: (r) => <StatusCell value={r.status} /> },
  { key: 'start', label: 'Start Date', sortable: true, icon: 'vx:calendar', render: (r) => (r.start && r.start !== '—' ? <span className="cell">{r.start}</span> : dash) },
  { key: 'deadline', label: 'Deadline', sortable: true, icon: 'tc:deadline', render: (r) => (r.deadline && r.deadline !== '—' ? <span className="cell">{r.deadline}</span> : dash) },
  { key: 'stages', label: 'Num of Stages', sortable: true, icon: 'tc:stages', render: (r) => <>{r.stages}</> },
  { key: 'responses', label: 'Responses', sortable: true, icon: 'vx:message-question', render: (r) => countPill(r.responses, 'bg-secondary-100 text-secondary-1100') },
  { key: 'partners', label: 'Partners', sortable: true, icon: 'tc:partner', render: (r) => countPill(r.partners, 'bg-primary-100 text-primary-1000') },
  { key: 'act', label: 'Actions', width: 140, render: () => <ActionsCell variant="program" /> },
];

/** A row of the Study Abroad programs table. */
export interface SaProgramRow extends TableRow { name: string; code: string; status: string; schools: number; ccs: string[]; stages: number; responses: number }
const flagStack = (ccs: string[]) => (!ccs?.length ? dash : (
  <span className="flex items-center">
    {ccs.slice(0, 3).map((c, i) => <span key={c} className={`rounded-full ring-2 ring-white ${i ? '-ml-1.5' : ''}`} title={SCHOOL_COUNTRIES[c] ?? c}><Flag kind="svg" code={c} size={22} /></span>)}
    {ccs.length > 3 ? <span className="pill !h-6 !px-2 bg-primary-100 text-grey-700 ml-1">+{ccs.length - 3}</span> : null}
  </span>
));
/** Study Abroad programs columns (`pgProgsSa`): Schools and Countries instead of the dates and partners. */
export const SA_PROGRAM_COLUMNS: DataTableColumn<SaProgramRow>[] = [
  { key: 'name', label: 'Program', width: 250, sortable: true, filter: false, icon: 'tc:program-catalog', render: (r) => <NameCell variant="plain" name={r.name} code={r.code} />, text: (r) => r.name },
  { key: 'status', label: 'Status', sortable: true, icon: 'vx:status', render: (r) => <StatusCell value={r.status} /> },
  { key: 'schools', label: 'Schools', sortable: true, icon: 'tc:schools-catalog', render: (r) => <span className="pill !h-8 !px-3 !text-sm bg-primary-100 text-primary-1000">{r.schools} <Icon name="v:building" size={16} /></span> },
  { key: 'ccs', label: 'Countries', icon: 'vx:global', render: (r) => flagStack(r.ccs), text: (r) => r.ccs.join(', ') },
  { key: 'stages', label: 'Num of Stages', sortable: true, icon: 'tc:stages', render: (r) => <>{r.stages}</> },
  { key: 'responses', label: 'Responses', sortable: true, icon: 'vx:message-question', render: (r) => countPill(r.responses, 'bg-secondary-100 text-secondary-1100') },
  { key: 'act', label: 'Actions', width: 176, render: () => <ActionsCell variant="program" /> },
];

/** The first 25 Follow-ups (Unresolved tab) of the prototype's `leads/follow-ups` table (`fixtures/followups.json`). */
export interface FollowRow extends TableRow {
  name: string; code: string; email: string; phone: string; assigned: string; program: string; lstatus: string; ln: number;
  lnLatest: { at: string; by: string } | null; lnFollow: { kind: 'overdue' | 'upcoming' | 'today'; date: string } | null;
  fst: string; mn: number; src: string; rank: 'Hot' | 'Warm' | 'Cold'; labels: string[]; created: string; upd: string; fdate: string; channel: string;
}
export const FOLLOWUPS = followFixture as unknown as FollowRow[];
const F = (c: DataTableColumn<FollowRow>) => c;
const FU_ST: Record<string, string> = { Overdue: 'bg-red-100 text-red-600', 'Due today': 'bg-secondary-100 text-secondary-1100', Upcoming: 'bg-blue-100 text-blue-700' };
/** Follow-ups columns in the prototype's order and widths (6 Dec order, 7 Dec: Follow-up Date moved right after Assigned to: Name, Email, Phone, Assigned to, Follow-up Date, Program, Lead Status, Lead Notes, Follow-up Status, Meetings Note, Source, Ranks, Labels, Created, Last Update, Channel, Actions). */
export const FOLLOWUP_COLUMNS: DataTableColumn<FollowRow>[] = [
  F({ key: 'name', label: 'Name', width: 170, sortable: true, icon: 'vx:profile', render: (r) => <div className="leading-tight min-w-0"><span className="cell text-grey-900">{r.name}</span><span className="sub2">{r.code}</span></div>, text: (r) => r.name }),
  F({ key: 'email', label: 'Email', width: 250, sortable: true, icon: 'vx:sms', copy: (r) => r.email, render: (r) => <EmailCell value={r.email} /> }),
  F({ key: 'phone', label: 'Phone Number', width: 230, sortable: true, icon: 'vx:call', render: (r) => <PhoneCell value={r.phone} />, text: (r) => r.phone }),
  F({ key: 'assigned', label: 'Assigned to', width: 190, icon: 'vx:user-tick', render: (r) => <AssigneeCell value={r.assigned} />, text: (r) => r.assigned }),
  F({ key: 'fdate', label: 'Follow-up Date', width: 160, icon: 'vx:note-text', render: (r) => <span className="cell">{r.fdate}</span>, text: (r) => r.fdate }),
  F({ key: 'program', label: 'Program', width: 220, icon: 'tc:program-catalog', render: (r) => <EditableField type="single" label="Program" value={r.program} />, text: (r) => r.program }),
  F({ key: 'lstatus', label: 'Lead Status', width: 160, sortable: true, icon: 'vx:status', render: (r) => <EditableField type="single" label="Lead Status" value={r.lstatus} />, text: (r) => r.lstatus }),
  F({ key: 'ln', label: 'Lead Notes', width: 170, icon: 'vx:note-text', render: (r) => <NotesCell count={r.ln} latest={r.lnLatest ? { on: r.lnLatest.at, by: r.lnLatest.by } : undefined} followUp={r.lnFollow} />, text: (r) => String(r.ln) }),
  F({ key: 'fst', label: 'Follow-up Status', width: 160, icon: 'vx:note-text', render: (r) => <span className={`pill !h-7 ${FU_ST[r.fst] ?? 'bg-grey-100 text-grey-700'}`}>{r.fst}</span>, text: (r) => r.fst }),
  F({ key: 'mn', label: 'Meetings Note', width: 150, icon: 'vx:note-text', render: (r) => <NotesCell count={r.mn} />, text: (r) => String(r.mn) }),
  F({ key: 'src', label: 'Source', width: 150, sortable: true, icon: LEAD_ICON('tc-lead-source'), render: (r) => <span className="cell">{r.src}</span>, text: (r) => r.src }),
  F({ key: 'rank', label: 'Ranks', width: 130, sortable: true, icon: LEAD_ICON('tc-ranking'), render: (r) => <EditableField type="single" label="Ranks" value={r.rank} render={(v) => <RankTag value={v as FollowRow['rank']} />} />, text: (r) => r.rank }),
  F({ key: 'lbl', label: 'Labels', width: 170, icon: 'vx:tag', render: (r) => <LabelsCell value={r.labels} />, text: (r) => r.labels.join(', ') }),
  F({ key: 'created', label: 'Created Date', width: 160, icon: 'vx:note-text', render: (r) => <span className="cell">{r.created}</span>, text: (r) => r.created }),
  F({ key: 'upd', label: 'Last Update', width: 170, sortable: true, icon: 'vx:clock', render: (r) => <span className="cell">{r.upd}</span>, text: (r) => r.upd }),
  F({ key: 'channel', label: 'Channel', width: 130, sortable: true, icon: 'vx:message-text', render: (r) => <span className="cell">{r.channel}</span>, text: (r) => r.channel }),
  F({ key: 'act', label: 'Actions', width: 150, render: () => <ActionsCell variant="follow" /> }),
];

/** The first 25 rows of the prototype's Cultural Exchange Tracker (`#tracker`, `fixtures/ce-tracker.json`). */
export interface TrackerRow extends TableRow {
  name: string; code: string; email: string; phone: string; assigned: string; partner: string; stage: string; ready: boolean; reached: string;
  notes: number; notesLatest: { on: string; by: string } | null; notesFollow: { kind: 'overdue' | 'upcoming' | 'today'; date: string } | null;
  sponsor: string; enrolled: string; labels: string[]; invoice: { state: InvoiceState; total: number; paid: number };
  dates: { start: string; end: string; state: DatesState; why: string | null } | null; placement: { state: PlacementState; count: number };
  visa: string; updDays: number; updWhat: string; app: { percent: number; status: ApplicationStatus };
  /** Arrival / Return flight (prototype `flOf(r)`); a flight without a date is not added. */
  fl: { arr?: Flight; ret?: Flight };
  passport: { status: DocumentStatus; reason?: string; approvedAt?: string }; photo: { status: DocumentStatus; reason?: string; approvedAt?: string };
  /** Program of the Tracker (prototype `r.program`). Default `Travel in Turkey`. */
  program?: string;
  /** Status in this program (v1.1.0 `r.pstat`). Default `Active`. */
  status?: ProgramStatus;
  /** Exit record (`r.exit`). */
  exit?: ExitRecord | null;
  /** Complete record (`r.done`). */
  done?: DoneRecord | null;
  /** Archived record (`r.arch`). */
  arch?: boolean;
  /** Withdrawal request from the Student Portal (`r.wreq`). */
  wreq?: WithdrawalRequest | null;
}
export const TRACKER = trackerFixture as unknown as TrackerRow[];
const K = (c: DataTableColumn<TrackerRow>) => c;
/**
 * CE Tracker columns in the prototype's order and widths (v1.1.0: "Participant status" after Stage; the name cell's pill follows `pstatPill`; Actions = Preview + ⋮).
 * `view` is the Tracker tab: on Completed / Exited / Archived the pill under the name is left out because the tab already says it.
 * `open` opens one row's status tag menu (`status`) or ⋮ menu (`actions`) by row id, for stories.
 */
export const trackerColumns = (view: TrackerView | 'Archived' = 'Active', open: { status?: string; actions?: string } = {}): DataTableColumn<TrackerRow>[] => [
  K({ key: 'name', label: 'Participant', width: 240, sortable: true, icon: 'tc:student', render: (r) => <NameCell variant="participant" name={r.name} code={r.code} status={r.status} exit={r.exit} archived={r.arch} withdrawalRequested={!!r.wreq} statusHidden={view !== 'Active'} />, text: (r) => r.name }),
  K({ key: 'email', label: 'Email', width: 230, sortable: true, icon: 'vx:sms', copy: (r) => r.email, render: (r) => <EmailCell value={r.email} /> }),
  K({ key: 'phone', label: 'Phone Number', width: 220, sortable: true, icon: 'vx:call', render: (r) => <PhoneCell value={r.phone} />, text: (r) => r.phone }),
  K({ key: 'assigned', label: 'Assigned to', width: 190, sortable: true, icon: 'vx:user-tick', render: (r) => <AssigneeCell value={r.assigned} />, text: (r) => r.assigned }),
  K({ key: 'partner', label: 'Partner', width: 190, sortable: true, icon: 'tc:partner', render: (r) => <PartnerCell value={r.partner} />, text: (r) => r.partner }),
  K({ key: 'stage', label: 'Stage', width: 220, sortable: true, icon: 'tc:stages', render: (r) => <StageCell stage={r.stage} ready={r.ready} />, text: (r) => r.stage }),
  K({ key: 'pst', label: 'Participant status', width: 240, sortable: true, icon: 'vx:location', render: (r) => <ParticipantStatusCell status={r.status} program={r.program ?? 'Travel in Turkey'} exit={r.exit} done={r.done} archived={r.arch} withdrawalRequest={r.wreq} defaultOpen={open.status === r.id} />, text: (r) => `${r.status ?? 'Active'}${r.exit ? ` · ${exitReasonOf(r.exit.reason).label}` : ''}` }),
  K({ key: 'reached', label: 'Reached at', width: 172, sortable: true, icon: 'vx:calendar-tick', render: (r) => <span className="cell">{r.reached}</span>, text: (r) => r.reached }),
  K({ key: 'notes', label: 'Notes', width: 120, icon: 'vx:note-text', render: (r) => <NotesCell count={r.notes} latest={r.notesLatest ?? undefined} followUp={r.notesFollow} />, text: (r) => String(r.notes) }),
  K({ key: 'sponsor', label: 'Sponsor', width: 150, sortable: true, icon: 'tc:sponsor', render: (r) => <span className="cell">{r.sponsor}</span>, text: (r) => r.sponsor }),
  K({ key: 'enrolled', label: 'Enrolled date', width: 195, sortable: true, icon: 'vx:calendar-tick', render: (r) => <span className="cell">{r.enrolled}</span>, text: (r) => r.enrolled }),
  K({ key: 'lbl', label: 'Labels', width: 170, icon: 'vx:tag', render: (r) => <LabelsCell value={r.labels} />, text: (r) => r.labels.join(', ') }),
  K({ key: 'invoice', label: 'Invoice', width: 240, sortable: true, icon: 'vx:receipt-item', render: (r) => <InvoiceCell invoice={r.invoice.state} total={r.invoice.total} paid={r.invoice.paid} name={r.name} />, text: (r) => r.invoice.state }),
  K({ key: 'dates', label: 'Program Start & End Date', width: 280, sortable: true, icon: 'vx:note-text', render: (r) => (r.dates ? <ProgramDatesCell start={r.dates.start} end={r.dates.end} state={r.dates.state} why={r.dates.why ?? undefined} /> : <ProgramDatesCell />), text: (r) => r.dates?.start ?? '' }),
  K({ key: 'fl_arr', label: 'Destination flight', width: 230, sortable: true, icon: 'tc:flight-info', render: (r) => <FlightCell kind="arr" flight={r.fl.arr} rowId={String(r.id)} />, text: (r) => r.fl.arr?.date ?? '' }),
  K({ key: 'fl_ret', label: 'Return flight', width: 230, sortable: true, icon: 'tc:flight-info', render: (r) => <FlightCell kind="ret" flight={r.fl.ret} rowId={String(r.id)} />, text: (r) => r.fl.ret?.date ?? '' }),
  K({ key: 'placement', label: 'Placement', width: 260, icon: 'tc:placement', render: (r) => <PlacementCell state={r.placement.state} count={r.placement.count} approved={PLACEMENTS[0]} />, text: (r) => r.placement.state }),
  K({ key: 'visa', label: 'Visa status', width: 180, sortable: true, icon: 'tc:visa', render: (r) => <span className="text-grey-600 text-sm">{r.visa}</span>, text: (r) => r.visa }),
  K({ key: 'upd', label: 'Last update', width: 200, sortable: true, icon: 'vx:clock', render: (r) => <DateCell days={r.updDays} what={r.updWhat} />, text: (r) => String(r.updDays) }),
  K({ key: 'app', label: 'Application', width: 230, icon: 'tc:application', render: (r) => <ApplicationStatusCell status={r.app.status} percent={r.app.percent} />, text: (r) => r.app.status }),
  K({ key: 'passport', label: 'Passport', width: 150, icon: 'tc:passport', render: (r) => <DocumentCell document="Passport" status={r.passport.status} reason={r.passport.reason} approvedAt={r.passport.approvedAt} />, text: (r) => r.passport.status }),
  K({ key: 'photo', label: 'Photo', width: 150, icon: 'vx:gallery', render: (r) => <DocumentCell document="Photo" status={r.photo.status} reason={r.photo.reason} approvedAt={r.photo.approvedAt} />, text: (r) => r.photo.status }),
  K({ key: 'act', label: 'Actions', width: 110, render: (r) => <ParticipantActionsCell status={r.status} program={r.program ?? 'Travel in Turkey'} exit={r.exit} done={r.done} archived={r.arch} withdrawalRequest={r.wreq} defaultOpen={open.actions === r.id} /> }),
];
export const TRACKER_COLUMNS: DataTableColumn<TrackerRow>[] = trackerColumns();


/** Sample statuses for the Tracker stories: the first 25 sample rows with a status in "Travel in Turkey" (the prototype's own data has them on other rows; the compare sets the same on the same ids). */
export const TRACKER_STATUS_SAMPLE: Record<string, Partial<TrackerRow>> = {
  PX0: { status: 'Completed', done: { at: '20 Nov 2026', by: 'Saeed Gamal' } },
  PX90: { status: 'Completed', done: { at: '19 Nov 2026', by: 'Saad Mohamed' } },
  PX150: { status: 'Completed', done: { at: '17 Nov 2026', by: 'Ahmad Al-Mashaikh' } },
  PX250: { status: 'Completed', done: { at: '15 Nov 2026', by: 'Saeed Gamal' } },
  PX40: { status: 'Exited', exit: { reason: 'canceled', sub: 'Rejected by the placement', at: '21 Nov 2026', by: 'Saeed Gamal' } },
  PX100: { status: 'Exited', exit: { reason: 'withdrawn', sub: 'Stopped responding', at: '18 Nov 2026', by: 'Saad Mohamed' } },
  PX200: { status: 'Exited', exit: { reason: 'visa', at: '16 Nov 2026', by: 'Ahmad Al-Mashaikh' } },
  PX260: { status: 'Exited', exit: { reason: 'other', other: 'Moved to another agency', at: '14 Nov 2026', by: 'Saeed Gamal' } },
  PX300: { status: 'Exited', exit: { reason: 'withdrawn', sub: "Didn't pay", at: '13 Nov 2026', by: 'Saad Mohamed' } },
  PX50: { status: 'Completed', arch: true, done: { at: '10 Nov 2026', by: 'Saeed Gamal' } },
  PX210: { status: 'Exited', arch: true, exit: { reason: 'canceled', sub: 'Rejected by the agency', at: '9 Nov 2026', by: 'Saad Mohamed' } },
  PX310: { status: 'Completed', arch: true, done: { at: '8 Nov 2026', by: 'Ahmad Al-Mashaikh' } },
  PX360: { wreq: { at: '23 Nov 2026', why: 'I want to join next year instead.' } },
  PX420: { wreq: { at: '22 Nov 2026', why: 'My family can’t cover the program fees.' } },
};

/** The rows of one Tracker view (prototype `pstIn`): Active = status Active · Completed / Exited = that status, not archived · `Archived` = archived, any status but Active (13 Dec: what the Archived filter adds, no tab). */
export function trackerRowsFor(view: TrackerView | 'Archived', withStatuses = true): TrackerRow[] {
  const all = TRACKER.map((r) => ({ ...r, ...(withStatuses ? TRACKER_STATUS_SAMPLE[r.id] : null) }));
  const st = (r: TrackerRow) => r.status ?? 'Active';
  if (view === 'Archived') return all.filter((r) => r.arch && st(r) !== 'Active');
  return all.filter((r) => st(r) === view && (view === 'Active' || !r.arch));
}

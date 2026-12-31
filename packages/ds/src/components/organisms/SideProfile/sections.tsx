import { useState, useRef } from 'react';
import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { ApplicationStatusCell } from '@/components/molecules/ApplicationStatusCell';
import type { ApplicationStatus } from '@/components/molecules/ApplicationStatusCell';
import { CopyText } from '@/components/molecules/CopyText';
import { EditableField, NEU } from '@/components/molecules/EditableField';
import type { FieldValue } from '@/components/molecules/EditableField';
import { FollowUpChip } from '@/components/molecules/FollowUpChip';
import type { FollowUpNoteState } from '@/components/molecules/FollowUpChip';
import { NoteComposer } from '@/components/molecules/NoteComposer';
import { NoteRoleBadge } from '@/components/molecules/NoteRoleBadge';
import { PlacementCell } from '@/components/molecules/PlacementCell';
import type { Placement, PlacementState } from '@/components/molecules/PlacementCell';
import { ProgramDatesCell } from '@/components/molecules/ProgramDatesCell';
import type { DatesState } from '@/components/molecules/ProgramDatesCell';
import { ScreeningInterviewCard } from '@/components/molecules/ScreeningInterviewCard';
import type { InterviewNote, ScreeningInterview } from '@/components/molecules/ScreeningInterviewCard';
import type { SideProfileCardSpec } from './SideProfile';
import { PvAddButton, PvBar, PvEmpty, PvField, PvLogLine, PvMini, PvPill, PvQuestions, PvRow, PvTasksLine } from './parts';

/** A note of the Notes & Tasks card ("Last Notes" tab). */
export interface SideProfileNote {
  /** Text. */
  t: string;
  /** Author. */
  by: string;
  /** Date as shown. */
  at: string;
  /** Written by the record's partner. */
  role?: 'admin' | 'partner';
  /** System note: no badge. */
  sys?: boolean;
  /** Follow-up scheduled by the note. */
  fu?: { date: string; channel: string; state: FollowUpNoteState };
}

/** What the Notes & Tasks card shows (`notesCard` + `tasks`). */
export interface SideProfileNotesData {
  /** Next follow-up strip above the tabs. */
  next?: { date: string; channel: string; state: FollowUpNoteState; overdue?: boolean };
  /** The notes, newest first. */
  notes: SideProfileNote[];
  /** Value of the "Open tasks" line, e.g. `2 · next due 3 Dec` or `None`. Left out: no line (a school application has none). */
  openTasks?: string;
  /** Start on the "Last Notes" tab. */
  tab?: 'fu' | 'last';
  /** The tick on the next follow-up strip ("Mark as done") was pressed. */
  onDone?: () => void;
  /** "Save" under the composer. Return `false` to stay on the composer (nothing was added). */
  onSave?: (note: { t: string; date: string; channel: string }) => boolean;
}

/** Notes & Tasks card body (prototype `notesCard`): next follow-up strip, Follow-up / Last Notes tabs, composer or list, Open tasks line. */
export function SideProfileNotes({ next, notes, openTasks, tab: tab0 = 'fu', onDone, onSave }: SideProfileNotesData) {
  const [tab, setTab] = useState<'fu' | 'last'>(tab0);
  const form = useRef<HTMLDivElement>(null);
  const [channel, setChannel] = useState('');
  const [round, setRound] = useState(0) /* a press on a tab redraws the composer empty, as the prototype redraws the panel */;
  const save = () => {
    const ed = form.current?.querySelector<HTMLElement>('.ne-ed');
    const t = (ed?.innerText ?? '').trim();
    if (!t) ed?.focus();
    if (onSave?.({ t, date: form.current?.querySelector<HTMLInputElement>('input[data-dt="date"], input[type="date"]') /* the unified date field turns the input into a text one; its value stays ISO */?.value ?? '', channel })) { setChannel(''); setTab('last'); }
  };
  return (
    <div data-v1="" style={{ display: 'contents' }}>
      {next ? (
        <div className={clsx('flex items-center gap-2 rounded-lg px-2.5 py-2 mb-2 text-[12px]', next.overdue ? 'bg-red-50' : 'bg-primary-50')}>
          <span className="text-grey-600">Next follow-up</span>
          <FollowUpChip date={next.date} channel={next.channel} state={next.state} />
          <button type="button" className="ml-auto w-7 h-7 rounded-md inline-flex items-center justify-center text-green-600 hover:bg-green-100" aria-label="Mark follow-up as done" title="Mark as done" onClick={onDone}><Icon name="v:tickCircle" size={16} color="var(--c-green-500)" /></button>
        </div>
      ) : null}
      <div className="flex gap-4 border-b border-primary-100 mb-2.5 text-sm" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'fu'} className={clsx('ntab has-tico', tab === 'fu' && 'on')} onClick={() => { setTab('fu'); setChannel(''); setRound((n) => n + 1); }}><span className="tico"><Icon name="vx:calendar-tick" size={18} /></span>Follow-up</button>
        <button type="button" role="tab" aria-selected={tab === 'last'} className={clsx('ntab', tab === 'last' && 'on')} onClick={() => setTab('last')}>Last Notes <span className="tab-n">{notes.length}</span></button>
      </div>
      {tab === 'fu' ? (
        <div ref={form} data-v1="" style={{ display: 'contents' }}>
          <NoteComposer key={round} variant="form" minDate="2026-11-25" onChannel={setChannel} />
          <div className="flex justify-end mt-2.5"><button type="button" className="btn btn-p h-9 px-4 !text-sm" onClick={save}>Save</button></div>
        </div>
      ) : (
        <div className="flex flex-col gap-2 max-h-[260px] overflow-y-auto">
          {notes.length ? notes.map((n, i) => (
            <div key={i} className="rounded-lg bg-grey-50 p-2.5">
              <div className="text-sm text-grey-900 whitespace-pre-line">{n.t}</div>
              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                {n.sys ? null : <NoteRoleBadge role={n.role ?? 'admin'} />}
                <span className="text-[11px] text-grey-500">{n.by} · {n.at}</span>
                {n.fu ? <FollowUpChip date={n.fu.date} channel={n.fu.channel} state={n.fu.state} /> : null}
              </div>
            </div>
          )) : <div className="py-3 text-center text-xs text-grey-500">No notes yet</div>}
        </div>
      )}
      {openTasks !== undefined ? <PvTasksLine>{openTasks}</PvTasksLine> : null}
    </div>
  );
}

/** "Open ›" style pill list that shows every value (`fcAll`): the Programs / Majors Interested cards. */
export function PvAllTags({ values, emptyText, pill = () => NEU, onOpen }: { values: string[]; emptyText: string; pill?: (v: string) => string; /** The cell was pressed. */ onOpen?: (cell: HTMLDivElement) => void }) {
  if (!values.length) {
    return <div data-v1="" style={{ display: 'contents' }}><EditableField type="multi" label="Programs" value={[]} className="fc-all" onOpen={onOpen} after={<span className="sr-only">{emptyText}</span>} /></div>;
  }
  return (
    <div data-v1="" className="fc fc-multi fc-all" data-fc="Programs" tabIndex={0} role="button" aria-label="Edit Programs" aria-haspopup="listbox" onClick={(e) => onOpen?.(e.currentTarget)}>
      <span className="fc-v">{values.map((x) => <span key={x} className={clsx('fc-pill', pill(x))}><span className="truncate">{x}</span></span>)}</span>
      <span className="fc-aff"><Icon name="v:chevD" size={16} /></span>
    </div>
  );
}

/** The lead's Application card. 13 Dec (prototype `pvQs`): Degree, Major and Year come first; Answers = answered / all questions of the list.
 * As in the prototype, "See more questions" redraws the list without those three, and the count follows. */
function LeadApplication({ questions }: { questions: Array<[string, string]> }) {
  const [more, setMore] = useState(false);
  const list = more ? questions.slice(3) : questions;
  const done = list.filter(([, v]) => v && v !== '—').length;
  return (
    <>
      <PvRow label="Answers">{done} / {list.length} questions</PvRow>
      <PvBar percent={Math.round((done / list.length) * 100)} />
      <PvQuestions questions={list} onMore={() => setMore(true)} />
    </>
  );
}

/** Data of a lead's side profile (the values `pvSec` shows for a lead). */
export interface LeadCardsData {
  /** Full name (the first application question, 13 Dec). */
  name?: string;
  /** Nationality / country / city answers of the application (13 Dec questions list; the prototype's lead data: Egypt, —, —). */
  nationality?: string; country?: string; city?: string;
  email: string; phone: string;
  /** WhatsApp number `[code, number]`. */
  whatsapp?: FieldValue;
  /** Date of birth, `YYYY-MM-DD` (shown as age). */
  dob?: string; gender?: string; english?: string; source: string;
  application: { answers: number; questions: number; degree: string; major: string; year: string };
  /** Interested programs, and the ones the lead is enrolled in (green). */
  programs: string[]; enrolledIn: string[];
  majors: string[];
  /** Current university; empty shows "+ Add university". */
  university?: string;
  screening: { date?: string; interview?: ScreeningInterview; notes?: InterviewNote[] };
  notes: SideProfileNotesData;
  /** Activity lines, newest first: [text, when]. */
  logs: [string, string][];
}

export interface LeadCardsHandlers {
  /** An editable cell was pressed (field name). */
  onOpenField?: (field: string, cell: HTMLDivElement) => void;
  onSchedule?: () => void;
  onInterviewNotes?: () => void;
  onAddUniversity?: () => void;
  onCopy?: (text: string, label: string) => void;
}

/** The lead's cards in the prototype's order (`pvSec` for a lead). `count` is set for the cards that show one. */
export function leadCards(d: LeadCardsData, h: LeadCardsHandlers = {}): SideProfileCardSpec[] {
  const o = (f: string) => (c: HTMLDivElement) => h.onOpenField?.(f, c);
  const A = d.application;
  const fv = (v: unknown) => (v == null || v === '' ? '—' : Array.isArray(v) ? v.filter(Boolean).join(' ') || '—' : String(v));
  /* prototype `fcFmtDate`: `1997-03-04` → `4 Mar 1997` */
  const fmtDob = (v?: string) => { if (!v) return '—'; if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return v; const x = new Date(`${v}T00:00`); return `${x.getDate()} ${x.toLocaleString('en', { month: 'short' })} ${x.getFullYear()}`; };
  const leadQs: Array<[string, string]> = [['Degree', A.degree], ['Major', A.major], ['Year', A.year], ['Full Name', d.name || '—'], ['Email', d.email || '—'], ['Phone Number', d.phone || '—'], ['Whatsapp Number', fv(d.whatsapp)], ['Date of Birth', fmtDob(d.dob)], ['Gender', d.gender || '—'], ['English Level', d.english || '—'], ['Nationality', d.nationality ?? 'Egypt'], ['Country of Residence', d.country || '—'], ['City', d.city || '—']];
  const green = 'bg-green-100 text-green-700';
  return [
    { name: 'Main Info', body: (
      <>
        <PvRow label="Email"><CopyText value={d.email} label="Email" onCopy={h.onCopy} /></PvRow>
        <PvRow label="Phone"><CopyText value={d.phone} label="Phone number" onCopy={h.onCopy} /></PvRow>
        <PvField label="WhatsApp"><EditableField type="phone" label="Whatsapp Number" value={d.whatsapp} copy onOpen={o('wa')} /></PvField>
        <PvField label="Age"><EditableField type="date" label="Age" value={d.dob} age onOpen={o('age')} /></PvField>
        <PvField label="Gender"><EditableField type="dd" label="Gender" value={d.gender} onOpen={o('gender')} /></PvField>
        <PvField label="English level"><EditableField type="dd" label="English Level" value={d.english} onOpen={o('eng')} /></PvField>
        <PvRow label="Source">{d.source}</PvRow>
      </>
    ) },
    { name: 'Application', body: (
      <>
        <LeadApplication questions={leadQs} />
      </>
    ) },
    { name: 'Programs Interested', count: d.programs.length, body: (
      <>
        <PvAllTags values={d.programs} emptyText="No interested programs yet" pill={(x) => (d.enrolledIn.includes(x) ? green : NEU)} onOpen={(c) => h.onOpenField?.('prog', c)} />
        <PvRow label="Enrolled">{d.enrolledIn.length ? <PvPill className={green}>{d.enrolledIn.length} program{d.enrolledIn.length > 1 ? 's' : ''}</PvPill> : <PvPill className="bg-grey-100 text-grey-700">Not enrolled</PvPill>}</PvRow>
      </>
    ) },
    { name: 'Majors Interested', count: d.majors.length, body: <PvAllTags values={d.majors} emptyText="No interested majors yet" onOpen={(c) => h.onOpenField?.('majs', c)} /> },
    { name: 'University', body: d.university ? (
      <PvField label="Current university"><EditableField type="dd" label="University" value={d.university} onOpen={o('uni')} /></PvField>
    ) : (
      <><PvEmpty className="py-2">No university added</PvEmpty><PvAddButton onClick={h.onAddUniversity}>Add university</PvAddButton></>
    ) },
    { name: 'Screening interview', body: <ScreeningInterviewCard date={d.screening.date} interview={d.screening.interview} notes={d.screening.notes} onSchedule={h.onSchedule} onNotes={h.onInterviewNotes} /> },
    { name: 'Notes & Tasks', count: d.notes.notes.length, body: <SideProfileNotes {...d.notes} /> },
    { name: 'Activity Logs', body: <>{d.logs.map(([t, w], i) => <PvLogLine key={i} text={t} when={w} />)}</> },
  ];
}

/** Data of a participant's side profile. Optional blocks fall back to the card's empty state, as in the prototype. */
export interface ParticipantCardsData {
  /** Full name (the first application question, 13 Dec). */
  name?: string;
  email: string; phone: string; gender?: string; english?: string;
  /** `app`: the number of the Application answers when it is not the Main Info one (a school or major panel has a sample number on Main Info only). */
  appPhone?: string;
  /** Placement counts of a record that is not placed yet. */
  placementCounts?: { assigned: number; applied: number; interested: number };
  /** Screening interview date `YYYY-MM-DD` and time `h:mm AM`. */
  screening?: { date: string; time?: string };
  /** Date of birth `YYYY-MM-DD` (shown as age; as a date in the application drawer). */
  dob?: string;
  /** `app`: the drawer of an application row (Applications, All Participants — prototype kind `app`): read-only Main Info with Date of birth and no screening, Stages as a stage bar with the next stage. */
  variant?: 'app';
  application?: { id: string; percent: number; done: number; sections: number; status: ApplicationStatus };
  /** Study Abroad student (variant `app`): the Application card is the review summary and the list of school applications (`pvSec` Application, SA). `cls` = the pill's colour classes. */
  sa?: { rows: [label: string, value: string, cls: string][]; schools: { u: string; major: string; line: string; status: string; cls: string }[] };
  stages: { current: string; stepsDone: number; stepsTotal: number; next?: string; pending?: boolean; stageBars?: { names: string[]; index: number } };
  documents: { approved: number; pending: number; rejected: number; notUploaded: number; missing: string[]; other?: { count: number; names: string } };
  resume?: { updated: string; filled: number; total: number; sections: string };
  placement?: { position: string; company: string; location: string; state: PlacementState; count?: number; start?: string; end?: string; datesState?: DatesState; applied: number; interested: number; assigned: number };
  /** The participant's placement model (prototype `plView`): an `Approved` one draws the placement's own facts on the card. */
  pv?: { state: PlacementState; assigned?: string[]; rej?: string[]; items?: Placement[] };
  appointments?: { upcoming: number; past: number; next?: { day: string; month: string; title: string; when: string; status: string } };
  payments: { invoice: string; status: 'Paid' | 'Partially Paid' | 'Unpaid'; paid: number; total: number };
  visa?: { status: ReactNode; interview?: string };
  flight?: { flight: string; arrival: string };
  notes: SideProfileNotesData;
  logs: [string, string][];
}

export interface ParticipantCardsHandlers {
  onOpenField?: (field: string, cell: HTMLDivElement) => void;
  onAddPlacement?: () => void;
  onAddAppointment?: () => void;
  /** The Placement status of the Placements card, wired by the host (drawer, review popover). */
  placementCell?: ReactNode;
  onCreateResume?: () => void;
  onUnlockVisa?: () => void;
  onAddFlight?: () => void;
  onCopy?: (text: string, label: string) => void;
  /** Study Abroad: a school application of the Application card was pressed (its id). */
  onOpenSchoolApplication?: (id: string) => void;
  /** The application status of the Application card was pressed: open the status menu at `el` (prototype `appSt`). */
  onAppStatus?: (el: HTMLElement) => void;
  /** Tooltip of that status (`applicationStatusTip`). */
  appStatusTip?: string;
}

/** The colour classes (`bg-… text-…`) of a prototype pill class string. */
const tones = (cls: string) => cls.split(/\s+/).filter((x) => /^(bg|text)-/.test(x)).join(' ');

const money = (n: number) => `$${n.toLocaleString('en-US')}`;

/** The participant's cards in the prototype's order. */
export function participantCards(d: ParticipantCardsData, h: ParticipantCardsHandlers = {}): SideProfileCardSpec[] {
  const o = (f: string) => (c: HTMLDivElement) => h.onOpenField?.(f, c);
  const D = d.documents;
  const total = D.approved + D.pending + D.rejected + D.notUploaded;
  const P = d.payments;
  const payTone = P.status === 'Paid' ? 'text-green-700' : P.status === 'Partially Paid' ? 'text-secondary-1100' : 'text-red-600';
  const pl = d.placement;
  const ap = d.appointments;
  const won = d.pv?.state === 'Approved' ? d.pv.items?.[0] : undefined;
  const res = d.resume;
  const tot = ap ? ap.upcoming + ap.past : 0;
  return [
    { name: 'Main Info', body: d.variant === 'app' ? (
      <>
        <PvRow label="Email"><CopyText value={d.email} label="Email" onCopy={h.onCopy} /></PvRow>
        <PvRow label="Phone"><CopyText value={d.phone} label="Phone number" onCopy={h.onCopy} /></PvRow>
        <PvRow label="Gender">{d.gender || '—'}</PvRow>
        <PvRow label="English level">{d.english || '—'}</PvRow>
        <PvRow label="Date of birth">{d.dob ? new Date(`${d.dob}T00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}</PvRow>
      </>
    ) : (
      <>
        <PvRow label="Email"><CopyText value={d.email} label="Email" onCopy={h.onCopy} /></PvRow>
        <PvRow label="Phone"><CopyText value={d.phone} label="Phone number" onCopy={h.onCopy} /></PvRow>
        <PvField label="Gender"><EditableField type="dd" label="Gender" value={d.gender} onOpen={o('gender')} /></PvField>
        <PvField label="English level"><EditableField type="dd" label="English Level" value={d.english} onOpen={o('eng')} /></PvField>
        <PvField label="Screening interview"><EditableField type="date" label="Screening Interviews" value={d.screening?.date} after={d.screening?.time ? <span className="text-grey-500 font-normal whitespace-nowrap">&nbsp;·&nbsp;{d.screening.time}</span> : undefined} onOpen={o('screen')} /></PvField>
        <PvField label="Age"><EditableField type="date" label="Age" value={d.dob} age onOpen={o('age')} /></PvField>
      </>
    ) },
    { name: 'Application', count: d.sa?.schools.length || undefined, body: d.sa ? (
      <>
        {d.sa.rows.map(([l, v, cls]) => <PvRow key={l} label={l}>{cls ? <PvPill className={tones(cls)}>{v}</PvPill> : v}</PvRow>)}
        {d.sa.schools.length ? (
          <div className="flex flex-col mt-2 -mx-1">
            {d.sa.schools.map((u) => (
              <button key={u.u} type="button" aria-label={`Open the ${u.major} application`} onClick={() => h.onOpenSchoolApplication?.(u.u)} className="w-full flex items-center gap-3 px-1 py-2 rounded-lg text-left hover:bg-primary-50 border-t border-primary-100 first:border-0">
                <div className="flex-1 min-w-0 leading-tight"><span className="cell text-grey-900 block truncate">{u.major}</span><span className="sub2 block truncate">{u.line}</span></div>
                <PvPill className={clsx('!text-[11px] shrink-0', tones(u.cls))}>{u.status}</PvPill>
                <Icon name="v:chevron" size={14} className="text-grey-500 rotate-180" />
              </button>
            ))}
          </div>
        ) : null}
      </>
    ) : d.application ? (
      <>
        <PvRow label="Application"><span className="tnum">{d.application.id}</span></PvRow>
        <PvRow label="Progress">{d.application.percent}%</PvRow>
        <PvBar percent={d.application.percent} />
        <PvRow label="Sections">{d.application.done} / {d.application.sections} complete</PvRow>
        <PvRow label="Status"><ApplicationStatusCell tip={h.appStatusTip} status={d.application.status} percent={d.application.percent} onClick={h.onAppStatus ? (ev) => { ev.stopPropagation(); h.onAppStatus?.(ev.currentTarget); } : undefined} /></PvRow>
        {/* 13 Dec (prototype `appQs` / `pvQs`): the application questions, 5 at a time */}
        <PvQuestions questions={[['Full Name', d.name || '—'], ['Email', d.email || '—'], ['Phone Number', (d.appPhone ?? d.phone) || '—'], ['Whatsapp Number', (d.appPhone ?? d.phone) || '—'], ['Date of Birth', '12 Dec 1991'], ['Gender', d.gender || 'Male'], ['English Level', d.english && d.english !== '—' ? d.english : 'Beginner'], ['Nationality', 'Egypt'], ['Country of Residence', 'Egypt'], ['City', 'Cairo']]} />
      </>
    ) : null },
    { name: 'Stages', body: d.variant === 'app' && d.stages.stageBars ? (
      <>
        <PvRow label="Current stage" shrinkLabel={false}><PvPill>{d.stages.current}</PvPill></PvRow>
        <div className="flex gap-1 my-2">{d.stages.stageBars.names.map((n, i) => <span key={n} title={n} className={clsx('h-1.5 flex-1 rounded-full', i <= d.stages.stageBars!.index ? 'bg-primary-1000' : 'bg-primary-100')} />)}</div>
        <PvRow label="Next stage" shrinkLabel={false}>{d.stages.next ?? <span className="text-green-500">Last stage</span>}</PvRow>
        {d.stages.pending ? <PvRow label="Status" shrinkLabel={false}><PvPill className="bg-yellow-100 text-yellow-800">Pending</PvPill></PvRow> : null}
      </>
    ) : (
      <>
        <PvRow label="Current stage" shrinkLabel={false}><PvPill>{d.stages.current}</PvPill></PvRow>
        <PvRow label="Steps done" shrinkLabel={false}>{d.stages.stepsDone} / {d.stages.stepsTotal}</PvRow>
        <PvBar percent={Math.round((d.stages.stepsDone / d.stages.stepsTotal) * 100)} className="my-1" />
        <PvRow label="Next step" shrinkLabel={false}>{d.stages.next ?? <span className="text-green-500">Ready to move</span>}</PvRow>
      </>
    ) },
    { name: 'Documents', count: total, body: (
      <>
        <div className="grid grid-cols-4 gap-2 text-center">
          {([['Approved', 'text-green-500', D.approved], ['Pending', 'text-yellow-600', D.pending], ['Rejected', 'text-red-600', D.rejected], ['Not uploaded', 'text-grey-600', D.notUploaded]] as const).map(([s, cl, n]) => (
            <div key={s} className="rounded-lg bg-grey-50 py-2"><div className={clsx('text-lg font-semibold', cl)}>{n}</div><div className="text-[11px] text-grey-600 leading-tight">{s}</div></div>
          ))}
        </div>
        {D.missing.length ? <div className="text-xs text-grey-600 mt-2 truncate">Missing: <span className="text-red-600 font-medium">{D.missing.join(', ')}</span></div> : <div className="text-xs text-green-600 mt-2">All documents uploaded</div>}
        {D.other ? <div className="text-xs text-grey-600 mt-1 truncate">Other documents: <span className="text-grey-900 font-medium">{D.other.count}</span> · {D.other.names}</div> : null}
      </>
    ) },
    { name: 'Resume', body: res ? (
      <>
        <PvRow label="Last updated">{res.updated}</PvRow>
        <PvRow label="Sections">{res.filled} / {res.total} filled</PvRow>
        <PvBar percent={Math.round((res.filled / res.total) * 100)} />
        <div className="text-xs text-grey-500 truncate">{res.sections}</div>
      </>
    ) : <><PvEmpty>No resume yet</PvEmpty><PvAddButton onClick={h.onCreateResume}>Create resume</PvAddButton></> },
    { name: 'Placements', count: pl ? pl.applied + pl.interested + pl.assigned : d.placementCounts ? d.placementCounts.applied + d.placementCounts.interested + d.placementCounts.assigned : 0, body: won ? (
      <>
        <PvRow label="Status"><PvPill className="bg-green-100 text-green-700">Approved</PvPill></PvRow>
        {([['Position', won.pos], ['Company', won.host], ['Location', [won.city, won.state, won.country].filter(Boolean).join(', ')], ['Wage', won.wage], ['Rent', won.rent], ['Dates', won.start && won.end ? `${won.start} – ${won.end}` : '']] as const).map(([l, v]) => <PvRow key={l} label={l}>{v || '—'}</PvRow>)}
      </>
    ) : pl ? (
      <>
        <PvRow label="Position">{pl.position}</PvRow>
        <PvRow label="Company">{pl.company}</PvRow>
        <PvRow label="Location">{pl.location}</PvRow>
        <PvRow label="Status">{h.placementCell ?? <PlacementCell state={pl.state} count={pl.count} />}</PvRow>
        <PvRow label="Program dates"><ProgramDatesCell start={pl.start} end={pl.end} state={pl.datesState} /></PvRow>
        <PvMini items={[['Assigned', pl.assigned], ['Applied', pl.applied], ['Interested', pl.interested]]} />
      </>
    ) : <><PvEmpty>Not placed yet</PvEmpty><PvAddButton onClick={h.onAddPlacement}>Assign placement</PvAddButton>{d.placementCounts ? <PvMini items={[['Assigned', d.placementCounts.assigned], ['Applied', d.placementCounts.applied], ['Interested', d.placementCounts.interested]]} /> : null}</> },
    { name: 'Appointments', count: tot, body: ap && tot ? (
      <>
        {ap.next ? (
          <div className="flex items-center gap-3 py-1">
            <div className="w-11 h-12 rounded-lg bg-primary-50 flex flex-col items-center justify-center shrink-0"><span className="text-base font-semibold text-grey-1000 leading-none">{ap.next.day}</span><span className="text-[11px] text-grey-600">{ap.next.month}</span></div>
            <div className="min-w-0 flex-1"><div className="text-sm font-semibold text-grey-1000 truncate">{ap.next.title}</div><div className="text-xs text-grey-600 truncate">{ap.next.when}</div></div>
            <PvPill className="bg-blue-100 text-blue-700">{ap.next.status}</PvPill>
          </div>
        ) : <div className="py-1 text-sm text-grey-500">No upcoming appointment</div>}
        <PvMini items={[['Upcoming', ap.upcoming], ['Past', ap.past]]} />
      </>
    ) : <><PvEmpty>No appointments yet</PvEmpty><PvAddButton onClick={h.onAddAppointment}>Add appointment</PvAddButton></> },
    { name: 'Payments', body: (
      <>
        <PvRow label="Invoice"><span className="tnum">{P.invoice}</span></PvRow>
        <PvRow label="Status"><span className={clsx('text-sm font-medium', payTone)}>{P.status}</span></PvRow>
        <PvRow label="Paid">{money(P.paid)} of {money(P.total)}</PvRow>
        <PvBar percent={Math.round((P.paid / P.total) * 100)} fill="bg-green-500" track="bg-green-100" />
        <PvRow label="Balance due">{P.total - P.paid ? money(P.total - P.paid) : '—'}</PvRow>
      </>
    ) },
    { name: 'Visa Info', body: d.visa ? (
      <>
        <PvRow label="Visa status" shrinkLabel={false}>{d.visa.status}</PvRow>
        <PvRow label="Interview date" shrinkLabel={false}>{d.visa.interview ?? '—'}</PvRow>
      </>
    ) : (
      <>
        <div className="py-1 text-sm text-grey-600 flex items-center gap-2">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--c-grey-500)" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>Visa stage isn’t unlocked yet
        </div>
        <button type="button" className="mt-1.5 h-8 px-3 rounded-lg border border-primary-200 text-sm font-medium text-primary-1000 hover:bg-primary-50 self-start" onClick={h.onUnlockVisa}>Unlock stage</button>
      </>
    ) },
    { name: 'Flights info', body: d.flight ? (
      <>
        <PvRow label="Flight" shrinkLabel={false}>{d.flight.flight}</PvRow>
        <PvRow label="Arrival" shrinkLabel={false}>{d.flight.arrival}</PvRow>
      </>
    ) : <><PvEmpty>Flight info not added yet</PvEmpty><PvAddButton onClick={h.onAddFlight}>Add flight info</PvAddButton></> },
    { name: 'Notes & Tasks', count: d.notes.notes.length, body: <SideProfileNotes {...d.notes} /> },
    { name: 'Activity Logs', body: <>{d.logs.map(([t, w], i) => <PvLogLine key={i} text={t} when={w} />)}</> },
  ];
}

/** A Study Abroad school application as the side profile shows it (prototype kind `sch`: `pvSec` Application, `pvBody2` School / Notes / Logs). Status colours are the pill's classes (`UA_CLS`). */
export interface ApplicationCardsData {
  application: {
    program: string; intake: string; status: string; /** `bg-… text-…` classes of the status pill. */ cls: string; detail: string;
    /** The next date (`uaDl`): the text, its colour class (`text-red-600 font-medium` overdue, `text-secondary-1100 font-medium` within 7 days) and its caption. */
    deadline?: { v: string; cls: string; sub: string } | null;
    /** The next-step button (`uaNext`) and whether it is the primary one (Enrolled / Closed show the white one). */
    next: string; primary: boolean;
  };
  school: Record<string, string>;
  notes: SideProfileNotesData;
  logs: [string, string][];
}

export interface ApplicationCardsHandlers {
  /** The next-step button was pressed. */
  onNext?: () => void;
  /** The ⋮ button was pressed. */
  onMore?: () => void;
}

/** The four cards of a school application: Application, School, Notes, Logs. */
export function applicationCards(d: ApplicationCardsData, h: ApplicationCardsHandlers = {}): SideProfileCardSpec[] {
  const a = d.application;
  return [
    { name: 'Application', body: (
      <>
        <PvRow label="Program">{a.program}</PvRow>
        <PvRow label="Intake">{a.intake}</PvRow>
        <div className="py-1"><div className="leading-tight min-w-0"><PvPill className={clsx('!text-[12px]', tones(a.cls))}>{a.status}</PvPill><span className="sub2 mt-0.5 truncate">{a.detail}</span></div></div>
        <div className="py-1">{a.deadline ? <div className="leading-tight"><span className={clsx('cell', a.deadline.cls.replace(/^cell\s*/, ''))}>{a.deadline.v}</span><span className="sub2">{a.deadline.sub}</span></div> : <span className="text-grey-500">—</span>}</div>
        <div className="mt-2">
          <span className="inline-flex items-center gap-1">
            <button type="button" className={clsx('btn h-9 px-3 text-sm whitespace-nowrap', a.primary ? 'btn-p' : 'btn-w')} onClick={h.onNext}>{a.next}</button>
            <button type="button" className="iconbtn !w-9 !h-9 !rounded-lg" aria-label="More actions for this application" aria-haspopup="menu" aria-expanded="false" onClick={h.onMore}><Icon name="v:kebab" size={18} /></button>
          </span>
        </div>
      </>
    ) },
    { name: 'School', body: <>{Object.entries(d.school).map(([l, v]) => <PvRow key={l} label={l}>{v}</PvRow>)}</> },
    { name: 'Notes', count: d.notes.notes.length, body: <SideProfileNotes {...d.notes} /> },
    { name: 'Logs', body: <>{d.logs.map(([t, w], i) => <PvLogLine key={i} text={t} when={w} />)}</> },
  ];
}

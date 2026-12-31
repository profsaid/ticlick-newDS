// Page `StudentProfile` — one component per state; ../routes.ts says which one each route renders.
import { ProfileTags } from '@crm/shared/profile/ProfileTags';
import { SaDocViewer, useSaDocs } from '@crm/shared/profile/SaDocViewer';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { clsx } from 'clsx';
import { ProfilePage } from '@/components/templates/ProfilePage';
import { Flag } from '@/components/atoms/Flag';
import { Icon } from '@/components/atoms/Icon';
import { Tooltip } from '@/components/atoms/Tooltip';
import { Banner } from '@/components/molecules/Banner';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import { ApplicationTab } from '@/components/organisms/ApplicationTab';
import { ActivityLogsTab } from '@/components/organisms/ActivityLogsTab';
import { AppointmentsTab } from '@/components/organisms/AppointmentsTab';
import { DocumentsTab } from '@/components/organisms/DocumentsTab';
import { NotesTasksTab } from '@/components/organisms/NotesTasksTab';
import { ProposalsTab, type ProposalProgram } from '@/components/organisms/ProposalsTab';
import { RejectDialog } from '@/components/organisms/RejectDialog';
import { ChannelActions, Assignee, InfoGrid, Initials } from '@/components/templates/ProfilePage/parts';
import { useResource, type ResourceKey } from '@crm/data';
import { PP_APPTS, PP_LOG_PERIODS } from '@crm/shared/profile/ppSamples';
import { toast } from '@crm/shared/toast/toast';
import { change, useTracker } from '../tracker/store';
import { CommissionValue, deadline, NextAct, type Acts } from '../tracker/columns';
import { useTrackerActs } from '../tracker/useTrackerActs';
import { decide, decisionOf, useReviewVersion, usePeople, type Person, type PeopleFile } from '../tracker/people';
import { ReviewApplication } from '../tracker/review';
import { shortSchool, Word } from '../tracker/side';
import { date, daysTo, money, stageName, STG, statusLabel, time12, today, type SaRec, type TrackerFile } from '../tracker/model';

const SA_STG = ['Profile', 'Shortlist', 'Applied', 'Initial Offer', 'Visa', 'Travel'];
const TABS = ['Application', 'Proposals', 'Universities Applications', 'Programs Interested', 'Appointments', 'Documents', 'Tasks', 'Activity Logs'];
const LABEL_CLS: Record<string, string> = { Design: 'bg-pink-100 text-pink-700', VIP: 'bg-teal-100 text-teal-700', Urgent: 'bg-red-100 text-red-600', Returning: 'bg-primary-100 text-primary-1000', 'Docs missing': 'bg-yellow-100 text-yellow-800' };
const ST_PILL: Record<string, string> = { Pending: 'bg-yellow-100 text-yellow-800', Approved: 'bg-green-100 text-green-700', Rejected: 'bg-red-100 text-red-600' };
const ST_LBL = (s: string) => (s === 'Pending' ? 'Pending review' : s);
const DOC_PILL: Record<string, string> = { Approved: 'bg-green-100 text-green-700', Pending: 'bg-yellow-100 text-yellow-800', Rejected: 'bg-red-100 text-red-600', Sent: 'bg-blue-100 text-blue-700', 'Not uploaded': 'border border-dashed border-grey-300 text-grey-500', 'Not sent': 'border border-dashed border-grey-300 text-grey-500' };
const UA_CLS: Record<string, string> = { Shortlisted: 'bg-grey-100 text-grey-700', Preparing: 'bg-yellow-100 text-yellow-800', Submitted: 'bg-blue-100 text-blue-700', 'Offer received': 'bg-secondary-100 text-secondary-1100', 'Offer accepted': 'bg-primary-100 text-primary-1000', Confirmed: 'bg-green-100 text-green-700', Enrolled: 'bg-green-100 text-green-700', Closed: 'bg-grey-100 text-grey-700' };
const SECTIONS = [['main', 'Main Information', 'Core Application'], ['edu', 'Education', 'Core Application'], ['eng', 'English test', 'Core Application'], ['prog', 'Program questions', 'Program questions']] as const;
const COUNTRY: Record<string, string> = { DE: 'Germany', GB: 'United Kingdom', HU: 'Hungary', IT: 'Italy', NL: 'Netherlands', FR: 'France', IE: 'Ireland', ES: 'Spain' };
const WON = ['Offer accepted', 'Confirmed', 'Enrolled'];
/** The prototype's `daysAgo(0)` (its own fixed day, not the clock). */
const TODAY = '24 Nov 2026';
/* the prototype's appointment list hands the card its index as the person: only the first card keeps a name and an e-mail */
const APPTS = PP_APPTS.map((a, i) => (i ? { ...a, who: { name: '', email: '' } } : a));
/** The order of a student's applications (`uaSortF`): the place won first, closed last, then priority. */
const sortApps = (a: SaRec, b: SaRec) => (Number(WON.includes(b.status)) - Number(WON.includes(a.status))) || (Number(a.status === 'Closed') - Number(b.status === 'Closed')) || (a.prio || 9) - (b.prio || 9);

/* ---------- Universities Applications (`saUniTab`, `panelBody`) */
const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex items-center justify-between gap-3 text-sm py-1"><span className="text-grey-600 shrink-0">{label}</span><span className="text-grey-1000 font-medium text-right truncate min-w-0">{children}</span></div>
);
const Sec = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="mt-3 pt-3 border-t border-primary-100"><div className="text-xs font-semibold text-grey-600 uppercase tracking-wide mb-1">{title}</div>{children}</div>
);

function Stepper({ r, hidden }: { r: SaRec; hidden: string[] }) {
  const L = STG.filter((s) => !hidden.includes(s)), at = r.pst === 'Exited' ? r.xs || r.stg : r.stg, cur = L.indexOf(at);
  return (
    <ol className="flex flex-col" aria-label="Stages">
      {L.map((s, i) => {
        const done = r.pst === 'Completed' || i < cur, on = i === cur && r.pst !== 'Completed', ex = on && r.pst === 'Exited';
        const sub = ex ? `Exited · ${r.xr || 'Other'}` : on ? r.detail || '' : '';
        return (
          <li key={s} className={clsx('flex items-start gap-3 relative', i < L.length - 1 && 'pb-2')} aria-current={on ? 'step' : undefined}>
            {i < L.length - 1 ? <span className={clsx('absolute left-3 top-6 bottom-0 w-px', done ? 'bg-primary-1000' : 'bg-primary-200')} aria-hidden="true" /> : null}
            {ex ? <span className="w-6 h-6 rounded-full bg-red-100 text-red-600 grid place-items-center shrink-0 text-xs font-semibold">!</span>
              : done ? <span className="w-6 h-6 rounded-full bg-primary-1000 grid place-items-center shrink-0"><Icon name="v:check" size={14} color="#fff" /></span>
              : on ? <span className="w-6 h-6 rounded-full border-2 border-primary-1000 bg-white grid place-items-center shrink-0"><span className="w-2 h-2 rounded-full bg-primary-1000" /></span>
              : <span className="w-6 h-6 rounded-full border border-primary-200 bg-white text-grey-500 grid place-items-center shrink-0 text-xs">{i + 1}</span>}
            <div className="min-w-0 leading-tight pt-0.5">
              <div className={clsx('text-sm', on ? 'font-semibold text-grey-1000' : done ? 'text-grey-900' : 'text-grey-600')}>{stageName(s)}</div>
              {sub ? <div className={clsx('text-xs truncate', ex ? 'text-red-600' : 'text-grey-600')}>{sub}</div> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** What the student answered before pressing Apply (`saLeadQA`). */
function LeadQA({ person }: { person: Person }) {
  return (
    <div className="mt-3 pt-3 border-t border-primary-100" data-sa-qa="">
      <div className="flex items-center justify-between gap-2"><span className="text-xs font-semibold text-grey-600 uppercase tracking-wide">Lead application</span><span className="text-xs text-grey-500">Read only</span></div>
      <p className="text-xs text-grey-600 mt-0.5">What the student answered before pressing Apply.</p>
      {SECTIONS.map(([k, t]) => {
        const rows = person.answers[k];
        return rows?.length ? (
          <div className="mt-2" key={k}>
            <div className="text-[11px] font-semibold text-grey-600 uppercase tracking-wide">{k === 'main' ? 'Main information' : t}</div>
            <ol>{rows.map(([q, a]) => <li key={q} className="py-2 border-b border-primary-100 last:border-0"><div className="text-xs text-grey-600">{q}</div><div className="text-sm font-medium text-grey-1000 mt-0.5 break-words">{!a || a === '—' ? <span className="text-grey-500 font-normal">Not answered</span> : a}</div></li>)}</ol>
          </div>
        ) : null;
      })}
    </div>
  );
}

function UniPanel({ file, r, person, acts }: { file: TrackerFile; r: SaRec; person: Person; acts: Acts }) {
  const past = (i: number) => STG.indexOf(r.stg) >= i || r.pst === 'Completed';
  const hid = (s: string) => file.hidden.includes(s);
  const dl = r.pst === 'Active' ? deadline(r) : null;
  const n = dl ? daysTo(dl.d) : 0;
  const word = statusLabel(r, file.docs);
  const F = r.fl ?? r.flights ?? {};
  return (
    <>
      <div className="flex items-center gap-2 flex-wrap mb-3 empty:hidden">{r.of > 1 ? <Tooltip content="Order the student applied"><span className="pill !h-6 bg-grey-100 text-grey-700">Priority {r.prio} of {r.of}</span></Tooltip> : null}</div>
      <Row label="Program">{r.major}</Row>
      <Row label="Intake">{r.intake}</Row>
      {r.pst === 'Active' && r.ss && ['Preparing', 'Offer', 'Deposit'].includes(r.stg) ? <Row label="Status">{word ? <Word text={word} /> : <span className="text-grey-500">—</span>}</Row> : null}
      {r.ss === 'Fixing' && r.fixNote ? <Row label="Your comment">{r.fixNote}</Row> : null}
      {r.pst === 'Active' ? (
        <div className="py-1">{dl ? <div className="leading-tight"><span className={clsx('cell', n < 0 ? 'text-red-600 font-medium' : n <= 7 ? 'text-secondary-1100 font-medium' : 'text-grey-900')}>{date(dl.d)}</span><span className="sub2">{dl.l}{n < 0 ? ' · overdue' : n <= 7 ? ` · in ${n}d` : ''}</span></div> : <span className="text-grey-500">—</span>}</div>
      ) : null}
      {r.stg === 'Shortlist' ? <LeadQA person={person} /> : null}
      <Sec title="Stages"><Stepper r={r} hidden={file.hidden} /></Sec>
      {r.offer && past(2) ? <Sec title="School decision"><Row label="Offer">{r.offer}</Row>{r.met ? <Row label="Conditions">{r.met}</Row> : null}{r.acceptBy ? <Row label="Student must accept by">{date(r.acceptBy)}</Row> : null}</Sec> : null}
      {r.dep && past(STG.indexOf('Deposit')) && !hid('Deposit') ? <Sec title={stageName('Deposit')}><Row label="Amount">{money(r, r.dep)}</Row><Row label="Status">{r.depPaid ? 'Paid' : r.depDue && daysTo(r.depDue) < 0 ? 'Overdue' : 'Due'}</Row>{r.depDue && !r.depPaid ? <Row label="Due date">{date(r.depDue)}</Row> : null}</Sec> : null}
      {past(STG.indexOf('Visa')) && !hid('Visa') ? <Sec title="Visa"><Row label="Confirmation document">{r.doc || <span className="text-grey-500">Not added</span>}</Row>{r.docNo ? <Row label="Reference">{r.docNo}</Row> : null}</Sec> : null}
      {past(STG.indexOf('Flight')) && !hid('Flight') ? (
        <Sec title="Flight">
          {([['arr', 'Destination flight'], ['ret', 'Return flight']] as const).map(([w, l]) => {
            const f = F[w];
            return <Row key={w} label={l}><button type="button" className="text-primary-1000 hover:underline" onClick={() => acts.flight(r, w)}>{f?.date ? `${date(f.date)}${f.time ? ` · ${time12(f.time)}` : ''}${f.no ? ` · ${f.no}` : ''}` : '+ Add'}</button></Row>;
          })}
        </Sec>
      ) : null}
      {r.com && (r.stg === 'Join' || r.pst === 'Completed') ? <Sec title="Commission"><div className="py-1"><CommissionValue r={r} acts={acts} /></div></Sec> : null}
      {r.pst === 'Exited' ? <Sec title="Exit"><Row label="Reason">{r.xr || 'Other'}</Row><Row label="Left at stage">{stageName(r.xs || r.stg)}</Row><Row label="Exited on">{r.closedOn ? date(r.closedOn) : '—'}</Row>{r.xn ? <Row label="Note">{r.xn}</Row> : null}</Sec> : null}
      {r._await && r.pst === 'Active' ? null : <div className="mt-3"><NextAct r={r} file={file} acts={acts} /></div>}
    </>
  );
}

/* ---------- Proposals (`proposalsTab`) */
const NOTE = { by: 'Ahmed Mashaikh', text: "Tuition-free and starts in April, so you won't lose a semester. Your IELTS 6.0 is enough." };
const PROPOSAL: ProposalProgram[] = [
  { id: '1', views: 5, asks: 2, note: NOTE },
  { id: '2', recommended: true, views: 2, asks: 0 },
  { id: '3', views: 9, asks: 0, note: NOTE },
  { id: '4', views: 0, asks: 0, note: NOTE },
];
/* the proposal's answers are kept for the session, like the prototype's `S.profile.prop` */
const PROP: { cur: number; tab: 'Programs' | 'Compare'; ans: Record<string, 'yes' | 'no' | undefined>; applied: Record<string, boolean> } = { cur: 0, tab: 'Programs', ans: { 1: 'yes', 3: 'no' }, applied: { 1: true } };
function Proposals() {
  const [, redraw] = useState(0);
  const set = (f: () => void) => { f(); redraw((v) => v + 1); };
  return (
    <ProposalsTab current={PROP.cur} onProposalChange={(i) => set(() => { PROP.cur = i; })} title="Engineering master's in Germany"
      counsellor={{ initials: 'AM', name: 'Ahmed Mashaikh', role: 'Councillor', whatsappUnread: 2, unreadReplies: 5 }}
      message="Hi here are three engineering master's programs in Germany that fit your grades and budget. I marked TUM as my recommendation because it's tuition-free and starts in April. Tap “I'm interested” on any program, or ask me a question below."
      tab={PROP.tab} onTabChange={(t) => set(() => { PROP.tab = t; })}
      programs={PROPOSAL.map((p) => ({ ...p, answer: PROP.ans[p.id], applied: PROP.applied[p.id], onAnswer: (v: 'yes' | 'no') => set(() => { PROP.ans[p.id] = PROP.ans[p.id] === v ? undefined : v; }), onApply: () => { set(() => { PROP.applied[p.id] = true; PROP.ans[p.id] = 'yes'; }); toast('Application started'); } }))}
      stats={{ link: 'https://proposal.levntura.com', sent: '17 Oct 2028', expire: '17 Oct 2028', opened: 'x5 Times' }}
      onNewProposal={() => toast('New Proposal — builder lives in Program Finder')} onMore={() => toast('Proposal actions — GAP')}
      onCopyLink={() => { void navigator.clipboard?.writeText('https://proposal.levntura.com').catch(() => undefined); toast('Link copied'); }} />
  );
}

const TASKS = [
  { id: 't1', title: 'Send the visa checklist', meta: 'Due 26 Nov 2026', done: false, by: 'Ahmad Al-Mashaikh', plain: true },
  { id: 't2', title: 'Collect the signed contract', meta: 'Resolved by Ahmad · 22 Nov', done: true, by: 'Ahmad Al-Mashaikh', plain: true },
];
const NOTES = [
  { id: 'n1', author: 'Ahmad Al-Mashaikh', at: '22 Nov 2026', text: 'Asked about the visa interview dates — follow up on Thursday.' },
  { id: 'n2', author: 'Mohamed Saeed', at: '17 Nov 2026', text: 'Missing passport copy.' },
  { id: 'n3', author: 'Ahmad Al-Mashaikh', at: '9 Oct 2026', text: 'Prefers a program that starts in summer.' },
];

/* ---------- the page */
function Page({ id, bare }: { id: string; bare?: boolean }) {
  const index = useResource('sa-profile-index' as ResourceKey).data as unknown as Record<string, string> | undefined;
  const slug = index?.[id];
  const program = slug ? PROGRAMS.find((p) => p.toLowerCase().replace(/[^a-z0-9]+/g, '-') === slug) : undefined;
  if (!index) return null;
  return program ? <Profile key={id} id={id} program={program} bare={bare} /> : <Profile key="SA0" id="SA0" program={PROGRAMS[0]} />;
}
const PROGRAMS = ['Engineering in Germany', 'Business in the UK', 'Medicine in Hungary', 'Design in Italy', 'Computer Science in the Netherlands', 'Fashion in France', 'Law in Ireland', 'Architecture in Spain'];

function Profile({ id, program, bare }: { id: string; program: string; bare?: boolean }) {
  const { data } = useTracker(program);
  const people = usePeople(program);
  if (!data || !people) return null;
  const rec = data.rows.find((r) => r.id === id);
  const studentId = rec ? rec.studentId : id;
  const person = studentId ? people.people[studentId] : undefined;
  if (!person || !studentId) return null;
  return <Loaded program={program} file={data} people={people} id={id} rec={rec} studentId={studentId} person={person} bare={bare} />;
}

function Loaded({ program, file, people, id, rec, studentId, person, bare }: { program: string; file: TrackerFile; people: PeopleFile; id: string; rec?: SaRec; studentId: string; person: Person; bare?: boolean }) {
  const nav = useNavigate();
  useReviewVersion();
  const [tab, setTab] = useState(() => { const t = new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('tab'); return t && TABS.includes(t) ? t : 'Application'; });
  const [uni, setUni] = useState<string | null>(null);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [review, setReview] = useState<{ id: string; comments?: boolean } | null>(null);
  const [rejecting, setRejecting] = useState(false);
  const [apTab, setApTab] = useState<'Upcoming' | 'Past'>('Upcoming');
  const [docTab, setDocTab] = useState<'Required' | 'Other'>('Required');
  const [viewDoc, setViewDoc] = useState<string | null>(null);
  const [notesTab, setNotesTab] = useState<'Notes' | 'Tasks'>('Notes');
  const [stageMenu, setStageMenu] = useState<HTMLElement | null>(null);
  const [kebab, setKebab] = useState<HTMLElement | null>(null);
  const row = rec ? { code: rec.code, assigned: rec.assigned && rec.assigned !== '—' ? rec.assigned : '', partner: '', visa: '', start: '', end: '', stage: people.records[id]?.stage ?? '', labels: people.records[id]?.labels } : bare ? { ...person.row, labels: people.first?.labels } : person.row;
  const [stage, setStage] = useState(() => { const i = SA_STG.indexOf(row.stage === 'Offer' ? 'Initial Offer' : row.stage); return i >= 0 ? i : 1; });
  const { acts, layer } = useTrackerActs({ program, data: file, card: () => setTab('Universities Applications'), review: (r) => setReview({ id: r.id }), stepReview: (r) => setReview({ id: r.id }) });

  const L = file.rows.filter((x) => x.studentId === studentId).sort(sortApps);
  const d = decisionOf(studentId);
  const agency = { status: person.status, reviewBy: person.reviewBy, reviewAt: person.reviewAt, rejWhy: person.rejWhy, rejNote: person.rejNote, ...d };
  const first = person.name.split(' ')[0];
  const nextPending = Object.entries(people.people).find(([k, p]) => k !== studentId && (decisionOf(k)?.status ?? p.status) === 'Pending' && file.rows.some((x) => x.studentId === k))?.[0];

  /* `saApprove` / `saReject` / `saBackToPending` */
  const snapshot = () => L.map((u) => ({ ...u }));
  const restore = (before: SaRec[]) => before.forEach((b) => change(program, b.id, (y) => { Object.keys(y).forEach((k) => delete (y as unknown as Record<string, unknown>)[k]); Object.assign(y, b); }, false));
  const approve = (next: boolean) => {
    const before = snapshot(), prev = decisionOf(studentId), sent = L.filter((u) => u._await);
    decide(studentId, { status: 'Approved', reviewBy: 'Saeed Gamal', reviewAt: TODAY });
    sent.forEach((u) => change(program, u.id, (y) => { delete y._await; y.detail = 'Collecting documents'; if (y.pst === 'Active' && y.stg === 'Shortlist') y.stg = 'Preparing'; }, false));
    const nx = next ? nextPending : undefined;
    if (nx) nav(`/sa/profile/${nx}`);
    toast(`${person.name} approved · ${L.length} school application${L.length === 1 ? '' : 's'} can be sent`, () => { decide(studentId, prev); restore(before); if (nx) nav(`/sa/profile/${id}`); });
  };
  const reject = (why: string, note: string, notify: boolean) => {
    setRejecting(false);
    const before = snapshot(), prev = decisionOf(studentId);
    decide(studentId, { status: 'Rejected', rejWhy: why, rejNote: note, reviewBy: 'Saeed Gamal', reviewAt: TODAY });
    L.forEach((u) => change(program, u.id, (y) => { if (y.status !== 'Closed') Object.assign(y, { was: y.status, status: 'Closed', detail: 'Rejected by agency', closedOn: today(0), closedBy: 'Saeed Gamal' }); delete y._await; }, false));
    toast(`${person.name} rejected${notify ? ' · student notified' : ''}`, () => { decide(studentId, prev); restore(before); });
  };
  const backToPending = (message: string) => {
    const before = snapshot(), prev = decisionOf(studentId);
    decide(studentId, { ...agency, status: 'Pending' });
    L.forEach((u) => { if (u.detail === 'Rejected by agency' || (!u.sub && u.status === 'Preparing')) change(program, u.id, (y) => { Object.assign(y, { status: 'Preparing', detail: 'Waiting for agency review', _await: 1 }); }, false); });
    toast(message, () => { decide(studentId, prev); restore(before); });
  };

  const pending = agency.status === 'Pending';
  const docBase = person.docs.map((x) => ({ name: x.name, status: x.s, at: x.at, ver: x.ver }));
  const docs = useSaDocs(studentId, docBase).map((x) => ({ name: x.name, s: x.rem && x.status === 'Not uploaded' ? 'Notified' : x.status, at: x.at, ver: x.ver }));
  const need = docs.filter((x) => ['Pending', 'Not uploaded', 'Rejected'].includes(x.s));
  const banner = agency.status === 'Approved' ? (
    <Banner tone="success" layout="card" title={`Approved by ${agency.reviewBy || 'Saeed Gamal'} · ${agency.reviewAt || '19 Nov 2026'}`} className="mb-4"
      action={L.some((u) => u.sub) ? <Tooltip content="A school application was already submitted, so approval can't be revoked"><span className="text-xs text-grey-600">Can&apos;t revoke</span></Tooltip>
        : <button type="button" className="btn btn-w h-9 px-3 !text-sm" onClick={() => backToPending(`Approval revoked · ${person.name} is pending review again`)}>Revoke approval</button>}>
      {`All ${L.length} school application${L.length === 1 ? '' : 's'} are approved, and any the student adds later with the same application.`}
    </Banner>
  ) : agency.status === 'Rejected' ? (
    <div className="rounded-xl bg-red-50 border border-red-100 px-4 py-3 mb-4 flex items-center gap-3">
      <Icon name="v:closeC" size={20} color="#E02424" />
      <div className="flex-1 text-sm"><div className="font-medium text-red-700">Rejected by {agency.reviewBy || 'Saeed Gamal'} · {agency.reviewAt || '21 Nov 2026'}</div><div className="text-grey-800">{agency.rejWhy || 'Does not meet requirements'}{agency.rejNote ? ` — ${agency.rejNote}` : ''}</div></div>
      <button type="button" className="btn btn-w h-9 px-3 !text-sm" onClick={() => backToPending(`${person.name} is pending review again`)}>Reopen review</button>
    </div>
  ) : null;

  const aside = (
    <>
      <section className="card !rounded-xl overflow-hidden" aria-label="Documents">
        <div className="h-14 px-4 flex items-center justify-between border-b border-primary-100"><span className="text-base font-medium text-grey-1000">Documents</span><span className="text-xs text-grey-600">{docs.filter((x) => x.s === 'Approved').length} of {docs.length} approved</span></div>
        {docs.map((x) => (
          <button key={x.name} type="button" onClick={() => setViewDoc(x.name)} className="w-full flex items-center gap-3 px-4 py-3 border-b border-primary-100 last:border-0 text-left hover:bg-primary-50">
            <span className="w-9 h-9 rounded-lg bg-primary-50 text-primary-1000 inline-flex items-center justify-center shrink-0"><Icon name="vx:document-text" size={18} color="#5B31AA" /></span>
            <span className="flex-1 min-w-0"><span className="block text-sm font-medium text-grey-1000">{x.name}</span><span className="block text-xs text-grey-600">{x.at ? `Uploaded ${x.at}` : 'Not uploaded yet'}{x.ver ? ' · new version' : ''}</span></span>
            <span className={clsx('doc-pill', DOC_PILL[x.s] ?? 'bg-grey-100 text-grey-700')}>{x.s}</span>
            <Icon name="v:chevR" size={16} color="#827599" />
          </button>
        ))}
      </section>
      <section className="card !rounded-xl overflow-hidden" aria-label="School applications">
        <div className="h-14 px-4 flex items-center justify-between border-b border-primary-100"><span className="text-base font-medium text-grey-1000">School applications <span className="text-grey-500 font-normal">{L.length}</span></span><button type="button" className="text-sm font-medium text-primary-1000 hover:underline" onClick={() => nav('/sa/tracker')}>Open in Applications</button></div>
        {L.length ? L.map((u) => (
          <div key={u.id} className="flex items-center gap-3 px-4 py-3 border-b border-primary-100 last:border-0">
            <span className="w-8 h-8 rounded-full bg-grey-50 inline-flex items-center justify-center overflow-hidden shrink-0"><Flag kind="svg" code={u.cc} size={20} /></span>
            <div className="flex-1 min-w-0"><div className="leading-tight min-w-0"><span className="cell text-grey-900">{u.major}</span><span className="sub2 truncate">{u.school} · {COUNTRY[u.cc] ?? u.cc} · {u.level}</span></div></div>
            <div className="shrink-0 text-right">{u._await ? <span className="pill !h-6 !text-[12px] bg-grey-100 text-grey-700">Awaiting review</span> : <span className={clsx('pill !h-6 !text-[12px]', UA_CLS[u.status])}>{u.status}</span>}</div>
          </div>
        )) : <div className="px-4 py-6 text-sm text-grey-500 text-center">No school applications yet</div>}
      </section>
    </>
  );

  const bar = pending ? (
    <div className="sa-dbar" role="region" aria-label="Review decision">
      <div className="flex-1 min-w-0 text-sm"><div className="font-medium text-grey-1000">Approve {first}&apos;s application?</div><div className="text-grey-600 truncate">Covers {L.length} school application{L.length === 1 ? '' : 's'} and any added later{need.length ? <> · <span className="text-secondary-1100 font-medium">{need.length} document{need.length > 1 ? 's' : ''} not approved yet</span></> : null}</div></div>
      <button type="button" className="btn btn-w h-11 px-4 !text-red-600" onClick={() => setRejecting(true)}>Reject</button>
      {nextPending ? <button type="button" className="btn btn-gr h-11 px-4" onClick={() => approve(true)}>Approve &amp; next</button> : null}
      <button type="button" className="btn btn-gr h-11 px-5" onClick={() => approve(false)}><Icon name="vx:tick-circle" size={18} color="#00B637" />Approve</button>
    </div>
  ) : undefined;

  const u = L.find((x) => x.id === uni) ?? L[0];
  const empty = (title: string) => (
    <div className="card py-16 flex flex-col items-center gap-2 text-center"><div className="w-14 h-14 rounded-full bg-primary-100 flex items-center justify-center text-primary-1000"><Icon name="v:layers" size={24} /></div><div className="font-semibold text-grey-1000">{title}</div><div className="text-sm text-grey-600">This tab is not designed in the Figma flow yet.</div></div>
  );
  const body = tab === 'Application' ? (
    <ApplicationTab layout="review" submitted={person.submitted || '—'} statusPill={<span className={clsx('pill !h-7', ST_PILL[agency.status])}>{ST_LBL(agency.status)}</span>} banner={banner}
      sections={SECTIONS.map(([k, title, tag]) => ({ key: k, title, tag, open: open[k] !== false, fields: person.answers[k].map(([label, value]) => ({ label, value: value ?? '' })) }))}
      onToggle={(k, o) => setOpen({ ...open, [k]: o })} aside={aside} decisionBar={bar} onDownload={() => toast('Application downloaded (prototype)')} />
  ) : tab === 'Proposals' ? <Proposals />
    : tab === 'Universities Applications' ? (
      L.length && u ? (
        <div className="card !rounded-xl p-4">
          <div className="flex items-center justify-between mb-3"><h2 className="text-xl font-medium text-grey-1000">Universities Applications ({L.length})</h2></div>
          <div className="max-w-[560px]">
            {L.length > 1 ? (
              <div className="flex flex-wrap gap-2 mb-3" role="tablist" aria-label={`${person.name}'s university applications`}>
                {[...L].sort((a, b) => (a.prio || 0) - (b.prio || 0)).map((x) => {
                  const on = x.id === u.id, dot = x._await ? 'bg-secondary-1000' : x.pst === 'Exited' ? 'bg-red-600' : x.pst === 'Completed' ? 'bg-green-500' : 'bg-primary-1000';
                  return (
                    <Tooltip key={x.id} content={`Priority ${x.prio} · ${x.major} · ${x.school}`}>
                      <button type="button" role="tab" aria-selected={on} className={clsx('h-8 max-w-full px-3 rounded-full border text-sm inline-flex items-center gap-1.5', on ? 'border-primary-1000 bg-primary-100 text-primary-1000 font-medium' : 'border-primary-200 bg-white text-grey-700 hover:bg-primary-50')} onClick={() => setUni(x.id)}>
                        <span className={clsx('text-xs tabular-nums', !on && 'text-grey-500')}>{x.prio}</span><span className="truncate max-w-[180px]">{x.major} · {shortSchool(x.school)}</span><span className={clsx('w-1.5 h-1.5 rounded-full shrink-0', dot)} aria-hidden="true" />
                      </button>
                    </Tooltip>
                  );
                })}
              </div>
            ) : null}
            <UniPanel file={file} r={u} person={person} acts={acts} />
          </div>
        </div>
      ) : empty('Universities Applications')
    ) : tab === 'Programs Interested' ? empty(tab)
    : tab === 'Appointments' ? <AppointmentsTab items={apTab === 'Upcoming' ? APPTS : []} total={6} upcomingCount={6} pastCount={4} tab={apTab} onTabChange={setApTab} onAdd={() => toast('Add appointment — not part of this flow')} onDateRange={() => toast('Date range — not part of this flow')} />
    : tab === 'Documents' ? (
      /* a Tracker record has no documents of its own: the student's application does */
      <DocumentsTab first={first} tab={docTab} onTabChange={setDocTab} noDocuments={!!rec} requiredCount={docs.length} otherCount={0}
        items={docTab === 'Required' && !rec ? docs.map((x) => ({ id: x.name, kind: 'required' as const, name: x.name, status: x.s, at: x.at })) : []} />
    )
    : tab === 'Tasks' ? <NotesTasksTab tab={notesTab} onTabChange={setNotesTab} notes={NOTES} tasks={TASKS.map((t) => ({ ...t, onToggle: () => toast('Task updated (prototype)') }))} onAdd={() => toast(`Add ${notesTab === 'Notes' ? 'note' : 'task'} — not part of this flow`)} />
    : <ActivityLogsTab periods={PP_LOG_PERIODS} onSelectDate={() => toast('Date picker — not part of this flow')} />;

  return (
    <>
      <ProfilePage
        route="sa/profile"
        profile={{
          tags: <ProfileTags email={person.email} current={program} record={bare ? undefined : id} />,
          backLabel: 'Back to Applications', onBack: () => nav('/sa/tracker'),
          avatar: <Initials text={person.name.split(/\s+/).slice(0, 2).map((x) => x[0]).join('').toUpperCase()} badge />,
          name: <><span>{person.name}</span><span className="text-sm font-normal text-grey-600">{rec ? rec.code : person.row.code}</span><button type="button" className="w-4 h-4 text-grey-600 hover:text-primary-1000" aria-label="Copy participant ID" onClick={() => toast('Participant ID copied')}><Icon name="vx:copy" size={16} /></button></>,
          sub: L.length ? <span className="flex flex-wrap gap-1.5">{L.map((x) => <Tooltip key={x.id} content={x.school}><span className="pill !h-7 !text-[12px] bg-primary-100 text-primary-1000">{x.major} · {shortSchool(x.school)}</span></Tooltip>)}</span> : <span className="text-sm text-grey-600">No school programs yet</span>,
          right: <ChannelActions skype onChannel={(c) => toast(`${c} — not part of this flow`)} onMore={(a) => setKebab(kebab ? null : a)} moreOpen={!!kebab}
            lead={<div className="h-10 flex items-center gap-1 p-1 rounded-xl border border-primary-200 bg-white">
              {(row.labels ?? []).map((l) => <span key={l} className={clsx('h-8 px-3 rounded-lg text-sm inline-flex items-center max-w-[140px]', LABEL_CLS[l] ?? 'bg-grey-100 text-grey-700')}><span className="truncate">{l}</span></span>)}
              <button type="button" className="w-8 h-8 rounded-lg hover:bg-primary-50 inline-flex items-center justify-center text-grey-800" aria-label="Add label" onClick={() => toast('Add label — not part of this flow')}><Icon name="v:plus" size={16} /></button>
            </div>} />,
          statusLabel: 'Current Status', status: SA_STG[stage], stages: SA_STG, current: stage, onStage: setStage, onStatusClick: () => setStageMenu(document.activeElement as HTMLElement),
          info: <InfoGrid items={[['v:user', 'Assigned to', row.assigned ? <Assignee key="a" name={row.assigned} /> : 'Unassigned'], ['v:building', 'Partner', row.partner || '—'], ['v:airplane', 'Visa Result', row.visa || '—'], ['v:calendar', 'Start & End Date', row.start && row.end ? `${row.start} : ${row.end}` : '—']]}
            last={<Tooltip content="Agency review of the application"><button type="button" className={clsx('pill !h-9 !text-sm shrink-0', ST_PILL[agency.status])} onClick={() => setTab('Application')}>{ST_LBL(agency.status)}</button></Tooltip>} />,
          tabs: TABS, tab, onTab: setTab, children: body,
        }}
      />
      {stageMenu ? <DropdownMenu anchor={stageMenu} open search={false} current={SA_STG[stage]} items={SA_STG.map((label) => ({ label }))} onClose={() => setStageMenu(null)} onPick={(v) => { setStageMenu(null); setStage(SA_STG.indexOf(v)); }} /> : null}
      {kebab ? <DropdownMenu anchor={kebab} open right search={false} items={[{ label: 'Edit participant', icon: 'v:edit' }, { label: 'Add label', icon: 'v:note' }]} onClose={() => setKebab(null)} onPick={(v) => { setKebab(null); toast(`${v} — not part of this flow`); }} /> : null}
      {viewDoc ? <SaDocViewer id={studentId} doc={viewDoc} docs={docBase} onClose={() => setViewDoc(null)} /> : null}
      {rejecting ? <RejectDialog open name={person.name} applications={L.length} onReject={(x) => reject(x.reason, x.note, x.notify)} onClose={() => setRejecting(false)} /> : null}
      {layer}
      {review ? <ReviewApplication program={program} file={file} people={people.people} id={review.id} comments={review.comments} acts={acts} onDialog={() => undefined} onClose={() => setReview(null)} /> : null}
    </>
  );
}

/** `#sa/profile/<id>` — `pgProfile` (Study Abroad): the student of a Tracker record (`SS…`) or of an application (`SA…`); without an id the first student. */
export const Default = () => {
  const raw = window.location.hash.replace(/^#\/?/, '').split('?')[0].split('/')[2] ?? '';
  const id = /^(SS|SA)\d/.test(raw) ? raw : ''; /* any other id (the prototype's first record `ST0` too) is the first student */
  return <Page key={id || 'SA0'} id={id || 'SA0'} bare={!id} />;
};

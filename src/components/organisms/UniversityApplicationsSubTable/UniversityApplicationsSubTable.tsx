import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Flag } from '@/components/atoms/Flag';
import { Icon } from '@/components/atoms/Icon';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import type { DropdownItem } from '@/components/molecules/DropdownMenu';

/** Status of one school application (prototype `UA_CLS` keys). */
export type UaStatus = 'Shortlisted' | 'Preparing' | 'Submitted' | 'Offer received' | 'Offer accepted' | 'Confirmed' | 'Enrolled' | 'Closed';

export const UA_CLS: Record<UaStatus, string> = {
  Shortlisted: 'bg-grey-100 text-grey-700',
  Preparing: 'bg-yellow-100 text-yellow-800',
  Submitted: 'bg-blue-100 text-blue-700',
  'Offer received': 'bg-secondary-100 text-secondary-1100',
  'Offer accepted': 'bg-primary-100 text-primary-1000',
  Confirmed: 'bg-green-100 text-green-700',
  Enrolled: 'bg-green-100 text-green-700',
  Closed: 'bg-grey-100 text-grey-700',
};
/** Label of the primary "next action" button per status (prototype `UA_NEXT`). */
export const UA_NEXT: Record<UaStatus, string> = {
  Shortlisted: 'Start', Preparing: 'Mark submitted', Submitted: 'School decision', 'Offer received': 'Student decision', 'Offer accepted': 'Record deposit', Confirmed: 'Add document', Enrolled: 'Open', Closed: 'Reopen',
};

/** One school application of a student (prototype `S.T.saSch` row). Dates are `yyyy-mm-dd`. */
export interface UniversityApplication {
  id: string;
  school: string;
  /** Country code, e.g. `DE`, `UK`, `US` (flag). */
  cc: string;
  /** Country name shown under the program, e.g. "Germany". */
  country: string;
  major: string;
  level: string;
  intake: string;
  status: UaStatus;
  /** Small line under the status ("Waiting for school"). */
  detail: string;
  /** Intake the student asked to move to. */
  deferTo?: string;
  /** Application deadline. */
  appDl?: string;
  /** Next date and what it is ("Expected response"). */
  next?: string | null;
  nextT?: string | null;
  /** Student must accept by. */
  acceptBy?: string;
  /** Deposit due. */
  depDue?: string;
  /** Confirmation document type (CAS, I-20 …) and number. */
  doc?: string;
  docNo?: string;
  /** Offer type ("Conditional") and conditions met ("1 of 3 met"). */
  offer?: string;
  met?: string | null;
  /** Currency symbol, deposit and paid deposit. */
  cur: string;
  dep?: number;
  depPaid?: number;
  /** Application fee text ("£70") and its state ("Paid by student"). */
  fee?: string;
  feeSt?: string;
  /** Channel (Direct, ApplyBoard, Edvoy). */
  ch: string;
  /** Submitted date. */
  sub?: string;
  /** Last activity as shown ("Today"). */
  upd: string;
  /** Not reviewed yet: "Awaiting review" and a "Review application" button. */
  awaiting?: boolean;
}

export interface UniversityApplicationsSubTableProps {
  /** The student's school applications. */
  applications: UniversityApplication[];
  /** Student-level values shown on every row: approved / total required documents, and the counsellor. */
  documents: { approved: number; total: number };
  counsellor?: string;
  /** `colSpan` of the cell that holds the sub-table (the parent table's column count). */
  span?: number;
  /** Today as `yyyy-mm-dd`; deadlines are red when past, orange within 7 days. Default: the real today. */
  today?: string;
  /** Highlight (`sa-on`) the group and the open row. */
  openId?: string;
  /** A row opened (click, Enter). */
  onOpen?: (id: string) => void;
  /** The next-action button of a row. */
  onNext?: (id: string) => void;
  /** The ⋮ of a row. Receives the button so the host can anchor `UniversityApplicationMenu`. */
  onMenu?: (id: string, anchor: HTMLElement) => void;
  /** "Review application" on an awaiting row. */
  onReview?: (id: string) => void;
}

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const isoOf = (d: Date) => d.toISOString().slice(0, 10);
const fmt = (v?: string | null) => { if (!v) return '—'; const d = new Date(`${v}T00:00`); return `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`; };
const money = (cur: string, v?: number) => (v ? cur + Number(v).toLocaleString() : '—');
const Dash = () => <span className="text-grey-500">—</span>;
const Txt = ({ v }: { v?: string | null }) => (v && v !== '—' ? <span className="cell">{v}</span> : <Dash />);

/** Prototype `uaPrg`. */
export function UaProgramCell({ u }: { u: UniversityApplication }) {
  return <div className="leading-tight min-w-0"><span className="cell text-grey-900">{u.major}</span><span className="sub2 truncate">{u.school} · {u.country} · {u.level}</span></div>;
}
/** Prototype `uaStC`. */
export function UaStatusCell({ u }: { u: UniversityApplication }) {
  return (
    <div className="leading-tight min-w-0">
      <span className={`pill !h-6 !text-[12px] ${UA_CLS[u.status]}`}>{u.status}</span>
      <span className="sub2 mt-0.5 truncate">{u.detail}{u.deferTo && u.status !== 'Closed' ? ` · Asked: ${u.deferTo}` : ''}</span>
    </div>
  );
}

/** Prototype `uaNx`: the primary next-action button and the ⋮. */
export function UaNextAction({ u, onNext, onMenu }: { u: UniversityApplication; onNext?: (id: string) => void; onMenu?: (id: string, anchor: HTMLElement) => void }) {
  const label = u.status === 'Offer received' && u.detail === 'Deferral requested' ? 'Deferral answer' : u.status === 'Confirmed' && u.doc ? 'Mark enrolled' : UA_NEXT[u.status];
  return (
    <span className="inline-flex items-center gap-1">
      <button type="button" className={`btn ${u.status === 'Enrolled' || u.status === 'Closed' ? 'btn-w' : 'btn-p'} h-10 px-3 text-sm whitespace-nowrap`} onClick={(e) => { e.stopPropagation(); onNext?.(u.id); }}>{label}</button>
      <button type="button" className="iconbtn !w-9 !h-9 !rounded-lg" aria-label="More actions for this application" aria-haspopup="menu" aria-expanded="false" onClick={(e) => { e.stopPropagation(); onMenu?.(u.id, e.currentTarget); }}>
        <Icon name="v:kebab" size={18} />
      </button>
    </span>
  );
}

function visaOf(u: UniversityApplication) {
  const n = +String(u.id).replace(/\D/g, '') || 0;
  return u.status === 'Enrolled' ? 'Granted' : u.status === 'Confirmed' ? ['Applied', 'Appointment booked', 'Granted'][n % 3] : u.status === 'Offer accepted' ? 'Not started' : '';
}
const VISA_CLS: Record<string, string> = { Granted: 'bg-green-100 text-green-800', Applied: 'bg-blue-100 text-blue-700', 'Appointment booked': 'bg-blue-100 text-blue-700', 'Not started': 'bg-grey-100 text-grey-700' };

/** The school applications of one student, as the expandable sub-table under a student row of the Study Abroad table (prototype `saSubRows(r, span)`): a card with its own scrolling table — School program pinned left, Next action pinned right. Renders a `<tr class="sa-sub">`, so put it inside a `<tbody>` of the parent table. */
export function UniversityApplicationsSubTable({ applications, documents, counsellor, span = 3, today = isoOf(new Date()), openId, onOpen, onNext, onMenu, onReview }: UniversityApplicationsSubTableProps) {
  const days = (v: string) => Math.round((new Date(`${v}T00:00`).getTime() - new Date(`${today}T00:00`).getTime()) / 864e5);
  const addDays = (n: number) => { const d = new Date(`${today}T00:00`); d.setDate(d.getDate() + n); return isoOf(new Date(d.getTime() - d.getTimezoneOffset() * 60000)); };
  const Deadline = ({ u }: { u: UniversityApplication }) => {
    let v: string | null | undefined; let t = '';
    if (u.status === 'Shortlisted' || u.status === 'Preparing') { v = u.appDl; t = 'Application deadline'; }
    else if (u.status === 'Submitted') { v = u.next; t = u.nextT ?? ''; }
    else if (u.status === 'Offer received') { v = u.acceptBy; t = 'Accept by'; }
    else if (u.status === 'Offer accepted') { v = u.depDue; t = 'Deposit due'; }
    else if (u.status === 'Confirmed' && !u.doc) { v = addDays(30); t = 'Confirmation document'; }
    if (!v) return <Dash />;
    const n = days(v);
    const c = n < 0 ? 'text-red-600 font-medium' : n <= 7 ? 'text-secondary-1100 font-medium' : 'text-grey-900';
    return <div className="leading-tight"><span className={`cell ${c}`}>{fmt(v)}</span><span className="sub2">{t}{n < 0 ? ' · overdue' : n <= 7 ? ` · in ${n}d` : ''}</span></div>;
  };
  const Deposit = ({ u }: { u: UniversityApplication }) => {
    if (!u.dep) return <Dash />;
    const late = !u.depPaid && !!u.depDue && days(u.depDue) < 0;
    return <div className="leading-tight"><span className="cell tnum">{money(u.cur, u.depPaid || u.dep)}</span><span className={`sub2 ${u.depPaid ? '' : late ? 'text-red-600' : ''}`}>{u.depPaid ? 'Paid' : late ? 'Overdue' : 'Due'}</span></div>;
  };
  const ok = documents.approved; const nDoc = documents.total; const pc = Math.round((ok / nDoc) * 100);
  const cols: [string, number, (u: UniversityApplication) => ReactNode][] = [
    ['School program', 300, (u) => <div className="sa-pn min-w-0" role="button" tabIndex={0} aria-label={`Open ${u.major} at ${u.school}`} onKeyDown={(e) => { if (e.key === 'Enter') onOpen?.(u.id); }}><UaProgramCell u={u} /></div>],
    ['Intake', 120, (u) => <Txt v={u.intake} />],
    ['School status', 230, (u) => (u.awaiting ? <div className="leading-tight"><span className="pill !h-6 !text-[12px] bg-grey-100 text-grey-700">Awaiting review</span><span className="sub2 mt-0.5">Sent to the school after you approve</span></div> : <UaStatusCell u={u} />)],
    ['Next deadline', 190, (u) => (u.awaiting ? <Dash /> : <Deadline u={u} />)],
    ['Offer', 170, (u) => (u.awaiting || !u.offer ? <Dash /> : <div className="leading-tight"><span className="cell">{u.offer}</span>{u.met ? <span className="sub2">{u.met}</span> : null}</div>)],
    ['Deposit', 130, (u) => (u.awaiting ? <Dash /> : <Deposit u={u} />)],
    ['Application fee', 150, (u) => (u.fee ? <div className="leading-tight"><span className="cell">{u.fee}</span>{u.feeSt ? <span className="sub2">{u.feeSt}</span> : null}</div> : <Txt v="No fee" />)],
    ['Documents', 150, () => (
      <div className="leading-tight min-w-0" data-tip={`${ok} of ${nDoc} documents approved`}>
        <span className="text-sm font-medium text-grey-1000">{ok} / {nDoc}</span>
        <span className="block h-1.5 w-[96px] rounded-full bg-grey-100 mt-1 overflow-hidden"><span className={`block h-full rounded-full ${ok === nDoc ? 'bg-green-500' : 'bg-primary-1000'}`} style={{ width: `${pc}%` }} /></span>
      </div>
    )],
    ['Visa status', 150, (u) => { const v = visaOf(u); return v ? <span className={`pill !h-6 !text-[12px] ${VISA_CLS[v]} whitespace-nowrap`}>{v}</span> : <Dash />; }],
    ['Counsellor', 190, () => (counsellor
      ? <div className="flex items-center gap-2 min-w-0"><span className="w-7 h-7 rounded-full bg-primary-100 text-primary-1000 text-[11px] font-semibold inline-flex items-center justify-center shrink-0">{counsellor.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span><span className="text-sm text-grey-900 truncate">{counsellor}</span></div>
      : <span className="text-sm text-grey-600">Unassigned</span>)],
    ['Channel', 130, (u) => <Txt v={u.ch} />],
    ['Submitted', 140, (u) => <Txt v={fmt(u.sub)} />],
    ['Last activity', 130, (u) => <Txt v={u.upd} />],
    ['Next action', 230, (u) => (u.awaiting ? <button type="button" className="btn btn-sor h-10 px-3 text-sm whitespace-nowrap" onClick={(e) => { e.stopPropagation(); onReview?.(u.id); }}>Review application</button> : <UaNextAction u={u} onNext={onNext} onMenu={onMenu} />)],
  ];
  const w = cols.reduce((a, c) => a + c[1], 0);
  return (
    <tr className={clsx('sa-sub', openId && applications.some((u) => u.id === openId) && 'sa-on')}>
      <td colSpan={span}>
        <div className="sa-sub-in">
          <div className="sa-sub-card">
            <div className="sa-sub-scroll">
              <table className="sa-st" style={{ minWidth: w }}>
                <colgroup>{cols.map((c) => <col key={c[0]} style={{ width: c[1] }} />)}</colgroup>
                <thead><tr>{cols.map((c) => <th key={c[0]}>{c[0]}</th>)}</tr></thead>
                <tbody>
                  {applications.map((u) => (
                    <tr key={u.id} className={openId === u.id ? 'on' : ''} aria-selected={openId === u.id} onClick={() => onOpen?.(u.id)}>
                      {cols.map((c) => <td key={c[0]}>{c[2](u)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </td>
    </tr>
  );
}

/** Prototype `uaRow(u)` — one school application as a compact row (flag, school, program · intake, status pill, deadline), used in the student's schools pop-up. */
export function UniversityApplicationRow({ u }: { u: UniversityApplication }) {
  return (
    <div className="flex items-center gap-3 py-2">
      <span className="w-8 h-8 rounded-full bg-grey-50 inline-flex items-center justify-center shrink-0 overflow-hidden"><Flag kind="svg" code={u.cc} size={20} /></span>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium text-grey-1000 truncate" data-tip={u.school}>{u.school}</div>
        <div className="text-xs text-grey-600 truncate">{u.major} · {u.intake}</div>
      </div>
      <div className="text-right shrink-0">
        <span className={`pill !h-6 !text-[12px] ${UA_CLS[u.status]}`}>{u.status}</span>
        {['Shortlisted', 'Preparing'].includes(u.status) && u.appDl ? <div className="text-[11px] text-grey-500 mt-0.5">Deadline {u.appDl ? (() => { const d = new Date(u.appDl); return `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`; })() : ''}</div> : null}
      </div>
    </div>
  );
}

export interface UniversityApplicationMenuProps {
  /** The ⋮ button the menu hangs under. */
  anchor: HTMLElement | null;
  /** The application. */
  application: UniversityApplication;
  /** The student has more than one application (adds "Change priority"). */
  several?: boolean;
  /** An item was picked. */
  onPick?: (label: string) => void;
  onClose?: () => void;
  open?: boolean;
}

/** Prototype `uaMenu(anchor, r)` — the ⋮ menu of a row: everything that is not the next step. */
export function UniversityApplicationMenu({ anchor, application: r, several, onPick, onClose, open = true }: UniversityApplicationMenuProps) {
  const openApp = !['Closed', 'Enrolled'].includes(r.status);
  const items: DropdownItem[] = [
    ...(several ? [{ label: 'Change priority', icon: 'v:sort' }] : []),
    { label: 'Edit details', icon: 'v:edit' },
    ...(['Submitted', 'Offer received', 'Offer accepted', 'Confirmed'].includes(r.status) && r.detail !== 'Deferral requested' ? [{ label: 'Request deferral', icon: 'v:calendar' }] : []),
    { label: 'Send reminder', icon: 'v:bell' },
    { label: 'Open documents in Tracker', icon: 'v:note' },
    ...(openApp ? [{ label: 'Close application', icon: 'v:x', danger: true }] : []),
  ];
  return <DropdownMenu anchor={anchor} items={items} open={open} onClose={onClose} onPick={(l) => onPick?.(l)} />;
}

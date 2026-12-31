/** The Tracker's table: per tab, the prototype's columns and what each cell shows, built from the records. */
import { useState, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Avatar } from '@/components/atoms/Avatar';
import { ProgressRing } from '@/components/atoms/ProgressRing';
import { AssigneeCell } from '@/components/organisms/DataTable/cells';
import { FlightCell, type FlightKind } from '@/components/molecules/FlightCell';
import { FieldEditor } from '@/components/molecules/FieldEditor';
import { LiveDocCell, type CellDesc, type TableFixture } from '@crm/shared/table/cells';
import type { DocumentStatus } from '@/components/organisms/DataTable/cells/DocumentCell';
import { EMPLOYEES } from '@crm/shared/status/paxEdits';
import { VISA_PILL } from '@/utils/visa';
import {
  AP_HEX, apStatus, byStudent, comLabel, date, dateTime, daysTo, docLabel, inTab, lastVisaTry, money, moneyR, stageName, statusHex, statusLabel, statusSub, step,
  time12, today, visaState, type SaRec, type TrackerFile,
} from './model';

export interface Acts {
  step: (r: SaRec, key: string) => void;
  menu: (r: SaRec, anchor: HTMLElement) => void;
  /** Opens the side profile on the card of a stage. */
  card: (r: SaRec, section?: string) => void;
  review: (r: SaRec) => void;
  appMenu: (r: SaRec, anchor: HTMLElement) => void;
  assign: (r: SaRec, v: string) => void;
  flight: (r: SaRec, kind: FlightKind) => void;
  setDoc: (r: SaRec, doc: string, nv: { s: DocumentStatus; why?: string }, msg: string) => void;
}

const COUNTRY: Record<string, string> = { AE: 'United Arab Emirates', AT: 'Austria', AU: 'Australia', CA: 'Canada', CY: 'Cyprus', DE: 'Germany', ES: 'Spain', FR: 'France', HU: 'Hungary', IE: 'Ireland', IT: 'Italy', MY: 'Malaysia', NL: 'Netherlands', PL: 'Poland', TR: 'Turkey', UK: 'United Kingdom', GB: 'United Kingdom', US: 'United States' };
export const countryName = (cc: string) => COUNTRY[cc] ?? cc;

/* ---------- the tabs */
export const STAGE_TABS = ['Shortlist', 'Preparing', 'Uni Application', 'Offer', 'Deposit', 'Final Offer', 'Visa', 'Flight', 'Accommodation', 'Join', 'Commission'];
export const TAB_ICON: Record<string, string> = {
  All: 'vx:layer', Shortlist: 'tc:lead', Preparing: 'tc:application', 'Uni Application': 'vx:document-upload', Offer: 'tc:offer-letter', Deposit: 'vx:money', 'Final Offer': 'vx:medal-star',
  Visa: 'tc:visa', Flight: 'tc:flight-info', Accommodation: 'tc:accommodation', Join: 'tc:enrolled', Commission: 'vx:wallet-money', Completed: 'vx:tick-circle', Exited: 'vx:logout',
};

/* ---------- small cells */
const cell = (t: ReactNode, cls = '') => <span className={clsx('cell', cls)}>{t}</span>;
const two = (a: ReactNode, b: ReactNode, aCls = '', bCls = '') => <div className="leading-tight"><span className={clsx('cell', aCls)}>{a}</span>{b ? <span className={clsx('sub2', bCls)}>{b}</span> : null}</div>;
const dash = () => <span className="text-grey-500">—</span>;
const node = (n: ReactNode, t: string): CellDesc => ({ k: 'node', node: n, t });
const text = (t: string) => node(t === '—' ? cell(t) : cell(t), t);
const dot = (label: string, hex: string, sub?: ReactNode, size = 'w-1.5 h-1.5') => (
  <div className="leading-tight min-w-0">
    <span className="inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap" style={{ color: hex }}><span className={clsx(size, 'rounded-full shrink-0')} style={{ background: hex }} aria-hidden="true" />{label}</span>
    {sub ? <span className="sub2 mt-0.5">{sub}</span> : null}
  </div>
);
const stop = (fn: (el: HTMLElement) => void) => (e: React.MouseEvent<HTMLElement>) => { e.stopPropagation(); fn(e.currentTarget); };

/** The next deadline of an application (`uaDl`). */
export function deadline(r: SaRec): { d: string; l: string } | null {
  if (r.pst !== 'Active') return null;
  if (r.status === 'Shortlisted' || r.status === 'Preparing') return r.appDl ? { d: r.appDl, l: 'Application deadline' } : null;
  if (r.status === 'Submitted') return r.next ? { d: r.next, l: r.nextT ?? '' } : null;
  if (r.status === 'Offer received') return r.acceptBy ? { d: r.acceptBy, l: 'Accept by' } : null;
  if (r.status === 'Offer accepted') return r.depDue && !r.depPaid ? { d: r.depDue, l: 'Deposit due' } : null;
  if (r.status === 'Confirmed' && !r.doc) return { d: today(30), l: 'Confirmation document' };
  return null;
}
function deadlineCell(r: SaRec): CellDesc {
  const x = deadline(r);
  if (!x) return node(dash(), '—');
  const n = daysTo(x.d);
  const sub = x.l + (n < 0 ? ' · overdue' : n <= 7 ? ` · in ${n}d` : '');
  return { ...node(two(date(x.d), sub, n < 0 ? 'text-red-600 font-medium' : n <= 7 ? 'text-secondary-1100' : 'text-grey-900'), date(x.d)), ft: `${date(x.d)} ${sub}` /* the Filter panel lists the whole cell */ };
}

function informedCell(r: SaRec): CellDesc {
  const applies = r.uniInf != null || r.stuDec || r.ss === 'Deferral requested' || r.depPaid || (r.pst === 'Exited' && r.xr === 'Withdrawn by student' && ['Deposit', 'Final Offer'].includes(r.xs ?? ''));
  if (!applies) return node(dash(), '—');
  return r.uniInf
    ? node(<div className="leading-tight"><span className="pill !h-6 bg-green-100 text-green-700">Informed</span><span className="sub2">{date(r.uniInf)}</span></div>, 'Informed')
    : node(<span className="pill !h-6 bg-orange-100 text-orange-800">Not informed</span>, 'Not informed');
}

function stageCell(r: SaRec, docs: string[], acts: Acts): CellDesc {
  const done = r.pst === 'Completed', out = r.pst === 'Exited';
  const word = statusLabel(r, docs);
  const name = done ? 'Completed' : out ? 'Exited' : stageName(r.stg);
  const hex = statusHex(word);
  return node(
    <button type="button" className="text-left rounded-md -mx-1 px-1 hover:bg-primary-50 min-w-0 max-w-full" data-ss={r.id} onClick={stop(() => acts.card(r))}>
      <div className="flex flex-col items-start gap-0.5 min-w-0">
        <span className="text-sm font-medium truncate max-w-full" style={{ color: done ? '#057A55' : out ? '#E02424' : '#1F1534' }}>{name}</span>
        {done && r.enr ? <span className="text-xs text-grey-600">{`Joined ${date(r.enr)}`}</span>
          : out ? <span className="text-xs text-grey-600 truncate max-w-full">{`${r.xr || 'Other'} · at ${stageName(r.xs ?? '')}`}</span>
          : word ? <span className="inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap" style={{ color: hex }}><span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: hex }} aria-hidden="true" />{word}</span> : null}
      </div>
    </button>, name);
}

function statusCell(r: SaRec, docs: string[], acts: Acts): CellDesc {
  const l = statusLabel(r, docs);
  if (!l) return node(dash(), '—');
  const hex = statusHex(l), sub = statusSub(r);
  return node(
    <button type="button" className="text-left rounded-md -mx-1 px-1 hover:bg-primary-50" data-ss={r.id} onClick={stop(() => acts.card(r))}>
      <div className="flex flex-col items-start justify-center gap-0.5 min-w-0">
        <span className="inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap" style={{ color: hex }}><span className="w-2 h-2 rounded-full shrink-0" style={{ background: hex }} aria-hidden="true" />{l}</span>
        {sub ? <span className="text-xs text-grey-600 truncate max-w-full" title={sub}>{sub}</span> : null}
      </div>
    </button>, l);
}

function schoolAnswerCell(r: SaRec, acts: Acts): CellDesc {
  const s = r.ss ?? '';
  if (r.pst === 'Active' && r.stg === 'Offer' && ['Interview requested', 'Waitlisted', 'More info requested'].includes(s)) {
    const sub = s === 'Interview requested' ? (r.intAt ? dateTime(r.intAt) : 'Date not set') : s === 'Waitlisted' ? (r.waitDate ? `Review on ${date(r.waitDate)}` : '') : r.infoDue ? `Due ${date(r.infoDue)}` : '';
    return node(
      <button type="button" className="text-left rounded-md -mx-1 px-1 hover:bg-primary-50 min-w-0 max-w-full" data-ss={r.id} onClick={stop(() => acts.card(r, 'int'))}>
        <span className="block text-sm text-grey-1000 truncate">{s}</span><span className="block text-xs text-grey-600 truncate">{sub}</span>
      </button>, s);
  }
  return text(r.detail || '—');
}

/** Visa status with the date of what happened (`saVS`, `vAct`). */
export function visaWord(r: SaRec) {
  const v = lastVisaTry(r);
  if (!v) return 'No interview yet';
  const s = visaState(r);
  return s === 'Received' ? 'Visa received' : s === 'Waiting to receive' ? 'Approved · Waiting to receive visa' : s;
}
function visaCell(r: SaRec, acts: Acts): CellDesc {
  const st = visaWord(r), v = st === 'No interview yet' ? undefined : lastVisaTry(r);
  const at = !v ? null : st === 'Interview scheduled' ? { d: v.date, t: v.time, l: 'Interview' } : st === 'Waiting for result' ? { d: v.date, l: 'Interview', t: '' } : st === 'Visa received' ? { d: v.recvOn, l: 'Received', t: '' } : { d: v.resOn || v.date, l: 'Result', t: '' };
  const d = at?.d ? date(at.d) + (at.t ? ` · ${time12(at.t)}` : '') : '';
  return node(
    <button type="button" data-ss={r.id} className="vs-go flex flex-col items-start justify-center gap-0.5 max-w-full text-left rounded-md" aria-label={`Visa status: ${st}${d ? `, ${at!.l} ${d}` : ''}. Open the visa section`} onClick={stop(() => acts.card(r))}>
      <span className={clsx('pill !h-5 !py-0 !leading-5 !text-xs !px-2 inline-flex items-center whitespace-nowrap', VISA_PILL[st] || 'bg-grey-100 text-grey-700')}>{st}</span>
      {d ? <span className="text-[11px] leading-4 text-grey-600">{(r.vints?.length ?? 0) > 1 ? `Attempt ${r.vints!.length} · ` : ''}{d}</span> : null}
    </button>, st);
}

function appStatusCell(r: SaRec, acts: Acts): CellDesc {
  const st = apStatus(r), pc = r.appPct, color = AP_HEX[st] || '#5B31AA';
  return node(
    <div className="group flex items-center gap-1 min-w-0">
      <button type="button" className="app-cell" aria-haspopup="menu" aria-label={`Application ${pc}% answered, status ${st} — change`} data-tip={`${pc}% answered · ${r.apTip}`} onClick={stop((el) => acts.appMenu(r, el))}>
        <ProgressRing percent={pc} color={color} /><span className="app-st" style={{ color }}>{st}</span><Icon name="v:chevD" size={12} color="#827599" />
      </button>
      <button type="button" className="iconbtn !w-8 !h-8 !rounded-lg shrink-0 ml-auto opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity" aria-label={`Open ${r.name}'s application`} data-tip="Open the application" onClick={stop(() => acts.review(r))}>
        <Icon name="v:chevR" size={16} color="#5B31AA" />
      </button>
    </div>, st);
}

function AssignCell({ r, acts }: { r: SaRec; acts: Acts }) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  return (
    <span onClick={(e) => e.stopPropagation()}>
      <AssigneeCell value={r.assigned || null} onOpen={(el) => setAnchor(el)} />
      {anchor ? (
        <FieldEditor type="single" anchor={anchor} label="Assigned to" options={EMPLOYEES} value={r.assigned || null} search searchPlaceholder="Search employees…" noneLabel="Unassigned"
          renderOption={(o) => <><Avatar name={o} size={22} /><span className="flex-1 text-left truncate">{o}</span></>}
          onCancel={() => setAnchor(null)} onSave={(x) => { setAnchor(null); const v = String(x ?? ''); if (v !== r.assigned) acts.assign(r, v); }} />
      ) : null}
    </span>
  );
}

/* ---------- commission (`saComCell`) */
function commissionCell(r: SaRec, acts: Acts): CellDesc {
  if (!(r.pst === 'Completed' || (r.pst === 'Active' && r.stg === 'Commission'))) return node(dash(), '—');
  const c = commissionValue(r, acts);
  if (!r.invs?.length) return c;
  return node(<button type="button" className="text-left min-w-0 rounded-md hover:bg-primary-50" aria-label={`Open the commission invoices of ${r.name}`} onClick={stop(() => acts.card(r, 'comlog'))}>{c.node as ReactNode}</button>, c.t ?? '');
}
/** What the commission cell and the side profile's Commission row show (`saComCell`). */
export function CommissionValue({ r, acts }: { r: SaRec; acts: Acts }) { return <>{commissionValue(r, acts).node as ReactNode}</>; }
function commissionValue(r: SaRec, acts: Acts): CellDesc {
  const L = r.invs ?? [];
  if (L.length) {
    const live = L.filter((x) => !x.void), v = L.length - live.length;
    if (!live.length) return node(dot('Voided', '#6B7280', `${v} voided`), 'Voided');
    const paid = live.filter((x) => x.paid).length, tail = v ? ` · ${v} voided` : '';
    if (paid === live.length) return node(dot('Paid', '#057A55', money(r, v ? live.reduce((a, x) => a + x.amt, 0) : r.com) + tail), 'Paid');
    const left = live.filter((x) => !x.paid).reduce((a, x) => a + x.amt - (x.paidAmt ?? 0), 0);
    return node(dot(`${paid} of ${live.length} paid`, '#1C64F2', `${moneyR(r, left)} left${tail}`), `${paid} of ${live.length} paid`);
  }
  const l = comLabel(r);
  if (l === 'Without commission') return node(dot(l, '#6B7280'), l);
  if (l === 'After join') return node(dot(l, '#6B7280', `${money(r, r.com)} on join`), l);
  if (l === 'Not invoiced') return node(<button type="button" className="btn !h-8 px-3 text-sm !bg-primary-100 !text-primary-1000 !border-primary-100 hover:!bg-primary-200 whitespace-nowrap" onClick={stop(() => acts.step(r, 'invoice'))}>{`Create invoice · ${money(r, r.com)}`}</button>, l);
  if (l === 'Invoice created') return node(<div className="leading-tight">{dot(l, '#1C64F2')}<button type="button" className="text-xs font-medium text-primary-1000 hover:underline" onClick={stop(() => acts.step(r, 'paid'))}>Mark as paid</button></div>, l);
  return node(dot(l, '#057A55', r.comPaidOn ? date(r.comPaidOn) : undefined), l);
}

/* ---------- next action */
let ctx: CanvasRenderingContext2D | null | undefined;
const textW = (t: string) => { ctx ??= document.createElement('canvas').getContext('2d'); if (!ctx) return t.length * 8; ctx.font = '500 14px Poppins'; return ctx.measureText(t).width; };
const nxWidth = (rows: SaRec[], docs: string[], hidden: string[]) => Math.max(96, Math.ceil(Math.max(0, ...rows.map((r) => { const s = step(r, docs, hidden); return s ? textW(s.label) + (s.key === 'next' ? 18 : 0) : 0; }))) + 28);

const PRIMARY = 'btn !bg-primary-100 !text-primary-1000 !border-primary-100 hover:!bg-primary-200 !h-9 px-3 text-sm flex-1 min-w-0 justify-center';
export function stepLabel(label: string, key: string) {
  return key === 'next' ? <><span className="truncate">Move to</span><Icon name="v:chevR" size={14} /><span className="truncate">{label.slice(8)}</span></> : <span className="truncate">{label}</span>;
}
/** The next action of one application with its ⋮, `w` wide (`nx`). */
function nextAct(r: SaRec, w: number, docs: string[], hidden: string[], acts: Acts) {
  const s = step(r, docs, hidden);
  const kebab = <button type="button" className="iconbtn !w-9 !h-9 !rounded-lg shrink-0" aria-label="More actions" aria-haspopup="menu" onClick={stop((el) => acts.menu(r, el))}><Icon name="v:kebab" size={18} /></button>;
  return (
    <span className="flex items-center gap-1.5" style={{ width: w + 42 }}>
      {!s ? <span className="flex-1 min-w-0 text-sm text-grey-600">Completed</span> : s.dis ? (
        <span className="flex-1 min-w-0 inline-flex" data-tip={s.dis} tabIndex={0}>
          <button type="button" className="btn !bg-grey-100 !text-grey-500 !border-grey-100 !h-9 px-3 text-sm flex-1 min-w-0 justify-center cursor-not-allowed" disabled aria-label={`${s.label} — ${s.dis}`}>{stepLabel(s.label, s.key)}</button>
        </span>
      ) : <button type="button" className={PRIMARY} onClick={stop(() => acts.step(r, s.key))}>{stepLabel(s.label, s.key)}</button>}
      {kebab}
    </span>
  );
}
function nextCell(r: SaRec, w: number, docs: string[], hidden: string[], acts: Acts): CellDesc {
  return node(nextAct(r, w, docs, hidden, acts), step(r, docs, hidden)?.label ?? 'Completed');
}
/** The next action as the Universities Applications tab of the full profile draws it: as wide as the longest action of the stage. */
export function NextAct({ r, file, acts }: { r: SaRec; file: TrackerFile; acts: Acts }) {
  return nextAct(r, nxWidth(file.rows.filter((x) => (r.pst === 'Active' ? x.pst === 'Active' && x.stg === r.stg : x.pst === r.pst)), file.docs, file.hidden), file.docs, file.hidden, acts);
}

/* ---------- the columns */
/** The headers without sorting (their `UA_C` entry has no `sort`). */
const NOSORT = new Set(['Offer', 'Deposit', 'Last update', 'Commission', 'Application fee', 'Application status', 'Passport', 'Photo', 'CV', 'Bank Statement', 'Medical Certificate', 'School answer so far', 'Days waiting', 'School reference', 'Offer date', 'Deposit due', 'Conditions', 'University informed', 'Deposit paid', 'Confirmation document', 'Visa status', 'Tuition year 1', 'Invoice sent', 'Rate', 'Received', 'Current stage', 'Request']);
type Col = { label: string; w: number; sort?: boolean; cell: (r: SaRec) => CellDesc };

/** Header icons (`colIco`); a header not listed has the note icon. */
const HEAD_ICO: Record<string, string> = {
  Student: 'tc-student', Program: 'tc-program-catalog', Intake: 'tc-intake', Stage: 'tc-stages', 'Next deadline': 'tc-deadline', 'Last update': 'clock', 'Assigned to': 'user-tick', 'Next action': '', Action: '',
  'Application deadline': 'tc-deadline', 'Tuition a year': 'tc-tuition-fee', 'Application fee': 'tc-tuition-fee', Channel: 'message-text', Added: 'calendar-tick', Passport: 'tc-passport', Photo: 'gallery', CV: 'tc-cv',
  'Bank Statement': 'tc-proof-of-funds', 'Medical Certificate': 'tc-health-insurance', 'Accept by': 'global', 'University informed': 'tc-university', 'Program starts': 'calendar', 'Visa status': 'tc-visa',
  'Destination flight': 'tc-flight-info', 'Return flight': 'tc-flight-info', 'Tuition year 1': 'tc-tuition-fee', 'Current stage': 'home-2',
};

function columnsFor(tab: string, pend: boolean, file: TrackerFile, acts: Acts): Col[] {
  const { docs, hidden, rows } = file;
  const nx = nxWidth(rows.filter((r) => inTab(r, tab)), docs, hidden);
  const student: Col = { label: 'Student', w: 200, cell: (r) => node(<div className="leading-tight min-w-0"><span className="cell text-grey-900">{r.name}</span><span className="sub2">{`Priority ${r.prio} of ${r.of}`}</span></div>, r.name) };
  const program: Col = { label: 'Program', w: 300, cell: (r) => ({ ...node(<div className="leading-tight min-w-0"><span className="cell text-grey-900">{r.major}</span><span className="sub2 truncate">{`${r.school} · ${countryName(r.cc)} · ${r.level}`}</span></div>, `${r.major} ${r.school}`), ft: r.major /* the Filter panel lists the major alone */ }) };
  const assigned: Col = { label: 'Assigned to', w: 180, cell: (r) => node(<AssignCell r={r} acts={acts} />, r.assigned || '—') };
  const next: Col = { label: 'Next action', w: tab === 'Completed' ? 178 : Math.max(150, nx + 82), sort: false, cell: (r) => nextCell(r, nx, docs, hidden, acts) };
  if (pend) {
    return [student, program,
      { label: 'Current stage', w: 177, cell: (r) => text(stageName(r.stg)) },
      { label: 'Request', w: 320, cell: (r) => ({ ...node(<div className="leading-tight min-w-0"><span className="cell truncate" title={r.wreq?.why}>{`“${r.wreq?.why ?? ''}”`}</span><span className="sub2">{`From the Student Portal · ${r.wreq?.at ?? ''}`}</span></div>, r.wreq?.why ?? ''), ft: `“${r.wreq?.why ?? ''}” From the Student Portal · ${r.wreq?.at ?? ''}` }) },
      assigned,
      { label: 'Action', w: 270, sort: false, cell: (r) => node(
        <span className="flex items-center gap-1.5">
          <button type="button" className="btn !h-9 px-3 text-sm !bg-red-100 !text-red-700 !border-red-100 hover:!bg-red-200" onClick={stop(() => acts.step(r, 'wAccept'))}>Review and accept</button>
          <button type="button" className="btn !h-9 px-3 text-sm !bg-grey-100 !text-grey-700 !border-grey-100 hover:!bg-grey-200" onClick={stop(() => acts.step(r, 'wReject'))}>Reject</button>
        </span>, 'Review') },
    ];
  }
  const intake: Col = { label: 'Intake', w: 150, cell: (r) => text(r.intake) };
  const last: Col = { label: 'Last update', w: 162, cell: (r) => text(r.upd || '—') };
  const status: Col = { label: 'Status', w: 230, cell: (r) => statusCell(r, docs, acts) };
  const appDl: Col = { label: 'Application deadline', w: 248, cell: deadlineCell };
  const channel: Col = { label: 'Channel', w: 150, cell: (r) => text(r.ch || '—') };
  const fee: Col = { label: 'Application fee', w: 192, cell: (r) => (r.fee ? node(two(r.fee, r.feeSt), r.fee) : text('No fee')) };
  const informed: Col = { label: 'University informed', w: 223, cell: informedCell };
  const starts: Col = { label: 'Program starts', w: 203, cell: (r) => text(r.intake) };
  const offer: Col = { label: 'Offer', w: 170, cell: (r) => (r.offer ? node(two(r.offer, r.met), r.offer) : node(dash(), '—')) };
  const deposit: Col = { label: 'Deposit', w: 132, cell: (r) => {
    if (!r.dep) return node(dash(), '—');
    const over = !r.depPaid && r.depDue && daysTo(r.depDue) < 0;
    return node(two(money(r, r.depPaid || r.dep), r.depPaid ? 'Paid' : over ? 'Overdue' : 'Due', 'tnum', over ? 'text-red-600' : ''), money(r, r.depPaid || r.dep));
  } };
  const confirmation: Col = { label: 'Confirmation document', w: 238, cell: (r) => (r.doc ? node(two(r.doc, r.docNo || 'No number'), r.doc) : node(cell('Not added', 'text-secondary-1100'), 'Not added')) };
  const conditions: Col = { label: 'Conditions', w: 154, cell: (r) => text(r.offer === 'Unconditional' ? 'None' : r.offer === 'Conditional' ? 'Conditional offer' : '—') };
  const tuition: Col = { label: 'Tuition year 1', w: 185, cell: (r) => text(money(r, r.tuition)) };
  const invoiceSent: Col = { label: 'Invoice sent', w: 170, cell: (r) => { const d = r.invs?.[0]?.d || r.invOn; return text(d ? date(d) : '—'); } };
  const commission: Col = { label: 'Commission', w: 230, cell: (r) => commissionCell(r, acts) };
  const flight = (kind: FlightKind, label: string, w: number): Col => ({ label, w, cell: (r) => {
    const f = (r.flights ?? r.fl)?.[kind];
    return node(<span onClick={(e) => e.stopPropagation()}><FlightCell kind={kind} flight={f?.date ? { no: f.no ?? '', air: f.air ?? '', date: f.date, time: f.time ?? '' } : undefined} rowId={r.id} onEdit={() => acts.flight(r, kind)} /></span>, f?.date ? date(f.date) : '—');
  } });
  const tail = [last, assigned, status, next];
  const head = [student, program, intake];
  switch (tab) {
    case 'All': return [...head, { label: 'Stage', w: 250, cell: (r) => stageCell(r, docs, acts) }, offer, { label: 'Next deadline', w: 195, cell: deadlineCell }, deposit, last, commission, assigned, next];
    case 'Shortlist': return [...head, appDl, { label: 'Tuition a year', w: 203, cell: (r) => text(money(r, r.tuition)) }, fee, channel, { label: 'Added', w: 134, cell: () => text('—') }, assigned, status, next];
    case 'Preparing': return [...head, { label: 'Application status', w: 270, cell: (r) => appStatusCell(r, acts) },
      ...docs.map((d): Col => ({ label: d, w: d === 'Bank Statement' ? 185 : d === 'Medical Certificate' ? 223 : 140, cell: (r) => {
        const x = r.docs?.[d];
        if (!r.studentId) return node(dash(), '—');
        const s = docLabel(x?.s) as DocumentStatus;
        return node(<span onClick={(e) => e.stopPropagation()}><LiveDocCell id={r.studentId} name={r.name} doc={d} status={s} at={x?.at} why={s === 'Rejected' ? x?.why : s === 'Approved' ? x?.at : undefined} onSet={(nv, msg) => acts.setDoc(r, d, nv, msg)} /></span>, s);
      } })), appDl, channel, fee, ...tail];
    case 'Uni Application': return [...head, appDl, channel, fee, ...tail];
    case 'Offer': return [...head, { label: 'School answer so far', w: 230, cell: (r) => schoolAnswerCell(r, acts) },
      { label: 'Submitted', w: 165, cell: (r) => text(r.sub ? date(r.sub) : '—') },
      { label: 'Days waiting', w: 170, cell: (r) => (r.sub ? { ...node(two(-daysTo(r.sub), 'since submitted', 'tnum'), String(-daysTo(r.sub))), ft: `${-daysTo(r.sub)} since submitted` } : node(dash(), '—')) },
      { label: 'School reference', w: 200, cell: (r) => text(r.ref || '—') }, assigned, status, next];
    case 'Deposit': return [...head, offer, { label: 'Offer date', w: 154, cell: (r) => text(r.offerOn ? date(r.offerOn) : '—') }, { label: 'Accept by', w: 165, cell: (r) => text(r.acceptBy ? date(r.acceptBy) : '—') }, deposit,
      { label: 'Deposit due', w: 162, cell: (r) => text(r.depPaid ? 'Paid' : r.depDue || r.acceptBy ? date(r.depDue || r.acceptBy) : '—') }, conditions, informed, assigned, status, next];
    case 'Final Offer': return [...head, ...(hidden.includes('Deposit') ? [] : [{ label: 'Deposit paid', w: 170, cell: (r: SaRec) => (r.depNR ? text('Not required') : r.depPaid ? node(two(r.depAmt || money(r, r.dep), r.depOn ? date(r.depOn) : ''), r.depAmt || money(r, r.dep)) : node(dash(), '—')) } as Col]),
      informed, confirmation, conditions, starts, ...tail];
    case 'Visa': return [...head, { label: 'Visa status', w: 290, cell: (r) => visaCell(r, acts) }, starts, last, assigned, next];
    case 'Flight': return [...head, starts, flight('arr', 'Destination flight', 233), flight('ret', 'Return flight', 230), ...tail];
    case 'Accommodation': return [...head, starts, ...tail];
    case 'Join': return [...head, confirmation, starts, ...tail];
    case 'Commission': return [...head, { label: 'Joined date', w: 200, cell: (r) => (r.enr ? node(two(date(r.enr), 'Proof attached'), date(r.enr)) : node(dash(), '—')) }, tuition, invoiceSent, last, commission, assigned, status, next];
    case 'Completed': return [...head, tuition, { label: 'Joined date', w: 180, cell: (r) => text(r.enr ? date(r.enr) : '—') }, { label: 'Rate', w: 110, cell: (r) => text(r.comRate || '—') }, invoiceSent, { label: 'Received', w: 140, cell: (r) => text(r.comPaidOn ? date(r.comPaidOn) : '—') }, commission, assigned, next];
    default: return [student, program, intake,
      { label: 'Exit reason', w: 230, cell: (r) => node(<div className="leading-tight min-w-0"><span className="pill !h-7 bg-red-100 text-red-600">{r.xr || 'Other'}</span>{r.xn ? <span className="sub2 truncate" title={r.xn}>{r.xn}</span> : null}</div>, r.xr || 'Other') },
      { label: 'Left at stage', w: 177, cell: (r) => text(stageName(r.xs ?? '') || '—') },
      { label: 'Exited on', w: 165, cell: (r) => text(r.closedOn ? date(r.closedOn) : '—') }, informed,
      { label: 'Closed by', w: 170, cell: (r) => text(r.closedBy || '—') },
      { label: 'Note', w: 220, cell: (r) => (r.xn ? node(<span className="cell truncate" title={r.xn}>{r.xn}</span>, r.xn) : node(dash(), '—')) },
      assigned,
      { label: 'Refund', w: 170, cell: (r) => (r.refCell ? node(<span title={r.refCell.title || undefined} dangerouslySetInnerHTML={{ __html: r.refCell.html }} />, r.refCell.html.replace(/<[^>]+>/g, '')) : node(dash(), '—')) },
      { label: 'Action', w: 190, sort: false, cell: (r) => nextCell(r, nx, docs, hidden, acts) }];
  }
}

/** The rows of a tab, in the order the prototype lists them, and the table of the tab. */
/* The record field each column sorts by (the prototype compares `String(record[field])`; a field no record has leaves the rows as they are) */
const SORT_FIELD: Record<string, string> = { Student: 'name', Program: 'major', Intake: 'intake', 'Program starts': 'intake', Stage: 'stg', 'Next deadline': '_dl', 'Application deadline': '_dl', 'Tuition a year': 'tuition', Channel: 'ch', Added: 'enrolled', 'Assigned to': 'assigned', Status: 'ss', Submitted: 'sub', 'Accept by': 'acceptBy', 'Joined date': 'enr', 'Destination flight': 'fl_arr', 'Return flight': 'fl_ret' };
/** The one sort of the Tracker: a record field, kept from tab to tab. */
export type TrackerSort = { field: string; label: string; dir: 1 | -1 } | null;
export const sortKeyOn = (fx: TableFixture, sort: TrackerSort) => {
  if (!sort) return null;
  let i = fx.cols.findIndex((c) => c.label === sort.label);
  if (i < 0) i = fx.cols.findIndex((c) => SORT_FIELD[c.label] === sort.field);
  return i < 0 ? null : `c${i}`;
};
export const sortOf = (label: string, dir: 1 | -1): TrackerSort => ({ field: SORT_FIELD[label] ?? label, label, dir });

export function trackerFixture(file: TrackerFile, tab: string, pend: boolean, query: string, acts: Acts, sort: TrackerSort = null): TableFixture {
  const cols = columnsFor(tab, pend, file, acts);
  const q = query.trim().toLowerCase();
  const found = file.rows.filter((r) => (pend ? r.pst === 'Active' && !!r.wreq : inTab(r, tab))
    && (!q || [r.name, r.school, r.major, r.intake, statusLabel(r, file.docs), r.status].some((v) => String(v ?? '').toLowerCase().includes(q))));
  /* sorted, a student's applications no longer sit together: the file's order breaks the ties */
  const at = (r: SaRec) => String((r as unknown as Record<string, unknown>)[sort!.field]);
  const rows = sort ? [...found].sort((a, b) => at(a).localeCompare(at(b), undefined, { numeric: true }) * sort.dir) : byStudent(found);
  return {
    route: 'sa/tracker', tab, pager: '', btns: [],
    cols: cols.map((c) => ({ label: c.label, w: c.w, sort: c.sort !== false && !NOSORT.has(c.label) && !(c.label === 'Joined date' && tab !== 'Completed'), ico: HEAD_ICO[c.label] ?? 'note-text' })),
    rows: rows.map((r) => ({ id: r.id, arch: r.arch, cls: 'clickable', cells: cols.map((c) => c.cell(r)) })),
  };
}

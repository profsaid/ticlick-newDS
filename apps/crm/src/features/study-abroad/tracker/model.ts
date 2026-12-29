/**
 * Study Abroad Tracker: the record and the rules of the prototype's 10-stage model (`STG`, `norm`, `step`, `saDerivedSt`, the status colours).
 * A record is one university application (prototype `S.T.saSch`), extracted by `packages/mocks/scripts/extract-sa-tracker.py`.
 */
export const STG = ['Shortlist', 'Preparing', 'Uni Application', 'Offer', 'Deposit', 'Final Offer', 'Visa', 'Flight', 'Accommodation', 'Join', 'Commission'];
/** The names the screens show for two stages (prototype: `sa stage names`, b30bc78 / d291944). */
export const STAGE_LABEL: Record<string, string> = { Offer: 'Initial Offer', Deposit: 'Student Decision' };
export const stageName = (s: string) => STAGE_LABEL[s] ?? s;

export interface Doc { s: string; at?: string; okBy?: string; why?: string }
export interface VisaTry { id: string; date?: string; time?: string; res?: string; recvOn?: string; resOn?: string; recvFile?: string; refusedAfter?: number }
export interface Pay { a: number; on?: string; pm?: string; note?: string; file?: string; cur?: string }
export interface Invoice { pays?: Pay[]; no: string; y: number; amt: number; d?: string; u?: string; cur?: string; paid?: number; paidAmt?: number; paidOn?: string; pm?: string; file?: string; void?: { reason: string; note?: string; on: string; by: string } }
export interface Plan { type: 'none' | 'fixed' | 'percent'; years: Array<{ v: number | string; d?: string; u?: string }>; cur?: string }
export interface FlightLeg { no?: string; air?: string; date?: string; time?: string }
export interface SaRec {
  id: string; name: string; code: string; school: string; cc: string; city: string; major: string; level: string; intake: string; program: string;
  status: string; detail: string; assigned: string; submitted: string; prio: number; of: number; cur: string; tuition: number; fee: string; feeSt: string; ch: string; ref: string;
  appDl: string; sub: string; comRate: string; com: number; comSt: string; offer: string; acceptBy: string; dep: number; depPaid: number; depDue: string; doc: string; docNo: string; enr: string;
  reason: string; was: string; closedOn: string; upd: string; stg: string; pst: 'Active' | 'Completed' | 'Exited'; ss?: string;
  stuId?: string; studentId?: string; docs?: Record<string, Doc>; appPct: number; apTip: string; plan?: Plan; planTxt?: string; flights?: { arr?: FlightLeg; ret?: FlightLeg }; fl?: { arr?: FlightLeg; ret?: FlightLeg };
  refCell?: { t: string; title: string; html: string }; archOk?: boolean; arch?: number;
  _await?: number; _appOk?: number; appOk?: number; apS?: string; fixNote?: string; movedAnyway?: string[];
  met?: string; offerOn?: string; accepted?: string; next?: string; nextT?: string; respBy?: string; intAt?: string; intAppt?: Record<string, unknown>; waitDate?: string; infoAsk?: string; infoDue?: string;
  deferTo?: string; deferOn?: string; deferWhy?: string; deferAns?: string; deferFile?: string; stuDec?: string; uniInf?: string; depAmt?: string; depOn?: string; depNR?: number; depFile?: string;
  finalOn?: string; finalFile?: string; finalDocs2?: Array<{ type: string; no?: string; on?: string; file?: string }>; docOn?: string; docFile?: string;
  visaOpen?: boolean; vints?: VisaTry[]; vnotes?: Array<{ t: string; by: string; at: string }>; visaOk?: string; visaRecv?: string; visaNR?: number;
  stuNo?: string; joinFile?: string; invs?: Invoice[]; comPaidOn?: string; invOn?: string; xr?: string; xs?: string; xn?: string; closedBy?: string; rejWhy?: string;
  invTo?: number; comPlan?: Plan; wreq?: { at: string; why: string } | null; wrej?: unknown; subFile?: string; offerFile?: string; partner?: string;
}
export interface TrackerFile { program: string; docs: string[]; hidden: string[]; rows: SaRec[] }

/* ---------- dates and money (`uaIso`, `uaAdd`, `uaDays`, `uaDate`, `uaMoney`) */
const iso = (d: Date) => d.toISOString().slice(0, 10);
export const today = (n = 0) => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
export const daysTo = (v: string) => Math.round((new Date(`${v}T00:00`).getTime() - new Date(new Date().toDateString()).getTime()) / 864e5);
const MS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const date = (v?: string) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v ?? ''); return m ? `${+m[3]} ${MS[+m[2] - 1]} ${m[1]}` : v || '—'; };
export const time12 = (t?: string) => { const m = /^(\d{1,2}):(\d{2})/.exec(t ?? ''); return m ? `${(+m[1] % 12) || 12}:${m[2]} ${+m[1] < 12 ? 'AM' : 'PM'}` : ''; };
export const dateTime = (v?: string) => (v ? date(v.slice(0, 10)) + (v.slice(11, 16) ? ` · ${time12(v.slice(11, 16))}` : '') : '');
export const money = (r: SaRec, v?: number | string) => (v ? r.cur + Number(v).toLocaleString('en-US') : '—');
export const moneyR = (r: SaRec, v: number) => money(r, Math.round(v || 0));

/* ---------- commission */
export const hasCom = (r: SaRec) => (r.plan ? r.plan.type !== 'none' : !!(r.com || r.invs?.length));
export const comLabel = (r: SaRec) => (r.invs?.length ? (r.invs.every((x) => x.paid || x.void) ? (r.invs.every((x) => x.void) ? 'Voided' : 'Paid') : 'Invoice created')
  : !r.com ? 'Without commission' : r.comSt === 'Received' ? 'Paid' : r.comSt === 'Invoice sent' ? 'Invoice created' : r.pst === 'Completed' || r.comSt === 'Can be claimed' ? 'Not invoiced' : 'After join');

/* ---------- stages */
export const stagesOf = (r: SaRec, hidden: string[]) => STG.filter((s) => !hidden.includes(s) && (s !== 'Commission' || hasCom(r)));
export const nextOf = (r: SaRec, hidden: string[]) => { const L = stagesOf(r, hidden); const i = L.indexOf(r.stg); return i >= 0 && i < L.length - 1 ? L[i + 1] : null; };

/** Every change goes through the prototype's `norm` (the parts a change can trigger). */
export function norm(r: SaRec, hidden: string[]) {
  if (r.pst === 'Active' && r.stg === 'Commission') {
    if (!hasCom(r)) Object.assign(r, { pst: 'Completed', stg: 'Join', ss: '' });
    else r.ss = !r.invs?.length ? 'Invoice not created' : r.invs.every((x) => x.paid || x.void) ? 'Paid' : r.invs.some((x) => x.paid) ? 'Partly paid' : 'Invoice sent';
  }
  if (r.pst === 'Active' && r.stg === 'Uni Application') r.ss = '';
  const ok: Record<string, string[]> = { Preparing: ['In progress', 'Pending review', 'Fixing'], Offer: ['Waiting school decision', 'Waitlisted', 'Interview requested', 'More info requested'], Deposit: ['Deposit due', 'Deferral requested'] };
  if (r.pst === 'Active' && ok[r.stg] && !ok[r.stg].includes(r.ss ?? '')) r.ss = ok[r.stg][0];
  if (r.pst === 'Active' && r.stg === 'Deposit' && hidden.includes('Deposit')) Object.assign(r, { stg: 'Final Offer', ss: r.ss === 'Deferral requested' ? r.ss : '' });
}

/* ---------- application status (the form) and stage status */
export const apStatus = (r: SaRec) => (r.appOk || (r.status === 'Approved' && r.stg !== 'Preparing') ? 'Approved' : r.apS && r.ss !== 'Fixing' ? r.apS : r.ss === 'Fixing' ? 'Returned' : r.ss === 'Pending review' ? 'Under review' : 'In progress');
export function prepStage(r: SaRec, docs: string[]) {
  const D = docs.map((d) => r.docs?.[d]?.s);
  if (r.ss === 'Fixing' || D.includes('Rejected')) return 'Returned';
  if (r.ss === 'Pending review' || D.includes('Pending')) return 'Pending review';
  return 'In progress';
}
/** Whether "University informed" means anything for a record yet (prototype `uiApp`). */
export const uiApplies = (r: SaRec) => !!(r.uniInf != null || r.stuDec || r.ss === 'Deferral requested' || r.depPaid || (r.pst === 'Exited' && r.xr === 'Withdrawn by student' && ['Deposit', 'Final Offer'].includes(r.xs ?? '')));
export const docLabel = (s?: string) => (s === 'Not sent' || !s ? 'Not uploaded' : s);
export function prepReady(r: SaRec, docs: string[]) {
  const miss = docs.filter((d) => r.docs?.[d]?.s !== 'Approved');
  const st = apStatus(r);
  const app = ['Under review', 'Approved by partner', 'Approved'].includes(st);
  const w = [!app ? `application ${st.toLowerCase()}` : '', miss.length ? `${miss.length} document${miss.length > 1 ? 's' : ''} not approved` : ''].filter(Boolean);
  return { ok: app && !miss.length, miss, app, why: w.length ? `Waiting for: ${w.join(' · ')}` : '' };
}

/* ---------- visa */
export const lastVisaTry = (r: SaRec) => [...(r.vints ?? [])].sort((a, b) => ((b.date ?? '') + (b.time ?? '')).localeCompare((a.date ?? '') + (a.time ?? '')))[0];
const nowLocal = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };
export const noResult = (v: VisaTry) => (v.date && `${v.date}T${v.time || '00:00'}` > nowLocal() ? 'Interview scheduled' : 'Waiting for result');
export function visaState(r: SaRec) {
  const v = lastVisaTry(r);
  if (!v) return '';
  if (v.res === 'Approved') return v.recvOn ? 'Received' : 'Waiting to receive';
  return v.res || noResult(v);
}

export function statusLabel(r: SaRec, docs: string[]): string {
  if (r.pst !== 'Active') return '';
  if (r.stg === 'Preparing') return prepStage(r, docs);
  if (r.ss) return r.ss === 'Fixing' ? 'Returned' : r.ss;
  switch (r.stg) {
    case 'Shortlist': return r._await ? 'Waiting review' : 'Shortlisted';
    case 'Uni Application': return 'Ready to submit';
    case 'Final Offer': return 'Waiting final offer';
    case 'Visa': { const v = visaState(r); return v === 'Waiting to receive' ? 'Approved · Waiting to receive visa' : v === 'Received' ? 'Visa received' : v || 'No interview yet'; }
    case 'Flight': return 'Waiting flight info';
    case 'Accommodation': return 'Waiting accommodation';
    case 'Join': return 'Waiting to join';
    default: return '';
  }
}

/** The second line of the Status cell (`saSs2`). */
export function statusSub(r: SaRec): string {
  if (r.pst === 'Active' && r.stg === 'Offer') {
    const s = r.ss;
    const inD = (v: string) => { const n = daysTo(v); return n === 0 ? 'today' : n > 0 ? `in ${n}d` : `${-n}d ago`; };
    if (s === 'Interview requested' && r.intAt) return [dateTime(r.intAt), inD(r.intAt.slice(0, 10))].filter(Boolean).join(' · ');
    if (s === 'Waitlisted') return r.waitDate ? `Review on ${date(r.waitDate)}` : '';
    if (s === 'More info requested') return r.infoDue ? `Due ${date(r.infoDue)}` : '';
    if (s === 'Waiting school decision') return r.respBy ? `Response expected ${date(r.respBy)}` : r.nextT === 'Expected response' && r.next ? `Response expected ${date(r.next)}` : '';
  }
  return r.ss === 'Fixing' ? r.fixNote ?? '' : r.ss === 'Accepted' ? 'Waiting for student decision' : '';
}

export const AP_FLOW = ['In progress', 'Under review', 'Returned', 'Approved by partner', 'Returned to partner', 'Approved'];
export const AP_HEX: Record<string, string> = { 'In progress': '#5B31AA', 'Under review': '#FF5A1F', Returned: '#E02424', 'Approved by partner': '#1C64F2', 'Returned to partner': '#C27803', Approved: '#0E9F6E' };
export const AP_HELP: Record<string, string> = { 'In progress': 'The participant is filling it', 'Under review': 'Submitted · waiting for the partner or you', Returned: 'Sent back to the participant to fix', 'Approved by partner': 'The partner approved it · waiting for your final approval', 'Returned to partner': 'Sent back to the partner to review again', Approved: 'Final approval given' };
/** The colour of a stage status (`SS_HEX`, then `saDerivedHex`). */
const SS_HEX: Record<string, string> = { 'Waiting invoice': '#C27803', 'Waiting payment': '#1C64F2', 'Deferral requested': '#7E3AF2', Waitlisted: '#C27803', 'Interview requested': '#1C64F2', 'More info requested': '#D03801', 'Waiting commission': '#C27803', Joined: '#057A55', 'In progress': '#1C64F2', 'Pending review': '#FF5A1F', Fixing: '#E02424', 'Waiting school decision': '#C27803', Accepted: '#0E9F6E', 'Offer accepted': '#0E9F6E', Rejected: '#E02424', 'Deposit due': '#C27803', 'Deposit paid': '#0E9F6E' };
const DERIVED_HEX: Record<string, string> = { 'Deferral requested': '#7E3AF2', 'Waiting review': '#FF5A1F', Shortlisted: '#5B31AA', 'Ready to submit': '#5B31AA', 'Waiting final offer': '#C27803', 'Approved · Waiting to receive visa': '#C27803', 'Visa received': '#057A55', Refused: '#E02424', 'Administrative hold': '#C27803', 'Not yet': '#6B7280', 'No interview yet': '#6B7280', 'Interview scheduled': '#1C64F2', 'Waiting for result': '#C27803', 'Waiting flight info': '#C27803', 'Arranging accommodation': '#1C64F2', 'Waiting join confirmation': '#C27803', 'Invoice not created': '#C27803', 'Invoice sent': '#1C64F2', 'Partly paid': '#1C64F2', Paid: '#057A55' };
export const statusHex = (l: string) => SS_HEX[l === 'Returned' ? 'Fixing' : l] || DERIVED_HEX[l] || '#827599';

/** The commission plan of a record (its own, else from the rate). */
export function planOf(r: SaRec): Plan {
  if (r.plan) return r.plan;
  if (!r.com) return { type: 'none', years: [] };
  if (r.comRate === 'fixed') return { type: 'fixed', years: [{ v: r.com }] };
  return { type: 'percent', years: (+r.id.replace(/\D/g, '')) % 4 === 1 ? [{ v: 5 }, { v: 3 }, { v: 3 }] : [{ v: parseFloat(r.comRate) || 10 }] };
}
/** Payments of an invoice; a paid one with no list reads as one payment (`payList`). */
export const payList = (x: Invoice): Pay[] => (x.pays?.length ? x.pays : x.paid ? [{ a: x.amt, on: x.paidOn, pm: x.pm || '', file: x.file || '' }] : []);
export const invoiceStatus = (x: Invoice) => (x.void ? 'Voided' : x.paid ? 'Paid' : (x.paidAmt ?? 0) > 0 ? 'Partly paid' : 'Unpaid') as 'Voided' | 'Paid' | 'Partly paid' | 'Unpaid';
export const canVoid = (x: Invoice) => !x.paid && !x.void && !((x.paidAmt ?? 0) > 0) && !(x.pays ?? []).length;
export const allClosed = (r: SaRec) => (r.invs ?? []).length > 0 && r.invs!.every((x) => x.paid || x.void);

export const planText = (r: SaRec) => { const p = planOf(r); return p.type === 'none' ? 'No commission' : p.years.map((y, i) => `Year ${i + 1}: ${p.type === 'percent' ? `${y.v}%` : money(r, y.v)}`).join(' · '); };

/** Next action of a row (`step`): its label and what runs. `dis` = greyed with the reason in the tooltip. */
export interface Step { key: string; label: string; dis?: string; more?: boolean }
export function step(r: SaRec, docs: string[], hidden: string[]): Step | null {
  if (r.pst === 'Exited') return { key: 'rejoin', label: 'Rejoin' };
  if (r.pst === 'Completed') return null;
  const s = r.stg;
  if (s === 'Shortlist' && r._await) return { key: 'review', label: 'Review' };
  if (s === 'Shortlist') return { key: 'accept', label: 'Accept for Application' };
  if (s === 'Preparing') { const k = prepReady(r, docs); return { key: 'approve', label: 'Approve and move', dis: k.ok ? undefined : k.why, more: true }; }
  if (s === 'Offer') return { key: 'school', label: 'Record decision', more: true };
  if (s === 'Deposit') return r.ss === 'Deferral requested' ? { key: 'deferral', label: 'Record deferral answer' } : { key: 'deposit', label: 'Record decision', more: true };
  if (s === 'Uni Application') return { key: 'submit', label: 'Submit' };
  if (s === 'Final Offer') {
    if (hidden.includes('Deposit') && !r.stuDec && !r.finalOn) return r.ss === 'Deferral requested' ? { key: 'deferral', label: 'Record deferral answer' } : { key: 'deposit', label: 'Record decision', more: true };
    return { key: 'final', label: 'Record final offer' };
  }
  if (s === 'Visa') {
    const v = visaState(r);
    if (v === 'Waiting to receive') return { key: 'visaRecv', label: 'Record visa received' };
    if (v === 'Refused') return { key: 'visaNew', label: 'Record new attempt' };
    if (v === 'Waiting for result') return { key: 'visa', label: 'Record visa result' };
    return { key: 'visa', label: 'Record visa info' };
  }
  if (s === 'Join') return { key: 'join', label: 'Confirm join' };
  if (s === 'Commission') return r.invs?.length ? (r.invs.every((x) => x.paid || x.void) ? { key: 'done', label: 'Move to Completed' } : { key: 'pay', label: 'Add payment' }) : { key: 'invoice', label: 'Create invoice' };
  const n = nextOf(r, hidden);
  if (s === 'Flight' && n) return { key: 'flight', label: 'Add flight info' };
  return n ? { key: 'next', label: `Move to ${stageName(n)}` } : null;
}

export const inTab = (r: SaRec, t: string) => (t === 'All' ? true : t === 'Completed' ? r.pst === 'Completed' : t === 'Exited' ? r.pst === 'Exited' : r.pst === 'Active' && r.stg === t);

/** A student's applications sit together, in priority order (`byStu`). */
export function byStudent(rows: SaRec[]): SaRec[] {
  const o = new Map<string, number>();
  rows.forEach((r, i) => { const k = `${r.name}|${r.program}`; if (!o.has(k)) o.set(k, i); });
  return rows.slice().sort((a, b) => o.get(`${a.name}|${a.program}`)! - o.get(`${b.name}|${b.program}`)! || (a.prio || 0) - (b.prio || 0));
}

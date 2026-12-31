/** The Tracker's records of this session (in memory, like the rest of the app): the extracted file, then every change the stage actions make. */
import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { useResource, type ResourceKey } from '@crm/data';
import { programSlug } from '@crm/shared/table/ProgramTablePage';
import { bigToast, toast } from '@crm/shared/toast/toast';
import { ACTION_DEFS } from '@crm/shared/wizard/saActionsData';
import { norm, stageName, STG, lastVisaTry, type SaRec, type TrackerFile } from './model';

const DB = new Map<string, TrackerFile>();
/** Previous snapshots of a record, one per stage it left (Move back). */
const BACK = new Map<string, SaRec[]>();
const subs = new Set<() => void>();
let version = 0;
const emit = () => { version += 1; subs.forEach((f) => f()); };
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
const clone = <T,>(o: T): T => JSON.parse(JSON.stringify(o)) as T;
const key = (r: SaRec) => `${r.stg}|${r.pst}`;
const bk = (program: string, id: string) => `${program}|${id}`;

/* The prototype fills "Assigned to" of some exited records only when the Exited tab is first drawn: until then they show `assignedFirst`. */
let exitedSeen = false;
type Seeded = SaRec & { assignedFirst?: string; assignedExited?: string };
const unseen = (f: TrackerFile): TrackerFile => ({ ...f, rows: f.rows.map((r: Seeded) => (r.assignedFirst === undefined ? r : { ...r, assigned: r.assignedFirst, assignedExited: r.assigned })) });
export function seeExited() {
  if (exitedSeen) return;
  exitedSeen = true;
  DB.forEach((f, program) => DB.set(program, { ...f, rows: f.rows.map((r: Seeded) => (r.assignedExited !== undefined && r.assigned === r.assignedFirst ? { ...r, assigned: r.assignedExited } : r)) }));
  emit();
}

export function useTracker(program: string) {
  const file = useResource(`sa-tracker__${programSlug(program)}` as ResourceKey);
  const v = useSyncExternalStore(subscribe, () => version);
  const raw = file.data as unknown as TrackerFile | undefined;
  useEffect(() => { if (raw && !DB.has(raw.program)) { DB.set(raw.program, clone(exitedSeen ? raw : unseen(raw))); emit(); } }, [raw]);
  const data = useMemo(() => (raw ? DB.get(raw.program) ?? raw : undefined), [raw, v]);
  return { data, version: v, isError: file.isError, refetch: file.refetch };
}

/** Changes with every change of a record (the bell drops a request that is answered). */
export const useSaVersion = () => useSyncExternalStore(subscribe, () => version);

/** The bell's name link (prototype `wdOpen`): the Tracker takes it once and opens Exited › Pending on that application. */
let asked: string | null = null;
export const askSaRequest = (id: string) => { asked = id; window.dispatchEvent(new CustomEvent('sa-tracker-request')); };
export const takeSaRequest = () => { const id = asked; asked = null; return id; };

export const getRec = (program: string, id: string) => DB.get(program)?.rows.find((r) => r.id === id);
export const getFile = (program: string) => DB.get(program);

function put(program: string, next: SaRec) {
  const f = DB.get(program)!;
  DB.set(program, { ...f, rows: f.rows.map((r) => (r.id === next.id ? next : r)) });
}

/** A record added by hand (prototype `uaAdd`): first in the list; the student's other applications count it in their priorities. */
export function addRec(program: string, x: Pick<SaRec, 'name' | 'school' | 'major' | 'intake' | 'ch' | 'appDl'>) {
  const f = DB.get(program)!;
  const of = f.rows.filter((r) => r.name === x.name).length + 1;
  const r = {
    ...x, id: `SSN${Date.now()}`, code: `#UA-${9000 + f.rows.length}`, cc: 'UK', city: 'Edinburgh', level: 'Master’s', program,
    status: 'Shortlisted', detail: 'Not started', assigned: 'Ahmad Al-Mashaikh', submitted: '', prio: of, of, cur: '£', tuition: 24000, fee: '£60', feeSt: '', com: 2400, comRate: '10%', comSt: '',
    upd: 'Just now', stg: 'Shortlist', pst: 'Active', ss: '', ref: '', sub: '', offer: '', acceptBy: '', dep: 0, depPaid: 0, depDue: '', doc: '', docNo: '', enr: '', reason: '', was: '', closedOn: '', appPct: 0, apTip: '',
  } as SaRec;
  DB.set(program, { ...f, rows: [r, ...f.rows.map((o) => (o.name === x.name ? { ...o, of } : o))] });
  emit();
}

/** Changes one record; returns what puts it back. */
export function change(program: string, id: string, patch: Partial<SaRec> | ((r: SaRec) => void), track = true): () => void {
  const f = DB.get(program)!;
  const prev = f.rows.find((r) => r.id === id)!;
  const next = clone(prev);
  if (typeof patch === 'function') patch(next); else Object.assign(next, clone(patch));
  norm(next, f.hidden);
  const k = bk(program, id), stack = BACK.get(k) ?? [];
  const before = [...stack];
  if (track && key(prev) !== key(next)) {
    if (stack.length && key(stack[stack.length - 1]) === key(next)) BACK.set(k, stack.slice(0, -1));
    else BACK.set(k, [...stack, prev]);
  }
  put(program, next); emit();
  return () => { put(program, prev); BACK.set(k, before); emit(); };
}

/** The stage the record came from (`saPrevStage`). */
export function prevStage(program: string, r: SaRec, stages: string[]): string | null {
  if (r.pst === 'Exited') return null;
  const st = BACK.get(bk(program, r.id));
  if (st?.length) { const t = st[st.length - 1]; return t.pst === 'Active' ? t.stg : null; }
  if (r.pst === 'Completed') return stages.includes('Commission') ? 'Commission' : 'Join';
  const i = stages.indexOf(r.stg);
  return i > 0 ? stages[i - 1] : null;
}
/** Move back: the record as it was before the last move; returns what puts it back. */
export function moveBack(program: string, r: SaRec, to: string): () => void {
  const k = bk(program, r.id), st = BACK.get(k) ?? [];
  const before = [...st];
  let next: SaRec;
  if (st.length) { next = clone(st[st.length - 1]); BACK.set(k, st.slice(0, -1)); }
  else {
    next = clone(r);
    const at = r.pst === 'Completed' ? 'Completed' : r.stg;
    const p: Partial<SaRec> = { stg: to, pst: 'Active', ss: '', upd: 'Just now' };
    if (at === 'Completed' && to === 'Commission' && next.invs?.length) { const x = [...next.invs].reverse().find((i) => i.paid); if (x) Object.assign(x, { paid: 0, paidOn: '', pm: '', file: '' }); p.comSt = 'Invoice sent'; p.comPaidOn = ''; }
    if (at === 'Completed' && to === 'Join') Object.assign(p, { status: 'Confirmed', enr: '', detail: '' });
    if (at === 'Commission') Object.assign(p, { status: 'Confirmed', enr: '', invs: undefined, comSt: '' });
    if (r.stg === 'Uni Application' && to === 'Preparing') Object.assign(p, { status: 'Preparing', ss: 'Pending review', movedAnyway: undefined });
    Object.assign(next, p);
    norm(next, DB.get(program)!.hidden);
  }
  next.upd = 'Just now';
  put(program, next); emit();
  return () => { put(program, r); BACK.set(k, before); emit(); };
}

/* ---------- toasts */
/** Opens the Tracker tab and page of a moved application and marks its row (`saViewRec`); the page listens. */
export const viewHandlers: { current?: (id: string) => void } = {};
const tabOf = (r: SaRec) => (r.pst === 'Active' ? r.stg : r.pst);

/** The action of the prototype's message rules this change recorded (`outcome`). */
function outcome(b: SaRec, r: SaRec, flightDlg: boolean): [string, string] | null {
  const s = b.stg;
  if (b.pst !== 'Active') return null;
  if (r.pst === 'Exited') {
    if (s === 'Shortlist' || s === 'Preparing') return ['Withdrawn by student', 'Accepted another offer'].includes(r.xr ?? '') ? null : [s, 'Rejection'];
    if (s === 'Offer' && r.xr === 'Rejected by school') return [s, 'Rejected'];
    if (r.detail === 'Declined by student') return ['Deposit', 'Declines'];
    return null;
  }
  const mv = r.stg !== s || r.pst !== b.pst;
  if ((r.deferAns && r.deferAns !== (b.deferAns ?? '')) || (b.ss === 'Deferral requested' && r.ss !== b.ss && r.deferAns)) return ['Approved by school', 'Rejected by school'].includes(r.deferAns ?? '') ? ['Deposit', r.deferAns!] : null;
  if (b.ss !== 'Deferral requested' && r.ss === 'Deferral requested') return ['Deposit', 'Asks to defer'];
  if (mv && STG.indexOf(r.stg) < STG.indexOf(s)) return null;
  if (s === 'Shortlist' && r.stg === 'Preparing') return [s, 'Approve & Start Application'];
  if (s === 'Preparing') { if (mv) return r.movedAnyway ? null : [s, 'Approve and move']; return r.ss === 'Fixing' && b.ss !== 'Fixing' ? [s, 'Return'] : null; }
  if (s === 'Uni Application' && mv) return r.detail === 'Submitted to the school' ? [s, 'Submitted'] : null;
  if (s === 'Offer') { if (mv) return r.detail === 'Offer received' ? [s, 'Accepted'] : null; const o = ({ Waitlisted: 'Waitlist', 'Interview requested': 'Interview Requested', 'More info requested': 'More Info Requested' } as Record<string, string>)[r.ss ?? '']; return o && r.ss !== b.ss ? [s, o] : null; }
  if (s === 'Deposit' && mv) return /^(Deposit paid|No deposit required)$/.test(r.detail || '') ? [s, 'Accepts'] : null;
  if (s === 'Final Offer') { if (!b.stuDec && r.stuDec === 'Accepts') return ['Deposit', 'Accepts']; return !b.finalOn && r.finalOn ? [s, 'Final offer recorded'] : null; }
  if (s === 'Visa') { const v = lastVisaTry(r), o = lastVisaTry(b); if (v?.recvOn && !o?.recvOn) return [s, 'Visa received']; return v && ['Approved', 'Refused', 'Administrative hold'].includes(v.res ?? '') && (v.res !== (o?.res ?? '') || (r.vints ?? []).length > (b.vints ?? []).length) ? [s, v.res!] : null; }
  if (s === 'Flight' && mv) return flightDlg && r.fl?.arr?.date ? [s, 'Flight info added'] : null;
  if (s === 'Join' && !b.enr && r.enr) return [s, 'Join confirmed'];
  return null;
}
const andList = (L: string[]) => (L.length < 2 ? L.join('') : `${L.slice(0, -1).join(', ')} and ${L[L.length - 1]}`);
/** The line the toast of a stage action carries: who gets a message, on which channels (the ready rules of the program are all on). */
function messageLine(pairs: Array<[SaRec, SaRec]>, flightDlg: boolean): string | undefined {
  const students = new Set<string>();
  let hit = false;
  for (const [b, r] of pairs) {
    const o = outcome(b, r, flightDlg);
    if (!o || !(ACTION_DEFS[o[0]] ?? []).some((d) => d[1] === o[1])) continue;
    hit = true; students.add(r.name);
  }
  if (!hit) return undefined;
  const who = students.size > 1 ? `${students.size} students` : [...students][0].split(' ')[0];
  return `${who} will get a message by ${andList(['WhatsApp', 'Email', 'SMS', 'Push Notification'])}. Undo cancels it.`;
}

/** The toast of a change (`undoToast`): big toast with Undo; "View in <stage>" when the application changed tab. `before` = the records as they were. */
export function stageToast(program: string, message: string, undo: () => void, before: SaRec[], o: { flightDlg?: boolean; view?: boolean } = {}) {
  const pairs = before.map((b): [SaRec, SaRec] => [b, getRec(program, b.id)!]).filter(([b, r]) => !!r && JSON.stringify(b) !== JSON.stringify(r));
  const moved = pairs.find(([b, r]) => key(b) !== key(r))?.[1];
  const view = moved && o.view !== false ? { label: `View in ${stageName(tabOf(moved))}`, onClick: () => viewHandlers.current?.(moved.id) } : undefined;
  bigToast(message, () => { undo(); toast('Undone'); }, { sub: messageLine(pairs, !!o.flightDlg), view });
}

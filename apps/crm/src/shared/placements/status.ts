/**
 * Placement status of a Cultural Exchange participant (prototype `plView` / `r.plx`, 29 Dec): the state, the placements offered, the ones rejected
 * before and the chosen ones. The starting value comes with the table / profile data (`pv`); changes of this session are kept here, per program.
 */
import { PLACEMENTS, type Placement, type PlacementState } from '@/components/molecules/PlacementCell';
import { editRec, useRecEdits } from '@crm/shared/table/fc';
import { bigToast, removedToast, toast } from '@crm/shared/toast/toast';

export interface PlView { state: PlacementState; assigned?: string[]; rej?: string[]; items?: Placement[] }
/** A saved change: the view and the line "Last update" shows. */
export interface PlEdit { pv: PlView; what: string }

export const PL_STATES: PlacementState[] = ['Unassigned', 'Selecting', 'Waiting approval', 'Approved', 'Rejected'];
export const plvScope = (program: string) => `plv:${program}`;

/** Changes of this session: `{ [recordId]: { e } }`. */
export type PlEdits = Record<string, { e?: PlEdit }>;
export const usePlEdits = (program: string) => useRecEdits(plvScope(program)) as unknown as PlEdits;
export const setPlView = (program: string, id: string, pv: PlView, what: string) => editRec(plvScope(program), id, 'e', { pv, what });

/** Placements rejected before (prototype `rejOf`). */
export const rejOf = (v: PlView) => new Set([...(v.items ?? []).filter((x) => x.st === 'Rejected').map((x) => x.id ?? ''), ...(v.rej ?? [])]);
/** Host companies of the placements a participant holds (prototype `plHosts`). */
export function hostsOf(v: PlView | undefined): string[] {
  if (!v) return [];
  const ids = v.items?.length ? v.items.map((x) => x.host) : (v.assigned ?? []).map((id) => PLACEMENTS.find((p) => p.id === id)?.host);
  return [...new Set(ids.filter((x): x is string => !!x))];
}
/** The number on the pill of a state. */
export const plCount = (v: PlView) => (v.state === 'Selecting' ? (v.assigned ?? []).length : v.state === 'Rejected' ? (v.items ?? []).filter((x) => x.st === 'Rejected').length : (v.items ?? []).length);

/** Prototype `undoToast`: red for removals, green otherwise; Undo answers "Undone". */
export function plToast(message: string, undo: () => void) {
  const run = () => { undo(); toast('Undone'); };
  if (/Trash|deleted|removed/.test(message)) removedToast(message, run); else bigToast(message, run);
}

/** Approve / Reject of a chosen placement in the review popover (prototype `plDecide`). */
export function decidePlacement(program: string, id: string, name: string, v: PlView, j: number, ok: boolean) {
  const items = (v.items ?? []).map((x) => ({ ...x }));
  const x = items[j];
  let next: PlView;
  if (ok) next = { state: 'Approved', items: [{ ...x, st: 'Approved' }] };
  else {
    x.st = 'Rejected';
    next = { ...v, items, state: items.every((y) => y.st === 'Rejected') ? 'Rejected' : v.state };
  }
  const undo = setPlView(program, id, next, ok ? `Placement approved · ${x.host}` : `Placement rejected · ${x.host}`);
  plToast(ok ? `${x.host} approved for ${name}` : next.state === 'Rejected' ? `All 3 placements rejected for ${name}` : `${x.host} rejected for ${name}`, undo);
}

/* ---------- the Assign placements drawer (one for every screen; `AssignHost` draws it) ---------- */
export interface AssignRow { id: string; name: string; pv: PlView }
export interface AssignRequest { program: string; rows: AssignRow[]; skip: number; onDone?: () => void }
let cur: AssignRequest | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
export const assignStore = { get: () => cur, subscribe: (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; }, close: () => { cur = null; emit(); } };
/** Prototype `plPick(rows)`: one participant (the cell) or several (bulk). */
export function openAssign(program: string, rows: AssignRow[], onDone?: () => void) {
  if (!rows.length) return;
  const ok = rows.filter((r) => !['Waiting approval', 'Approved'].includes(r.pv.state));
  if (!ok.length) { toast('Nothing to assign · everyone selected is waiting approval or already approved'); return; }
  cur = { program, rows: ok, skip: rows.length - ok.length, onDone };
  emit();
}

/** The rows of a table with this session's placement changes: the Placement status cell and "Last update" follow, so sort, filters and grouping see them. */
export function withPlacements<F extends { cols: unknown[]; rows: { id: string; cells: any[] }[] }>(fx: F, edits: PlEdits): F { // eslint-disable-line @typescript-eslint/no-explicit-any
  if (!Object.keys(edits).length) return fx;
  const upd = (fx.cols as { label?: string }[]).findIndex((c) => c.label === 'Last update');
  return { ...fx, rows: fx.rows.map((r) => {
    const e = edits[r.id]?.e;
    if (!e) return r;
    const cells = r.cells.map((c) => (c.k === 'pl' ? { ...c, pv: e.pv, t: e.pv.state } : c));
    if (upd >= 0) cells[upd] = { k: 'two', a: 'Today', b: e.what, cls: 'cell text-grey-900', cb: 'sub2' };
    return { ...r, cells };
  }) };
}

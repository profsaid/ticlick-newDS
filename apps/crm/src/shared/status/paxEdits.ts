import { useMemo, useSyncExternalStore } from 'react';

/**
 * Field edits of the Cultural Exchange participants in this session (prototype `cellPick`: `r.assigned = v`, `r.partner = v`).
 * One store for every screen, so a change made on a Kanban card shows on the table row and the other way round. Local to the session.
 */
export type PaxEdit = { /** Text under "Today" in the row's Last update after a change (prototype `r.upd=0; r.updWhat=…`). */ updWhat?: string; assigned?: string; partner?: string; gender?: string; english?: string; email?: string; phone?: string; wa?: string; labels?: string[]; appStatus?: string; /** When the status was changed here ("Just now"). */ appAt?: string; dob?: string; screen?: string; /** The application review saved answers (prototype `r.upd='Just now'`). */ saved?: boolean };
/** Options of the two drop-down fields (prototype `FC_DEF.gender` / `FC_DEF.eng`, no search). */
export const DD_FIELDS = {
  gender: { label: 'Gender', key: 'gender' as const, opts: ['Male', 'Female'] },
  eng: { label: 'English Level', key: 'english' as const, opts: ['Beginner', 'Lower intermediate', 'Intermediate', 'Upper intermediate', 'Advanced'] },
};
const edits = new Map<string, PaxEdit>();
const subs = new Set<() => void>();
let version = 0;
const key = (program: string, id: string) => `${program}|${id}`;
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
const snap = () => version;

/** Saves a field of one participant; `''` clears it. Returns the value it replaced. */
export function editPax(program: string, id: string, patch: PaxEdit) {
  const k = key(program, id), prev = edits.get(k);
  const what = patch.assigned !== undefined ? (patch.assigned ? `Assigned to ${patch.assigned}` : 'Unassigned') : patch.partner !== undefined ? (patch.partner ? `Partner set to ${patch.partner}` : 'Partner removed') : undefined;
  edits.set(k, { ...prev, ...(what ? { updWhat: what } : {}), ...patch });
  version += 1; subs.forEach((f) => f());
  return prev;
}
/** Puts a participant's edits back (Undo). */
export function restorePax(program: string, id: string, prev: PaxEdit | undefined) {
  if (prev) edits.set(key(program, id), prev); else edits.delete(key(program, id));
  version += 1; subs.forEach((f) => f());
}
/** Every edit of one program, by participant id. */
export function usePaxEdits(program: string): Record<string, PaxEdit> {
  const v = useSyncExternalStore(subscribe, snap, snap);
  return useMemo(() => {
    const out: Record<string, PaxEdit> = {};
    edits.forEach((e, k) => { if (k.startsWith(`${program}|`)) out[k.slice(program.length + 1)] = e; });
    return out;
  }, [program, v]);
}
/** Employees an Assigned to picker lists (prototype `cellPick`). */
export const EMPLOYEES = ['Mohamed Saeed', 'Ahmad Al-Mashaikh', 'Saad Mohamed', 'Aya Alaa', 'Ehab Mutaweaa'];

/** The edits of one participant, outside React. */
export const paxEditNow = (program: string, id: string): PaxEdit | undefined => edits.get(key(program, id));
/** The edits of a participant of any program (ids are unique across programs). */
export const paxEditById = (id: string): PaxEdit | undefined => { for (const [k, e] of edits) if (k.endsWith(`|${id}`)) return e; return undefined; };

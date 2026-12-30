import { useSyncExternalStore } from 'react';
import { useMemo } from 'react';
import { useResource } from '@crm/data';
import { usePaxDeleted } from '@crm/shared/status/paxStatus';

/** Which module's program list the page uses: Cultural Exchange (`ce`, the prototype's `S.ce.prog`) or Study Abroad (`sa`, `S.sa.prog`). */
export type ProgramScope = 'ce' | 'sa';

interface ProgramCounts { ce: { programs: string[]; counts: Record<string, Record<string, number>> }; sa: { programs: string[]; counts: Record<string, Record<string, number>> } }

const START: Record<ProgramScope, string> = { ce: 'Travel in Turkey', sa: 'All programs' };
const DEF_KEY = 'ticlick.defProg';
const listeners = new Set<() => void>();

/** The prototype keeps the default program per module in `localStorage` (`DEFP`) and opens the module on it. */
const readDefaults = (): Partial<Record<ProgramScope, string>> => {
  try { return JSON.parse(localStorage.getItem(DEF_KEY) || '{}'); } catch { return {}; }
};
const state: { chosen: Partial<Record<ProgramScope, string>>; defaults: Partial<Record<ProgramScope, string>> } = { chosen: {}, defaults: readDefaults() };
let snapshot = { ...state.chosen, ...Object.fromEntries(Object.entries(state.defaults).map(([k, v]) => [`def:${k}`, v])) };
const emit = () => {
  snapshot = { ...state.chosen, ...Object.fromEntries(Object.entries(state.defaults).map(([k, v]) => [`def:${k}`, v])) };
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

/** Chooses the Cultural Exchange program from outside a page (the bell's "Show all withdrawals"). */
export const setCeProgram = (p: string) => { state.chosen.ce = p; emit(); };
export const setSaProgram = (p: string) => { state.chosen.sa = p; emit(); };

/**
 * The chosen program of a module, shared by every page of it (one choice for Applications, All Participants, Placements, Tracker, Documents, as the prototype's `S.ce.prog`),
 * the module's default program, and the number of rows per program of the page's table (`key`, e.g. `ceTrack`).
 */
export function useProgram(scope: ProgramScope, key?: string) {
  useSyncExternalStore(subscribe, () => snapshot);
  const file = useResource('program-counts');
  const data = file.data as unknown as ProgramCounts | undefined;
  const programs = data?.[scope].programs ?? [START[scope]];
  const defaultProgram = state.defaults[scope] ?? null;
  const first = defaultProgram && programs.includes(defaultProgram) ? defaultProgram : START[scope];
  const program = state.chosen[scope] ?? first;
  const deleted = usePaxDeleted() /* a deleted participant leaves the count of its program */;
  const raw = key ? data?.[scope].counts[key] : undefined;
  const counts = useMemo(() => (raw && scope === 'ce' && Object.keys(deleted).length ? Object.fromEntries(Object.entries(raw).map(([p, n]) => [p, n - (deleted[p] ?? 0)])) : raw), [raw, scope, deleted]);
  return {
    programs,
    program,
    counts,
    defaultProgram,
    setProgram: (p: string) => { state.chosen[scope] = p; emit(); },
    setDefault: (p: string | null) => {
      if (p) state.defaults[scope] = p; else delete state.defaults[scope];
      try { localStorage.setItem(DEF_KEY, JSON.stringify(state.defaults)); } catch { /* storage can be blocked */ }
      emit();
    },
  };
}

/** The program a participant id belongs to: the prototype's `PAX` ids are `PX<n>` and row n is in program `n % 10` of the list (`#profile/<id>` opens that record whatever program is chosen). Other ids stay on `fallback`. */
export const programOfPax = (id: string, programs: string[], fallback: string) => {
  const n = /^PX(\d+)$/.exec(id)?.[1];
  return n !== undefined && programs.length === 10 ? programs[Number(n) % 10] : fallback;
};

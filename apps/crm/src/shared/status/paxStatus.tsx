import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useApi, resourceKey } from '@crm/data';
import type { ExitRecord, ProgramStatus, WithdrawalRequest } from '@/components/molecules/ParticipantStatusTag';
import type { StatusActionId } from '@/components/molecules/ParticipantStatusMenu';
import { useStatusFlowCore, type ProgramRecord } from './useStatusFlow';
import { setCeProgram } from '@crm/shared/program/useProgram';

/** `Travel in Turkey` → `travel-in-turkey` (the suffix of the `ce-*__<program>` resources). */
export const slugOf = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/**
 * Status changes of the Cultural Exchange participants in this session (prototype `r.pstat` / `r.exit` / `r.done` / `r.arch` / `r.wreq` / deleted, written by `pstDo`).
 * One store for every screen, so a change made in the Side Profile or a row's status menu shows in the Tracker rows, its tabs and counters, and every other table.
 * Local to the session; when the backend exists, `commit` becomes a mutation through the data layer.
 */
const changed = new Map<string, ProgramRecord>();
const subs = new Set<() => void>();
let version = 0;
const key = (program: string, id: string) => `${program}|${id}`;
const commit = (r: ProgramRecord) => { if (!r.id) return; changed.set(key(r.program, r.id), r); version += 1; subs.forEach((f) => f()); };
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
const snap = () => version;

/**
 * The bulk bar's "Stage" and "Delete" (prototype `bbStage`, `bbDelete`): no dialog, the record is written at once. Returns the Undo.
 */
export function patchPax(program: string, rows: { id: string; name: string; stage: string }[], patch: Partial<ProgramRecord>) {
  const prev = rows.map((r) => [r.id, changed.get(key(program, r.id))] as const);
  rows.forEach((r) => commit({ id: r.id, name: r.name, program, stage: r.stage, status: 'Active', ...changed.get(key(program, r.id)), ...patch }));
  return () => {
    prev.forEach(([id, old]) => { if (old) changed.set(key(program, id), old); else changed.delete(key(program, id)); });
    version += 1; subs.forEach((f) => f());
  };
}

/** The saved record of a row, or `undefined` while it still is what the data says. */
export function usePaxRecord(program: string | undefined, id: string | undefined): ProgramRecord | undefined {
  useSyncExternalStore(subscribe, snap, snap);
  return program && id ? changed.get(key(program, id)) : undefined;
}

/** Every saved record of one program, by row id. */
export function usePaxChanges(program: string): Record<string, ProgramRecord> {
  const v = useSyncExternalStore(subscribe, snap, snap);
  return useMemo(() => {
    const out: Record<string, ProgramRecord> = {};
    changed.forEach((r, k) => { if (k.startsWith(`${program}|`) && r.id) out[r.id] = r; });
    return out;
  }, [program, v]);
}

/** Every saved record of every program, keyed `<program>|<id>`. */
export function usePaxChangesAll(): Record<string, ProgramRecord> {
  const v = useSyncExternalStore(subscribe, snap, snap);
  return useMemo(() => Object.fromEntries(changed), [v]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** Tracker › Exited › Pending was asked for (the bell's "Show all withdrawals"): the Tracker opens on it once. */
let pendingAsk = false;
export const takeTrackerPending = () => { const x = pendingAsk; pendingAsk = false; return x; };
/** Opens Tracker › Exited › Pending on this program (prototype `data-ntf="wdAll"`): sets the Cultural Exchange program, then goes to `#tracker`, or tells an open Tracker. */
export function openTrackerPending(program: string) {
  setCeProgram(program);
  pendingAsk = true;
  if (location.hash.replace(/^#\/?/, '').split('?')[0] === 'tracker') window.dispatchEvent(new CustomEvent('ce-tracker-pending'));
  else location.hash = '#tracker';
}

/** How many participants of each program were deleted in this session (the program switcher's counts drop by them). */
export function usePaxDeleted(): Record<string, number> {
  const v = useSyncExternalStore(subscribe, snap, snap);
  return useMemo(() => {
    const out: Record<string, number> = {};
    changed.forEach((r) => { if (r.deleted) out[r.program] = (out[r.program] ?? 0) + 1; });
    return out;
  }, [v]);
}

/** The tab a record is listed under on the Tracker (`Completed` / `Exited`, otherwise its stage); `null` when deleted. 13 Dec: an archived record stays in its status tab, marked `arch` (the Archived filter shows it). */
export const trackerView = (r: ProgramRecord): string | null => (r.deleted ? null : r.status === 'Completed' ? 'Completed' : r.status === 'Exited' ? 'Exited' : r.stage);
/** Exited › Pending (prototype `pstIn` with `pend`): an Active participant with an open withdrawal request. */
export const inPending = (r: ProgramRecord): boolean => !r.deleted && r.status === 'Active' && !!r.withdrawalRequest;

let ask: ((rec: ProgramRecord, id: StatusActionId) => void) | null = null;
let finish: ((rec: ProgramRecord) => void) | null = null;
/** Starts a status change (menu row picked): opens the confirm / exit dialog or saves straight away, then shows the toast with Undo. */
export const requestStatus = (rec: ProgramRecord, id: StatusActionId) => ask?.(rec, id);

interface ProfilesFile { rows: Record<string, { h: { name: string; stage: string; pstat: string; exit: ExitRecord | null; arch: boolean; wreq: WithdrawalRequest | null; done?: { at: string; by: string } | null } }> }

/** Mounted once in the app: the dialogs and toast of every status change. A row's record is completed from `ce-profiles__<program>` (exit details, withdrawal request, completion date). */
export function PaxStatusHost() {
  const core = useStatusFlowCore(commit);
  const qc = useQueryClient();
  const api = useApi();
  useEffect(() => {
    ask = (rec, id) => {
      const k = `ce-profiles__${slugOf(rec.program)}`;
      const open = (r: ProgramRecord) => core.select(r, id);
      if (rec.id && changed.has(key(rec.program, rec.id))) return open(rec);
      void qc.fetchQuery({ queryKey: resourceKey(k as never), queryFn: () => api.get(k as never) })
        .then((f) => {
          const h = (f as unknown as ProfilesFile).rows[rec.id ?? '']?.h;
          open(h ? { ...rec, name: h.name, stage: h.stage, status: h.pstat as ProgramStatus, exit: h.exit, done: h.done ?? null, archived: h.arch, withdrawalRequest: h.wreq } : rec);
        }, () => open(rec));
    };
    finish = core.complete;
    return () => { ask = null; finish = null; };
  });
  return <>{core.ui}</>;
}

/** The record saved in this session, outside React (the invoice ledger reads it). */
export const paxRecordNow = (program: string, id: string): ProgramRecord | undefined => changed.get(key(program, id));
/** "Move to Completed" from the invoice ledger (prototype `askDone`): saves with the "Marked as complete" toast. */
export const markComplete = (rec: ProgramRecord) => finish?.(rec);

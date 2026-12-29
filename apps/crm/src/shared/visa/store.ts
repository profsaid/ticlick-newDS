import { useMemo, useSyncExternalStore } from 'react';
import { useResource, type ResourceKey } from '@crm/data';
import { slugOf } from '@crm/shared/status/paxStatus';
import type { VisaRecord } from '@/utils/visa';

/**
 * Visa records of the Cultural Exchange participants. The data is `ce-profiles__<program>.rows[id].visa`; changes made in this session live here
 * (prototype `r.visaOpen` / `r.visaOn` / `r.vints` / `r.vnotes`), so the table cell, its filter and the side profile read one record.
 */
const changed = new Map<string, VisaRecord>();
const subs = new Set<() => void>();
let version = 0;
const key = (program: string, id: string) => `${program}|${id}`;
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
const snap = () => version;
export const EMPTY_VISA: VisaRecord = { open: false, vints: [], notes: [] };

export const savedVisa = (program: string, id: string) => changed.get(key(program, id));
/** Saves a record; returns what Undo puts back. */
export function saveVisa(program: string, id: string, next: VisaRecord): () => void {
  const k = key(program, id), prev = changed.get(k);
  const emit = () => { version += 1; subs.forEach((f) => f()); };
  changed.set(k, next); emit();
  return () => { if (prev) changed.set(k, prev); else changed.delete(k); emit(); };
}

export type VisaRows = Record<string, { h: { name: string; stage: string }; visa?: VisaRecord }>;

/** Every visa record of one program, by participant id. `undefined` while loading. */
export function useVisaRecords(program: string, enabled = true): Record<string, VisaRecord> | undefined {
  const file = useResource(`ce-profiles__${slugOf(program)}` as ResourceKey, { enabled });
  const v = useSyncExternalStore(subscribe, snap, snap);
  return useMemo(() => {
    const rows = (file.data as unknown as { rows: VisaRows } | undefined)?.rows;
    if (!rows || !enabled) return undefined;
    const out: Record<string, VisaRecord> = {};
    for (const [id, r] of Object.entries(rows)) out[id] = changed.get(key(program, id)) ?? r.visa ?? EMPTY_VISA;
    return out;
  }, [file.data, program, enabled, v]);
}

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { SideProfileNote, SideProfileNotesData } from '@/components/organisms/SideProfile/sections';
import { Toast } from '@/components/molecules/Toast';
import { resourceKey, useApi } from '@crm/data';
import { toast as say } from '@crm/shared/toast/toast';

/** Prototype `TODAY`: the earliest follow-up date, and what a date is compared with for Today / Upcoming. */
const TODAY = '2026-11-25';
const fuFmt = (d: string) => new Date(`${d}T00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short' });
const dMy = (d: string) => new Date(`${d}T00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

/* notes written in a side panel stay with their record until reload (prototype `addNote` writes on the record) */
const added = new Map<string, SideProfileNote[]>();
const subs = new Set<() => void>();
let ver = 0;
let seq = 0;
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };

/* the Follow-ups row each follow-up written here made, by note (prototype `n.fu.row`) */
const rowOf = new WeakMap<object, string>();

/** The lead behind the panel: a note with a follow-up date also makes a row on Follow-ups (prototype `addNote`). */
export interface NoteLead { name: string; code: string; email: string; phone: string; assigned: string; program: string; rank: string; lstatus: string }

/**
 * Notes & Tasks of a side profile: Save (prototype `pvNoteSave`) and "Mark as done" on the Next follow-up strip (`pvFuDone`:
 * the strip goes and its note shows Completed; the toast's Undo puts both back).
 */
export function useSideNotes(id: string, n0: SideProfileNotesData, lead?: () => NoteLead, /** A note was added: what the row's Last update says. */ onAdded?: (what: string) => void) {
  const qc = useQueryClient();
  const api = useApi();
  useSyncExternalStore(subscribe, () => ver);
  const [done, setDone] = useState<string[]>([]);
  const [last, setLast] = useState<string | null>(null);
  useEffect(() => { setDone([]); setLast(null); }, [id]);
  const own = added.get(id) ?? [];
  const nexts = [
    ...(n0.next ? [n0.next] : []),
    ...own.filter((n) => n.fu && n.fu.state !== 'Completed').map((n) => n.fu!),
  ].filter((f) => !done.includes(f.date)).sort((a, b) => (a.date < b.date ? -1 : 1));
  const next = nexts[0];
  /* "Mark as done" resolves the Follow-ups row of the note, Undo reopens it (prototype `doneFu`) */
  const resolve = (f: object, on: boolean) => {
    const row = rowOf.get(f);
    if (!row) return;
    const d = new Date();
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    qc.setQueryData<Record<string, unknown>[]>(resourceKey('followups'), (rs) => rs?.map((r) => (r.id === row
      ? { ...r, resolved: on, fst: on ? 'Completed' : 'Upcoming', resolvedBy: on ? 'Saeed' : '—', resolvedAt: on ? 'Today' : '—', resolvedAtIso: on ? iso : '' } : r)));
  };
  const doneFu = useRef<object | null>(null);
  const notes: SideProfileNotesData = {
    ...n0,
    next,
    notes: [...own, ...n0.notes].map((n) => (n.fu && done.includes(n.fu.date) && n.fu.state !== 'Completed' ? { ...n, fu: { ...n.fu, state: 'Completed' as const } } : n)),
    onDone: next ? () => { setDone((d) => [...d, next.date]); setLast(next.date); doneFu.current = next; resolve(next, true); } : undefined,
    onSave: ({ t, date, channel }) => {
      if (!t) { say('Write a note first'); return false; }
      if (channel && !date) { say('Pick the follow-up date for this channel'); return false; }
      const fu = date ? { date, channel, state: date === TODAY ? 'Today' as const : date < TODAY ? 'Overdue' as const : 'Upcoming' as const } : undefined;
      added.set(id, [{ t, by: 'Mohamed Saeed', at: 'Just now', ...(fu ? { fu } : {}) }, ...own]);
      ver += 1; subs.forEach((f) => f());
      if (fu && lead) {
        const key = resourceKey('followups');
        const l = lead();
        rowOf.set(fu, `FUn${seq + 1}`);
        const row = {
          id: `FUn${seq += 1}`, ...l, ref: l.code, ln: 0, lnLatest: null, lnFollow: null, fst: fu.state === 'Today' ? 'Due today' : fu.state, mn: 0, src: id, labels: [],
          created: dMy(TODAY), upd: 'Just now', fdate: dMy(date), fdateIso: date, channel: channel || '—', resolved: false, resolvedBy: '—', resolvedAt: '—', resolvedAtIso: '',
        };
        void qc.ensureQueryData({ queryKey: key, queryFn: () => api.get('followups') }).then(() => {
          qc.setQueryDefaults(key, { staleTime: Infinity });
          qc.setQueryData<unknown[]>(key, (rs) => [row, ...(rs ?? [])]);
        });
      }
      onAdded?.(date ? 'Follow-up scheduled' : 'Note added');
      say(date ? `Follow-up set for ${fuFmt(date)}` : 'Note added');
      return true;
    },
  };
  const ui = last ? <Toast message="Follow-up marked as done" open autoClose onUndo={() => { setDone((d) => d.filter((x) => x !== last)); setLast(null); if (doneFu.current) resolve(doneFu.current, false); }} onClose={() => setLast(null)} /> : null;
  return { notes, done: done.length > 0, ui };
}

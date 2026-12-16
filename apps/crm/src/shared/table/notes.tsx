import { useRef, useState, useSyncExternalStore } from 'react';
import { NotesCell } from '@/components/organisms/DataTable/cells';
import { NotesPopover, type NotesPopoverNote } from '@/components/organisms/NotesPopover';

/**
 * The notes of a table cell (prototype `cellNote` → `notePop`): Lead Notes (`pxNotes`) and Meetings Note (`mnNotes`).
 * The sample notes are made the prototype's way from the record id, so their number matches the table's count; what the admin adds,
 * edits or deletes is kept for the session, and the cell count follows.
 */
const NOTE_BY = ['Mohamed Saeed', 'Ahmad Al-Mashaikh', 'Saad Mohamed', 'Aya Alaa', 'Ehab Mutaweaa'];
const NOTE_TXT = ['Asked about the visa interview dates — follow up on Thursday.', 'Called, no answer. Will try again tomorrow.', 'Sent the program brochure on WhatsApp.', 'Interested in the summer intake; waiting for parents.', 'Asked for the payment plan.'];
const PRT_TXT = ['Student confirmed the documents with our office.', 'We met the student; ready for the next step.', 'Parents asked about the payment plan.'];
const MN_TXT = 'Asked about visa timing and whether the program covers housing. Wants a call after 6 PM.';
const hash = (id: string, seed: number) => [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, seed);
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const add = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
const fmt = (v: string) => { const d = new Date(`${v}T00:00`); return `${d.getDate()} ${d.toLocaleString('en', { month: 'short' })} ${d.getFullYear()}`; };
const fuState = (date: string): 'Overdue' | 'Today' | 'Upcoming' => (date < add(0) ? 'Overdue' : date === add(0) ? 'Today' : 'Upcoming');

export type NotesKind = 'notes' | 'meeting';
/** Sample notes of a record, newest first. `count` = the number the table shows (used for meeting notes). */
export function sampleNotes(id: string, kind: NotesKind, partner = '', count = 0): NotesPopoverNote[] {
  const out: (NotesPopoverNote & { on: string })[] = [];
  if (kind === 'meeting') {
    if (!count) return [];
    const h = hash(id, 11); const on = add(-(h % 6) - 1);
    out.push({ text: MN_TXT, by: NOTE_BY[h % NOTE_BY.length], on, at: fmt(on) });
    if (count > 1 || (partner && (h >> 2) % 2 === 0)) { const o2 = add(-(h % 6) - 2); out.push({ text: PRT_TXT[h % PRT_TXT.length], by: partner || NOTE_BY[(h + 1) % NOTE_BY.length], ...(partner ? { role: 'partner' as const } : {}), on: o2, at: fmt(o2) }); }
    return out.slice(0, Math.max(count, 1));
  }
  const h = hash(id, 7); const k = h % 4 === 0 ? 2 : h % 3 === 0 ? 1 : 0;
  for (let i = 0; i < k; i += 1) {
    const on = add(-((h >> (i * 3)) % 8)); const pn = !!partner && i === k - 1 && h % 3 === 0;
    const fu = i === 0 && h % 5 === 0 ? (h % 10 === 0 ? add(-(1 + (h % 3))) : add(1 + (h % 4))) : '';
    out.push({ text: pn ? PRT_TXT[h % PRT_TXT.length] : NOTE_TXT[(h + i) % NOTE_TXT.length], by: pn ? partner : NOTE_BY[(h >> (i * 2 + 1)) % NOTE_BY.length], ...(pn ? { role: 'partner' as const } : {}), on, at: fmt(on), ...(fu ? { followUp: { date: fu, channel: 'WhatsApp', state: fuState(fu) } } : {}) });
  }
  return out.sort((a, b) => (a.on < b.on ? 1 : -1));
}

const lists = new Map<string, NotesPopoverNote[]>();
const subs = new Set<() => void>();
let ver = 0;
const emit = () => { ver += 1; subs.forEach((f) => f()); };
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
/** The session's notes of one record (`scope|id|kind`), started from the sample. */
export function useNotes(key: string, seed: () => NotesPopoverNote[]) {
  useSyncExternalStore(subscribe, () => ver);
  const list = lists.get(key) ?? seed();
  const set = (next: NotesPopoverNote[]) => { lists.set(key, next); emit(); };
  return [list, set] as const;
}

/** Adds a note to a record's list from outside the popover (Ask Tia "Add a note"); returns the Undo. */
export function addNote(key: string, seed: () => NotesPopoverNote[], note: NotesPopoverNote): () => void {
  const prev = lists.get(key);
  lists.set(key, [note, ...(prev ?? seed())]); emit();
  return () => { if (prev) lists.set(key, prev); else lists.delete(key); emit(); };
}

/** Lead Notes / Meetings Note cell: the count button opens the notes popover; saving, editing and deleting change the count. */
export function LiveNotesCell({ scope, id, name, kind = 'notes', partner, count = 0, latest, followUp }: {
  scope: string; id: string; name: string; kind?: NotesKind; partner?: string; count?: number;
  latest?: { on: string; by: string }; followUp?: Parameters<typeof NotesCell>[0]['followUp'];
}) {
  const [list, set] = useNotes(`${scope}|${id}|${kind}`, () => sampleNotes(id, kind, partner, count));
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const prev = useRef<NotesPopoverNote[] | null>(null);
  const touched = lists.has(`${scope}|${id}|${kind}`);
  const n = touched ? list.length : count;
  return (
    <span onClick={(e) => e.stopPropagation()}>
      <span onClickCapture={(e) => { const b = (e.target as HTMLElement).closest('button'); if (b && !b.classList.contains('fu-dot')) { e.stopPropagation(); setAnchor(anchor ? null : b); } }}>
        <NotesCell count={n} open={!!anchor} latest={touched ? (list[0] ? { on: list[0].at, by: list[0].by } : undefined) : latest} followUp={touched ? undefined : followUp} />
      </span>
      {anchor ? (
        <NotesPopover anchor={anchor} name={name} kind={kind} notes={list} onClose={() => setAnchor(null)}
          onSave={(text, f) => set([{ by: 'Mohamed Saeed', text, at: 'Just now', followUp: f ? { date: f.date, channel: f.channel ?? 'WhatsApp', state: fuState(f.date) } : undefined }, ...list])}
          onUndo={() => { if (prev.current) set(prev.current); }}
          onEdit={(i, text) => { prev.current = list; set(list.map((x, j) => (j === i ? { ...x, text, edited: true } : x))); }}
          onDelete={(i) => { prev.current = list; set(list.filter((_, j) => j !== i)); }} />
      ) : null}
    </span>
  );
}

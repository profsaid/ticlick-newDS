import { useMemo, useState, useSyncExternalStore } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { resourceKey, type ResourceKey } from '@crm/data';
import { BigToast } from '@/components/molecules/BigToast';
import type { ReactNode } from 'react';
import { FieldEditor, type FieldEditorProps } from '@/components/molecules/FieldEditor';
import { Toast } from '@/components/molecules/Toast';
import type { DataTableColumn } from '@/components/organisms/DataTable';

/**
 * The prototype's editable cells (`fc` / `fcOpen` / `fcSet`) for any record table: the design system draws the cell, this adds the editor.
 * Edits live in one session store per table scope (`leads`, `tasks` …), so the table and its side panel read the same value.
 */
type Edits = Record<string, Record<string, unknown>>;
const store = new Map<string, Edits>();
const subs = new Set<() => void>();
let ver = 0;
const emit = () => { ver += 1; subs.forEach((f) => f()); };
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };

/** Saves one field of one record; returns the edit it replaced (for Undo). */
export function editRec(scope: string, id: string, key: string, value: unknown) {
  const s = { ...(store.get(scope) ?? {}) };
  const had = s[id] && key in s[id];
  const prev = s[id]?.[key];
  s[id] = { ...s[id], [key]: value };
  store.set(scope, s); emit();
  return () => { const t = { ...(store.get(scope) ?? {}) }; const r = { ...t[id] }; if (had) r[key] = prev; else delete r[key]; t[id] = r; store.set(scope, t); emit(); };
}
/** The edits of a scope, outside React. */
export const recEditsNow = (scope: string): Edits => store.get(scope) ?? {};
/** The edits of a scope: `{ [recordId]: { [field]: value } }`. */
export function useRecEdits(scope: string): Edits {
  useSyncExternalStore(subscribe, () => ver);
  return store.get(scope) ?? {};
}

/** One editable column: the editor to open and how the edited value goes back into the row the cell draws. */
export interface FcSpec<R> extends Omit<FieldEditorProps, 'value' | 'onSave' | 'onCancel' | 'anchor' | 'inline' | 'error'> {
  get: (r: R) => FieldEditorProps['value'];
  put: (r: R, v: unknown) => R;
  /** Toast "<label> updated" with Undo (the prototype does it for pickers, dates, numbers and phones; not for typed text). */
  toast?: boolean;
}

/** Change / remove rows of a resource table through the query cache, so the table, its filters and the side panel all see it. Each call returns an undo. */
export function useRowOps<R extends { id: string | number }>(resource?: ResourceKey) {
  const qc = useQueryClient();
  const key = resource ? resourceKey(resource) : null;
  return useMemo(() => {
  const snap = () => (key ? qc.getQueryData<R[]>(key) : undefined);
  const restore = (old: R[] | undefined) => () => { if (key && old) qc.setQueryData<R[]>(key, old); };
  return {
    write: (id: string, fn: (r: R) => R) => { const old = snap(); if (key) qc.setQueryData<R[]>(key, (rows) => rows?.map((r) => (String(r.id) === id ? fn(r) : r))); return restore(old); },
    remove: (id: string) => { const old = snap(); if (key) qc.setQueryData<R[]>(key, (rows) => rows?.filter((r) => String(r.id) !== id)); return restore(old); },
  };
  }, [qc, resource]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** "<name> deleted" big toast with Undo (prototype `confirmDel`: delete at once, Undo in the toast). */
export function DeletedToast({ name, onUndo, onClose }: { name: string; onUndo: () => void; onClose: () => void }) {
  return <BigToast variant="danger" icon="v:tickCircle" message={`${name.replace(/^./, (m) => m.toUpperCase())} deleted`} onUndo={onUndo} onClose={onClose} />;
}

function FcWrap<R extends { id: string | number }>({ scope, colKey, spec, row, draw, resource }: { scope: string; colKey: string; spec: FcSpec<R>; row: R; draw: (r: R) => ReactNode; resource?: ResourceKey }) {
  const id = String(row.id);
  const e = useRecEdits(scope)[id];
  const ops = useRowOps<R>(resource);
  const has = !resource && !!e && colKey in e;
  const r = has ? spec.put(row, e[colKey]) : row;
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [msg, setMsg] = useState<{ text: string; undo: () => void } | null>(null);
  const { get, put, toast, ...editor } = spec;
  void put;
  const toastOn = toast ?? ['single', 'multi', 'date', 'country', 'num', 'dd'].includes(spec.type);
  return (
    <>
      <span className="contents" onClickCapture={(ev) => {
        const t = ev.target as HTMLElement;
        const cell = t.closest<HTMLElement>('.fc');
        if (!cell || cell.classList.contains('fc-lock')) return;
        if (cell.classList.contains('fc-copy') && !t.closest('[data-pen],button')) return; /* copy cells copy on click; the pen edits */
        ev.stopPropagation(); ev.preventDefault(); setAnchor(cell);
      }} onKeyDownCapture={(ev) => {
        const cell = (ev.target as HTMLElement).closest<HTMLElement>('.fc');
        if (cell && (ev.key === 'Enter' || ev.key === 'F2')) { ev.stopPropagation(); ev.preventDefault(); setAnchor(cell); }
      }}>{draw(r)}</span>
      {anchor ? (
        <FieldEditor {...editor} value={get(r)} anchor={anchor} onCancel={() => setAnchor(null)}
          onSave={(v) => {
            setAnchor(null);
            if (JSON.stringify(v) === JSON.stringify(get(r))) return;
            const undo = resource ? ops.write(id, (x) => spec.put(x, v)) : editRec(scope, id, colKey, v);
            if (toastOn) setMsg({ text: `${spec.label} updated`, undo });
          }} />
      ) : null}
      {msg ? <Toast message={msg.text} open autoClose onUndo={() => { msg.undo(); setMsg(null); }} onClose={() => setMsg(null)} /> : null}
    </>
  );
}

/** Columns with their cells made editable: each listed column keeps its look and opens the prototype's editor on click / Enter / F2. */
export function wireFc<R extends { id: string | number }>(scope: string, columns: DataTableColumn<R>[], specs: Partial<Record<string, FcSpec<R>>>, resource?: ResourceKey): DataTableColumn<R>[] {
  return columns.map((c) => {
    const spec = specs[c.key];
    if (!spec || !c.render) return c;
    const draw = c.render;
    return { ...c, render: (r: R, ...rest: unknown[]) => <FcWrap scope={scope} resource={resource} colKey={c.key} spec={spec} row={r} draw={(x) => (draw as (row: R, ...a: unknown[]) => ReactNode)(x, ...rest)} /> };
  });
}

/** Options shared by the lead fields (prototype `FC_DEF`). */
export const STAFF = ['Mohamed Saeed', 'Ahmad Al-Mashaikh', 'Saad Mohamed', 'Aya Alaa', 'Ehab Mutaweaa'];
export const PARTNERS = ['Elif Campus German', 'Travel Gates', 'Global Bridge', 'CIEE'];
export const UNIS = ['Cairo University', 'Ain Shams University', 'Alexandria University', 'Mansoura University', 'Helwan University', 'Assiut University', 'Zagazig University', 'German University in Cairo', 'American University in Cairo', 'Nile University'];
export const LEAD_ST = ['Qualified', 'High Q', 'No Answer', 'Contacted', 'Canceled', 'Interested', 'Price', 'Enrolled', 'Screened', 'Not Qualified'];
export const RANKS = ['Hot', 'Warm', 'Cold'];
export const ENG = ['Beginner', 'Lower intermediate', 'Intermediate', 'Upper intermediate', 'Advanced'];
export const PROGS = ['Travel in Turkey', 'WT USA', 'English in UK', 'Internship', 'Camp Counselor', 'Summer Work & Travel', 'Au Pair USA', 'Teach Abroad', 'Volunteer in Spain', 'Hospitality in Dubai', 'Engineering in Germany', 'Business in the UK', 'Medicine in Hungary', 'Design in Italy', 'Computer Science in the Netherlands', 'Fashion in France', 'Law in Ireland', 'Architecture in Spain'];
export const LABEL_NAMES = ['Design', 'VIP', 'Urgent', 'Scholarship', 'Returning', 'Docs missing'];

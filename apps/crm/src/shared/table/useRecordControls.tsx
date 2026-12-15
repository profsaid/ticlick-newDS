import { useMemo, useState } from 'react';
import type { FilterField } from '@/components/organisms/FilterPanel';
import { dateFilterMatches, type DataTableColumn, type TableFilters } from '@/components/organisms/DataTable';
import { useControlsCore } from './useTableControls';

/** One field of the Filter panel of a table built from records: its label in the prototype, the key of the table column it reads. `dq` = date presets (a column with a date filter) · `notes` = Number of notes (a column with a notes filter). */
export interface RecordFilterSpec { label: string; col: string; type?: 'dq' | 'notes'; /** A field with no column behind it (prototype `FSPEC` with `get`): its id is `x:<col>`; the page drops the rows with `matchExtras`. */ x?: ExtraFilter }
/** A Filter panel field read from the record itself. `multi` / `dup`: `values` (+ `None` with `none`) · `radio`: one of `values`, `def` when nothing is chosen · `dq`: date presets on `get`. */
export interface ExtraFilter { type: 'multi' | 'radio' | 'dq' | 'dup'; values?: string[]; none?: boolean; def?: string; excludes?: Record<string, string>; get?: (r: never) => string | string[] }
export interface RecordControlsSpec { filters: RecordFilterSpec[]; groups: { label: string; col: string }[] }

const plain = (x: unknown) => String(x ?? '');
const NOTE_COUNTS = (n: number) => (n === 0 ? 'No notes' : n === 1 ? '1 note' : `${n} notes`);

/**
 * Filter and Group by of a table whose rows are records (Leads, Follow-ups): the same panel and menu as `useTableControls`, with the values read from the records
 * through the column definitions (`filter.values`, `text`). Pass `filters` / `onFiltersChange` to share the filters with another part of the page (Ask Tia on Leads).
 */
export function useRecordControls<R extends { id: string | number }>(rows: R[] | undefined, columns: DataTableColumn<R>[], spec: RecordControlsSpec, shared?: { filters: TableFilters; onFiltersChange: (f: TableFilters) => void }) {
  const [own, setOwn] = useState<TableFilters>({});
  const filters = shared?.filters ?? own;
  const setFilters = shared?.onFiltersChange ?? setOwn;
  const [groupBy, setGroupBy] = useState<string | null>(null);
  const col = (key: string) => columns.find((c) => c.key === key);
  const textOf = (c: DataTableColumn<R>, r: R) => (c.text ? c.text(r) : plain((r as unknown as Record<string, unknown>)[c.key]));

  const fields = useMemo<FilterField[]>(() => {
    if (!rows) return [];
    const out: FilterField[] = [];
    for (const s of spec.filters) {
      if (s.x) {
        const id = `x:${s.col}`; const cur = filters[id] ?? [];
        out.push(s.x.type === 'radio' ? { id, label: s.label, type: 'radio', values: s.x.values, current: cur[0] ?? s.x.def ?? '' }
          : s.x.type === 'dq' ? { id, label: s.label, type: 'dq', current: cur[0] ?? '', none: s.x.none }
            : { id, label: s.label, type: s.x.type === 'dup' ? 'dup' : undefined, values: [...(s.x.values ?? []), ...(s.x.none ? ['__none'] : [])], selected: cur, excludes: s.x.excludes });
        continue;
      }
      const c = col(s.col);
      if (!c) continue;
      const f = c.filter ? c.filter : undefined;
      if (s.type === 'dq') {
        if (!f || f.kind !== 'date' || !rows.some((r) => (f.date as (x: R) => string)(r))) continue;
        out.push({ id: `@${c.key}`, label: s.label, type: 'dq', current: filters[`@${c.key}`]?.[0] ?? '', none: true });
        continue;
      }
      if (s.type === 'notes') {
        if (!f || f.kind !== 'notes') continue;
        const counts = [...new Set(rows.map((r) => (f.count as (x: R) => number)(r)))].sort((a, b) => a - b).map(NOTE_COUNTS);
        out.push({ id: `#${c.key}`, label: s.label, values: counts, selected: filters[`#${c.key}`] ?? [] });
        continue;
      }
      const seen = new Set<string>();
      for (const r of rows) {
        const vals = f && f.kind === 'choice' && f.values ? (f.values as (x: R) => string[])(r) : [textOf(c, r)];
        for (const v of vals) if (v && v !== '—' && v !== '–') seen.add(v);
        if (seen.size > 40) break;
      }
      if (seen.size < 2 || seen.size > 40) continue;
      out.push({ id: c.key, label: s.label, values: [...seen], selected: filters[c.key] ?? [] });
    }
    return out;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, columns, spec, filters]);

  const groups = useMemo(() => spec.groups.filter((g) => col(g.col)).map((g) => ({ label: g.label, key: g.col })), [columns, spec]); // eslint-disable-line react-hooks/exhaustive-deps
  return useControlsCore(fields, groups, { filters, setFilters, groupBy, setGroupBy });
}

/** Drops the rows that fail the Filter panel fields with no column (`x:` ids), as the prototype's `xfRows`. `dup` fields go through `dup(set, row)`. */
export function matchExtras<R>(rows: R[], spec: RecordControlsSpec, filters: TableFilters, dup?: (set: string[], r: R) => boolean): R[] {
  const today = new Date().toISOString().slice(0, 10);
  let out = rows;
  for (const s of spec.filters) {
    if (!s.x || s.x.type === 'radio' || !s.x.get) continue;
    const v = filters[`x:${s.col}`]; if (!v?.length) continue;
    const get = s.x.get as (r: R) => string | string[];
    if (s.x.type === 'dup') { if (dup) out = out.filter((r) => dup(v, r)); continue; }
    if (s.x.type === 'dq') { const t = v[0]; out = out.filter((r) => { const x = get(r); const a = (Array.isArray(x) ? x : [x]).filter(Boolean); return t === 'none' ? !a.length : a.some((d) => dateFilterMatches(t, d, today)); }); continue; }
    out = out.filter((r) => { const x = get(r); const a = (Array.isArray(x) ? x : [x]).filter(Boolean); return a.length ? a.some((y) => v.includes(y)) : v.includes('__none'); });
  }
  return out;
}

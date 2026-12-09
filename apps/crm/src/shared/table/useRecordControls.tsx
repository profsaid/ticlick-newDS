import { useMemo, useState } from 'react';
import type { FilterField } from '@/components/organisms/FilterPanel';
import type { DataTableColumn, TableFilters } from '@/components/organisms/DataTable';
import { useControlsCore } from './useTableControls';

/** One field of the Filter panel of a table built from records: its label in the prototype, the key of the table column it reads. `dq` = date presets (a column with a date filter) · `notes` = Number of notes (a column with a notes filter). */
export interface RecordFilterSpec { label: string; col: string; type?: 'dq' | 'notes' }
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

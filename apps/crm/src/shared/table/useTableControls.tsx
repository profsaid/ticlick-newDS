import { useMemo, useState, type ReactNode } from 'react';
import { FilterPanel, type FilterField } from '@/components/organisms/FilterPanel';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import type { TableFilters } from '@/components/organisms/DataTable';
import { cellText, isoOfText, type TableFixture } from './cells';

/** One field of the Filter panel: its label in the prototype, and the label of the table column it reads. `dq` = date presets (a date column) · `notes` = Number of notes (the notes column). */
export interface FilterSpec { label: string; col: string; type?: 'dq' | 'notes' }
/** One row of the Group by menu: its label in the prototype and the label of the table column it groups by. */
export interface GroupSpec { label: string; col: string }
/** What the Filter panel and the Group by menu of one table offer, in the prototype's order (`filterFields`, `grpList`). A row whose column the table does not have is left out. */
export interface ControlsSpec { filters: FilterSpec[]; groups: GroupSpec[] }

const NOTE_COUNTS = (n: number) => (n === 0 ? 'No notes' : n === 1 ? '1 note' : `${n} notes`);

/**
 * Filter and Group by of a participant table (the prototype's `filterPanel` + `grpList`): the Filter button opens the panel with one field per entry of `spec.filters`
 * (choice values from the column's cells), the Group by button the menu of `spec.groups`. The values live in `filters` / `groupBy`, which the DataTable applies.
 */
export function useTableControls(fixture: TableFixture | undefined, spec: ControlsSpec) {
  const [filters, setFilters] = useState<TableFilters>({});
  const [groupBy, setGroupBy] = useState<string | null>(null);

  const index = (label: string) => fixture?.cols.findIndex((c) => c.label.toLowerCase() === label.toLowerCase()) ?? -1;
  const keyOf = (label: string) => { const i = index(label); return i < 0 ? null : `c${i}`; };

  const fields = useMemo<FilterField[]>(() => {
    if (!fixture) return [];
    const out: FilterField[] = [];
    for (const s of spec.filters) {
      const i = index(s.col);
      if (i < 0) continue;
      const key = `c${i}`;
      if (s.type === 'dq') { if (!fixture.rows.some((r) => isoOfText(cellText(r.cells[i])))) continue; out.push({ id: `@${key}`, label: s.label, type: 'dq', current: filters[`@${key}`]?.[0] ?? '', none: true }); continue; }
      if (s.type === 'notes') {
        const counts = [...new Set(fixture.rows.map((r) => parseInt(String(r.cells[i]?.t ?? '0'), 10) || 0))].sort((a, b) => a - b).map(NOTE_COUNTS);
        out.push({ id: `#${key}`, label: s.label, values: counts, selected: filters[`#${key}`] ?? [] });
        continue;
      }
      const seen = new Set<string>();
      for (const r of fixture.rows) { const t = cellText(r.cells[i]); if (t && t !== '—') seen.add(t); if (seen.size > 40) break; }
      if (seen.size < 2 || seen.size > 40) continue;
      out.push({ id: key, label: s.label, values: [...seen], selected: filters[key] ?? [] });
    }
    return out;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fixture, spec, filters]);

  const groups = useMemo(() => spec.groups.filter((g) => index(g.col) >= 0).map((g) => ({ label: g.label, key: keyOf(g.col) ?? '' })), [fixture, spec]); // eslint-disable-line react-hooks/exhaustive-deps
  return useControlsCore(fields, groups, { filters, setFilters, groupBy, setGroupBy });
}

/** The state, panel and menu shared by every table: `fields` for the Filter panel, `groups` (label + column key) for the Group by menu. */
export function useControlsCore(fields: FilterField[], groups: { label: string; key: string }[], state: { filters: TableFilters; setFilters: (f: TableFilters) => void; groupBy: string | null; setGroupBy: (g: string | null) => void }) {
  const { filters, setFilters, groupBy, setGroupBy } = state;
  const [panel, setPanel] = useState<{ anchor: HTMLElement; expanded: boolean } | null>(null);
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  const count = Object.values(filters).filter((v) => v.length > 0).length;
  const setKey = (key: string, v: string[]) => { const n = { ...filters }; if (v.length) n[key] = v; else delete n[key]; setFilters(n); };
  const valuesOf = (id: string) => fields.find((f) => f.id === id)?.values ?? [];
  const groupedLabel = groups.find((g) => g.key === groupBy)?.label ?? null;
  const overlays: ReactNode = (
    <>
      {panel ? (
        <FilterPanel
          variant={panel.expanded ? 'drawer' : 'popover'} anchor={panel.anchor} count={count} fields={fields}
          onExpand={() => setPanel((p) => p && { ...p, expanded: true })} onCollapse={() => setPanel((p) => p && { ...p, expanded: false })} onClose={() => setPanel(null)}
          onToggle={(id, v) => setKey(id, (filters[id] ?? []).includes(v) ? (filters[id] ?? []).filter((x) => x !== v) : [...(filters[id] ?? []), v])}
          onSelectAll={(id) => setKey(id, valuesOf(id))}
          onClearField={(id) => setKey(id, [])}
          onValue={(id, v) => setKey(id, v ? [v] : [])}
          onClearAll={() => setFilters({})}
        />
      ) : null}
      {menu ? (
        <DropdownMenu anchor={menu} open items={['None', ...groups.map((g) => g.label)]} current={groupedLabel ?? 'None'} onClose={() => setMenu(null)}
          onPick={(label) => setGroupBy(label === 'None' ? null : groups.find((g) => g.label === label)?.key ?? null)} />
      ) : null}
    </>
  );

  return {
    /** Props of the DataTable that apply the filters and the grouping. */
    tableProps: { filters, onFiltersChange: setFilters, groupBy, onGroupByChange: setGroupBy },
    /** Props of the TableToolbar: the two buttons open the panel and the menu. */
    toolbar: {
      filterCount: count, filterOpen: !!panel, onFilterOpen: (a: HTMLElement) => setPanel({ anchor: a, expanded: false }),
      groupable: groups.length > 0, groupedBy: groupedLabel, onGroupOpen: (a: HTMLElement) => setMenu(a),
    },
    overlays,
    reset: () => { setFilters({}); setGroupBy(null); },
  };
}

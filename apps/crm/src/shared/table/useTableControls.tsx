import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { FilterPanel, type FilterField } from '@/components/organisms/FilterPanel';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import { dateFilterLabel } from '@/components/organisms/ColumnFilterPopover';
import { SavedViewsMenu, SavedViewEditDrawer, type ViewPrivacy } from '@/components/organisms/SavedViewsMenu';
import { savedViews, tableKey, useSavedViews } from './savedViews';
import { dateFilterMatches, type TableFilters } from '@/components/organisms/DataTable';
import { cellText, isoOfText, type TableFixture } from './cells';

/** One field of the Filter panel: its label in the prototype, and the label of the table column it reads. `dq` = date presets (a date column) · `notes` = Number of notes (the notes column). */
export interface FilterSpec {
  label: string; col: string; type?: 'dq' | 'notes';
  /** The values to list, in this order, even when the cells hold fewer than two (prototype `fspec` lists). */
  values?: string[];
  /** `dq`: show the field even when no cell holds a date (the prototype offers it on that column). Multi: show it even with one value. */
  force?: boolean;
  /** A field with no column behind it, or whose value the cell text does not give (prototype `FSPEC` `get`): id `x:<col>`, applied through the table's `rowFilter`. */
  x?: { type: 'multi' | 'dq'; values?: string[]; none?: boolean; /** The values are what `get` gives over the rows; the field shows with two or more (prototype `autoSpec`). */ derive?: boolean; /** Only on a table that has the column. */ ifColumn?: boolean; get: (r: FixtureRowLike, cell: (label: string) => FixtureCellLike | undefined) => string | string[] };
}
export type FixtureRowLike = { id?: string | number; cells: TableFixture['rows'][number]['cells'] };
export type FixtureCellLike = TableFixture['rows'][number]['cells'][number];
/** One row of the Group by menu: its label in the prototype and the label of the table column it groups by. */
export interface GroupSpec { label: string; col: string; /** A hidden column of the table (`groupColumns`) instead of `col`. */ key?: string }
/** What the Filter panel and the Group by menu of one table offer, in the prototype's order (`filterFields`, `grpList`). A row whose column the table does not have is left out. */
export interface ControlsSpec { filters: FilterSpec[]; groups: GroupSpec[] }

const NOTE_COUNTS = (n: number) => (n === 0 ? 'No notes' : n === 1 ? '1 note' : `${n} notes`);

/**
 * Filter and Group by of a participant table (the prototype's `filterPanel` + `grpList`): the Filter button opens the panel with one field per entry of `spec.filters`
 * (choice values from the column's cells), the Group by button the menu of `spec.groups`. The values live in `filters` / `groupBy`, which the DataTable applies.
 */
export function useTableControls(fixture: TableFixture | undefined, spec: ControlsSpec, /** Saved views of a table that is not the page's (a table in a drawer). */ viewsKey?: string) {
  const [filters, setFilters] = useState<TableFilters>({});
  const [groupBy, setGroupBy] = useState<string | null>(null);

  const index = (label: string) => fixture?.cols.findIndex((c) => c.label.toLowerCase() === label.toLowerCase()) ?? -1;
  const keyOf = (label: string) => { const i = index(label); return i < 0 ? null : `c${i}`; };

  const fields = useMemo<FilterField[]>(() => {
    if (!fixture) return [];
    const out: FilterField[] = [];
    for (const s of spec.filters) {
      if (s.x) {
        if (s.x.ifColumn && index(s.col) < 0) continue;
        const id = `x:${s.col}`;
        if (s.x.derive) {
          const got = [...new Set(fixture.rows.flatMap((r) => s.x!.get(r, (l) => r.cells[index(l)])).filter(Boolean))];
          if (got.length >= 2) out.push({ id, label: s.label, values: got, selected: filters[id] ?? [] });
          continue;
        }
        out.push(s.x.type === 'dq' ? { id, label: s.label, type: 'dq', current: filters[id]?.[0] ?? '', none: s.x.none } : { id, label: s.label, values: [...(s.x.values ?? []), ...(s.x.none ? ['__none'] : [])], selected: filters[id] ?? [] });
        continue;
      }
      const i = index(s.col);
      if (i < 0) continue;
      const key = `c${i}`;
      if (s.values) { out.push({ id: key, label: s.label, values: s.values, selected: filters[key] ?? [] }); continue; }
      if (s.type === 'dq') { if (!s.force && !fixture.rows.some((r) => isoOfText(cellText(r.cells[i])))) continue; out.push({ id: `@${key}`, label: s.label, type: 'dq', current: filters[`@${key}`]?.[0] ?? '', none: true }); continue; }
      if (s.type === 'notes') {
        const counts = [...new Set(fixture.rows.map((r) => parseInt(String(r.cells[i]?.t ?? '0'), 10) || 0))].sort((a, b) => a - b).map(NOTE_COUNTS);
        out.push({ id: `#${key}`, label: s.label, values: counts, selected: filters[`#${key}`] ?? [] });
        continue;
      }
      const seen = new Set<string>();
      for (const r of fixture.rows) { const t = cellText(r.cells[i]); if (t && t !== '—') seen.add(t); if (seen.size > 40) break; }
      if ((!s.force && seen.size < 2) || seen.size > 40 || !seen.size) continue;
      out.push({ id: key, label: s.label, values: [...seen], selected: filters[key] ?? [] });
    }
    return out;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fixture, spec, filters]);

  /* the `x:` fields drop rows before the table's column filters (prototype `xfRows`) */
  const rowFilter = useMemo(() => {
    const on = spec.filters.filter((s) => s.x && filters[`x:${s.col}`]?.length);
    if (!on.length) return undefined;
    const today = new Date().toISOString().slice(0, 10);
    return (r: FixtureRowLike) => on.every((s) => {
      const v = filters[`x:${s.col}`]; const x = s.x!.get(r, (l) => r.cells[index(l)]); const a = (Array.isArray(x) ? x : [x]).filter(Boolean);
      if (s.x!.type === 'dq') return v[0] === 'none' ? !a.length : a.some((d) => dateFilterMatches(v[0], d, today));
      return a.length ? a.some((y) => v.includes(y)) : v.includes('__none');
    });
  }, [spec, filters, fixture]); // eslint-disable-line react-hooks/exhaustive-deps
  const groups = useMemo(() => spec.groups.filter((g) => !!g.key || index(g.col) >= 0).map((g) => ({ label: g.label, key: g.key ?? keyOf(g.col) ?? '' })), [fixture, spec]); // eslint-disable-line react-hooks/exhaustive-deps
  const core = useControlsCore(fields, groups, { filters, setFilters, groupBy, setGroupBy, viewsKey });
  return { ...core, tableProps: { ...core.tableProps, rowFilter } };
}

/** The state, panel and menu shared by every table: `fields` for the Filter panel, `groups` (label + column key) for the Group by menu. */
export function useControlsCore(fields: FilterField[], groups: { label: string; key: string }[], state: { filters: TableFilters; setFilters: (f: TableFilters) => void; groupBy: string | null; setGroupBy: (g: string | null) => void; viewsKey?: string }) {
  const { filters, setFilters, groupBy, setGroupBy } = state;
  const [panel, setPanel] = useState<{ anchor: HTMLElement; expanded: boolean } | null>(null);
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  const [svAnchor, setSvAnchor] = useState<HTMLElement | null>(null);
  const [svSaving, setSvSaving] = useState(false);
  const svLast = useRef<HTMLElement | null>(null);
  /** The Edit view drawer: a draft of the view (name, privacy, default, filters) until Save. */
  const [edit, setEdit] = useState<{ id: string; name: string; privacy: ViewPrivacy; isDefault: boolean; filters: TableFilters; error: string; privacyOpen: boolean; askDiscard: boolean } | null>(null);
  const table = state.viewsKey ?? tableKey();
  const { views, currentId } = useSavedViews(table);
  /* Leads: the lead sources as system views (prototype `SRC`: Website, Social Media, Booths); picking one filters the Source column */
  const sysViews = table === 'leads' ? [{ label: 'Website', value: 'Website' }, { label: 'Social Media', value: 'Social Media' }, { label: 'Booths', value: 'Booths' }] : undefined;
  const sysCur = sysViews && filters.src?.length === 1 && Object.keys(filters).filter((k) => filters[k].length).length === 1 ? filters.src[0] : null;
  const cur = views.find((v) => v.id === currentId) ?? null;
  const same = (a: TableFilters, b: TableFilters) => JSON.stringify(Object.entries(a).filter(([, v]) => v.length).sort()) === JSON.stringify(Object.entries(b).filter(([, v]) => v.length).sort());
  const dirty = !!cur && (!same(cur.filters, filters) || cur.groupBy !== groupBy);
  const filtersOn = !cur && Object.values(filters).some((v) => v.length > 0);
  /* the view marked as default opens first (once per table) */
  const opened = useRef<string | null>(null);
  useEffect(() => {
    if (opened.current === table) return; opened.current = table;
    const d = views.find((v) => v.isDefault); if (d && !currentId) { savedViews.use(table, d.id); setFilters(d.filters); setGroupBy(d.groupBy); }
  }, [table]); // eslint-disable-line react-hooks/exhaustive-deps
  const pick = (v: { id: string; filters: TableFilters; groupBy: string | null }) => { savedViews.use(table, v.id); setFilters(v.filters); setGroupBy(v.groupBy); setSvAnchor(null); };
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
          onCreateView={() => { const a = svLast.current ?? panel.anchor; setPanel(null); setSvSaving(true); setSvAnchor(a); }}
        />
      ) : null}
      {svAnchor ? (
        <SavedViewsMenu key={String(svSaving)} anchor={svAnchor} saving={svSaving ? true : undefined} onClose={() => { setSvAnchor(null); setSvSaving(false); }} currentViewId={currentId}
          views={views.map((v) => ({ id: v.id, name: v.name, shared: v.shared }))} systemViews={sysViews} currentSystem={sysCur}
          onSelectSystem={(v) => { savedViews.use(table, null); setFilters({ src: [v] }); setGroupBy(null); setSvAnchor(null); }}
          onSelectView={(id) => { const v = views.find((x) => x.id === id); if (v) pick(v); }}
          onDeleteView={(id) => savedViews.remove(id)}
          onEditView={(id) => { const v = views.find((x) => x.id === id); if (!v) return; setSvAnchor(null); setSvSaving(false); setEdit({ id, name: v.name, privacy: v.shared ? 'Public' : 'Private', isDefault: v.isDefault, filters: v.filters, error: '', privacyOpen: false, askDiscard: false }); }}
          onSave={({ name, privacy, isDefault }) => { savedViews.add({ table, name, shared: privacy === 'Public', filters, groupBy, isDefault }); setSvAnchor(null); setSvSaving(false); }} />
      ) : null}
      {edit ? (() => {
        const v = views.find((x) => x.id === edit.id);
        const dirtyEdit = !!v && (v.name !== edit.name || v.shared !== (edit.privacy === 'Public') || v.isDefault !== edit.isDefault || !same(v.filters, edit.filters));
        const setE = (k: string, val: string[]) => { const n = { ...edit.filters }; if (val.length) n[k] = val; else delete n[k]; setEdit({ ...edit, filters: n }); };
        const cur2 = (k: string) => edit.filters[k] ?? [];
        return (
          <SavedViewEditDrawer
            name={edit.name} privacy={edit.privacy} pinned={edit.isDefault} error={edit.error} privacyOpen={edit.privacyOpen} askDiscard={edit.askDiscard}
            filter={{
              fields: fields.map((f): FilterField => ({ ...f, selected: cur2(f.id), current: cur2(f.id)[0] ?? '' })),
              onToggle: (id, val) => setE(id, cur2(id).includes(val) ? cur2(id).filter((x) => x !== val) : [...cur2(id), val]),
              onSelectAll: (id) => setE(id, valuesOf(id)),
              onClearField: (id) => setE(id, []),
              onValue: (id, val) => setE(id, val ? [val] : []),
            }}
            onNameChange={(name) => setEdit({ ...edit, name, error: '' })}
            onPrivacyToggle={() => setEdit({ ...edit, privacyOpen: !edit.privacyOpen })}
            onPrivacyChange={(privacy) => setEdit({ ...edit, privacy, privacyOpen: false })}
            onPinToggle={() => setEdit({ ...edit, isDefault: !edit.isDefault })}
            onSave={() => {
              if (!edit.name.trim()) { setEdit({ ...edit, error: 'Enter a view name' }); return; }
              savedViews.update(edit.id, { name: edit.name.trim(), shared: edit.privacy === 'Public', isDefault: edit.isDefault, filters: edit.filters });
              if (edit.isDefault) views.filter((x) => x.id !== edit.id && x.isDefault).forEach((x) => savedViews.update(x.id, { isDefault: false }));
              if (currentId === edit.id) setFilters(edit.filters);
              setEdit(null);
            }}
            onCancel={() => (dirtyEdit ? setEdit({ ...edit, askDiscard: true }) : setEdit(null))}
            onKeepEditing={() => setEdit({ ...edit, askDiscard: false })}
            onDiscard={() => setEdit(null)}
          />
        );
      })() : null}
      {menu ? (
        <DropdownMenu anchor={menu} open items={['None', ...groups.map((g) => g.label)]} current={groupedLabel ?? 'None'} onClose={() => setMenu(null)}
          onPick={(label) => setGroupBy(label === 'None' ? null : groups.find((g) => g.label === label)?.key ?? null)} />
      ) : null}
    </>
  );

  return {
    /** Props of the DataTable that apply the filters and the grouping. */
    tableProps: {
      filters, onFiltersChange: setFilters, groupBy, onGroupByChange: setGroupBy,
      /* tags of the Filter panel fields with no column (`x:` ids), labelled like the panel */
      extraChips: fields.filter((f) => f.id.startsWith('x:') && filters[f.id]?.length).map((f) => ({ id: f.id, label: f.label, values: (filters[f.id] ?? []).map((x) => (x === '__none' || x === 'none' ? (f.type === 'dq' ? 'No date' : 'None') : f.type === 'dq' ? dateFilterLabel(x) : x)) })),
      onRemoveChip: (id: string) => setKey(id, []),
    },
    /** Props of the TableToolbar: the two buttons open the panel and the menu. */
    toolbar: {
      filterCount: count, filterOpen: !!panel, onFilterOpen: (a: HTMLElement) => setPanel({ anchor: a, expanded: false }),
      savedViews: {
        viewName: cur?.name ?? null, dirty, filtersOn, open: !!svAnchor, onOpen: (a: HTMLElement) => { svLast.current = a; setSvSaving(false); setSvAnchor(svAnchor ? null : a); },
        onClearView: () => { savedViews.use(table, null); setFilters({}); setGroupBy(null); },
        onDiscard: () => { if (cur) { setFilters(cur.filters); setGroupBy(cur.groupBy); } else { setFilters({}); setGroupBy(null); } },
        onUpdateView: () => { if (cur) savedViews.update(cur.id, { filters, groupBy }); },
        onCreateView: () => { setSvSaving(true); setSvAnchor(svLast.current ?? document.body); },
      },
      groupable: groups.length > 0, groupedBy: groupedLabel, onGroupOpen: (a: HTMLElement) => setMenu(a),
    },
    overlays,
    reset: () => { setFilters({}); setGroupBy(null); savedViews.use(table, null); },
  };
}

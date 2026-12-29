// Page `SaMajors` — one component per state; ../routes.ts says which one each route renders.
import { useMemo, useState } from 'react';
import { ListPage } from '@/components/templates/ListPage';
import { StatCardGroup } from '@/components/molecules/StatCard';
import { Tabs } from '@/components/molecules/Tabs';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { PaxCard, FixturePageTable } from '@crm/shared/table/PaxCard';
import { useTableFixture } from '@crm/shared/table/useTableFixture';
import { useTableControls } from '@crm/shared/table/useTableControls';
import { LIST_CONTROLS } from '@crm/shared/table/controls';
import { useCatalogSearch } from './useCatalogSearch';
import { useCatalogCounts } from './useCatalogCounts';
import { CatalogPeek } from '../CatalogPeek';
import { useBulkActions } from '@crm/shared/table/useBulkActions';
import { useRecEdits } from '@crm/shared/table/fc';
import type { TableFixture } from '@crm/shared/table/cells';
import { setMajorsSchool, useMajorsSchool } from './majorsSchool';
import { Icon } from '@/components/atoms/Icon';
import type { ResourceKey } from '@crm/data';

const toCatalog = () => { window.location.hash = 'sa/catalog'; };
/** A click on the row itself does nothing here (the View button opens Catalog Setup). */
const noRowAction = () => undefined;
/** Group by fields with no column of their own: Degree level (the line under the major) and Country (the line under the school). */
const GROUP_COLUMNS = [
  { key: 'g:level', label: 'Degree level', hidden: true, render: () => null, groupValues: (r: { cells: Record<string, unknown>[] }) => [String(r.cells[0]?.b ?? 'None')] },
  { key: 'g:cc', label: 'Country', hidden: true, render: () => null, groupValues: (r: { cells: Record<string, unknown>[] }) => [String(r.cells[1]?.city ?? 'None')] },
];
const pickMajor = (c: Record<string, unknown>[]) => [c[0]?.a, c[1]?.name];
const f = 'sa_majors' satisfies ResourceKey;

/** `#sa/majors` — `pgMajors`: Schools / Majors tabs, the same 3 stat cards, every major (380). Paging and Filter / Group by come from the shared table. */
export const Default = () => {
  const [statsOpen, setStatsOpen] = useState(false);
  const q = useTableFixture(f);
  const school = useMajorsSchool();
  const keep = useMemo(() => (school ? (c: Record<string, unknown>[]) => (c[1] as { name?: string } | undefined)?.name === school : undefined), [school]);
  const { query, setQuery, shown } = useCatalogSearch(q.fixture, pickMajor as never, keep as never);
  const ctl = useTableControls(q.fixture, LIST_CONTROLS[f]);
  const n = useCatalogCounts();
  const st = n.stats;
  const [peek, setPeek] = useState<string | null>(null);
  const [viewIds, setViewIds] = useState<string[] | null>(null);
  const removed = useRecEdits('rm:#sa/majors');
  const bulk = useBulkActions({ name: 'saMaj', fixture: q.fixture as TableFixture | undefined, removed, view: viewIds });
  /** A click on the name cell opens (or closes) the side panel (prototype `td.nm-td`). */
  const onNameClick = (t: HTMLElement) => {
    const td = t.closest<HTMLTableCellElement>('tbody td'), id = td?.parentElement?.getAttribute('data-id');
    if (id && td?.cellIndex === 1 && !t.closest('button,a,input,label')) setPeek((p) => (p === id ? null : id));
  };
  /** The View button opens Catalog Setup (`openMajor`). */
  const onTableClick = (e: React.MouseEvent) => { const t = e.target as HTMLElement; if (t.closest('tbody [aria-label="View"]')) { e.stopPropagation(); toCatalog(); return; } onNameClick(t); };
  const stats = <StatCardGroup items={[{ label: 'Connected schools', value: String(st[0]), unit: 'SCHOOLS' }, { label: 'Countries', value: String(st[1]), unit: 'COUNTRIES' }, { label: 'Majors', value: String(st[2]), unit: 'PROGRAMS' }]} />;
  return (
    <ListPage route="sa/majors" stats={stats} statsOpen={statsOpen} onToggleStats={() => setStatsOpen((o) => !o)}>
      <PaxCard onClickCapture={onTableClick}>
        <Tabs tabs={[{ label: 'Schools', count: n.schools }, { label: 'Majors', count: n.majors }]} value="Majors" onChange={(t) => { setMajorsSchool(null); location.hash = t === 'Schools' ? 'sa/schools' : 'sa/majors'; }} />
        {school ? <div className="px-6 pt-4 flex items-center gap-2 text-sm text-grey-700">School:<span className="pill !h-8 !text-sm bg-primary-100 text-primary-1000 inline-flex items-center gap-1">{school}<button type="button" className="ml-1 inline-flex" aria-label="Clear school filter" onClick={() => setMajorsSchool(null)}><Icon name="v:x" size={14} /></button></span></div> : null}
        <TableToolbar variant="list" addLabel="Add Major" query={query} onQueryChange={setQuery} onClearSearch={() => setQuery('')} {...ctl.toolbar} onAdd={toCatalog} />
        <FixturePageTable groupColumns={GROUP_COLUMNS} key={(query ? 'q' : 'all') + (school ?? '')} fixture={shown ?? f} query={query} onClearSearch={() => setQuery('')} onRowClick={noRowAction} openRowId={peek} bulkTable="saMaj" onBulkAction={bulk.onBulkAction} onViewRows={(rs: { id: string | number }[]) => setViewIds(rs.map((r) => String(r.id)))} {...ctl.tableProps} />
      </PaxCard>
      {ctl.overlays}
      {bulk.overlay}
      {peek ? <CatalogPeek source="majors" id={peek} ids={viewIds ?? []} onChange={setPeek} onClose={() => setPeek(null)} /> : null}
    </ListPage>
  );
};

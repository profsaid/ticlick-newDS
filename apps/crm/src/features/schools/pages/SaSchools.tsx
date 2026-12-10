// Page `SaSchools` — one component per state; ../routes.ts says which one each route renders.
import { useState } from 'react';
import { ListPage } from '@/components/templates/ListPage';
import { StatCardGroup } from '@/components/molecules/StatCard';
import { Tabs } from '@/components/molecules/Tabs';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { PaxCard, FixturePageTable } from '@crm/shared/table/PaxCard';
import { useTableFixture } from '@crm/shared/table/useTableFixture';
import { useTableControls } from '@crm/shared/table/useTableControls';
import { LIST_CONTROLS } from '@crm/shared/table/controls';
import { useCatalogSearch } from './useCatalogSearch';
import { setMajorsSchool } from './majorsSchool';
import { useResource, type ResourceKey } from '@crm/data';

const toCatalog = () => { window.location.hash = 'sa/catalog'; };
const pickSchool = (c: Record<string, unknown>[]) => [c[0]?.name, c[2]?.t];
const f = 'sa_schools' satisfies ResourceKey;

/** `#sa/schools` — `pgSchools`: Schools / Majors tabs, 3 stat cards (Connected schools, Countries, Majors) with the status-bar toggle, every school (100). Paging and Filter / Group by come from the shared table. */
export const Default = () => {
  const [statsOpen, setStatsOpen] = useState(false);
  const q = useTableFixture(f);
  const { query, setQuery, shown } = useCatalogSearch(q.fixture, pickSchool as never);
  const ctl = useTableControls(q.fixture, LIST_CONTROLS[f]);
  const st = (useResource('sa_schools' satisfies ResourceKey).data as unknown as { stats?: number[] } | undefined)?.stats ?? [0, 0, 0];
  /** The Majors pill of a row opens Majors narrowed to that school (`goMajors`); the View button opens Catalog Setup (`openSchool`). */
  const onTableClick = (e: React.MouseEvent) => {
    const t = e.target as HTMLElement, tr = t.closest('tr[data-id]');
    if (t.closest('[aria-label="View"]')) { e.stopPropagation(); toCatalog(); return; }
    if (tr && t.closest('.pill') && (t.closest('td') as HTMLTableCellElement | null)?.cellIndex === 4) {
      e.stopPropagation(); setMajorsSchool(String(((shown ?? q.fixture)?.rows.find((r) => String(r.id) === tr.getAttribute('data-id'))?.cells[0] as { name?: string } | undefined)?.name ?? '')); window.location.hash = 'sa/majors';
    }
  };
  const stats = <StatCardGroup items={[{ label: 'Connected schools', value: String(st[0]), unit: 'SCHOOLS' }, { label: 'Countries', value: String(st[1]), unit: 'COUNTRIES' }, { label: 'Majors', value: String(st[2]), unit: 'PROGRAMS' }]} />;
  return (
    <ListPage route="sa/schools" stats={stats} statsOpen={statsOpen} onToggleStats={() => setStatsOpen((o) => !o)}>
      <PaxCard>
        <Tabs tabs={[{ label: 'Schools', count: 100 }, { label: 'Majors', count: 380 }]} value="Schools" onChange={(t) => { setMajorsSchool(null); location.hash = t === 'Schools' ? 'sa/schools' : 'sa/majors'; }} />
        <TableToolbar variant="list" addLabel="Manage in Catalog Setup" query={query} onQueryChange={setQuery} onClearSearch={() => setQuery('')} {...ctl.toolbar} onAdd={toCatalog} />
        <div onClickCapture={onTableClick}><FixturePageTable key={query ? 'q' : 'all'} fixture={shown ?? f} query={query} onClearSearch={() => setQuery('')} onRowClick={toCatalog} {...ctl.tableProps} /></div>
      </PaxCard>
      {ctl.overlays}
    </ListPage>
  );
};

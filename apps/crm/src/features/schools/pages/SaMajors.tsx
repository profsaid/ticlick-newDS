// Page `SaMajors` — one component per state; ../routes.ts says which one each route renders.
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
import { useResource, type ResourceKey } from '@crm/data';

const pickMajor = (c: Record<string, unknown>[]) => [c[0]?.a, c[1]?.name];
const f = 'sa_majors' satisfies ResourceKey;

/** `#sa/majors` — `pgMajors`: Schools / Majors tabs, the same 3 stat cards, every major (380). Paging and Filter / Group by come from the shared table. */
export const Default = () => {
  const [statsOpen, setStatsOpen] = useState(false);
  const q = useTableFixture(f);
  const { query, setQuery, shown } = useCatalogSearch(q.fixture, pickMajor as never);
  const ctl = useTableControls(q.fixture, LIST_CONTROLS[f]);
  const st = (useResource('sa_schools' satisfies ResourceKey).data as unknown as { stats?: number[] } | undefined)?.stats ?? [0, 0, 0];
  const stats = <StatCardGroup items={[{ label: 'Connected schools', value: String(st[0]), unit: 'SCHOOLS' }, { label: 'Countries', value: String(st[1]), unit: 'COUNTRIES' }, { label: 'Majors', value: String(st[2]), unit: 'PROGRAMS' }]} />;
  return (
    <ListPage route="sa/majors" stats={stats} statsOpen={statsOpen} onToggleStats={() => setStatsOpen((o) => !o)}>
      <PaxCard>
        <Tabs tabs={[{ label: 'Schools', count: 100 }, { label: 'Majors', count: 380 }]} value="Majors" onChange={(t) => { location.hash = t === 'Schools' ? 'sa/schools' : 'sa/majors'; }} />
        <TableToolbar variant="list" addLabel="Add Major" query={query} onQueryChange={setQuery} onClearSearch={() => setQuery('')} {...ctl.toolbar} />
        <FixturePageTable key={query ? 'q' : 'all'} fixture={shown ?? f} query={query} onClearSearch={() => setQuery('')} {...ctl.tableProps} />
      </PaxCard>
      {ctl.overlays}
    </ListPage>
  );
};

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
import { setMajorsSchool, useMajorsSchool } from './majorsSchool';
import { Icon } from '@/components/atoms/Icon';
import { useResource, type ResourceKey } from '@crm/data';

const toCatalog = () => { window.location.hash = 'sa/catalog'; };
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
  const st = (useResource('sa_schools' satisfies ResourceKey).data as unknown as { stats?: number[] } | undefined)?.stats ?? [0, 0, 0];
  const stats = <StatCardGroup items={[{ label: 'Connected schools', value: String(st[0]), unit: 'SCHOOLS' }, { label: 'Countries', value: String(st[1]), unit: 'COUNTRIES' }, { label: 'Majors', value: String(st[2]), unit: 'PROGRAMS' }]} />;
  return (
    <ListPage route="sa/majors" stats={stats} statsOpen={statsOpen} onToggleStats={() => setStatsOpen((o) => !o)}>
      <PaxCard>
        <Tabs tabs={[{ label: 'Schools', count: 100 }, { label: 'Majors', count: 380 }]} value="Majors" onChange={(t) => { setMajorsSchool(null); location.hash = t === 'Schools' ? 'sa/schools' : 'sa/majors'; }} />
        {school ? <div className="px-6 pt-4 flex items-center gap-2 text-sm text-grey-700">School:<span className="pill !h-8 !text-sm bg-primary-100 text-primary-1000 inline-flex items-center gap-1">{school}<button type="button" className="ml-1 inline-flex" aria-label="Clear school filter" onClick={() => setMajorsSchool(null)}><Icon name="v:x" size={14} /></button></span></div> : null}
        <TableToolbar variant="list" addLabel="Add Major" query={query} onQueryChange={setQuery} onClearSearch={() => setQuery('')} {...ctl.toolbar} onAdd={toCatalog} />
        <div onClickCapture={(e) => { if ((e.target as HTMLElement).closest('[aria-label="View"]')) { e.stopPropagation(); toCatalog(); } }}><FixturePageTable key={(query ? 'q' : 'all') + (school ?? '')} fixture={shown ?? f} query={query} onClearSearch={() => setQuery('')} onRowClick={toCatalog} {...ctl.tableProps} /></div>
      </PaxCard>
      {ctl.overlays}
    </ListPage>
  );
};

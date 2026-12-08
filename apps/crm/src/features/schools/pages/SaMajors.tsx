// Page `SaMajors` — one component per state; ../routes.tsx says which one each route renders.
import { ListPage } from '@/components/templates/ListPage';
import { Tabs } from '@/components/molecules/Tabs';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { PaxCard, FixturePageTable } from '@crm/shared/table/PaxCard';
import { useFixtureTabs } from '@crm/shared/table/useTableFixture';
import type { ResourceKey } from '@crm/data';

const f = 'sa_majors' satisfies ResourceKey;

/** `#sa/majors` — `pgMajors`: majors table. */
export const Default = () => {
  const t = useFixtureTabs(f);
  return (
    <ListPage route="sa/majors"  dashboardToggle statsOpen={false}>
      <PaxCard>
        <Tabs tabs={t.items} value={t.active} />
        <TableToolbar variant="list" addLabel="Add Major" />
        <FixturePageTable fixture={f} />
      </PaxCard>
    </ListPage>
  );
};

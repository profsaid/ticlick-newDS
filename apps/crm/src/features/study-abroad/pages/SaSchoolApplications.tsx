// Page `SaSchoolApplications` — one component per state; ../routes.tsx says which one each route renders.
import { ListPage } from '@/components/templates/ListPage';
import { Tabs } from '@/components/molecules/Tabs';
import { ProgramChip } from '@/components/molecules/ProgramChip';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { PaxCard, FixturePageTable } from '@crm/shared/table/PaxCard';
import { useFixtureTabs } from '@crm/shared/table/useTableFixture';
import type { ResourceKey } from '@crm/data';

const f = 'sa_school-applications' satisfies ResourceKey;

/** `#sa/school-applications` — `pgSaSch`: school applications with next action. */
export const Default = () => {
  const t = useFixtureTabs(f);
  return (
    <ListPage route="sa/school-applications" chips={<ProgramChip variant="toolbar" label="All programs" count={2400} />} dashboardToggle statsOpen={false}>
      <PaxCard>
        <Tabs tabs={t.items} value={t.active} />
        <TableToolbar variant="list" addLabel="Add application" />
        <FixturePageTable fixture={f} />
      </PaxCard>
    </ListPage>
  );
};

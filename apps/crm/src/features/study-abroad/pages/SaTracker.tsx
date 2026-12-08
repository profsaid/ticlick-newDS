// Page `SaTracker` — one component per state; ../routes.ts says which one each route renders.
import { ListPage } from '@/components/templates/ListPage';
import { Tabs } from '@/components/molecules/Tabs';
import { ProgramChip } from '@/components/molecules/ProgramChip';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { PaxCard, FixturePageTable } from '@crm/shared/table/PaxCard';
import { useFixtureTabs } from '@crm/shared/table/useTableFixture';
import type { ResourceKey } from '@crm/data';

const f = 'sa_tracker' satisfies ResourceKey;

/** `#sa/tracker` — `trackPage` for Study Abroad: stage tabs, 25 students. */
export const Default = () => {
  const t = useFixtureTabs(f);
  return (
    <ListPage route="sa/tracker" chips={<ProgramChip variant="toolbar" label="All programs" count={2488} />}>
      <PaxCard>
        <Tabs tabs={t.items} value={t.active} autoIcons={false} />
        <TableToolbar variant="participants" addLabel="" showAdd={false} />
        <FixturePageTable fixture={f} />
      </PaxCard>
    </ListPage>
  );
};

import type { Meta, StoryObj } from '@storybook/react';
import { ListPage } from '@/components/templates/ListPage';
import { Tabs } from '@/components/molecules/Tabs';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { PaxCard, FixturePageTable } from './_shared/PaxCard';
import { fixtureTabs, type TableFixture } from './_shared/cells';
import data from './fixtures/sa_schools.json';

export default { title: 'Pages/Schools & Programs/Schools', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;
const f = data as unknown as TableFixture;
const t = fixtureTabs(data);

/** `#sa/schools` — `pgSchools`: Schools / Majors tabs, school table. */
export const Default: Story = {
  render: () => (
    <ListPage route="sa/schools"  dashboardToggle statsOpen={false}>
      <PaxCard>
        <Tabs tabs={t.items} value={t.active} />
        <TableToolbar variant="list" addLabel="Manage in Catalog Setup" />
        <FixturePageTable fixture={f} />
      </PaxCard>
    </ListPage>
  ),
};

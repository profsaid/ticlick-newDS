import type { Meta, StoryObj } from '@storybook/react';
import { ListPage } from '@/components/templates/ListPage';
import { Tabs } from '@/components/molecules/Tabs';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { PaxCard, FixturePageTable } from './_shared/PaxCard';
import { fixtureTabs, type TableFixture } from './_shared/cells';
import data from './fixtures/sa_majors.json';

export default { title: 'Pages/Schools & Programs/Majors', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;
const f = data as unknown as TableFixture;
const t = fixtureTabs(data);

/** `#sa/majors` — `pgMajors`: majors table. */
export const Default: Story = {
  render: () => (
    <ListPage route="sa/majors"  dashboardToggle statsOpen={false}>
      <PaxCard>
        <Tabs tabs={t.items} value={t.active} />
        <TableToolbar variant="list" addLabel="Add Major" />
        <FixturePageTable fixture={f} />
      </PaxCard>
    </ListPage>
  ),
};

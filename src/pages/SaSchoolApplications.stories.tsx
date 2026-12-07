import type { Meta, StoryObj } from '@storybook/react';
import { ListPage } from '@/components/templates/ListPage';
import { Tabs } from '@/components/molecules/Tabs';
import { ProgramChip } from '@/components/molecules/ProgramChip';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { PaxCard, FixturePageTable } from './_shared/PaxCard';
import { fixtureTabs, type TableFixture } from './_shared/cells';
import data from './fixtures/sa_school-applications.json';

export default { title: 'Pages/Study Abroad/Schools Applications', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;
const f = data as unknown as TableFixture;
const t = fixtureTabs(data);

/** `#sa/school-applications` — `pgSaSch`: school applications with next action. */
export const Default: Story = {
  render: () => (
    <ListPage route="sa/school-applications" chips={<ProgramChip variant="toolbar" label="All programs" count={2400} />} dashboardToggle statsOpen={false}>
      <PaxCard>
        <Tabs tabs={t.items} value={t.active} />
        <TableToolbar variant="list" addLabel="Add application" />
        <FixturePageTable fixture={f} />
      </PaxCard>
    </ListPage>
  ),
};

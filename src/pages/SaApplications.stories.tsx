import type { Meta, StoryObj } from '@storybook/react';
import { ListPage } from '@/components/templates/ListPage';
import { Tabs } from '@/components/molecules/Tabs';
import { ProgramChip } from '@/components/molecules/ProgramChip';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { PaxCard, FixturePageTable } from './_shared/PaxCard';
import { fixtureTabs, type TableFixture } from './_shared/cells';
import data from './fixtures/sa_applications.json';

export default { title: 'Pages/Study Abroad/Applications', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;
const f = data as unknown as TableFixture;
const t = fixtureTabs(data);

/** `#sa/applications` — `pgSaApps`: status tabs with counts, 25 sample students. */
export const Default: Story = {
  render: () => (
    <ListPage route="sa/applications" chips={<ProgramChip variant="toolbar" label="All programs" count={2400} />} dashboardToggle statsOpen={false}>
      <PaxCard>
        <Tabs tabs={t.items} value={t.active} />
        <TableToolbar variant="list" addLabel="Add" />
        <FixturePageTable fixture={f} />
      </PaxCard>
    </ListPage>
  ),
};

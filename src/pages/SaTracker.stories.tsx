import type { Meta, StoryObj } from '@storybook/react';
import { ListPage } from '@/components/templates/ListPage';
import { Tabs } from '@/components/molecules/Tabs';
import { ProgramChip } from '@/components/molecules/ProgramChip';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { PaxCard, FixturePageTable } from './_shared/PaxCard';
import { fixtureTabs, type TableFixture } from './_shared/cells';
import data from './fixtures/sa_tracker.json';

export default { title: 'Pages/Study Abroad/Tracker', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;
const f = data as unknown as TableFixture;
const t = fixtureTabs(data);

/** `#sa/tracker` — `trackPage` for Study Abroad: stage tabs, 25 students. */
export const Default: Story = {
  render: () => (
    <ListPage route="sa/tracker" chips={<ProgramChip variant="toolbar" label="All programs" count={2488} />}>
      <PaxCard>
        <Tabs tabs={t.items} value={t.active} />
        <TableToolbar variant="participants" addLabel="" showAdd={false} />
        <FixturePageTable fixture={f} />
      </PaxCard>
    </ListPage>
  ),
};

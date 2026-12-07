import type { Meta, StoryObj } from '@storybook/react';
import { ListPage } from '@/components/templates/ListPage';
import { ProgramChip } from '@/components/molecules/ProgramChip';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { PaxCard, FixturePageTable } from './_shared/PaxCard';
import type { TableFixture } from './_shared/cells';
import data from './fixtures/placements.json';

export default { title: 'Pages/Cultural Exchange/Placements', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;
const f = data as unknown as TableFixture;


/** `#placements` — `pgCePlace`: 24 columns, placement state per participant. */
export const Default: Story = {
  render: () => (
    <ListPage route="placements" chips={<ProgramChip variant="toolbar" label="Travel in Turkey" count={300} />}>
      <PaxCard>
        <TableToolbar variant="participants" addLabel="" showAdd={false} />
        <FixturePageTable fixture={f} />
      </PaxCard>
    </ListPage>
  ),
};

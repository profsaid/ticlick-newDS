import type { Meta, StoryObj } from '@storybook/react';
import { ListPage } from '@/components/templates/ListPage';
import { ProgramChip } from '@/components/molecules/ProgramChip';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { PaxCard, FixturePageTable } from './_shared/PaxCard';
import type { TableFixture } from './_shared/cells';
import data from './fixtures/documents.json';

export default { title: 'Pages/Cultural Exchange/Documents', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;
const f = data as unknown as TableFixture;


/** `#documents` — `pgCeDocs`: document status icons per participant. */
export const Default: Story = {
  render: () => (
    <ListPage route="documents" chips={<ProgramChip variant="toolbar" label="Travel in Turkey" count={300} />}>
      <PaxCard>
        <TableToolbar variant="participants" addLabel="" showAdd={false} />
        <FixturePageTable fixture={f} />
      </PaxCard>
    </ListPage>
  ),
};

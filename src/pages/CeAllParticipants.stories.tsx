import type { Meta, StoryObj } from '@storybook/react';
import { ListPage } from '@/components/templates/ListPage';
import { ProgramChip } from '@/components/molecules/ProgramChip';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { PaxCard, FixturePageTable } from './_shared/PaxCard';
import type { TableFixture } from './_shared/cells';
import data from './fixtures/all-participants.json';

export default { title: 'Pages/Cultural Exchange/All Participants', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;
const f = data as unknown as TableFixture;


/** `#all-participants` — `pgCeAll` (7 Dec): reached only from the page-title switcher; the live All Participants columns (Participant … WhatsApp Number, Arrival Flight, Return Flight, Actions), 25 sample rows. No stat cards; the dashboard toggle stays. The side menu keeps Applications lit. */
export const Default: Story = {
  render: () => (
    <ListPage route="all-participants" chips={<ProgramChip variant="toolbar" label="Travel in Turkey" count={300} />} dashboardToggle statsOpen={false}>
      <PaxCard>
        <TableToolbar variant="list" addLabel="Add" />
        <FixturePageTable fixture={f} />
      </PaxCard>
    </ListPage>
  ),
};

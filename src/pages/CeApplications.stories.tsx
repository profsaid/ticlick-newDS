import type { Meta, StoryObj } from '@storybook/react';
import { ListPage } from '@/components/templates/ListPage';
import { ProgramChip } from '@/components/molecules/ProgramChip';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { PaxCard, FixturePageTable } from './_shared/PaxCard';
import type { TableFixture } from './_shared/cells';
import data from './fixtures/applications.json';

export default { title: 'Pages/Cultural Exchange/Applications', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;
const f = data as unknown as TableFixture;


/** `#applications` — `pgCeApps` (7 Dec: back to the 2 Dec columns — Participant, Email, Phone Number, Assigned to, Partner, Age, Stage, Applications Status with the progress ring, Applications Age, Notes, Labels, Enrolled Date, Arrival Flight, Return Flight, Actions; Nationality is hidden by default; 25 sample rows); the stat cards are hidden until the status-bar toggle is pressed. */
export const Default: Story = {
  render: () => (
    <ListPage route="applications" chips={<ProgramChip variant="toolbar" label="Travel in Turkey" count={300} />} dashboardToggle statsOpen={false}>
      <PaxCard>
        <TableToolbar variant="list" addLabel="Add" />
        <FixturePageTable fixture={f} />
      </PaxCard>
    </ListPage>
  ),
};

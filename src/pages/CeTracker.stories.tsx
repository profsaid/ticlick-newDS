import type { Meta, StoryObj } from '@storybook/react';
import { ListPage } from '@/components/templates/ListPage';
import { Tabs } from '@/components/molecules/Tabs';
import { ProgramChip } from '@/components/molecules/ProgramChip';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { DataTable, type DataTableProps, type TableRow } from '@/components/organisms/DataTable';
import { TRACKER, TRACKER_COLUMNS, type TrackerRow } from '@/components/organisms/DataTable/samples';
import { PaxCard } from './_shared/PaxCard';

export default { title: 'Pages/Cultural Exchange/Tracker', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;
const T = DataTable as unknown as <R extends TableRow>(p: DataTableProps<R>) => JSX.Element;

/** `#tracker` — `paxPage('ceTrack')`: stage tabs with counts, Table / Kanban switch, the prototype's first 25 participants. */
export const Default: Story = {
  render: () => (
    <ListPage route="tracker" chips={<ProgramChip variant="toolbar" label="Travel in Turkey" count={300} />}>
      <PaxCard>
        <Tabs value="Profile" tabs={[{ label: 'Profile', count: 102 }, { label: 'Ticket', count: 72 }, { label: 'Interview', count: 54 }, { label: 'Visa', count: 42 }, { label: 'Travel', count: 30 }]} />
        <TableToolbar variant="participants" layout="table" addLabel="Add" />
        <T<TrackerRow> variant="page" columns={TRACKER_COLUMNS} rows={TRACKER} />
      </PaxCard>
    </ListPage>
  ),
};

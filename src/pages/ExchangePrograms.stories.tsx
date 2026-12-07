import type { Meta, StoryObj } from '@storybook/react';
import { ListPage } from '@/components/templates/ListPage';
import { Card } from '@/components/molecules/Card';
import { DataTable, type DataTableProps, type TableRow } from '@/components/organisms/DataTable';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { PROGRAMS, PROGRAM_COLUMNS } from '@/components/organisms/DataTable/samples';

export default { title: 'Pages/Programs/Exchange Programs', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;
const T = DataTable as unknown as <R extends TableRow>(p: DataTableProps<R>) => JSX.Element;

/** `#programs` — `pgProgsEx`: 40 programs, 25 per page. */
export const Default: Story = {
  render: () => (
    <ListPage route="programs">
      <Card className="overflow-hidden"><TableToolbar variant="list" addLabel="Add" /><T variant="page" columns={PROGRAM_COLUMNS} rows={PROGRAMS} /></Card>
    </ListPage>
  ),
};

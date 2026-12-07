import type { Meta, StoryObj } from '@storybook/react';
import { ListPage } from '@/components/templates/ListPage';
import { Tabs } from '@/components/molecules/Tabs';
import { PillTabs } from '@/components/molecules/PillTabs';
import { Card } from '@/components/molecules/Card';
import { DataTable, type DataTableProps, type TableRow } from '@/components/organisms/DataTable';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { FOLLOWUPS, FOLLOWUP_COLUMNS, type FollowRow } from '@/components/organisms/DataTable/samples';

export default { title: 'Pages/Leads/Follow-ups', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;
const T = DataTable as unknown as <R extends TableRow>(p: DataTableProps<R>) => JSX.Element;

/** `#leads/follow-ups` — `pgFollow`, Unresolved tab: the prototype's first 25 follow-ups. */
export const Default: Story = {
  render: () => (
    <ListPage
      route="leads/follow-ups"
      dashboardToggle
      statsOpen={false}
      tabs={<Tabs value="leads/follow-ups" tabs={[{ label: 'Leads', value: 'leads', count: '1,385' }, { label: 'Follow-ups', value: 'leads/follow-ups', count: 800 }]}><PillTabs variant="chip" value="Unresolved" tabs={[{ label: 'Unresolved', count: 700 }, { label: 'Resolved', count: 100 }]} /></Tabs>}
    >
      <Card className="mt-4 overflow-hidden">
        <TableToolbar variant="leads" showAdd={false} />
        <T<FollowRow> variant="page" columns={FOLLOWUP_COLUMNS} rows={FOLLOWUPS} />
      </Card>
    </ListPage>
  ),
};

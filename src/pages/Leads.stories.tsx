import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ListPage } from '@/components/templates/ListPage';
import { Tabs } from '@/components/molecules/Tabs';
import { Card } from '@/components/molecules/Card';
import { DataTable, type DataTableProps, type TableRow } from '@/components/organisms/DataTable';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { LEADS, LEAD_COLUMNS, type LeadRow } from '@/components/organisms/DataTable/samples';

export default { title: 'Pages/Leads/Leads', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;
const T = DataTable as unknown as <R extends TableRow>(p: DataTableProps<R>) => JSX.Element;

const LeadsTabs = ({ route = 'leads' }: { route?: string }) => <Tabs value={route} tabs={[{ label: 'Leads', value: 'leads', count: '1,385' }, { label: 'Follow-ups', value: 'leads/follow-ups', count: 800 }]} />;

const Page = ({ collapsed = false, stats = false }: { collapsed?: boolean; stats?: boolean }) => {
  const [open, setOpen] = useState(stats);
  return (
    <ListPage route="leads" menuCollapsed={collapsed} dashboardToggle statsOpen={open} onToggleStats={() => setOpen(!open)} tabs={<LeadsTabs />}>
      <Card className="mt-6 overflow-hidden">
        <TableToolbar variant="leads" addLabel="Add Leads" />
        <T<LeadRow> variant="page" columns={LEAD_COLUMNS} rows={LEADS} />
      </Card>
    </ListPage>
  );
};

/** `#leads` — `pgLeads`: Leads / Follow-ups tabs, toolbar, the prototype's first 25 leads (the dashboard cards are hidden until the status-bar toggle is pressed). */
export const Default: Story = { render: () => <Page /> };
/** Side menu collapsed to 80 px. */
export const SidebarCollapsed: Story = { render: () => <Page collapsed /> };

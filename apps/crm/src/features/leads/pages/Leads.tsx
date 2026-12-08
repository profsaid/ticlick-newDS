// Page `Leads` — one component per state; ../routes.ts says which one each route renders.
import { useState } from 'react';
import { ListPage } from '@/components/templates/ListPage';
import { Tabs } from '@/components/molecules/Tabs';
import { Card } from '@/components/molecules/Card';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { LEAD_COLUMNS, type LeadRow } from '@/components/organisms/DataTable/samples';
import { ResourceDataTable } from '@crm/shared/table/ResourceDataTable';
import { leadsView, useLeadsView } from '@crm/shared/tia/leadsView';


const LeadsTabs = ({ route = 'leads' }: { route?: string }) => <Tabs value={route} tabs={[{ label: 'Leads', value: 'leads', count: '1,385' }, { label: 'Follow-ups', value: 'leads/follow-ups', count: 800 }]} />;

const Page = ({ collapsed = false, stats = false }: { collapsed?: boolean; stats?: boolean }) => {
  const [open, setOpen] = useState(stats);
  const view = useLeadsView(); // the selection and filters are shared with Ask Tia
  return (
    <ListPage route="leads" menuCollapsed={collapsed} dashboardToggle statsOpen={open} onToggleStats={() => setOpen(!open)} tabs={<LeadsTabs />}>
      <Card className="mt-6 overflow-hidden">
        <TableToolbar variant="leads" addLabel="Add Leads" />
        <ResourceDataTable<LeadRow> resource="sample__leads" variant="page" columns={LEAD_COLUMNS} selection={view.selection} onSelectionChange={(ids) => leadsView.setSelection(ids)} filters={view.filters} onFiltersChange={(f) => leadsView.setFilters(f)} />
      </Card>
    </ListPage>
  );
};

/** `#leads` — `pgLeads`: Leads / Follow-ups tabs, toolbar, the prototype's first 25 leads (the dashboard cards are hidden until the status-bar toggle is pressed). */
export const Default = () => <Page />;
/** Side menu collapsed to 80 px. */
export const SidebarCollapsed = () => <Page collapsed />;

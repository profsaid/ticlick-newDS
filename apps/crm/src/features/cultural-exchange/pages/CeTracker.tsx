// Page `CeTracker` — one component per state; ../routes.tsx says which one each route renders.
import { ListPage } from '@/components/templates/ListPage';
import { Tabs } from '@/components/molecules/Tabs';
import { ProgramChip } from '@/components/molecules/ProgramChip';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { TRACKER_COLUMNS, type TrackerRow } from '@/components/organisms/DataTable/samples';
import { PaxCard } from '@crm/shared/table/PaxCard';
import { ResourceDataTable } from '@crm/shared/table/ResourceDataTable';


/** `#tracker` — `paxPage('ceTrack')`: stage tabs with counts, Table / Kanban switch, the prototype's first 25 participants. */
export const Default = () => (
    <ListPage route="tracker" chips={<ProgramChip variant="toolbar" label="Travel in Turkey" count={300} />}>
      <PaxCard>
        <Tabs value="Profile" tabs={[{ label: 'Profile', count: 102 }, { label: 'Ticket', count: 72 }, { label: 'Interview', count: 54 }, { label: 'Visa', count: 42 }, { label: 'Travel', count: 30 }]} />
        <TableToolbar variant="participants" layout="table" addLabel="Add" />
        <ResourceDataTable<TrackerRow> resource="sample__ce-tracker" variant="page" columns={TRACKER_COLUMNS} />
      </PaxCard>
    </ListPage>
  );

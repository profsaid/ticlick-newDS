// Page `CeAllParticipants` — one component per state; ../routes.tsx says which one each route renders.
import { ListPage } from '@/components/templates/ListPage';
import { ProgramChip } from '@/components/molecules/ProgramChip';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { PaxCard, FixturePageTable } from '@crm/shared/table/PaxCard';
import type { ResourceKey } from '@crm/data';

const f = 'all-participants' satisfies ResourceKey;

/** `#all-participants` — `pgCeAll` (7 Dec): reached only from the page-title switcher; the live All Participants columns (Participant … WhatsApp Number, Arrival Flight, Return Flight, Actions), 25 sample rows. No stat cards; the dashboard toggle stays. The side menu keeps Applications lit. */
export const Default = () => (
    <ListPage route="all-participants" chips={<ProgramChip variant="toolbar" label="Travel in Turkey" count={300} />} dashboardToggle statsOpen={false}>
      <PaxCard>
        <TableToolbar variant="list" addLabel="Add" />
        <FixturePageTable fixture={f} />
      </PaxCard>
    </ListPage>
  );

// Page `CeApplications` — one component per state; ../routes.tsx says which one each route renders.
import { ListPage } from '@/components/templates/ListPage';
import { ProgramChip } from '@/components/molecules/ProgramChip';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { PaxCard, FixturePageTable } from '@crm/shared/table/PaxCard';
import type { ResourceKey } from '@crm/data';

const f = 'applications' satisfies ResourceKey;

/** `#applications` — `pgCeApps` (7 Dec: back to the 2 Dec columns — Participant, Email, Phone Number, Assigned to, Partner, Age, Stage, Applications Status with the progress ring, Applications Age, Notes, Labels, Enrolled Date, Arrival Flight, Return Flight, Actions; Nationality is hidden by default; 25 sample rows); the stat cards are hidden until the status-bar toggle is pressed. */
export const Default = () => (
    <ListPage route="applications" chips={<ProgramChip variant="toolbar" label="Travel in Turkey" count={300} />} dashboardToggle statsOpen={false}>
      <PaxCard>
        <TableToolbar variant="list" addLabel="Add" />
        <FixturePageTable fixture={f} />
      </PaxCard>
    </ListPage>
  );

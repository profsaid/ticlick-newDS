// Page `CePlacements` — one component per state; ../routes.tsx says which one each route renders.
import { ListPage } from '@/components/templates/ListPage';
import { ProgramChip } from '@/components/molecules/ProgramChip';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { PaxCard, FixturePageTable } from '@crm/shared/table/PaxCard';
import type { ResourceKey } from '@crm/data';

const f = 'placements' satisfies ResourceKey;

/** `#placements` — `pgCePlace`: 24 columns, placement state per participant. */
export const Default = () => (
    <ListPage route="placements" chips={<ProgramChip variant="toolbar" label="Travel in Turkey" count={300} />}>
      <PaxCard>
        <TableToolbar variant="participants" addLabel="" showAdd={false} />
        <FixturePageTable fixture={f} />
      </PaxCard>
    </ListPage>
  );

// Page `ViewPlacements` — one component per state; ../routes.tsx says which one each route renders.
import { ListPage } from '@/components/templates/ListPage';
import { FixtureTable } from '@crm/shared/table/TablePage';
import type { ResourceKey } from '@crm/data';

/** `#all-placements` — `pgAllPlacements` (View Placements). */
export const Default = () => <ListPage route="all-placements"><FixtureTable fixture={'all-placements' satisfies ResourceKey} add="Add Placement" exportBtn /></ListPage>;
/** `#host-companies` — the Host Companies sub page of the same function. */
export const HostCompanies = () => <ListPage route="host-companies"><FixtureTable fixture={'host-companies' satisfies ResourceKey} add="Add Host Company" /></ListPage>;

// Page `CeAllParticipants` — one component per state; ../routes.ts says which one each route renders.
import { ProgramTablePage } from '@crm/shared/table/ProgramTablePage';
import { CONTROLS } from '@crm/shared/table/controls';

/** `all-participants` — `pgCeAll`: every participant of the 10 programs (300 rows each); program switcher, search (name, code, email), paging. No stat cards. */
export const Default = () => (
  <ProgramTablePage controls={CONTROLS['all-participants']} route="all-participants" resource="ce-all-participants" countKey="ceAll" list searchPhone={false} />
);

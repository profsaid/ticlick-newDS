// Page `SaApplications` — one component per state; ../routes.ts says which one each route renders.
import { ProgramTablePage } from '@crm/shared/table/ProgramTablePage';
import { SA_CONTROLS } from '@crm/shared/table/controls';

/** `#sa/applications` — `pgSaApps`: every student of the 8 programs (300 each, 2,400 in All programs); program switcher, status tabs with counts (Pending review = oldest first), search (name, code, email), paging, 4 stat cards with the status-bar toggle. */
export const Default = () => (
  <ProgramTablePage scope="sa" controls={SA_CONTROLS['applications']} route="sa/applications" resource="sa-applications" countKey="saApps" list saStatus searchPhone={false} />
);

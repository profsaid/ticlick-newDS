// Page `CeApplications` — one component per state; ../routes.ts says which one each route renders.
import { ProgramTablePage } from '@crm/shared/table/ProgramTablePage';

/** `applications` — `pgCeApps`: every participant of the 10 programs (300 rows each); program switcher, search (name, code, email), paging. The stat cards (In progress, Under review, Pending approval, Approved) count the chosen program and show with the status-bar toggle. */
export const Default = () => (
  <ProgramTablePage route="applications" resource="ce-applications" countKey="ceApps" list searchPhone={false} statusLabel="Applications Status" statCards={[['In progress', 'In progress'], ['Under review', 'Under Review'], ['Pending approval', 'Pending approval'], ['Approved', 'Approve']]} />
);

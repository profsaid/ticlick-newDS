// Page `CeApplications` — one component per state; ../routes.ts says which one each route renders.
import { ProgramTablePage } from '@crm/shared/table/ProgramTablePage';
import { CONTROLS } from '@crm/shared/table/controls';

/** `applications` — `pgCeApps`: every participant of the 10 programs (300 rows each); program switcher, search (name, code, email), paging. The stat cards (In progress, Under review, Approved by partner, Approved — 13 Dec) count the chosen program and show with the status-bar toggle. */
export const Default = () => (
  <ProgramTablePage controls={CONTROLS['applications']} route="applications" resource="ce-applications" countKey="ceApps" list searchPhone={false} statusLabel="Applications Status" statCards={[['In progress', 'In progress'], ['Under review', 'Under review'], ['Approved by partner', 'Approved by partner'], ['Approved', 'Approved']]} />
);

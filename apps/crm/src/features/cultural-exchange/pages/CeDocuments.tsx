// Page `CeDocuments` — one component per state; ../routes.ts says which one each route renders.
import { ProgramTablePage } from '@crm/shared/table/ProgramTablePage';

/** `#documents` — `pgCeDocs`: document status icons per participant; every participant of the chosen program (the program switcher in the status bar). */
export const Default = () => <ProgramTablePage route="documents" resource="ce-documents" countKey="ceDocs" />;

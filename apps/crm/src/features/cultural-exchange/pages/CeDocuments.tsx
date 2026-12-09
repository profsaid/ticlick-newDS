// Page `CeDocuments` — one component per state; ../routes.ts says which one each route renders.
import { ProgramTablePage } from '@crm/shared/table/ProgramTablePage';
import { CONTROLS } from '@crm/shared/table/controls';

/** `#documents` — `pgCeDocs`: document status icons per participant; every participant of the chosen program (the program switcher in the status bar). */
export const Default = () => <ProgramTablePage controls={CONTROLS['documents']} route="documents" resource="ce-documents" countKey="ceDocs" />;

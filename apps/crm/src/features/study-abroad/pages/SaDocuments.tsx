// Page `SaDocuments` — one component per state; ../routes.ts says which one each route renders.
import { ProgramTablePage } from '@crm/shared/table/ProgramTablePage';
import { SA_CONTROLS } from '@crm/shared/table/controls';

/** `#sa/documents` — `pgSaDocs`: every student of the 8 programs (300 each, 2,400 in All programs); program switcher, search (name, code, email), paging. The document-totals cards count the required documents of the chosen program. */
export const Default = () => (
  <ProgramTablePage scope="sa" controls={SA_CONTROLS['documents']} route="sa/documents" resource="sa-documents" countKey="saDocs" docStats legend showAdd={false} searchPhone={false} />
);

// Page `CreateDocuments` — one component per state; ../routes.ts says which one each route renders.
import { DocsBuilderPane } from '@crm/shared/wizard/DocsBuilderPane';
import { ExchangeWizardPage } from '@crm/shared/wizard/WizardShells';

/** `#create/documents` — step 4: required documents. */
export const Default = () => (
  <ExchangeWizardPage step={3}>{(ui) => <DocsBuilderPane ctx="wiz" ui={ui} />}</ExchangeWizardPage>
);

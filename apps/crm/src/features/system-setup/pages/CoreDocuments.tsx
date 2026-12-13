// Page `CoreDocuments` — one component per state; ../routes.ts says which one each route renders.
import { DocsBuilderPane } from '@crm/shared/wizard/DocsBuilderPane';
import { CoreWizardPage } from '@crm/shared/wizard/WizardShells';

/** `#core/documents` — step 3 of the Exchange core application: no documents yet, Publish. */
export const Default = () => (
  <CoreWizardPage step={2}>{(ui) => <DocsBuilderPane ctx="core" ui={ui} />}</CoreWizardPage>
);

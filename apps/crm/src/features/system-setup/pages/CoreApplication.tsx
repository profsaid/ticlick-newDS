// Page `CoreApplication` — one component per state; ../routes.ts says which one each route renders.
import { AppBuilderPane } from '@crm/shared/wizard/AppBuilderPane';
import { CoreWizardPage } from '@crm/shared/wizard/WizardShells';

/** `#core/application` — step 2 of the Exchange core application: no sections yet. */
export const Default = () => (
  <CoreWizardPage step={1}>{(ui) => <AppBuilderPane ctx="core" ui={ui} />}</CoreWizardPage>
);

// Page `CreateApplication` — one component per state; ../routes.ts says which one each route renders.
import { AppBuilderPane } from '@crm/shared/wizard/AppBuilderPane';
import { ExchangeWizardPage } from '@crm/shared/wizard/WizardShells';

/** `#create/application` — step 3: application sections and questions. */
export const Default = () => (
  <ExchangeWizardPage step={2}>{(ui) => <AppBuilderPane ctx="wiz" ui={ui} />}</ExchangeWizardPage>
);

// Page `CreateDocuments` — one component per state; ../routes.tsx says which one each route renders.
import { WizardPage } from '@/components/templates/WizardPage';
import { WizardStepper, WizardPrevious, WizardNext } from '@/components/organisms/WizardFrame';
import { DocumentsBuilder } from '@/components/organisms/DocumentsBuilder';
import { DOCS } from '@crm/shared/wizard-samples';
import { SUBS } from '@crm/shared/wizard-samples';

/** `#create/documents` — step 4: required documents. */
export const Default = () => (
    <WizardPage route="create/documents" wizard={{ title: 'New Exchange Program', onBack: () => undefined, steps: <WizardStepper steps={['Program Info', 'Stages', 'Application', 'Documents']} current={3} done={[]} subtitles={SUBS} />, footer: <><WizardPrevious /><WizardNext nextLabel="Publish" last /></> }}>
      <DocumentsBuilder documents={DOCS} selected={1} />
    </WizardPage>
  );

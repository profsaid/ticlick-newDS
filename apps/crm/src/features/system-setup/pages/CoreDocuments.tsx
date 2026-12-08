// Page `CoreDocuments` — one component per state; ../routes.tsx says which one each route renders.
import { WizardPage } from '@/components/templates/WizardPage';
import { WizardStepper, WizardPrevious, WizardNext } from '@/components/organisms/WizardFrame';
import { DocumentsBuilder } from '@/components/organisms/DocumentsBuilder';
import { SUBS } from '@crm/shared/wizard-samples';

/** `#core/documents` — step 3 of the Exchange core application: no documents yet, Publish. */
export const Default = () => (
    <WizardPage route="core/documents" wizard={{ title: 'Exchange Core Application', onBack: () => undefined, steps: <WizardStepper steps={['Program Creation', 'Application', 'Documents']} current={2} done={[0, 1]} subtitles={['Learn how it works', SUBS[2], SUBS[3]]} />, footer: <><WizardPrevious /><WizardNext nextLabel="Publish" last /></> }}>
      <DocumentsBuilder documents={[]} selected={-1} />
    </WizardPage>
  );

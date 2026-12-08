// Page `CreateApplication` — one component per state; ../routes.tsx says which one each route renders.
import { WizardPage } from '@/components/templates/WizardPage';
import { WizardStepper, WizardPrevious, WizardNext } from '@/components/organisms/WizardFrame';
import { ApplicationBuilder } from '@/components/organisms/ApplicationBuilder';
import { SECTIONS } from '@crm/shared/wizard-samples';
import { SUBS } from '@crm/shared/wizard-samples';

/** `#create/application` — step 3: application sections and questions. */
export const Default = () => (
    <WizardPage route="create/application" wizard={{ title: 'New Exchange Program', onBack: () => undefined, steps: <WizardStepper steps={['Program Info', 'Stages', 'Application', 'Documents']} current={2} done={[]} subtitles={SUBS} />, footer: <><WizardPrevious /><WizardNext /></> }}>
      <ApplicationBuilder context="program" sections={SECTIONS} sectionIdx={0} />
    </WizardPage>
  );

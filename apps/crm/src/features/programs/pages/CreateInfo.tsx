// Page `CreateInfo` — one component per state; ../routes.tsx says which one each route renders.
import { WizardPage } from '@/components/templates/WizardPage';
import { WizardStepper, WizardPrevious, WizardNext } from '@/components/organisms/WizardFrame';
import { ProgramInfoForm } from '@/components/organisms/ProgramInfoForm';
import { EMPTY_INFO } from '@crm/shared/wizard-samples';
import { SUBS } from '@crm/shared/wizard-samples';

/** `#create/info` — step 1 of the new Exchange program wizard (empty form). */
export const Default = () => (
    <WizardPage route="create/info" wizard={{ title: 'New Exchange Program', onBack: () => undefined, steps: <WizardStepper steps={['Program Info', 'Stages', 'Application', 'Documents']} current={0} done={[]} subtitles={SUBS} />, footer: <><WizardPrevious label="Cancel" /><WizardNext /></> }}>
      <ProgramInfoForm module="exchange" value={EMPTY_INFO} />
    </WizardPage>
  );

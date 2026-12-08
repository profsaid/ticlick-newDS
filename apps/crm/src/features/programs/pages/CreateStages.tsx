// Page `CreateStages` — one component per state; ../routes.tsx says which one each route renders.
import { WizardPage } from '@/components/templates/WizardPage';
import { WizardStepper, WizardPrevious, WizardNext } from '@/components/organisms/WizardFrame';
import { StagesBuilder } from '@/components/organisms/StagesBuilder';
import { STAGES, RULES } from '@crm/shared/wizard-samples';
import { SUBS } from '@crm/shared/wizard-samples';

/** `#create/stages` — step 2: stages and rules. */
export const Default = () => (
    <WizardPage route="create/stages" wizard={{ title: 'New Exchange Program', onBack: () => undefined, steps: <WizardStepper steps={['Program Info', 'Stages', 'Application', 'Documents']} current={1} done={[]} subtitles={SUBS} />, footer: <><WizardPrevious /><WizardNext /></> }}>
      <StagesBuilder stages={STAGES} stageIdx={0} rules={RULES} />
    </WizardPage>
  );

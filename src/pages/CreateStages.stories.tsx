import type { Meta, StoryObj } from '@storybook/react';
import { WizardPage } from '@/components/templates/WizardPage';
import { WizardStepper, WizardPrevious, WizardNext } from '@/components/organisms/WizardFrame';
import { StagesBuilder } from '@/components/organisms/StagesBuilder';
import { STAGES, RULES } from './fixtures/wizard';
import { SUBS } from './fixtures/wizard';

export default { title: 'Pages/Programs/New Program - Stages', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;

/** `#create/stages` — step 2: stages and rules. */
export const Default: Story = {
  render: () => (
    <WizardPage route="create/stages" wizard={{ title: 'New Exchange Program', onBack: () => undefined, steps: <WizardStepper steps={['Program Info', 'Stages', 'Application', 'Documents']} current={1} done={[]} subtitles={SUBS} />, footer: <><WizardPrevious /><WizardNext /></> }}>
      <StagesBuilder stages={STAGES} stageIdx={0} rules={RULES} />
    </WizardPage>
  ),
};

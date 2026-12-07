import type { Meta, StoryObj } from '@storybook/react';
import { WizardPage } from '@/components/templates/WizardPage';
import { WizardStepper, WizardPrevious, WizardNext } from '@/components/organisms/WizardFrame';
import { ProgramInfoForm } from '@/components/organisms/ProgramInfoForm';
import { EMPTY_INFO } from './fixtures/wizard';
import { SUBS } from './fixtures/wizard';

export default { title: 'Pages/Programs/New Program - Info', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;

/** `#create/info` — step 1 of the new Exchange program wizard (empty form). */
export const Default: Story = {
  render: () => (
    <WizardPage route="create/info" wizard={{ title: 'New Exchange Program', onBack: () => undefined, steps: <WizardStepper steps={['Program Info', 'Stages', 'Application', 'Documents']} current={0} done={[]} subtitles={SUBS} />, footer: <><WizardPrevious label="Cancel" /><WizardNext /></> }}>
      <ProgramInfoForm module="exchange" value={EMPTY_INFO} />
    </WizardPage>
  ),
};

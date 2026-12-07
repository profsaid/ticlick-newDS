import type { Meta, StoryObj } from '@storybook/react';
import { WizardPage } from '@/components/templates/WizardPage';
import { WizardStepper, WizardPrevious, WizardNext } from '@/components/organisms/WizardFrame';
import { ApplicationBuilder } from '@/components/organisms/ApplicationBuilder';
import { SECTIONS } from './fixtures/wizard';
import { SUBS } from './fixtures/wizard';

export default { title: 'Pages/Programs/New Program - Application', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;

/** `#create/application` — step 3: application sections and questions. */
export const Default: Story = {
  render: () => (
    <WizardPage route="create/application" wizard={{ title: 'New Exchange Program', onBack: () => undefined, steps: <WizardStepper steps={['Program Info', 'Stages', 'Application', 'Documents']} current={2} done={[]} subtitles={SUBS} />, footer: <><WizardPrevious /><WizardNext /></> }}>
      <ApplicationBuilder context="program" sections={SECTIONS} sectionIdx={0} />
    </WizardPage>
  ),
};

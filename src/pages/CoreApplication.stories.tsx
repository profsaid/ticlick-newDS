import type { Meta, StoryObj } from '@storybook/react';
import { WizardPage } from '@/components/templates/WizardPage';
import { WizardStepper, WizardPrevious, WizardNext } from '@/components/organisms/WizardFrame';
import { ApplicationBuilder } from '@/components/organisms/ApplicationBuilder';
import { SUBS } from './fixtures/wizard';

export default { title: 'Pages/System Setup/Core Application - Application', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;

/** `#core/application` — step 2 of the Exchange core application: no sections yet. */
export const Default: Story = {
  render: () => (
    <WizardPage route="core/application" wizard={{ title: 'Exchange Core Application', onBack: () => undefined, steps: <WizardStepper steps={['Program Creation', 'Application', 'Documents']} current={1} done={[0]} subtitles={['Learn how it works', SUBS[2], SUBS[3]]} />, footer: <><WizardPrevious /><WizardNext /></> }}>
      <ApplicationBuilder context="core" showCoreBanner sections={[]} sectionIdx={0} />
    </WizardPage>
  ),
};

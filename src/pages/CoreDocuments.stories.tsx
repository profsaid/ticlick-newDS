import type { Meta, StoryObj } from '@storybook/react';
import { WizardPage } from '@/components/templates/WizardPage';
import { WizardStepper, WizardPrevious, WizardNext } from '@/components/organisms/WizardFrame';
import { DocumentsBuilder } from '@/components/organisms/DocumentsBuilder';
import { SUBS } from './fixtures/wizard';

export default { title: 'Pages/System Setup/Core Application - Documents', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;

/** `#core/documents` — step 3 of the Exchange core application: no documents yet, Publish. */
export const Default: Story = {
  render: () => (
    <WizardPage route="core/documents" wizard={{ title: 'Exchange Core Application', onBack: () => undefined, steps: <WizardStepper steps={['Program Creation', 'Application', 'Documents']} current={2} done={[0, 1]} subtitles={['Learn how it works', SUBS[2], SUBS[3]]} />, footer: <><WizardPrevious /><WizardNext nextLabel="Publish" last /></> }}>
      <DocumentsBuilder documents={[]} selected={-1} />
    </WizardPage>
  ),
};

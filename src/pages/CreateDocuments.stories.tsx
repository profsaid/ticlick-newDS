import type { Meta, StoryObj } from '@storybook/react';
import { WizardPage } from '@/components/templates/WizardPage';
import { WizardStepper, WizardPrevious, WizardNext } from '@/components/organisms/WizardFrame';
import { DocumentsBuilder } from '@/components/organisms/DocumentsBuilder';
import { DOCS } from './fixtures/wizard';
import { SUBS } from './fixtures/wizard';

export default { title: 'Pages/Programs/New Program - Documents', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;

/** `#create/documents` — step 4: required documents. */
export const Default: Story = {
  render: () => (
    <WizardPage route="create/documents" wizard={{ title: 'New Exchange Program', onBack: () => undefined, steps: <WizardStepper steps={['Program Info', 'Stages', 'Application', 'Documents']} current={3} done={[]} subtitles={SUBS} />, footer: <><WizardPrevious /><WizardNext nextLabel="Publish" last /></> }}>
      <DocumentsBuilder documents={DOCS} selected={1} />
    </WizardPage>
  ),
};

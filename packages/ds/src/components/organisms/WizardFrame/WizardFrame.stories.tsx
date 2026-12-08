import type { Meta, StoryObj } from '@storybook/react';
import { CoreModuleTabs, WizardFrame, WizardNext, WizardPrevious, WizardStepper } from './WizardFrame';

const SUBS = ['Set up the basics', 'Build the program journey', 'Set the application questions', 'Choose required documents'];
const Body = () => <div className="p-6 text-sm text-grey-600">Step content</div>;

const meta = {
  title: 'Organisms/WizardFrame',
  component: WizardFrame,
  parameters: { layout: 'padded' },
  decorators: [(S) => <div style={{ width: 1248, height: 902 }}><S /></div>],
  args: { title: 'New Exchange Program', onBack: () => undefined, children: <Body /> },
} satisfies Meta<typeof WizardFrame>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Four steps (Exchange program), step 2 current, step 1 done. */
export const FourSteps: Story = {
  args: {
    steps: <WizardStepper steps={['Program Info', 'Stages', 'Application', 'Documents']} current={1} done={[0]} subtitles={SUBS} />,
    footer: <><WizardPrevious /><WizardNext /></>,
  },
};
/** Five steps (Study Abroad program, Schools step added; its subtitle is not provided, so the fallback shows). */
export const FiveSteps: Story = {
  args: {
    title: 'New Study Abroad Program',
    steps: <WizardStepper steps={['Program Info', 'Schools', 'Stages', 'Application', 'Documents']} current={0} subtitles={[SUBS[0], null, SUBS[1], SUBS[2], SUBS[3]]} />,
    footer: <><WizardPrevious label="Cancel" /><WizardNext /></>,
  },
};
/** Three steps (Core Application), last step with "Publish". */
export const ThreeSteps: Story = {
  args: {
    title: 'Exchange Core Application',
    steps: <WizardStepper steps={['Program Creation', 'Application', 'Documents']} current={2} done={[0, 1]} subtitles={['Learn how it works', SUBS[2], SUBS[3]]} />,
    footer: <><WizardPrevious /><WizardNext nextLabel="Publish" last /></>,
  },
};
/** Footer with the primary button disabled. */
export const NextDisabled: Story = {
  args: { steps: <WizardStepper steps={['Program Info', 'Stages', 'Application', 'Documents']} current={2} done={[0, 1]} subtitles={SUBS} />, footer: <><WizardPrevious /><WizardNext disabled /></> },
};
/** Core Application creation page: module tabs under the title, no steps and no footer. */
export const WithCoreTabs: Story = { args: { title: 'Core Application', onBack: undefined, coreTabs: <CoreModuleTabs module="ex" /> } };

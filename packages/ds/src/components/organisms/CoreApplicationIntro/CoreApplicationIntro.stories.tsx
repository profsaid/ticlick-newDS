import type { Meta, StoryObj } from '@storybook/react';
import { CoreApplicationIntro } from './CoreApplicationIntro';

const meta = {
  title: 'Organisms/CoreApplicationIntro',
  component: CoreApplicationIntro,
  parameters: { layout: 'padded' },
  decorators: [(S) => <div style={{ width: 1248, height: 939 }}><S /></div>],
  args: { height: 939 },
  argTypes: { created: { control: 'boolean' }, module: { control: 'inline-radio', options: ['ex', 'sa'] }, onStart: { action: 'start' }, onEditDocuments: { action: 'edit documents' }, onSample: { action: 'sample' }, onModule: { action: 'module' } },
} satisfies Meta<typeof CoreApplicationIntro>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Explainer and the "No core application yet" card. */
export const NotCreated: Story = {};
/** Published: counts and edit buttons. */
export const Created: Story = { args: { created: true, stats: { sections: 4, questions: 2, documents: 3 } } };
/** Study Abroad tab selected, not in the plan (lock). */
export const StudyAbroadTab: Story = { args: { module: 'sa', saLocked: true } };

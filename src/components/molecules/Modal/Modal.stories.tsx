import type { Meta, StoryObj } from '@storybook/react';
import { Modal } from './Modal';

const meta = {
  title: 'Molecules/Modal',
  component: Modal,
  args: {
    title: 'Meeting Notes',
    inline: true,
    open: true,
    actions: [{ label: 'Cancel' }, { label: 'Save', variant: 'primary' }],
    children: 'Write what was agreed in the meeting.',
  },
  argTypes: {
    title: { control: 'text' },
    wide: { control: 'boolean' },
    open: { control: 'boolean' },
    inline: { control: 'boolean', description: 'Stories draw the backdrop as a block; the prototype covers the window (`position:fixed`).' },
    inlineHeight: { control: { type: 'number', min: 240, max: 900 } },
    focusIndex: { control: 'number' },
    actions: { control: 'object' },
    onClose: { control: false },
  },
} satisfies Meta<typeof Modal>;
export default meta;
type Story = StoryObj<typeof meta>;

/** 440 px. */
export const Default: Story = {};
/** `wide`: 520 px. */
export const Wide: Story = { args: { wide: true, title: 'Add document' } };
export const OneAction: Story = { args: { title: 'Link copied', actions: [{ label: 'Done', variant: 'primary' }], children: 'The link is on your clipboard.' } };
export const TwoActions: Story = {};
export const ThreeActions: Story = {
  args: {
    title: 'This answer has follow-up questions',
    wide: true,
    actions: [{ label: 'Cancel' }, { label: 'Keep as regular questions' }, { label: 'Delete follow-ups', variant: 'danger' }],
    children: '"Answer 1" shows 2 follow-up questions. What should happen to them?',
  },
};

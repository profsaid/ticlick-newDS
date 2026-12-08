import type { Meta, StoryObj } from '@storybook/react';
import { ConfirmDialog } from './ConfirmDialog';

const meta = {
  title: 'Molecules/ConfirmDialog',
  component: ConfirmDialog,
  args: { inline: true, open: true, title: 'Unlock the visa stage?', confirmLabel: 'Unlock Stage', children: 'The student will be able to see and submit the visa stage.' },
  argTypes: {
    title: { control: 'text' },
    confirmLabel: { control: 'text' },
    cancelLabel: { control: 'text' },
    destructive: { control: 'boolean' },
    open: { control: 'boolean' },
    inline: { control: 'boolean' },
    inlineHeight: { control: { type: 'number', min: 240, max: 900 } },
    onConfirm: { control: false },
    onCancel: { control: false },
  },
} satisfies Meta<typeof ConfirmDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Neutral: the confirm button is the primary purple. */
export const Neutral: Story = {};
/** Destructive: the confirm button is red. */
export const Destructive: Story = {
  args: {
    destructive: true,
    title: 'Delete this lead?',
    confirmLabel: 'Delete',
    children: <p className="text-sm text-grey-800"><b>Aya Alaa</b> (#L-1042) will be moved to Trash and removed from Leads. You can undo it right after.</p>,
  },
};

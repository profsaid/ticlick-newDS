import type { Meta, StoryObj } from '@storybook/react';
import { BigToast } from './BigToast';

const meta = {
  title: 'Molecules/BigToast',
  component: BigToast,
  args: { message: '3 moved to Interview', variant: 'success', inline: true, open: true, ms: 600000, onUndo: () => undefined },
  argTypes: {
    variant: { control: 'select', options: ['success', 'danger', 'archive'] },
    message: { control: 'text' },
    sub: { control: 'text' },
    undoLabel: { control: 'text' },
    ms: { control: { type: 'number', min: 1000, step: 1000 }, description: 'Timer-bar duration. Stories use a long one so the bar sits at full width.' },
    open: { control: 'boolean' },
    inline: { control: 'boolean' },
    onUndo: { control: false },
    onClose: { control: false },
  },
} satisfies Meta<typeof BigToast>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Success: Story = {};
/** `undoToast` picks this for messages with Trash / deleted / removed. */
export const Danger: Story = { args: { variant: 'danger', message: '1 record moved to Trash' } };
export const Archive: Story = { args: { variant: 'archive', message: '2 leads archived' } };
export const WithSubText: Story = { args: { sub: 'You can undo this for a few seconds.' } };
/** Same toast without the action button. */
export const NoUndo: Story = { args: { onUndo: undefined } };
/** Custom action label (`o.label`). */
export const CustomLabel: Story = { args: { undoLabel: 'View' } };
/** Shrinking timer bar over 6 s. With `onClose` the toast closes itself at the end and hover pauses it. */
export const TimerBar: Story = { args: { ms: 6000 } };
export const Positioned: Story = { args: { inline: false }, parameters: { layout: 'fullscreen' } };

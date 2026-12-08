import type { Meta, StoryObj } from '@storybook/react';
import { SuccessModal } from './SuccessModal';

const meta = {
  title: 'Molecules/SuccessModal',
  component: SuccessModal,
  args: {
    inline: true,
    open: true,
    title: 'Program published',
    children: 'The new exchange program is now live.',
    actions: [{ label: 'Back to Programs', variant: 'primary' }],
  },
  argTypes: {
    title: { control: 'text' },
    still: { control: 'boolean', description: 'No animation. Default follows prefers-reduced-motion.' },
    open: { control: 'boolean' },
    inline: { control: 'boolean' },
    inlineHeight: { control: { type: 'number', min: 240, max: 900 } },
    actions: { control: 'object' },
    onClose: { control: false },
  },
} satisfies Meta<typeof SuccessModal>;
export default meta;
type Story = StoryObj<typeof meta>;

/** The circle pops and the tick draws (0.38 s + 0.32 s). */
export const Animated: Story = {};
/** Reduced motion: the check is drawn at once. */
export const ReducedMotion: Story = { args: { still: true } };
export const TwoActions: Story = {
  args: { title: 'Core application published', children: 'It is now reused across all programs.', actions: [{ label: 'Close' }, { label: 'Done', variant: 'primary' }], still: true },
};

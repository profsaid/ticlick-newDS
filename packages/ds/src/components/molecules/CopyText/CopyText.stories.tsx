import type { Meta, StoryObj } from '@storybook/react';
import { CopyText } from './CopyText';

const meta = {
  title: 'Molecules/CopyText',
  component: CopyText,
  args: { value: 'sara.hassan@mail.com', label: 'Email' },
  argTypes: {
    value: { control: 'text' },
    label: { control: 'text' },
    variant: { control: 'select', options: ['text', 'button'] },
    copied: { control: 'boolean' },
    tipOpen: { control: 'boolean' },
    onCopy: { action: 'copy' },
  },
  decorators: [(S) => <div style={{ width: 240, padding: '40px 0 0' }}><S /></div>],
} satisfies Meta<typeof CopyText>;
export default meta;
type Story = StoryObj<typeof meta>;

/** The value is the button: click copies (the cursor does not change). */
export const Idle: Story = {};
/** Hover or focus shows the "Copy" tooltip. */
export const TooltipCopy: Story = { args: { tipOpen: true } };
/** Just copied: the text turns green for 0.9 s (the host shows "Email copied"). */
export const Copied: Story = { args: { copied: true } };
/** Several values are joined with a space. */
export const ManyValues: Story = { args: { value: ['+20', '1001234567'], label: 'Phone' } };
/** Empty value: a dash, not a button. */
export const Empty: Story = { args: { value: '' } };
/** Small copy icon button beside a value (`cpBtn`). */
export const IconButton: Story = { args: { variant: 'button', label: 'Invoice number', value: 'INV-2026-0042' } };
/** Icon button right after a copy: a green tick for 1.2 s. */
export const IconButtonCopied: Story = { args: { variant: 'button', label: 'Invoice number', value: 'INV-2026-0042', copied: true } };

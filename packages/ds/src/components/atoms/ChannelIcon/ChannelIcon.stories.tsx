import type { Meta, StoryObj } from '@storybook/react';
import { ChannelIcon } from './ChannelIcon';

const meta = {
  title: 'Atoms/Channel Icon',
  component: ChannelIcon,
  args: { channel: 'WhatsApp', variant: 'brand', size: 24 },
  argTypes: {
    channel: { control: 'select', options: ['WhatsApp', 'SMS', 'Email', 'Call', 'Facebook', 'Instagram'] },
    variant: { control: 'inline-radio', options: ['brand', 'glyph'] },
    size: { control: { type: 'number', min: 12, max: 48, step: 2 } },
  },
} satisfies Meta<typeof ChannelIcon>;
export default meta;
type Story = StoryObj<typeof meta>;

export const WhatsApp: Story = {};
export const Facebook: Story = { args: { channel: 'Facebook' } };
export const Instagram: Story = { args: { channel: 'Instagram' } };
export const Email: Story = { args: { channel: 'Email' } };
export const SmsGlyph: Story = { args: { channel: 'SMS', variant: 'glyph', size: 12 }, name: 'SMS (glyph)' };
export const CallGlyph: Story = { args: { channel: 'Call', variant: 'glyph', size: 12 }, name: 'Call (glyph)' };
export const WhatsAppGlyph: Story = { args: { channel: 'WhatsApp', variant: 'glyph', size: 12 }, name: 'WhatsApp (glyph)' };

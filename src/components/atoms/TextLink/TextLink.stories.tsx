import type { Meta, StoryObj } from '@storybook/react';
import { TextLink } from './TextLink';

const meta = {
  title: 'Atoms/Text Link',
  component: TextLink,
  args: { children: 'Open in Applications', tone: 'primary', size: 'sm', medium: true, chevron: true },
  argTypes: {
    tone: { control: 'inline-radio', options: ['primary', 'danger'] },
    size: { control: 'inline-radio', options: ['sm', 'xs'] },
    medium: { control: 'boolean' },
    chevron: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
} satisfies Meta<typeof TextLink>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: 'Default (Open ›)' };
export const ViewAll: Story = { args: { children: 'View all', medium: false, chevron: false }, name: 'View all' };
export const Danger: Story = { args: { children: 'Clear Selection', tone: 'danger', size: 'xs', chevron: false }, name: 'Danger (Clear Selection)' };
export const DangerDisabled: Story = { args: { children: 'Clear Selection', tone: 'danger', size: 'xs', chevron: false, disabled: true }, name: 'Danger · disabled' };

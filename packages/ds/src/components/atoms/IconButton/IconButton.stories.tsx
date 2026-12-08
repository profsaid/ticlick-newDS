import type { Meta, StoryObj } from '@storybook/react';
import { IconButton } from './IconButton';

const meta = {
  title: 'Atoms/Icon Button',
  component: IconButton,
  args: { icon: 'v:edit', 'aria-label': 'Edit', variant: 'bordered', size: '40' },
  argTypes: {
    variant: { control: 'select', options: ['bordered', 'status', 'ghost'] },
    size: { control: 'select', options: ['28', '32', '36', '40', '48'] },
    radius: { control: 'select', options: ['xl', 'lg', 'md'] },
    active: { control: 'boolean' },
    danger: { control: 'boolean' },
    iconSize: { control: { type: 'number', min: 14, max: 28 } },
  },
} satisfies Meta<typeof IconButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Size48: Story = { args: { size: '48', 'aria-label': 'Delete reminder', icon: 'v:trash', iconSize: 18 } };
export const Size40: Story = {};
export const Size36: Story = { args: { size: '36' } };
export const Size32: Story = { args: { size: '32', radius: 'lg' } };
export const Size28: Story = { args: { size: '28', radius: 'md', iconSize: 16 } };
export const StatusBar: Story = { args: { variant: 'status', icon: 'v:search', iconSize: 24, 'aria-label': 'Search' } };
export const Ghost: Story = { args: { variant: 'ghost', icon: 'v:eye', 'aria-label': 'View', iconColor: 'var(--c-grey-800)' } };
export const Open: Story = { args: { active: true, icon: 'v:layers', 'aria-label': 'Board view' } };
export const Danger: Story = { args: { variant: 'ghost', danger: true, icon: 'v:trash', 'aria-label': 'Delete', iconColor: 'var(--c-red-600)' } };

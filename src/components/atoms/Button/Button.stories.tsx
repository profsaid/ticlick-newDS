import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';

const meta = {
  title: 'Atoms/Button',
  component: Button,
  args: { children: 'Add Leads', variant: 'primary', size: '40' },
  argTypes: {
    variant: { control: 'select', options: ['primary', 'white', 'orange', 'grey', 'outline', 'success', 'softOrange', 'text', 'danger', 'dangerSoft', 'successSoft'] },
    size: { control: 'select', options: ['32', '36', '40', '44', '48'] },
    iconLeft: { control: 'text' },
    iconRight: { control: 'text' },
    iconSize: { control: { type: 'number', min: 14, max: 24 } },
    loading: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = { args: { iconLeft: 'v:add' } };
export const White: Story = { args: { variant: 'white', children: 'Export selected', iconLeft: 'v:export' } };
export const Orange: Story = { args: { variant: 'orange', size: '44', children: 'Review' } };
export const Grey: Story = { args: { variant: 'grey', size: '44', children: 'Cancel' } };
export const Outline: Story = { args: { variant: 'outline', size: '48', children: 'Learn more' } };
export const Success: Story = { args: { variant: 'success', size: '44', children: 'Approve & next' } };
export const SoftOrange: Story = { args: { variant: 'softOrange', size: '32', children: 'Review' } };
export const Text: Story = { args: { variant: 'text', children: 'Clear Selection' } };
export const Danger: Story = { args: { variant: 'danger', children: 'Delete' } };
export const DangerSoft: Story = { args: { variant: 'dangerSoft', size: '36', children: 'Reject' } };
export const SuccessSoft: Story = { args: { variant: 'successSoft', size: '36', children: 'Accept' } };
export const Height32: Story = { args: { variant: 'white', size: '32', children: 'Height 32' } };
export const Height36: Story = { args: { variant: 'white', size: '36', children: 'Height 36' } };
export const Height40: Story = { args: { variant: 'white', size: '40', children: 'Height 40' } };
export const Height44: Story = { args: { variant: 'white', size: '44', children: 'Height 44' } };
export const Height48: Story = { args: { variant: 'white', size: '48', children: 'Height 48' } };
export const LeftIcon: Story = { args: { iconLeft: 'v:add' } };
export const RightIcon: Story = { args: { variant: 'white', iconRight: 'v:chevD', iconSize: 16, children: 'Group by' } };
export const Disabled: Story = { args: { disabled: true, children: 'Save' } };
export const Loading: Story = { args: { size: '48', loading: true, children: 'Enrolling…' } };

import type { Meta, StoryObj } from '@storybook/react';
import { Switch } from './Switch';

const meta = {
  title: 'Atoms/Switch',
  component: Switch,
  args: { variant: 'toggle', 'aria-label': 'Required' },
  argTypes: { variant: { control: 'select', options: ['toggle', 'sound'] }, checked: { control: 'boolean' } },
  decorators: [(S) => <div className="inline-flex"><S /></div>],
} satisfies Meta<typeof Switch>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Off: Story = { args: { checked: false } };
export const On: Story = { args: { checked: true } };
export const WithLabel: Story = { args: { label: 'All year round', 'aria-label': undefined, checked: false } };
export const WithLabelOn: Story = { args: { label: 'All year round', 'aria-label': undefined, checked: true } };
export const SoundOff: Story = { args: { variant: 'sound', checked: false } };
export const SoundOn: Story = { args: { variant: 'sound', checked: true } };

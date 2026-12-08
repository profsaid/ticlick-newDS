import type { Meta, StoryObj } from '@storybook/react';
import { CountBadge } from './CountBadge';

const meta = {
  title: 'Atoms/Count Badge',
  component: CountBadge,
  args: { variant: 'tab', count: 24 },
  argTypes: { variant: { control: 'inline-radio', options: ['tab', 'filter'] }, count: { control: 'number' } },
} satisfies Meta<typeof CountBadge>;
export default meta;
type Story = StoryObj<typeof meta>;

export const TabCount: Story = {
  render: (a) => <button className="text-sm font-medium text-grey-1000">Leads<CountBadge {...a} /></button>,
  name: 'Tab count',
};
export const FilterCount: Story = {
  args: { variant: 'filter', count: 3 },
  render: (a) => <span className="inline-flex items-center gap-2 text-sm font-medium text-grey-900">Filter<CountBadge {...a} /></span>,
  name: 'Filter count',
};
export const Hidden: Story = {
  args: { variant: 'filter', count: 0 },
  render: (a) => <span className="inline-flex items-center gap-2 text-sm font-medium text-grey-900">Filter<CountBadge {...a} /> (no badge when 0)</span>,
};

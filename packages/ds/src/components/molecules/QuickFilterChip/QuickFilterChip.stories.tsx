import type { Meta, StoryObj } from '@storybook/react';
import { QuickFilterChip } from './QuickFilterChip';

const meta = {
  title: 'Molecules/Quick Filter Chip',
  component: QuickFilterChip,
  args: { children: 'Hot leads', on: false },
  argTypes: { on: { control: 'boolean' } },
} satisfies Meta<typeof QuickFilterChip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Off: Story = {};
export const On: Story = { args: { on: true } };
/** How the filter panel lays them out (`flex flex-wrap gap-2`). */
export const Group: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2" style={{ width: 320 }}>
      <QuickFilterChip on>Hot leads</QuickFilterChip>
      <QuickFilterChip>Warm leads</QuickFilterChip>
      <QuickFilterChip>No follow-up</QuickFilterChip>
      <QuickFilterChip>Assigned to me</QuickFilterChip>
    </div>
  ),
};

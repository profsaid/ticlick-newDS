import type { Meta, StoryObj } from '@storybook/react';
import { LabelTag } from '@/components/atoms/Tag';
import { MoreChip } from './MoreChip';

const meta = {
  title: 'Atoms/More Chip',
  component: MoreChip,
  args: { count: 3 },
  argTypes: { count: { control: 'number' }, tip: { control: 'text' } },
} satisfies Meta<typeof MoreChip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const InCell: Story = {
  render: () => (
    <span className="inline-flex items-center gap-1 min-w-0">
      <LabelTag label="Design" tone="pink" /><LabelTag label="VIP" tone="teal" /><MoreChip count={2} />
    </span>
  ),
  name: 'In a cell',
};
export const WithTooltip: Story = { args: { count: 2, tip: 'Urgent, Scholarship' }, name: 'With tooltip list (data-tip)' };

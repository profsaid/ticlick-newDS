import type { Meta, StoryObj } from '@storybook/react';
import { DashedButton } from './DashedButton';

const meta = {
  title: 'Atoms/Dashed Button',
  component: DashedButton,
  args: { children: 'Add option', size: '44' },
  argTypes: { size: { control: 'select', options: ['40', '44', '48'] }, icon: { control: 'text' } },
  decorators: [(S) => <div className="w-[360px]"><S /></div>],
} satisfies Meta<typeof DashedButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Compact: Story = { args: { size: '40', children: 'Link any answers with date', className: 'text-[13px] !font-normal' } };

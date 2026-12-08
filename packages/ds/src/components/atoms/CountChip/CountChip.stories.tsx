import type { Meta, StoryObj } from '@storybook/react';
import { CountChip } from './CountChip';

const meta = {
  title: 'Atoms/Count Chip',
  component: CountChip,
  args: { count: 12, tone: 'secondary' },
  argTypes: { tone: { control: 'inline-radio', options: ['primary', 'secondary'] }, count: { control: 'number' } },
} satisfies Meta<typeof CountChip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Responses: Story = {};
export const Partners: Story = { args: { tone: 'primary', count: 5 } };
export const Zero: Story = { args: { count: 0 } };

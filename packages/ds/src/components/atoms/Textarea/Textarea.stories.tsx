import type { Meta, StoryObj } from '@storybook/react';
import { Textarea } from './Textarea';

const meta = {
  title: 'Atoms/Textarea',
  component: Textarea,
  args: { variant: 'note', 'aria-label': 'Reason for rejection', placeholder: 'Why can’t these dates work?' },
  argTypes: { variant: { control: 'select', options: ['cell', 'note'] }, error: { control: 'boolean' }, disabled: { control: 'boolean' } },
  decorators: [(S) => <div className="w-[360px]"><S /></div>],
} satisfies Meta<typeof Textarea>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Focus: Story = { play: async ({ canvasElement }) => { canvasElement.querySelector('textarea')?.focus(); } };
export const Error: Story = { args: { error: true, rows: 3 } };
export const CellEditor: Story = { args: { variant: 'cell', placeholder: undefined, defaultValue: 'Up on the north Mediterranean coastline is Alexandria…' } };

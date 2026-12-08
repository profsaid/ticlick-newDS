import type { Meta, StoryObj } from '@storybook/react';
import { TaskRow } from './TaskRow';

const meta = {
  title: 'Molecules/TaskRow',
  component: TaskRow,
  decorators: [(S) => <div style={{ width: 640 }}><S /></div>],
  args: { title: 'Send the visa checklist', due: '26 Nov 2026', by: 'Ahmad Al-Mashaikh' },
  argTypes: { done: { control: 'boolean' }, overdue: { control: 'boolean' }, onToggle: { action: 'toggle' }, onDelete: { action: 'delete' } },
} satisfies Meta<typeof TaskRow>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Open task. */
export const Open: Story = {};
/** Open and past due: red Overdue pill. */
export const Overdue: Story = { args: { overdue: true, due: '20 Nov 2026' } };
/** Done: checked, struck through, "Resolved by …". */
export const Done: Story = { args: { title: 'Collect the signed contract', done: true, resolvedAt: '22 Nov' } };

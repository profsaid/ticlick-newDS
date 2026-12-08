import type { Meta, StoryObj } from '@storybook/react';
import { AddRow } from './AddRow';

const meta = {
  title: 'Molecules/AddRow',
  component: AddRow,
  decorators: [(S) => <div style={{ width: 360 }}><S /></div>],
  args: { icon: 'v:ruleF', label: 'Add Rule' },
  argTypes: { disabled: { control: 'boolean' }, onClick: { action: 'click' } },
} satisfies Meta<typeof AddRow>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Icon, label and "+". */
export const Default: Story = {};
/** Not available yet (the Content panel before the first stage exists). */
export const Disabled: Story = { args: { disabled: true, label: 'Add Reminder', icon: 'v:remF' } };

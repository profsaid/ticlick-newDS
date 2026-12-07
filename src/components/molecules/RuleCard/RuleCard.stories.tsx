import type { Meta, StoryObj } from '@storybook/react';
import { RuleCard } from './RuleCard';

const meta = {
  title: 'Molecules/RuleCard',
  component: RuleCard,
  decorators: [(S) => <div style={{ width: 640 }}><S /></div>],
  args: { name: 'First installment', type: 'Payment', cond: '=', amount: '300' },
  argTypes: { type: { control: 'select', options: ['Payment', 'True/False'] }, kind: { control: 'select', options: ['rule', 'reminder'] }, onTypeClick: { action: 'type' }, onCondClick: { action: 'cond' }, onDelete: { action: 'delete' }, onPick: { action: 'pick' }, onAddOpt: { action: 'add option' }, onDelOpt: { action: 'remove option' } },
} satisfies Meta<typeof RuleCard>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Payment rule: condition and amount. */
export const Payment: Story = {};
/** True/False rule: options, the picked one achieves the rule. */
export const TrueFalse: Story = { args: { name: 'Visa Result', type: 'True/False', opts: ['Approved', 'Reject', 'Hold'], pick: 0 } };
/** Reminder (built from the rule card; not designed in Figma). */
export const Reminder: Story = { args: { kind: 'reminder', name: 'Send passport copy', msg: 'Please upload a copy of your passport.' } };

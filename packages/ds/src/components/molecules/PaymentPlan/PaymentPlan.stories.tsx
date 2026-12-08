import type { Meta, StoryObj } from '@storybook/react';
import { PaymentModeSegment, PaymentPlan } from './PaymentPlan';
import type { PlanItem } from './PaymentPlan';

const TWO: PlanItem[] = [
  { id: 'a', name: 'Deposit', val: '1000', due: 'enroll', days: '30' },
  { id: 'b', name: 'Final payment', val: '1000', due: 'days', days: '30' },
];
const THREE: PlanItem[] = [
  { id: 'a', name: 'Deposit', val: '700', due: 'enroll', days: '30' },
  { id: 'b', name: 'Installment 2', val: '700', due: 'date', date: '2027-03-01' },
  { id: 'c', name: 'Final payment', val: '600', due: 'stage', stage: 'Visa' },
];
const meta = {
  title: 'Molecules/PaymentPlan',
  component: PaymentPlan,
  decorators: [(S) => <div style={{ width: 760 }}><S /></div>],
  args: { total: 2000, unit: 'amt', items: TWO },
  argTypes: { unit: { control: 'select', options: ['amt', 'pct'] }, sumError: { control: 'boolean' }, onUnit: { action: 'unit' }, onCount: { action: 'count' }, onEven: { action: 'even' }, onFix: { action: 'fix' }, onAdd: { action: 'add' }, onDelete: { action: 'delete' }, onDueClick: { action: 'due' }, onStageClick: { action: 'stage' } },
} satisfies Meta<typeof PaymentPlan>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Two installments that add up to the amount. */
export const Installments: Story = {};
/** The three kinds of due rule: days, fixed date and before a stage. */
export const DueRules: Story = { args: { items: THREE, total: 2000 } };
/** Values entered as percentages. */
export const Percent: Story = { args: { unit: 'pct', items: [{ id: 'a', name: 'Deposit', val: '50', due: 'enroll' }, { id: 'b', name: 'Final payment', val: '50', due: 'days', days: '30' }] } };
/** Validation: 400 left to assign, sum row red, fix buttons. */
export const SumDoesNotAddUp: Story = { args: { sumError: true, items: [{ id: 'a', name: 'Deposit', val: '1000', due: 'enroll' }, { id: 'b', name: 'Final payment', val: '600', due: 'days', days: '30' }] } };
/** Validation: empty fields flagged red. */
export const FieldErrors: Story = { args: { sumError: true, items: [{ id: 'a', name: '', val: '', due: 'enroll' }, { id: 'b', name: 'Final payment', val: '1000', due: 'stage', stage: '' }], errors: { a: { name: true, val: true }, b: { stage: true } } } };
/** No amount yet: the sum line asks for it. */
export const NoAmount: Story = { args: { total: 0 } };
/** Pay in full / Installments / No payment switch. */
export const ModeSegment: Story = { render: () => <PaymentModeSegment mode="inst" /> };

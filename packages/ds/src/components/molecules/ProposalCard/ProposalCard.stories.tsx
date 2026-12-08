import type { Meta, StoryObj } from '@storybook/react';
import { ProposalCard } from './ProposalCard';

const NOTE = { by: 'Ahmed Mashaikh', text: "Tuition-free and starts in April, so you won't lose a semester. Your IELTS 6.0 is enough." };
const meta = {
  title: 'Molecules/ProposalCard',
  component: ProposalCard,
  decorators: [(S) => <div style={{ width: 760 }}><S /></div>],
  args: { asks: 2, views: 1 },
  argTypes: { answer: { control: 'select', options: [undefined, 'yes', 'no'] }, recommended: { control: 'boolean' }, applied: { control: 'boolean' }, onAnswer: { action: 'answer' }, onAsk: { action: 'ask' }, onView: { action: 'view' }, onApply: { action: 'apply' } },
} satisfies Meta<typeof ProposalCard>;
export default meta;
type Story = StoryObj<typeof meta>;

/** A program in a proposal, no answer yet. */
export const Default: Story = {};
/** The counsellor's recommendation, with a note. */
export const RecommendedWithNote: Story = { args: { recommended: true, note: NOTE } };
/** The student is interested. */
export const Interested: Story = { args: { answer: 'yes' } };
/** The student is not interested. */
export const NotForMe: Story = { args: { answer: 'no' } };
/** Application already created. */
export const Applied: Story = { args: { answer: 'yes', applied: true, asks: undefined, views: undefined } };

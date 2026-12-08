import type { Meta, StoryObj } from '@storybook/react';
import { WithdrawalRequestCard } from './WithdrawalRequestCard';

const meta = {
  title: 'Molecules/WithdrawalRequestCard',
  component: WithdrawalRequestCard,
  args: { at: '21 Nov 2026', why: 'I got a job offer and can’t travel this summer.' },
  argTypes: {
    at: { control: 'text' },
    why: { control: 'text' },
    onAccept: { control: false },
    onReject: { control: false },
  },
  decorators: [(Story) => <div style={{ width: 318, padding: '12px 0' }}><Story /></div>],
} satisfies Meta<typeof WithdrawalRequestCard>;
export default meta;
type Story = StoryObj<typeof meta>;

/** As it sits in the status menu of an Active participant who asked to withdraw. */
export const Default: Story = {};
export const LongReason: Story = { args: { why: 'My family can’t cover the program fees this year, and I would like to join next year instead if a place is still open.' } };

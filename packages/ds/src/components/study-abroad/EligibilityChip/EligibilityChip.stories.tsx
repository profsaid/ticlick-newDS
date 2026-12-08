import type { Meta, StoryObj } from '@storybook/react';
import { EligibilityChip } from './EligibilityChip';

const meta = {
  title: 'Study Abroad/EligibilityChip',
  component: EligibilityChip,
  args: { eligibility: { k: 'meets', label: 'Meets requirements' }, short: false },
  argTypes: { eligibility: { control: 'object' }, short: { control: 'boolean' } },
} satisfies Meta<typeof EligibilityChip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const MeetsRequirements: Story = { name: 'Meets requirements' };
export const Close: Story = { args: { eligibility: { k: 'close', label: 'Close · IELTS 6.0, needs 6.5' } } };
export const DoesNotMeetYet: Story = { name: "Doesn't meet yet", args: { eligibility: { k: 'no', label: "Doesn't meet yet · GPA 2.9, needs 3.2" } } };
export const CheckEligibility: Story = { name: 'Check Eligibility', args: { eligibility: { k: 'check', label: 'Check Eligibility' } } };
export const Short: Story = { args: { eligibility: { k: 'close', label: 'Close · IELTS 6.0, needs 6.5' }, short: true } };

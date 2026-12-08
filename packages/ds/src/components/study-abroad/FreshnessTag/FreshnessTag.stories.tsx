import type { Meta, StoryObj } from '@storybook/react';
import { FreshnessBar, FreshnessTag } from './FreshnessTag';

const meta = {
  title: 'Study Abroad/FreshnessTag',
  component: FreshnessTag,
  args: { date: '2026-10-20' },
} satisfies Meta<typeof FreshnessTag>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Fresh: Story = {};
export const CheckSoon: Story = { name: 'Check soon', args: { date: '2026-06-18' } };
export const Outdated: Story = { args: { date: '2025-12-12' } };
export const CustomLabel: Story = { name: 'Custom label', args: { label: 'Last verified 12 Sep 2026' } };
export const WithVerifiedBy: Story = { name: 'Bar with report link', render: () => <FreshnessBar date="2026-10-20" /> };

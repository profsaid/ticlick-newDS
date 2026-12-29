import type { Meta, StoryObj } from '@storybook/react';
import { VisaStatusCell } from './VisaStatusCell';

const meta: Meta<typeof VisaStatusCell> = { title: 'Molecules/VisaStatusCell', component: VisaStatusCell, args: { name: 'Omar Saleh' } };
export default meta;
type Story = StoryObj<typeof VisaStatusCell>;

export const Locked: Story = { args: { status: 'Not started' } };
export const Unlocked: Story = { args: { status: 'No interview yet', sub: 'Unlocked · 30 Nov 2026' } };
export const Scheduled: Story = { args: { status: 'Interview scheduled', sub: '18 Dec 2026 · 2:30 PM' } };
export const SecondAttempt: Story = { args: { status: 'Waiting for result', sub: 'Attempt 2 · 3 Dec 2026' } };
export const Refused: Story = { args: { status: 'Refused', sub: '30 Nov 2026' } };

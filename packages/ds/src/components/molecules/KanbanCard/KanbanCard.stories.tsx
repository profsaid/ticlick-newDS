import type { Meta, StoryObj } from '@storybook/react';
import { KanbanCard } from './KanbanCard';

const VISA = ['DS-160 submitted', 'Visa appointment', 'Visa result'];
const meta = {
  title: 'Molecules/KanbanCard',
  component: KanbanCard,
  decorators: [(S) => <div style={{ width: 300 }}><S /></div>],
  args: { name: 'Aya Alaa', code: 'P-1001', stage: 'Visa', steps: VISA, done: 1, status: 'Active', partner: 'Travel Gates', assigned: 'Mohamed Saeed', selected: false },
  argTypes: { stage: { control: 'select', options: ['Profile', 'Ticket', 'Interview', 'Visa', 'Travel'] }, ready: { control: 'boolean' }, selected: { control: 'boolean' }, onOpen: { action: 'open' }, onView: { action: 'view' }, onAssign: { action: 'assign' }, onMove: { action: 'move' } },
} satisfies Meta<typeof KanbanCard>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Next step, one of three done. */
export const NextStep: Story = {};
/** All steps of the stage done: "Ready to move" with the green edge. */
export const ReadyToMove: Story = { args: { done: 3 } };
/** Last stage, all steps done: "All steps done". */
export const AllStepsDone: Story = { args: { stage: 'Travel', steps: ['Pre-departure briefing', 'Arrival confirmed'], done: 2 } };
/** Selected (profile preview open). */
export const Selected: Story = { args: { selected: true } };
/** Unassigned, no partner: dashed "+" circle. */
export const Unassigned: Story = { args: { assigned: undefined, partner: undefined, stage: 'Profile', steps: ['Application form', 'Passport copy', 'Photo'], done: 0 } };
/** Withdrawal request waiting (v1.1.0): the orange "Withdrawal requested" pill at the top right. */
export const WithdrawalRequested: Story = { args: { withdrawalRequested: true, stage: 'Interview', steps: ['Interview booked', 'Interview passed'], done: 1 } };
/** Completed participant (not shown on the board; the pill is blue). */
export const Completed: Story = { args: { status: 'Completed', stage: 'Ticket', steps: ['Flight booked', 'Ticket uploaded'], done: 1 } };
/** Exited participant (not shown on the board; the pill is red with the reason). */
export const Exited: Story = { args: { status: 'Exited', exit: { reason: 'withdrawn', sub: 'Stopped responding' }, stage: 'Ticket', steps: ['Flight booked', 'Ticket uploaded'], done: 1 } };

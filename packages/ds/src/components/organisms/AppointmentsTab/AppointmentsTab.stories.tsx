import type { Meta, StoryObj } from '@storybook/react';
import { TooltipProvider } from '@/components/atoms/TooltipProvider';
import { AppointmentsTab } from './AppointmentsTab';
import type { AppointmentItem } from './AppointmentsTab';

const meta: Meta<typeof AppointmentsTab> = {
  title: 'Organisms/AppointmentsTab',
  component: AppointmentsTab,
  parameters: { layout: 'fullscreen' },
  decorators: [(S) => <TooltipProvider><div className="px-6 py-4 prof-body bg-white" style={{ width: 1248 }}><S /></div></TooltipProvider>],
};
export default meta;
type Story = StoryObj<typeof AppointmentsTab>;

const who = { name: 'Saeed Gamal', email: 'Saeed@Microsoft.com' };
const ITEMS: AppointmentItem[] = [
  { id: 'a1', day: '20', month: 'Sept', who, role: 'Restaurant Manager', company: 'Company Name', location: 'meet', locationText: 'Google Meeting', status: 'Pending Schedule', action: 'Join Meeting' },
  { id: 'a2', day: '21', month: 'Sept', who, role: 'Product Design Lead', company: 'Microsoft', location: 'place', locationText: 'Egypt, Cairo', status: 'Confirmed Schedule', action: 'Go Location' },
  { id: 'a3', day: '22', month: 'Sept', who, role: 'Product Design Lead', company: 'Microsoft', location: 'place', locationText: 'Egypt, Cairo', status: 'Done', action: 'Meeting Notes' },
  { id: 'a4', day: '23', month: 'Sept', who, role: 'Product Design Lead', company: 'Microsoft', location: 'place', locationText: 'Egypt, Cairo', status: 'Declined Schedule', action: 'Meeting Notes' },
  { id: 'a5', day: '24', month: 'Sept', who, role: 'Product Design Lead', company: 'Microsoft', location: 'place', locationText: 'Egypt, Cairo', status: 'No Show', action: 'Reschedule' },
  { id: 'a6', day: '24', month: 'Sept', who, role: 'Product Design Lead', company: 'Microsoft', location: 'place', locationText: 'Egypt, Cairo', status: 'No Show', action: 'Reschedule' },
];
/** Upcoming: every appointment status. */
export const Upcoming: Story = { args: { items: ITEMS, total: 6, upcomingCount: 6, pastCount: 4, tab: 'Upcoming' } };
/** Past: nothing to show (the prototype's Past list is empty). */
export const PastEmpty: Story = { args: { items: [], total: 6, upcomingCount: 6, pastCount: 4, tab: 'Past' } };
/** No appointments at all. */
export const Empty: Story = { args: { items: [], total: 0, upcomingCount: 0, pastCount: 0, tab: 'Upcoming' } };

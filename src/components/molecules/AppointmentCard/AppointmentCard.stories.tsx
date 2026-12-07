import type { Meta, StoryObj } from '@storybook/react';
import { AppointmentCard } from './AppointmentCard';

const meta = {
  title: 'Molecules/AppointmentCard',
  component: AppointmentCard,
  decorators: [(S) => <div style={{ width: 960 }}><S /></div>],
  args: { day: '26', month: 'Nov', locationText: 'meet.google.com/abc-defg-hij', location: 'meet', status: 'Pending Schedule', action: 'Join Meeting' },
  argTypes: {
    status: { control: 'select', options: ['Pending Schedule', 'Confirmed Schedule', 'Done', 'Declined Schedule', 'No Show'] },
    action: { control: 'select', options: ['Join Meeting', 'Go Location', 'Meeting Notes', 'Reschedule'] },
    location: { control: 'inline-radio', options: ['meet', 'place'] },
    onAction: { action: 'action' }, onReminder: { action: 'reminder' }, onMore: { action: 'more' },
  },
} satisfies Meta<typeof AppointmentCard>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Upcoming, online: Join Meeting, reminder button. */
export const UpcomingJoinMeeting: Story = {};
/** Upcoming, on site: Go Location. */
export const UpcomingGoLocation: Story = { args: { location: 'place', locationText: 'US Embassy, Cairo', status: 'Confirmed Schedule', action: 'Go Location', role: 'Visa Officer', company: 'US Embassy' } };
/** Past, done: Meeting Notes, no reminder. */
export const PastDone: Story = { args: { status: 'Done', action: 'Meeting Notes', day: '12' } };
/** Declined: red pill with the info icon, Reschedule. */
export const Declined: Story = { args: { status: 'Declined Schedule', action: 'Reschedule' } };
/** No show: grey pill, Reschedule and reminder. */
export const NoShow: Story = { args: { status: 'No Show', action: 'Reschedule', day: '08' } };

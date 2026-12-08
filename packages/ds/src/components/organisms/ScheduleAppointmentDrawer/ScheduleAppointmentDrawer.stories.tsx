import type { Meta, StoryObj } from '@storybook/react';
import { ScheduleAppointmentDrawer } from './ScheduleAppointmentDrawer';
import type { Interviewer } from './ScheduleAppointmentDrawer';

const EXTERNAL: Interviewer[] = [
  { id: 'IX1', name: 'Hannah Weber', email: 'hannah@gateway-exchange.com', title: 'Program Coordinator', company: 'Gateway Exchange' },
  { id: 'IX2', name: 'Daniel Ortiz', email: 'daniel@campusbridge.org', title: 'Recruiter', company: 'CampusBridge' },
];
const MEMBERS: Interviewer[] = [
  { id: 'IM0', name: 'Mohamed Saeed', email: 'mohamed.saeed@ticlick.com', title: 'Design Lead', company: 'Ticlick' },
  { id: 'IM1', name: 'Ahmad Al-Mashaikh', email: 'ahmad.al.mashaikh@ticlick.com', title: 'Product Owner', company: 'Ticlick' },
  { id: 'IM2', name: 'Saad Mohamed', email: 'saad.mohamed@ticlick.com', title: 'Counselor', company: 'Ticlick' },
  { id: 'IM3', name: 'Aya Alaa', email: 'aya.alaa@ticlick.com', title: 'Counselor', company: 'Ticlick' },
  { id: 'IM4', name: 'Ehab Mutaweaa', email: 'ehab.mutaweaa@ticlick.com', title: 'Partner Manager', company: 'Ticlick' },
];
const COUNTRIES = { Egypt: ['Cairo', 'Alexandria', 'Giza'], Germany: ['Berlin', 'Munich', 'Hamburg'], Spain: ['Madrid', 'Barcelona', 'Valencia'], Turkey: ['Istanbul', 'Ankara', 'Izmir'], 'United States': ['New York', 'Chicago', 'Los Angeles'] };

const meta = {
  title: 'Organisms/ScheduleAppointmentDrawer',
  component: ScheduleAppointmentDrawer,
  parameters: { layout: 'fullscreen' },
  args: { external: EXTERNAL, members: MEMBERS, countries: COUNTRIES, motion: 'none', inline: true, inlineHeight: 982 },
  argTypes: {
    title: { control: 'text' },
    submitLabel: { control: 'text' },
    view: { control: 'select', options: ['form', 'choose', 'add'] },
    tab: { control: 'select', options: ['External', 'Member'] },
    query: { control: 'text' },
    values: { control: 'object' },
    errors: { control: 'object' },
    external: { control: 'object' },
    members: { control: 'object' },
    motion: { control: 'select', options: ['auto', 'none'] },
    inline: { control: 'boolean' },
    onSubmit: { control: false },
    onClose: { control: false },
    onAddInterviewer: { control: false },
  },
} satisfies Meta<typeof ScheduleAppointmentDrawer>;
export default meta;
type Story = StoryObj<typeof meta>;

const ONLINE = { type: 'Online' as const, title: 'Screening interview', desc: 'Bring your passport.', date: '2026-12-10', time: '11:30', link: 'https://meet.google.com/abc-defg-hij' };

/** Empty form, Online. */
export const Online: Story = { args: { values: { title: '', date: '2026-12-10', time: '11:30' } } };
/** Online with everything filled and an interviewer chosen. */
export const OnlineFilled: Story = { args: { values: { ...ONLINE, who: EXTERNAL[0] } } };
/** Onsite: country, city and location link instead of the platform and interviewer. */
export const Onsite: Story = { args: { values: { type: 'Onsite', title: 'Visa Appointment', date: '2026-12-10', time: '11:30', country: 'Egypt', city: 'Cairo', loc: 'https://maps.google.com/?q=cairo' } } };
/** Onsite before a country is chosen: the city button says "Choose a country first". */
export const OnsiteEmpty: Story = { args: { values: { type: 'Onsite', title: '', date: '', time: '' } } };
/** Schedule pressed on an empty Online form. */
export const OnlineErrors: Story = { args: { values: { title: '', date: '', time: '' }, errors: { title: 'Enter a title.', date: 'Pick a date.', time: 'Pick a time.', link: 'Add the meeting link.' } } };
/** Schedule pressed on an empty Onsite form. */
export const OnsiteErrors: Story = { args: { values: { type: 'Onsite', title: '', date: '', time: '' }, errors: { title: 'Enter a title.', date: 'Pick a date.', time: 'Pick a time.', country: 'Choose a country.', city: 'Choose a city.', loc: 'Add the location link.' } } };
/** "Choose interviewer" opens in a sub-drawer to the left of the form: External tab. */
export const ChooseExternal: Story = { args: { values: ONLINE, view: 'choose' } };
/** Member tab: the team. */
export const ChooseMember: Story = { args: { values: ONLINE, view: 'choose', tab: 'Member' } };
/** Search by email with no match. */
export const ChooseNoMatch: Story = { args: { values: ONLINE, view: 'choose', query: 'zzz' } };
/** "+ Add interviewer" sub-drawer: name and email are required. */
export const AddInterviewer: Story = { args: { values: ONLINE, view: 'add' } };
/** Add interviewer pressed with empty fields. */
export const AddInterviewerErrors: Story = { args: { values: ONLINE, view: 'add' }, render: (a) => <ScheduleAppointmentDrawer {...a} errors={{ aname: 'Enter a name.', aemail: 'Enter a valid email.' }} /> };
/** Reschedule a screening interview (same drawer, other title and button). */
export const RescheduleScreening: Story = { args: { title: 'Reschedule screening interview', submitLabel: 'Save changes', values: { ...ONLINE, who: EXTERNAL[1] } } };
/** Lead profile: "Add Appointment". */
export const AddAppointment: Story = { args: { title: 'Add Appointment', submitLabel: 'Add', values: { title: 'Appointment', date: '2026-12-10', time: '11:30' } } };
/** Lead profile: "Reschedule appointment" of an onsite visa appointment. */
export const RescheduleAppointment: Story = { args: { title: 'Reschedule appointment', submitLabel: 'Save', values: { type: 'Onsite', title: 'Visa Appointment', date: '2026-12-10', time: '11:30', country: 'Egypt', city: 'Cairo', loc: 'https://maps.google.com/?q=cairo' } } };
/** The real slide-in motion, with the sub-drawer swap. */
export const OpenMotion: Story = { args: { motion: 'auto', values: ONLINE, view: 'choose' } };

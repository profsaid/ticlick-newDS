import type { Meta, StoryObj } from '@storybook/react';
import { ScreeningInterviewCard } from './ScreeningInterviewCard';
import type { InterviewNote, ScreeningInterview } from './ScreeningInterviewCard';

const ONLINE: ScreeningInterview = { type: 'Online', title: 'Screening interview', time: '11:30', tz: 'Africa/Cairo (GMT+2)', platform: 'Google Meet', link: 'https://meet.google.com/abc-defg-hij', who: 'Ahmad Al-Mashaikh' };
const ONSITE: ScreeningInterview = { type: 'Onsite', title: 'Screening interview', time: '15:30', tz: 'Africa/Cairo (GMT+2)', country: 'Egypt', city: 'Cairo', loc: 'https://maps.google.com/?q=Levntura+Cairo' };
const NOTES: InterviewNote[] = [
  { by: 'Ahmad Al-Mashaikh', t: 'Good English, asked about housing and visa timing.', at: '27 Nov 2026' },
  { by: 'Elif Campus German', role: 'partner', t: 'Can start in June. Needs a call with the parents.', at: '26 Nov 2026' },
  { by: 'Aya Alaa', t: 'Sent the reminder.', at: '25 Nov 2026' },
];

const meta = {
  title: 'Molecules/ScreeningInterviewCard',
  component: ScreeningInterviewCard,
  args: { date: '2026-11-28', interview: ONLINE, notes: [] },
  argTypes: { date: { control: 'text' }, interview: { control: 'object' }, notes: { control: 'object' }, onSchedule: { control: false }, onNotes: { control: false } },
  // inside a side-profile card (480 px panel, 16 px padding)
  decorators: [(S) => <div className="card !rounded-xl p-4" style={{ width: 448 }}><S /></div>],
} satisfies Meta<typeof ScreeningInterviewCard>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Nothing scheduled: hint and "+ Schedule interview". */
export const Empty: Story = { args: { date: '', interview: undefined } };
/** Online interview (platform in the type pill, meeting link, interviewer). */
export const Online: Story = {};
/** Onsite interview (place, map link). */
export const Onsite: Story = { args: { interview: ONSITE } };
/** A custom title shows above the rows. */
export const CustomTitle: Story = { args: { interview: { ...ONLINE, title: 'Final screening' } } };
/** One note and "All notes". */
export const WithOneNote: Story = { args: { notes: NOTES.slice(0, 1) } };
/** Several notes: the first two show, partner notes carry the Partner badge. */
export const WithNotes: Story = { args: { notes: NOTES } };

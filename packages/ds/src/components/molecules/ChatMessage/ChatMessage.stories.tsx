import type { Meta, StoryObj } from '@storybook/react';
import { ChatDay, ChatMessage } from './ChatMessage';

const meta = {
  title: 'Molecules/ChatMessage',
  component: ChatMessage,
  // The messages sit in a column of the 540 px chat panel (16 px padding).
  decorators: [(S) => <div style={{ width: 508, display: 'flex', flexDirection: 'column', gap: 16 }}><S /></div>],
  args: { who: 'in', name: 'Aya Alaa', at: '12:30 AM', text: 'Hi, I saw your post about the summer programs. What are the dates and the total cost?' },
  argTypes: { who: { control: 'select', options: ['in', 'out', 'cm', 'sum'] }, status: { control: 'select', options: [undefined, 'sent', 'delivered', 'seen'] }, channel: { control: 'select', options: ['WhatsApp', 'Facebook', 'Instagram', 'Email'] }, ai: { control: 'boolean' }, playing: { control: 'boolean' } },
} satisfies Meta<typeof ChatMessage>;
export default meta;
type Story = StoryObj<typeof meta>;

/** From the student: grey bubble, avatar, name and time. */
export const Incoming: Story = {};
/** Sent by the team, seen by the student. */
export const OutgoingSeen: Story = { args: { who: 'out', name: 'Saeed Gamal', at: '12:34 AM', status: 'seen', text: 'Hi Aya! Happy to help. The next intake starts in June. Could you share your email and your university year so I can send the full details?' } };
/** Sent, not yet delivered: one tick. */
export const OutgoingSent: Story = { args: { who: 'out', name: 'Saeed Gamal', at: '12:34 AM', status: 'sent', text: 'Thanks, I will send it now.' } };
/** Delivered: two grey ticks. */
export const OutgoingDelivered: Story = { args: { who: 'out', name: 'Saeed Gamal', at: '12:34 AM', status: 'delivered', text: 'Thanks, I will send it now.' } };
/** Internal comment: the student never sees it. */
export const Comment: Story = { args: { who: 'cm', name: 'Saeed Gamal', at: '10:05 AM', text: 'I need to call him today, he asked for a call after 6 PM.' } };
/** Conversation summary. */
export const Summary: Story = { args: { who: 'sum', name: 'Saeed Gamal', at: '10:10 AM', text: 'Aya asked about the summer program dates and the total cost. A call is planned today after 6 PM.' } };
/** Sent from a template: green tag with the template name. */
export const Template: Story = { args: { who: 'out', name: 'Saeed Gamal', at: '11:20 AM', status: 'delivered', template: 'Program details', text: 'Hi Aya, here are the program details and the payment plan. Reply to this message if you have any questions.' } };
/** Email template: purple tag. */
export const EmailTemplate: Story = { args: { who: 'out', name: 'Saeed Gamal', at: '11:20 AM', status: 'sent', channel: 'Email', template: 'Documents needed', text: 'Hi Aya, please send a copy of your passport.' } };
/** Written by the AI assistant. */
export const AiAssistant: Story = { args: { who: 'out', name: 'Saeed Gamal', at: '11:22 AM', status: 'sent', ai: true, text: 'Hi Aya! The next intake starts in June. The total cost is EGP 145,000, and you can pay it in 3 installments.' } };
/** Voice note from the student. */
export const VoiceNote: Story = { args: { text: undefined, voiceSeconds: 14, at: '12:41 AM' } };
/** Voice note, playing. */
export const VoiceNotePlaying: Story = { args: { text: undefined, voiceSeconds: 14, playing: true, at: '12:41 AM' } };
/** Outgoing with a file. */
export const WithFile: Story = { args: { who: 'out', name: 'Saeed Gamal', at: '11:30 AM', status: 'seen', text: 'Here is the brochure.', files: [{ name: 'Summer-programs-2027.pdf', size: 2411724 }] } };
/** Day divider. */
export const DayDivider: Story = { render: () => <ChatDay label="YESTERDAY" /> };

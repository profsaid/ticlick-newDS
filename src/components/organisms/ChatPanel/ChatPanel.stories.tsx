import type { Meta, StoryObj } from '@storybook/react';
import { ChatPanel } from './ChatPanel';
import type { ChatPanelMessage } from './ChatPanel';

/** The prototype's sample conversation for the lead "Adam Fathy" (WhatsApp): a question, a reply, a voice note, an internal comment and a template message. */
const ADAM: ChatPanelMessage[] = [
  { day: 'YESTERDAY', who: 'in', by: 'Adam Fathy', at: '12:30 AM', text: 'Hi, I saw your post about the summer programs. What are the dates and the total cost?' },
  { day: 'YESTERDAY', who: 'out', by: 'Ahmad Al-Mashaikh', at: '12:34 AM', status: 'seen', text: 'Hi Adam! Happy to help. The next intake starts in June. Could you share your email and your university year so I can send the full details?' },
  { day: 'YESTERDAY', who: 'in', by: 'Adam Fathy', at: '12:41 AM', voiceSeconds: 14 },
  { day: 'TODAY', who: 'cm', by: 'Saeed Gamal', at: '10:05 AM', text: 'I need to call him today, he asked for a call after 6 PM.' },
  { day: 'TODAY', who: 'out', by: 'Ahmad Al-Mashaikh', at: '11:20 AM', status: 'delivered', template: 'Program details', text: 'Hi Adam, here are the program details and the payment plan. Reply to this message if you have any questions.' },
];
/** The conversation of the lead "Youssef Tarek": the last message from him is older than 24 h, so WhatsApp allows templates only. */
const YOUSSEF: ChatPanelMessage[] = [
  { day: '4 DEC 2026', who: 'in', by: 'Youssef Tarek', at: '4:12 PM', text: 'Hi, is the summer program still open for applications?' },
  { day: '4 DEC 2026', who: 'out', by: 'Aya Alaa', at: '4:20 PM', status: 'seen', text: 'Hi Youssef, yes it is! I’ll send you the details shortly.' },
];

const meta = {
  title: 'Organisms/ChatPanel',
  component: ChatPanel,
  parameters: { layout: 'fullscreen' },
  args: { name: 'Adam Fathy', channel: 'WhatsApp', handle: '+20 100 123 4567', messages: ADAM, otherAdmin: 'Ahmad Al-Mashaikh' },
  argTypes: {
    name: { control: 'text' }, channel: { control: 'select', options: ['WhatsApp', 'Facebook', 'Instagram', 'Email'] }, handle: { control: 'text' }, messages: { control: 'object' },
    starred: { control: 'boolean' }, unread: { control: 'boolean' }, snoozed: { control: 'text' }, closed: { control: 'boolean' }, otherAdmin: { control: 'text' }, search: { control: 'object' },
    typing: { control: 'boolean' }, menu: { control: 'select', options: [undefined, 'options', 'snooze', 'channel', 'templates'] }, composer: { control: 'object' }, inlineHeight: { control: 'number' }, atEdge: { control: 'boolean' },
    onClose: { control: false }, onSearchToggle: { control: false }, onUnreadToggle: { control: false }, onStarToggle: { control: false }, onOptions: { control: false }, onUnsnooze: { control: false }, onUnclose: { control: false },
  },
} satisfies Meta<typeof ChatPanel>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Opened from "Send message" in the side profile: the panel sits beside it (left of its 480 px). */
export const Conversation: Story = {};
/** No messages yet. */
export const Empty: Story = { args: { name: 'Nour Mostafa', handle: '+20 100 123 4567', messages: [], otherAdmin: 'Ahmad Al-Mashaikh' } };
/** WhatsApp 24-hour window closed: the box asks for a template. */
export const TemplateOnly: Story = { args: { name: 'Youssef Tarek', messages: YOUSSEF, otherAdmin: 'Aya Alaa', composer: { expired: true } } };
/** In-conversation search with a match count. */
export const Search: Story = { args: { search: { query: 'program', index: 0, count: 3 } } };
/** Starred and marked unread. */
export const StarredUnread: Story = { args: { starred: true, unread: true } };
/** Snoozed: the timer shows beside the handle and in the header. */
export const Snoozed: Story = { args: { snoozed: 'for 1 hour' } };
/** Closed: the green button and the bar; a new message reopens it. */
export const Closed: Story = { args: { closed: true } };
/** The person is typing. */
export const Typing: Story = { args: { typing: true } };
/** Conversation options: Snooze, Close, Open in Omni Channel. */
export const OptionsMenu: Story = { args: { menu: 'options' } };
/** Snooze until… with the date picker. */
export const SnoozeMenu: Story = { args: { menu: 'snooze' } };
/** Switch the conversation to another account. */
export const ChannelMenu: Story = { args: { menu: 'channel' } };
/** Message templates of the channel. */
export const TemplatesMenu: Story = { args: { menu: 'templates' } };
/** At the right edge of the window (no side profile open). */
export const AtEdge: Story = { args: { atEdge: true } };
/** Drawn in the page flow (docs). */
export const InlineInDocs: Story = { parameters: { layout: 'padded' }, args: { inlineHeight: 720 } };

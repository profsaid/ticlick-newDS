import type { Meta, StoryObj } from '@storybook/react';
import { ChatComposer } from './ChatComposer';

const meta = {
  title: 'Molecules/ChatComposer',
  component: ChatComposer,
  decorators: [(S) => <div style={{ width: 539 }}><S /></div>],
  args: { channel: 'WhatsApp', account: '+20 100 123 4567', draft: '' },
  argTypes: {
    channel: { control: 'select', options: ['WhatsApp', 'Facebook', 'Instagram', 'Email'] }, aiState: { control: 'select', options: ['idle', 'busy', 'done'] }, summaryState: { control: 'select', options: ['idle', 'busy', 'done'] },
    aiFeedback: { control: 'select', options: [undefined, 'like', 'dislike'] }, comment: { control: 'boolean' }, ai: { control: 'boolean' }, expired: { control: 'boolean' },
    onDraft: { action: 'draft' }, onSend: { action: 'send' }, onComment: { action: 'comment' }, onAiToggle: { action: 'ai toggle' }, onAiAssist: { action: 'ai assist' }, onSummarize: { action: 'summarize' }, onAttach: { action: 'attach' }, onTemplates: { action: 'templates' }, onMic: { action: 'mic' }, onChannel: { action: 'channel' },
  },
} satisfies Meta<typeof ChatComposer>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Empty box on WhatsApp: send is disabled. */
export const Empty: Story = {};
/** Typed message: send is on. */
export const WithText: Story = { args: { draft: 'Hi Aya, thanks for your message.' } };
/** Email: placeholder "from info@…". */
export const Email: Story = { args: { channel: 'Email', account: 'info@levntura.eg' } };
/** "As Comment": orange box, AI Assistant disabled. */
export const AsComment: Story = { args: { comment: true, draft: 'Call after 6 PM.' } };
/** AI reply on: the box says Tia replies automatically. */
export const AiReply: Story = { args: { ai: true } };
/** AI Assistant is writing a draft. */
export const AiAssisting: Story = { args: { aiState: 'busy' } };
/** AI draft ready: feedback badge above the box. */
export const AiDraftReady: Story = { args: { aiState: 'done', aiFeedback: 'like', draft: 'Hi Aya! The next intake starts in June.' } };
/** Summary ready: orange box and feedback badge. */
export const SummaryReady: Story = { args: { summaryState: 'done', draft: 'Aya asked about the summer program dates.' } };
/** Summarizing. */
export const Summarizing: Story = { args: { summaryState: 'busy' } };
/** A template is chosen. */
export const WithTemplate: Story = { args: { template: 'Program details' } };
/** Files waiting to be sent. */
export const WithFiles: Story = { args: { files: [{ name: 'Summer-programs-2027.pdf', size: 2411724 }, { name: 'passport.jpg', size: 481234 }] } };
/** Recording a voice note. */
export const Recording: Story = { args: { recordingSeconds: 7 } };
/** WhatsApp 24-hour window closed: only a template can be sent. */
export const Expired: Story = { args: { expired: true } };
/** Empty conversation: Summarize is disabled. */
export const NoMessages: Story = { args: { hasMessages: false } };

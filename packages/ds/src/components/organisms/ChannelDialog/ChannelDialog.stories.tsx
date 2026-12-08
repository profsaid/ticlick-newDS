import type { Meta, StoryObj } from '@storybook/react';
import { ChannelDialog } from './ChannelDialog';

const meta = {
  title: 'Organisms/ChannelDialog',
  component: ChannelDialog,
  args: { kind: 'WhatsApp', name: 'Mona Adel', phone: '+20 100 555 0142', email: 'mona.adel@example.com', whatsapp: '+20 100 555 0142', inline: true, inlineHeight: 560 },
  argTypes: {
    kind: { control: 'select', options: ['WhatsApp', 'Email', 'Call'] },
    name: { control: 'text' },
    phone: { control: 'text' },
    email: { control: 'text' },
    whatsapp: { control: 'text' },
    subject: { control: 'text' },
    message: { control: 'text' },
    outcome: { control: 'select', options: ['Answered', 'No answer', 'Busy', 'Wrong number'] },
    note: { control: 'text' },
    error: { control: 'text' },
    inline: { control: 'boolean' },
    onSend: { control: false },
    onLogCall: { control: false },
    onCopy: { control: false },
    onClose: { control: false },
  },
} satisfies Meta<typeof ChannelDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

/** "WhatsApp message to …": the number, a message box and the validation line. */
export const WhatsApp: Story = {};
/** Send pressed with an empty message. */
export const WhatsAppError: Story = { args: { error: 'Write a message' } };
/** "Email …": address, subject and message. */
export const Email: Story = { args: { kind: 'Email' } };
/** Send pressed without a subject. */
export const EmailError: Story = { args: { kind: 'Email', error: 'Enter a subject', message: 'Hi Mona, thank you for your interest.' } };
/** "Call …": phone number with Copy, outcome, optional note. */
export const Call: Story = { args: { kind: 'Call' } };
/** A call with an outcome and a note. */
export const CallLogged: Story = { args: { kind: 'Call', outcome: 'No answer', note: 'Will try again tomorrow.' } };

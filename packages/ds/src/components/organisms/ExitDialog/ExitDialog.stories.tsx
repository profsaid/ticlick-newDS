import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ExitDialog } from './ExitDialog';
import type { ExitDialogProps, ExitDialogValue } from './ExitDialog';

function Controlled(args: ExitDialogProps) {
  const [v, setV] = useState<ExitDialogValue>({ reason: null, sub: null, other: '', note: '', ...args.value });
  return <ExitDialog {...args} value={v} onChange={setV} />;
}

const meta = {
  title: 'Organisms/ExitDialog',
  component: ExitDialog,
  args: { name: 'Omar Khaled', program: 'Travel in Turkey', inline: true, open: true, sound: false, still: true, inlineHeight: 780, value: { reason: null, sub: null, other: '', note: '' } },
  argTypes: {
    name: { control: 'text' },
    program: { control: 'text' },
    request: { control: 'boolean' },
    value: { control: 'object' },
    error: { control: 'text' },
    open: { control: 'boolean' },
    sound: { control: 'boolean' },
    still: { control: 'boolean' },
    autoFocus: { control: 'boolean' },
    inline: { control: 'boolean' },
    inlineHeight: { control: { type: 'number', min: 240, max: 1000 } },
    onChange: { control: false },
    onConfirm: { control: false },
    onCancel: { control: false },
    defaultValue: { control: false },
  },
  render: (args) => <Controlled {...args} />,
} satisfies Meta<typeof ExitDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

const V = (v: Partial<ExitDialogValue>): ExitDialogValue => ({ reason: null, sub: null, other: '', note: '', ...v });

/** Nothing chosen. Click a reason: its card slides open; arrow keys move between reasons. */
export const Empty: Story = {};
/** Canceled picked, no sub-reason yet (the sub-reasons are open). */
export const CanceledPicked: Story = { args: { value: V({ reason: 'canceled' }) } };
export const CanceledWithSub: Story = { args: { value: V({ reason: 'canceled', sub: 'Rejected by the partner' }) } };
export const WithdrawnWithSub: Story = { args: { value: V({ reason: 'withdrawn', sub: 'Stopped responding' }) } };
/** Visa refused has no sub-reason. */
export const VisaRefused: Story = { args: { value: V({ reason: 'visa' }) } };
/** Other: a text field for the reason (`dir="auto"`). */
export const OtherEmpty: Story = { args: { value: V({ reason: 'other' }) } };
export const OtherTyped: Story = { args: { value: V({ reason: 'other', other: 'Moved to another agency' }) } };
/** Optional note, filled in. */
export const WithNote: Story = { args: { value: V({ reason: 'withdrawn', sub: 'Didn\'t pay', note: 'Paid the deposit only. Called twice on 20 Nov.' }) } };
/** Opened from a withdrawal request (Accept): the title changes; Withdrawn · Student asked to withdraw and the student's words are filled in. */
export const AcceptWithdrawalRequest: Story = {
  args: { request: true, value: V({ reason: 'withdrawn', sub: 'Student asked to withdraw', note: 'Request from the Student Portal: “I got a job offer and can’t travel this summer.”' }) },
};
/** Confirm pressed with no reason: the message sits under the subtitle. */
export const ErrorPickAReason: Story = { args: { error: 'Pick a reason.' } };
/** Confirm pressed with Canceled / Withdrawn and no sub-reason: the message sits inside that card. */
export const ErrorPickWhatHappened: Story = { args: { value: V({ reason: 'withdrawn' }), error: 'Pick what happened.' } };
/** Confirm pressed with Other and nothing typed: the message sits inside the Other card. */
export const ErrorTypeTheReason: Story = { args: { value: V({ reason: 'other' }), error: 'Type the reason.' } };
/** The real thing: low tick on open, icon draws in; Confirm validates, then the icon exits with falling tones and `onConfirm` runs after 560 ms. */
export const Animated: Story = { args: { still: false, sound: true, inline: false, autoFocus: true, onConfirm: () => undefined } };

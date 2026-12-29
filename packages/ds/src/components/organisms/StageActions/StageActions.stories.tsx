import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { TrackerPopupPreview } from './TrackerPopupPreview';
import { ActionMessageDialog, ActionPreviewDialog, ActionRuleCard, type ActionMessage } from './StageActions';

const MESSAGES: ActionMessage[] = [
  { ch: 'WhatsApp', on: 1, ready: 1, sub: '', b: 'Hi {name}, good news! {agency} approved your request.', att: '', days: '0' },
  { ch: 'Email', on: 1, ready: 1, sub: 'You can start your application', b: 'Hi {name},\n\nGood news!\n\nThanks,\n{agency}', att: '', days: '0' },
  { ch: 'SMS', on: 0, ready: 1, sub: '', b: '{agency}: Hi {name}, you are approved.', att: '', days: '0' },
];
const RULE = { name: 'Lead Review', outcome: 'Approve & Start Application' };

const meta: Meta<typeof ActionRuleCard> = { title: 'Organisms/StageActions', component: ActionRuleCard };
export default meta;
type Story = StoryObj<typeof ActionRuleCard>;

export const Closed: Story = { render: () => <ActionRuleCard {...RULE} when="you approve the lead" messages={MESSAGES} /> };
export const Open: Story = { render: () => <ActionRuleCard {...RULE} when="you approve the lead" messages={MESSAGES} selected /> };
export const EditMessage: Story = { render: () => <ActionMessageDialog rule={RULE} variables={['name', 'agency']} value={MESSAGES[0]} onSave={() => undefined} onClose={() => undefined} /> };
export const AddReminder: Story = { render: () => <ActionMessageDialog rule={RULE} variables={['name', 'agency']} onSave={() => undefined} onClose={() => undefined} /> };
export const Preview: Story = {
  render: function Render() {
    const [open, setOpen] = useState(true);
    return open ? <ActionPreviewDialog rule={RULE} messages={MESSAGES} onClose={() => setOpen(false)} /> : <button type="button" className="btn btn-w h-10 px-4" onClick={() => setOpen(true)}>Preview messages</button>;
  },
};
export const TrackerPopup: Story = { render: () => <TrackerPopupPreview stage="Offer" outcome="Accepted" onSave={() => undefined} onClose={() => undefined} /> };

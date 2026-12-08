import type { Meta, StoryObj } from '@storybook/react';
import {
  AskTiaMessage, TiaBased, TiaBasedLink, TiaChips, TiaConfirmCard, TiaCopy, TiaDoneRow, TiaDraftCard, TiaErrorBox, TiaFormCard, TiaLink, TiaMiniTable, TiaMuted, TiaPill,
  TiaRecordCard, TiaStatGrid, TiaText, TiaUserBubble,
} from './AskTiaMessages';

const meta = { title: 'Organisms/AskTia/Messages', component: AskTiaMessage, parameters: { layout: 'centered' }, decorators: [(S) => <div className="tia" style={{ width: 364, display: 'flex', flexDirection: 'column', gap: 14, animation: 'none' }}><S /></div>] } satisfies Meta<typeof AskTiaMessage>;
export default meta;
type Story = StoryObj;
const rows = [{ key: '1', cells: ['Hana Khaled', <TiaPill key="p">Qualified</TiaPill>, 'Aya Alaa'] }, { key: '2', cells: ['Karim Fathy', <TiaPill key="p">Qualified</TiaPill>, 'Saad Mohamed'] }];

export const User: Story = { render: () => <TiaUserBubble fly={false}>Summary for today</TiaUserBubble> };
export const Working: Story = { render: () => <AskTiaMessage phase="working" status="Looking through your follow-ups…" /> };
export const StoppedMessage: Story = { render: () => <AskTiaMessage phase="stopped"><TiaText>Stopped.</TiaText></AskTiaMessage> };
export const Answer: Story = {
  render: () => (
    <AskTiaMessage phase="done" steps={['Checking your notes', 'Looking through your leads']} stepsOpen>
      <TiaText>Here&apos;s your day. <b>25 follow-ups are overdue</b> and 3 new leads came in since yesterday.</TiaText>
      <TiaStatGrid stats={[{ value: 3, label: 'New leads since yesterday' }, { value: 5, label: 'Qualified leads' }, { value: 25, label: 'Overdue follow-ups', warn: true }, { value: 5, label: 'Contacted leads' }]} />
      <TiaBased>Based on: <TiaBasedLink>Leads created since 7 Dec 2026</TiaBasedLink> · <TiaBasedLink>Follow-ups due before 8 Dec 2026</TiaBasedLink></TiaBased>
      <TiaChips follow items={['Overdue follow-ups', 'Show qualified leads', 'Add Lead']} />
      <TiaCopy text="Here's your day." />
    </AskTiaMessage>
  ),
};
export const MiniTable: Story = { render: () => <TiaMiniTable title="Leads" small="5 of 5" head={['Lead', 'Status', 'Assigned to']} rows={rows} footer={<TiaLink>Open in Leads with this filter →</TiaLink>} /> };
export const RecordCard: Story = { render: () => <TiaRecordCard title="Lead" small="#9847253" rows={[['Email', 'omar.khaled@mail.com'], ['Status', 'No Answer'], ['Assigned to', 'Saad Mohamed']]} gaps={['No follow-up date', 'No rank']} /> };
export const DraftCard: Story = { render: () => <TiaDraftCard title="Follow-up message" small="WhatsApp / Email" text={'Hi Omar,\n\nGreat speaking with you today!\n\nBest regards,\nSaeed Gamal'} /> };
export const ErrorBox: Story = { render: () => <AskTiaMessage phase="error"><TiaErrorBox>I couldn&apos;t reach your leads right now. Nothing was changed.</TiaErrorBox></AskTiaMessage> };
/** Awaiting your OK: editable fields; a changed field is highlighted (edit one to see it). */
export const ConfirmCard: Story = {
  render: () => <TiaConfirmCard title="Set follow-up — Omar Khaled" fields={[{ key: 'd', label: 'Follow-up date', kind: 'date', value: '2026-12-10' }, { key: 'c', label: 'Channel', kind: 'select', options: ['WhatsApp', 'Call', 'Email'], value: 'WhatsApp' }]} onConfirm={() => undefined} onCancel={() => undefined} />,
};
export const ConfirmSaving: Story = { render: () => <TiaConfirmCard saving title="Create lead — Test" fields={[{ key: 'n', label: 'Full name', required: true, value: 'Test' }]} onConfirm={() => undefined} onCancel={() => undefined} /> };
export const Done: Story = { render: () => <TiaDoneRow onUndo={() => undefined}>Lead created · #9848178</TiaDoneRow> };
export const Cancelled: Story = { render: () => <TiaMuted tag="Cancelled">Create lead — Test: nothing was changed.</TiaMuted> };
export const Undone: Story = { render: () => <TiaMuted tag="Undone">Change reverted.</TiaMuted> };
/** The new-lead form with its errors (press Continue empty). */
export const LeadForm: Story = {
  render: () => <TiaFormCard title="New lead" autoFocus={false} validate={(v) => ({ ...(v.n ? {} : { n: 'Enter the full name' }), ...(v.e ? {} : { e: 'Enter a valid email, like name@mail.com' }) })} onSubmit={() => undefined}
    fields={[{ key: 'n', label: 'Full name', required: true, value: '' }, { key: 'e', label: 'Email', required: true, value: '' }, { key: 'p', label: 'Phone Number', placeholder: '+20 10 0000 0000', value: '' }, { key: 'g', label: 'Programs', kind: 'select', options: ['Travel in Turkey', 'WT USA'], value: 'Travel in Turkey' }]} />,
};

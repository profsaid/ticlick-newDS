import type { Meta, StoryObj } from '@storybook/react';
import {
  AskTiaMessage, TiaBased, TiaChips, TiaConfirmCard, TiaDraftCard, TiaFormCard, TiaListCard, TiaListDate, TiaListOpen, TiaNil, TiaPill, TiaRecordCard, TiaResultCard,
  TiaStatGrid, TiaText, TiaTools, TiaUnsure, TiaUserBubble, TiaUserFile, TiaUserFiles,
} from './AskTiaMessages';

const meta = { title: 'Organisms/AskTia/Messages', component: AskTiaMessage, parameters: { layout: 'centered' }, decorators: [(S) => <div className="tia" style={{ width: 364, display: 'flex', flexDirection: 'column', gap: 14, animation: 'none' }}><S /></div>] } satisfies Meta<typeof AskTiaMessage>;
export default meta;
type Story = StoryObj;
const rows = [
  { key: '1', name: 'Hana Khaled', sub: 'Assigned to Aya Alaa', right: <TiaPill>Qualified</TiaPill>, onClick: () => undefined },
  { key: '2', name: 'Karim Fathy', sub: 'Assigned to Saad Mohamed', right: <TiaPill>Qualified</TiaPill>, onClick: () => undefined },
];

export const User: Story = { render: () => <TiaUserBubble fly={false}>Summary for today</TiaUserBubble> };
/** A message with a PDF attached. */
export const UserWithFile: Story = { render: () => <TiaUserFile fly={false} name="passport-scan.pdf" size="420 KB">Please read this</TiaUserFile> };
export const UserWithFiles: Story = { render: () => <TiaUserFiles fly={false} files={[{ name: 'six-flags.pdf', size: '120 KB' }, { name: 'leads.xlsx', size: '18 KB', sheet: true }]}>Add these</TiaUserFiles> };
export const Working: Story = { render: () => <AskTiaMessage phase="working" status="Looking through your follow-ups…" /> };
export const StoppedMessage: Story = { render: () => <AskTiaMessage phase="stopped"><TiaText>Stopped.</TiaText></AskTiaMessage> };
export const Answer: Story = {
  render: () => (
    <AskTiaMessage phase="done" steps={['Checking your notes', 'Looking through your leads']} stepsOpen>
      <TiaText>Here&apos;s your day. <b>25 follow-ups are overdue</b> and 3 new leads came in since yesterday.</TiaText>
      <TiaStatGrid stats={[{ value: 3, label: 'New leads since yesterday' }, { value: 5, label: 'Qualified leads' }, { value: 25, label: 'Overdue follow-ups', warn: true }, { value: 5, label: 'Contacted leads' }]} />
      <TiaBased parts={[{ label: 'Leads created since 7 Dec 2026' }, ' · ', { label: 'Follow-ups due before 8 Dec 2026' }]} />
      <TiaChips follow items={['Overdue follow-ups', 'Show qualified leads', 'Add Lead']} />
      <TiaTools text="Here's your day." at={Date.now()} />
    </AskTiaMessage>
  ),
};
/** Hover tools under a reply: copy, read aloud, good / bad response, time ago (full date on hover). */
export const Tools: Story = { render: () => <TiaTools text="Here's your day." at={Date.now() - 4 * 60000} feedback="up" /> };
/** v1.7 record-list answer: rows with avatar, name, "Assigned to …", status pill; full-width "View all" button. */
export const ListCard: Story = { render: () => <TiaListCard icon="user" title="Leads" count="5 of 231" rows={rows} footer={<TiaListOpen>View all 231 in Leads</TiaListOpen>} /> };
export const ListCardDue: Story = { render: () => <TiaListCard icon="clock" title="Overdue follow-ups" count="5 of 25" rows={rows.map((r) => ({ ...r, right: <TiaListDate>2 Dec 2026</TiaListDate> }))} footer={<TiaListOpen>Open Follow-ups</TiaListOpen>} /> };
/** v1.10 read-only list (programs, members …). */
export const ListCardReadOnly: Story = { render: () => <TiaListCard icon="cal" title="Programs" count="5 of 14" rows={[{ key: 'a', name: 'Summer Work & Travel', sub: 'Cultural Exchange' }, { key: 'b', name: 'Study in Canada', sub: 'Study Abroad' }]} footer={<TiaListOpen>View all in Programs</TiaListOpen>} /> };
export const Empty: Story = { render: () => <TiaNil title="No overdue follow-ups" text="Every follow-up is on time." icon="clock" /> };
export const NotSure: Story = { render: () => <TiaUnsure>I won&apos;t guess. Try a name, a status or a date range.</TiaUnsure> };
export const RecordCard: Story = { render: () => <TiaRecordCard title="Lead" small="#9847253" rows={[['Email', 'omar.khaled@mail.com'], ['Status', 'No Answer'], ['Assigned to', 'Saad Mohamed']]} gaps={['No follow-up date', 'No rank']} /> };
export const DraftCard: Story = { render: () => <TiaDraftCard title="Follow-up message" small="WhatsApp / Email" text={'Hi Omar,\n\nGreat speaking with you today!\n\nBest regards,\nSaeed Gamal'} /> };
/** v1.6 result cards: one pattern for every outcome. */
export const ResultCreated: Story = { render: () => <TiaResultCard tone="ok" title="Lead created" sub="Congrats — a new lead is in your list." name="Omar Khaled" meta="omar@mail.com · #9848178" person chips={['Travel in Turkey', 'New lead']} onOpen={() => undefined} onUndo={() => undefined} /> };
export const ResultTask: Story = { render: () => <TiaResultCard tone="ok" title="Task created" sub="All set — it is on the board." name="Call the host" meta="TSK-26-0012 · due 12 Dec 2026" icon="task" chips={['Open', 'Medium', 'Aya Alaa']} onOpen={() => undefined} onUndo={() => undefined} /> };
export const ResultUndone: Story = { render: () => <TiaResultCard tone="undo" title="Undone" sub="Change reverted — nothing was kept." name="Omar Khaled" meta="omar@mail.com" person /> };
export const ResultCancelled: Story = { render: () => <TiaResultCard tone="cancel" title="Cancelled" sub="Nothing was changed." name="Create lead" meta="Omar Khaled" icon="task" /> };
export const ResultError: Story = { render: () => <AskTiaMessage phase="error"><TiaResultCard tone="err" title="Something went wrong" sub="Nothing was changed." name="Leads" meta="Couldn't reach your leads right now." icon="user" onRetry={() => undefined} /></AskTiaMessage> };
export const ResultNoAccess: Story = { render: () => <TiaResultCard tone="lock" title="No access" sub="Tia only reads your own records. This is outside them." name="Your records only" meta="Ask an admin if you need wider access." icon="user" /> };
/** Awaiting your OK: header, two-column fields, Confirm / Cancel. A changed field is highlighted (edit one to see it). */
export const ConfirmCard: Story = {
  render: () => <TiaConfirmCard icon="cal" title="Set follow-up" name="Omar Khaled" fields={[{ key: 'd', label: 'Follow-up date', kind: 'date', value: '2026-12-10' }, { key: 'c', label: 'Channel', kind: 'select', options: ['WhatsApp', 'Call', 'Email'], value: 'WhatsApp' }]} onConfirm={() => undefined} onCancel={() => undefined} />,
};
export const ConfirmSaving: Story = { render: () => <TiaConfirmCard saving icon="user" title="Create lead" name="Test" fields={[{ key: 'n', label: 'Full name', required: true, value: 'Test' }]} onConfirm={() => undefined} onCancel={() => undefined} /> };
export const ConfirmValidation: Story = { render: () => <TiaConfirmCard icon="receipt" title="Issue invoice" name="Omar Khaled" fields={[{ key: 'q', label: 'Quantity', kind: 'number', required: true, value: '0' }, { key: 'd', label: 'Due date', kind: 'date', required: true, value: '' }]} onConfirm={(v) => ({ ...(+v.q < 1 ? { q: 'Enter a quantity of 1 or more' } : {}), ...(v.d ? {} : { d: 'This field is required' }) })} onCancel={() => undefined} /> };
/** The new-lead form with its errors (press Continue empty). */
export const LeadForm: Story = {
  render: () => <TiaFormCard title="New lead" autoFocus={false} validate={(v) => ({ ...(v.n ? {} : { n: 'Enter the full name' }), ...(v.e ? {} : { e: 'Enter a valid email, like name@mail.com' }) })} onSubmit={() => undefined}
    fields={[{ key: 'n', label: 'Full name', required: true, value: '' }, { key: 'e', label: 'Email', required: true, value: '' }, { key: 'p', label: 'Phone Number', placeholder: '+20 10 0000 0000', value: '' }, { key: 'g', label: 'Programs', kind: 'select', options: ['Travel in Turkey', 'WT USA'], value: 'Travel in Turkey' }]} />,
};

import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { TiaEmptyState, TiaGlow, TiaHeyTip, TiaHistoryView, TiaPeek, TiaSelectionPill, TiaSettingsView } from './AskTiaViews';
import { TiaDialog, TiaDialogButton, TiaKnowledgeBase, TiaKnowledgeBaseDetail, TiaNewKnowledgeBase, tiaKbCount, type TiaKb } from './AskTiaKnowledge';
import { TiaAvatar3D } from './TiaAvatar3D';

const meta = { title: 'Organisms/AskTia/Views', component: TiaEmptyState, parameters: { layout: 'centered' }, decorators: [(S) => <div className="tia" style={{ width: 364, minHeight: 420, display: 'flex', flexDirection: 'column', gap: 14, animation: 'none', padding: 16 }}><S /></div>] } satisfies Meta<typeof TiaEmptyState>;
export default meta;
type Story = StoryObj;
const chats = [{ t: 'Give me a summary for today.', d: 'Today' }, { t: 'Which leads are Qualified?', d: 'Today' }, { t: 'Help me add a new lead.', d: '25 Nov' }];

export const Empty: Story = { args: { chips: ['Summary for today', 'Show qualified leads', 'Overdue follow-ups', 'Add Lead'], hero3d: false } };
/** On a lead profile the chips follow the page. */
export const EmptyOnLead: Story = { args: { chips: ['Summarize this lead', 'Draft a follow-up', 'Add a note', 'Set a follow-up date'], hero3d: false, listening: true } };
export const History: Story = { render: () => <TiaHistoryView chats={chats} /> };
export const Settings: Story = { render: () => <TiaSettingsView items={[{ id: 'a', label: '“Hey Tia” voice commands', hint: 'Say “Hey Tia” to open and ask', on: true, onToggle: () => undefined }, { id: 'b', label: 'Read replies aloud', hint: 'Tia speaks her answers', on: false, onToggle: () => undefined }, { id: 'c', label: 'Sound effects', hint: 'Soft sounds for actions', on: true, onToggle: () => undefined }]} /> };
const kb = (o: Partial<TiaKb> = {}): TiaKb => ({ id: 'k1', name: 'Visa FAQ', desc: 'Answers about visa interviews', active: true, files: ['guide.pdf'], texts: [], faqs: ['How long does it take?'], urls: [], tab: 'files', ...o });
export const KnowledgeBaseEmpty: Story = { render: () => <TiaKnowledgeBase bases={[]} /> };
/** The ⋯ menu of a row: Add this knowledge base to agent, Edit, Delete (both open a small dialog). */
export const KnowledgeBaseList: Story = { render: () => <TiaKnowledgeBase bases={[kb(), kb({ id: 'k2', name: 'Housing', desc: '', active: false, files: [], faqs: [] })]} /> };
export const NewKnowledgeBase: Story = { render: () => <TiaNewKnowledgeBase /> };
export const EditKnowledgeBase: Story = { render: () => <TiaNewKnowledgeBase kb={kb()} /> };
/** One base: Files / Rich Texts / FAQs / Web Crawler tabs, search + Filter + "+ Add …", the Add dialogs. */
export const KnowledgeBaseDetail: Story = {
  render: () => { const [k, setK] = useState(kb({ files: [], faqs: [] })); return <TiaKnowledgeBaseDetail kb={k} onChange={setK} />; },
  decorators: [(S) => <div id="tia" className="tia" style={{ width: 364, minHeight: 560, position: 'relative', animation: 'none', padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}><S /></div>],
};
export const KnowledgeBaseSources: Story = {
  render: () => { const [k, setK] = useState(kb({ tab: 'faqs', faqs: ['How long does the visa take?', 'Can I work on a J-1?'] })); return <div><TiaKnowledgeBaseDetail kb={k} onChange={setK} /><p className="tx-note">{tiaKbCount(k)} sources</p></div>; },
};
export const HeyTip: Story = { render: () => <div style={{ position: 'relative', height: 90, width: 330 }}><TiaHeyTip arrowRight={84} /></div> };
/** Tia's 3D model (the still image when WebGL2 is missing). Loads the engine lazily. */
export const Avatar3D: Story = { render: () => <TiaAvatar3D mode="full" /> };
export const Peek: Story = { render: () => <div style={{ position: 'relative', height: 120, width: 330 }}><TiaPeek count={3} /></div>, decorators: [(S) => <div style={{ transform: 'translate(0,0)' }}><S /></div>] };
export const SelectionPill: Story = { render: () => <div style={{ position: 'relative', height: 80, width: 360 }}><TiaSelectionPill count={3} fixed={false} /></div> };
export const Glow: Story = { render: () => <TiaGlow on />, parameters: { layout: 'fullscreen' } };
/** The small confirm dialog over the column (Delete / Add to agent). Esc or × closes it; with text typed the first try only warns. */
export const Dialog: Story = {
  render: () => <TiaDialog size="sm" title="Delete this knowledge base?" sub="All its sources are removed. This can't be undone." onClose={() => undefined} foot={<><TiaDialogButton>Delete</TiaDialogButton><TiaDialogButton kind="s">Cancel</TiaDialogButton></>} />,
  decorators: [(S) => <div id="tia" className="tia" style={{ width: 364, height: 420, position: 'relative', animation: 'none' }}><S /></div>],
};

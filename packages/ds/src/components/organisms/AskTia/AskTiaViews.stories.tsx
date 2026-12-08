import type { Meta, StoryObj } from '@storybook/react';
import { TiaEmptyState, TiaGlow, TiaHistoryView, TiaKnowledgeBase, TiaNewKnowledgeBase, TiaPeek, TiaSelectionPill } from './AskTiaViews';
import { TiaAvatar3D } from './TiaAvatar3D';

const meta = { title: 'Organisms/AskTia/Views', component: TiaEmptyState, parameters: { layout: 'centered' }, decorators: [(S) => <div className="tia" style={{ width: 364, minHeight: 420, display: 'flex', flexDirection: 'column', gap: 14, animation: 'none', padding: 16 }}><S /></div>] } satisfies Meta<typeof TiaEmptyState>;
export default meta;
type Story = StoryObj;
const chats = [{ t: 'Give me a summary for today.', d: 'Today' }, { t: 'Which leads are Qualified?', d: 'Today' }, { t: 'Help me add a new lead.', d: '25 Nov' }];

export const Empty: Story = { args: { chips: ['Summary for today', 'Show qualified leads', 'Overdue follow-ups', 'Add Lead'], hero3d: false } };
/** On a lead profile the chips follow the page. */
export const EmptyOnLead: Story = { args: { chips: ['Summarize this lead', 'Draft a follow-up', 'Add a note', 'Set a follow-up date'], hero3d: false, listening: true } };
export const History: Story = { render: () => <TiaHistoryView chats={chats} /> };
export const KnowledgeBase: Story = { render: () => <TiaKnowledgeBase /> };
export const NewKnowledgeBase: Story = { render: () => <TiaNewKnowledgeBase /> };
/** Tia's 3D model (the still image when WebGL2 is missing). Loads the engine lazily. */
export const Avatar3D: Story = { render: () => <TiaAvatar3D mode="full" /> };
export const Peek: Story = { render: () => <div style={{ position: 'relative', height: 120, width: 330 }}><TiaPeek count={3} /></div>, decorators: [(S) => <div style={{ transform: 'translate(0,0)' }}><S /></div>] };
export const SelectionPill: Story = { render: () => <div style={{ position: 'relative', height: 80, width: 360 }}><TiaSelectionPill count={3} fixed={false} /></div> };
export const Glow: Story = { render: () => <TiaGlow on />, parameters: { layout: 'fullscreen' } };

import type { Meta, StoryObj } from '@storybook/react';
import { StagesBuilder } from './StagesBuilder';

const STAGES = ['Pre-departure orientation', 'Education Information', 'Passport Information', 'Language', 'Visa Stage'].map((name, i) => ({ id: `s${i}`, name, desc: '' }));
const RULES = [
  { name: 'Agreement', type: 'True/False' as const, opts: ['Signed', 'Sent'], pick: 0, required: true, selected: true },
  { name: 'Visa Result', type: 'True/False' as const, opts: ['Approved', 'Reject', 'Hold'], pick: 0, required: true },
];

const meta = {
  title: 'Organisms/StagesBuilder',
  component: StagesBuilder,
  parameters: { layout: 'padded' },
  decorators: [(S) => <div className="bg-app-bg" style={{ width: 1248 }}><S /></div>],
  args: { stages: STAGES, stageIdx: 0, rules: RULES },
  argTypes: { onStageNav: { action: 'nav' }, onSelectStage: { action: 'select' }, onDeleteStage: { action: 'delete' }, onAddStage: { action: 'add stage' }, onAddRule: { action: 'add rule' }, onAddReminder: { action: 'add reminder' }, onPickFile: { action: 'pick file' }, onPanelOpen: { action: 'panel' } },
} satisfies Meta<typeof StagesBuilder>;
export default meta;
type Story = StoryObj<typeof meta>;

/** First stage: one rule open for editing, one closed. */
export const WithRules: Story = {};
/** A stage without rules, second stage selected. */
export const NoRules: Story = { args: { stageIdx: 1, rules: [] } };
/** Stage with a document and a video attached. */
export const WithAttachments: Story = { args: { stages: STAGES.map((s, i) => (i === 0 ? { ...s, docName: 'Orientation.pdf', videoName: 'Welcome.mp4' } : s)), rules: [] } };
/** A reminder card. */
export const WithReminder: Story = { args: { rules: [{ kind: 'reminder', name: 'Send passport reminder', reminder: { name: 'Send passport reminder', ch: 'Email', tpl: 'passport_missing', days: '3' } }] } };
/** The Stages panel open: opening it closed Content (single-open accordion). */
export const StagesPanelOpen: Story = { args: { panelOpen: 'Stages' } };
/** No stages yet: empty state, the Stages panel opens first, Content's buttons are disabled. */
export const Empty: Story = { args: { stages: [], rules: [] } };

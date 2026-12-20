import type { Meta, StoryObj } from '@storybook/react';
import { ApplicationBuilder, type BuilderQuestion, type BuilderSection } from './ApplicationBuilder';

const mkQ = (id: string, o: Partial<BuilderQuestion> = {}): BuilderQuestion => ({ id, title: 'First installment', type: 'Multi Country', answers: [], ...o });
const SECTIONS: BuilderSection[] = [
  { id: 's0', name: 'Personal Information', badge: 'Core', questions: [mkQ('q0', { kind: 'core', type: 'Date', answers: [] }), mkQ('q1', { kind: 'core', type: 'Date', answers: [], hidden: true }), mkQ('q2')] },
  { id: 's1', name: 'Education Information', badge: 'Core', questions: [] },
  { id: 's2', name: 'Passport Information', badge: 'Core', questions: [] },
  { id: 's3', name: 'Language', badge: 'Core', questions: [] },
  { id: 's4', name: 'New Section', questions: [mkQ('q3'), mkQ('q4')] },
  { id: 's5', name: 'Visa', stage: 'Visa Stage', questions: [] },
];

const meta = {
  title: 'Organisms/ApplicationBuilder',
  component: ApplicationBuilder,
  parameters: { layout: 'padded' },
  decorators: [(S) => <div className="bg-app-bg" style={{ width: 1248 }}><S /></div>],
  args: { context: 'program', sections: SECTIONS, sectionIdx: 0 },
  argTypes: { context: { control: 'inline-radio', options: ['program', 'core'] }, onSectionNav: { action: 'nav' }, onSelectSection: { action: 'select section' }, onSelectQuestion: { action: 'select question' }, onOpenTemplate: { action: 'template' }, onAddSection: { action: 'add section' }, onPanelOpen: { action: 'panel' } },
} satisfies Meta<typeof ApplicationBuilder>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Program application, Core section open (locked "Appears at"). */
export const Program: Story = {};
/** A custom section with an open question. */
export const QuestionOpen: Story = { args: { sectionIdx: 4, selectedQuestion: 'q3' } };
/** A section that appears at a stage. */
export const SectionAtStage: Story = { args: { sectionIdx: 5 } };
/** Question with follow-ups under its answers. */
export const WithFollowUps: Story = {
  args: {
    sectionIdx: 4,
    sections: SECTIONS.map((s) => (s.id === 's4' ? { ...s, questions: [mkQ('q3', { type: 'Radio', answers: ['Yes', 'No'] }), mkQ('f1', { title: 'Which university?', type: 'Short Answer', answers: [], parent: 'q3', when: 0 })] } : s)),
  },
};
/** Program context with the "Set up your Core Application first" hint and a recommended section already added. */
export const CoreHint: Story = { args: { showCoreHint: true, addedTemplates: ['Language'] } };
/** Core Application: explainer banner, no "Appears at". */
export const Core: Story = { args: { context: 'core', showCoreBanner: true, sections: SECTIONS.map((s) => ({ ...s, badge: undefined })) } };
/** The Fixed Questions panel open: opening it closed Sections (single-open accordion). */
export const FixedQuestionsOpen: Story = { args: { panelOpen: 'Fixed Questions' } };
/** Section without questions. */
export const EmptySection: Story = { args: { sectionIdx: 1 } };
/** No section yet: empty state with the recommended section chips; question rows disabled with the hint. */
export const NoSections: Story = { args: { sections: [] } };

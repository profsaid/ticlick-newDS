import type { Meta, StoryObj } from '@storybook/react';
import { AddSectionModal, TemplateDialog, type TemplateItem } from './TemplateDialog';

const items = (already: string[] = []): TemplateItem[] =>
  ['Education Level', 'University', 'Field of Study', 'Graduation Date', 'GPA'].map((n, i) => ({ key: `k${i}`, title: n, sys: n, fixed: true, type: i === 0 ? 'Dropdown' : i === 3 ? 'Date' : 'Short Answer', on: !already.includes(n), already: already.includes(n) }));

const STAGES = [{ id: 'a', name: 'Pre-departure orientation' }, { id: 'b', name: 'Education Information' }, { id: 'c', name: 'Passport Information' }, { id: 'd', name: 'Language' }, { id: 'e', name: 'Visa Stage' }];

const meta = {
  title: 'Organisms/TemplateDialog',
  component: TemplateDialog,
  parameters: { layout: 'fullscreen' },
  args: { name: 'Education Information', items: items(), inline: true, inlineHeight: 982 },
  argTypes: { onClose: { action: 'close' }, onAdd: { action: 'add' }, onToggle: { action: 'toggle' }, onTitle: { action: 'title' } },
} satisfies Meta<typeof TemplateDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Recommended section with five fixed questions ticked. */
export const Preview: Story = {};
/** A question already in the application is disabled and unticked. */
export const WithAlreadyAdded: Story = { args: { items: items(['University']) } };
/** A renamed fixed question shows its system name; a custom one has a type menu and a delete button. */
export const RenamedAndCustom: Story = {
  args: { items: [{ ...items()[0], title: 'Highest degree' }, { key: 'c1', title: 'Thesis topic', type: 'Short Answer', on: true }] },
};
/** Nothing ticked: the Add button is disabled. */
export const NothingSelected: Story = { args: { items: items().map((i) => ({ ...i, on: false })) } };

type ModalStory = StoryObj<typeof AddSectionModal>;
/** "Add Section" dialog (`addSecModal`). */
export const AddSection: ModalStory = { render: (a) => <AddSectionModal {...a} inline name="" stages={STAGES} /> };
/** At a specific stage, with errors. */
export const AddSectionErrors: ModalStory = { render: (a) => <AddSectionModal {...a} inline when="stage" stages={STAGES} errors={{ name: 'Section name is required', stage: 'Select a stage' }} /> };
/** No stages yet: the stage option is disabled. */
export const AddSectionNoStages: ModalStory = { render: (a) => <AddSectionModal {...a} inline name="Visa details" /> };

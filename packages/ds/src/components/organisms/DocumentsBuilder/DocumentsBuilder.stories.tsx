import type { Meta, StoryObj } from '@storybook/react';
import { DocumentsBuilder } from './DocumentsBuilder';

const DOCS = [
  { id: 'd0', name: 'Passport', sysName: 'Passport', fixed: true, required: false },
  { id: 'd1', name: 'Signed agreement', type: 'Document', required: false },
  { id: 'd2', name: 'Introduction video', type: 'Video', required: false },
];

const meta = {
  title: 'Organisms/DocumentsBuilder',
  component: DocumentsBuilder,
  parameters: { layout: 'padded' },
  decorators: [(S) => <div className="bg-app-bg" style={{ width: 1248 }}><S /></div>],
  args: { documents: DOCS, selected: 1 },
  argTypes: { onSelect: { action: 'select' }, onTypeClick: { action: 'type' }, onToggleNote: { action: 'note' }, onFile: { action: 'file' }, onRemoveFile: { action: 'remove file' }, onPreview: { action: 'preview' }, onDelete: { action: 'delete' }, onDuplicate: { action: 'duplicate' }, onRequired: { action: 'required' }, onAddCustom: { action: 'add custom' }, onAddFixed: { action: 'add fixed' }, onPanelOpen: { action: 'panel' } },
} satisfies Meta<typeof DocumentsBuilder>;
export default meta;
type Story = StoryObj<typeof meta>;

/** A custom document selected: file format button, note button, "Upload file" (10 MB), Delete · Duplicate · Required. */
export const CustomSelected: Story = {};
/** Custom document with its note open and a file uploaded. */
export const CustomWithNote: Story = { args: { documents: [DOCS[0], { ...DOCS[1], noteOpen: true, note: 'Sign and scan it', file: 'agreement.pdf' }, DOCS[2]] } };
/** Nothing selected. */
export const NoneSelected: Story = { args: { selected: -1 } };
/** Fixed document selected: its button switches between the fixed documents, "Ready-made document" tag, no Duplicate. */
export const FixedSelected: Story = { args: { selected: 0 } };
/** A fixed document renamed: its system name shows under the name. */
export const FixedRenamed: Story = { args: { selected: -1, documents: [{ ...DOCS[0], name: 'Passport scan' }, DOCS[1]] } };
/** The Fixed Documents panel: a used document shows "Added" and cannot be added again. */
export const FixedPanelOpen: Story = { args: { panelOpen: 'Fixed Documents' } };
/** No documents yet. */
export const Empty: Story = { args: { documents: [], selected: -1 } };

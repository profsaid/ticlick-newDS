import type { Meta, StoryObj } from '@storybook/react';
import { DocumentsBuilder } from './DocumentsBuilder';

const DOCS = [
  { id: 'd0', name: 'Passport', type: 'Embassy Picture', required: false },
  { id: 'd1', name: 'University transcripts', type: 'Passport', required: false },
  { id: 'd2', name: 'ID', type: 'Video', required: false },
];

const meta = {
  title: 'Organisms/DocumentsBuilder',
  component: DocumentsBuilder,
  parameters: { layout: 'padded' },
  decorators: [(S) => <div className="bg-app-bg" style={{ width: 1248 }}><S /></div>],
  args: { documents: DOCS, selected: 1 },
  argTypes: { onSelect: { action: 'select' }, onDelete: { action: 'delete' }, onDuplicate: { action: 'duplicate' }, onRequired: { action: 'required' }, onAddCustom: { action: 'add custom' }, onAddFixed: { action: 'add fixed' } },
} satisfies Meta<typeof DocumentsBuilder>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Custom documents, the second selected (actions row, green tint). */
export const CustomSelected: Story = {};
/** Nothing selected. */
export const NoneSelected: Story = { args: { selected: -1 } };
/** Fixed document: type locked, "Fixed" tag, system name under a renamed one. */
export const Fixed: Story = { args: { selected: 0, documents: [{ id: 'f0', name: 'Passport scan', sysName: 'Passport', type: 'Passport', fixed: true, required: true }, ...DOCS.slice(1)] } };
/** No documents yet. */
export const Empty: Story = { args: { documents: [], selected: -1 } };

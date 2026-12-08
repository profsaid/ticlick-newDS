import type { Meta, StoryObj } from '@storybook/react';
import { UploadDialog, DOC_OTHER } from './UploadDialog';

const DOCS = [
  { name: 'Passport', status: 'Approved' as const, at: '14 Nov 2026' },
  { name: 'Photo', status: 'Rejected' as const, at: '21 Nov 2026' },
  { name: 'CV', status: 'Approved' as const, at: '12 Nov 2026' },
  { name: 'Bank Statement', status: 'Not uploaded' as const },
  { name: 'Medical Certificate', status: 'Approved' as const, at: '10 Nov 2026' },
];
const FILE = { name: 'passport-scan.pdf', size: 245 * 1024 };

const meta = {
  title: 'Organisms/UploadDialog',
  component: UploadDialog,
  args: { participant: 'Omar Khaled', documents: DOCS, inline: true, inlineHeight: 760 },
  argTypes: {
    participant: { control: 'text' },
    count: { control: 'number' },
    doc: { control: 'text' },
    progress: { control: { type: 'number', min: -1, max: 100, step: 25 } },
    privacy: { control: 'select', options: ['Visible', 'Internal'] },
    notify: { control: 'boolean' },
    failed: { control: 'boolean' },
    drag: { control: 'boolean' },
    nameError: { control: 'boolean' },
    error: { control: 'text' },
    defaultOpen: { control: 'boolean' },
    inline: { control: 'boolean' },
    documents: { control: 'object' },
    file: { control: 'object' },
    onClose: { control: false },
    onUpload: { control: false },
  },
} satisfies Meta<typeof UploadDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Single participant, "Other document" (the default choice): name field, drop zone, who can see it, notify. */
export const Single: Story = {};
/** The document menu open: "Other document" first, then the required documents with their status. */
export const DocumentMenuOpen: Story = { args: { defaultOpen: true } };
/** Search inside the menu. */
export const DocumentMenuSearch: Story = { args: { defaultOpen: true, defaultQuery: 'pass' } };
/** A required document that is not uploaded yet: the admin uploads it for the participant. */
export const RequiredNotUploaded: Story = { args: { doc: 'Bank Statement' } };
/** A required document that already has a file: the yellow "This replaces …" note. */
export const ReplaceExisting: Story = { args: { doc: 'Passport', file: FILE } };
/** File chosen for an "Other document". */
export const FileChosen: Story = { args: { file: FILE, defaultName: 'Flight ticket' } };
/** "Who can see it" = Internal only: the notify line is hidden. */
export const PrivacyInternal: Story = { args: { file: FILE, defaultName: 'Flight ticket', privacy: 'Internal' } };
/** Uploading: progress bar, no Replace / remove, the button reads "Uploading…". */
export const Progress: Story = { args: { file: FILE, defaultName: 'Flight ticket', progress: 50 } };
/** The upload failed: red card with "Upload failed. Try again." */
export const UploadFailed: Story = { args: { file: FILE, defaultName: 'Flight ticket', failed: true } };
/** Upload pressed without a name. */
export const NameMissing: Story = { args: { file: FILE, nameError: true } };
/** A file of a wrong type or over 10 MB. */
export const FileError: Story = { args: { error: 'Only PDF, JPG or PNG files' } };
/** A file is dragged over the zone. */
export const DragOver: Story = { args: { drag: true } };
/** Bulk upload from the table selection (`bulkUploadModal`): only "Other document" is offered. */
export const Bulk: Story = { args: { participant: undefined, count: 3, documents: [], doc: DOC_OTHER } };
/** Bulk with a file chosen: the button reads "Upload to 3". */
export const BulkFileChosen: Story = { args: { participant: undefined, count: 3, documents: [], file: FILE, defaultName: 'Visa guide' } };

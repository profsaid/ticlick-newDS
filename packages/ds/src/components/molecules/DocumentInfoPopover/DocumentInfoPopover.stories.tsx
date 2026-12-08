import type { Meta, StoryObj } from '@storybook/react';
import { DocumentInfoPopover } from './DocumentInfoPopover';

const meta = {
  title: 'Molecules/DocumentInfoPopover',
  component: DocumentInfoPopover,
  // The prototype positions it fixed under the cell; here it sits in the flow.
  args: { doc: 'Passport', status: 'Approved', first: 'Aya', at: '12 Nov 2026', style: { position: 'relative' } },
  argTypes: { status: { control: 'select', options: ['Approved', 'Pending', 'Rejected', 'Not uploaded', 'Visible', 'Internal'] }, admin: { control: 'boolean' }, onAction: { action: 'action' }, onPrivacy: { action: 'privacy' } },
} satisfies Meta<typeof DocumentInfoPopover>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Approved: date, who uploaded, "Open document". */
export const Approved: Story = {};
/** Pending: Preview, Approve and Reject. */
export const Pending: Story = { args: { status: 'Pending', at: '14 Nov 2026' } };
/** Rejected with the reason: Open and Ask again. */
export const Rejected: Story = { args: { status: 'Rejected', at: '15 Nov 2026', why: 'Photo is blurry', by: 'Saeed Gamal' } };
/** Student was reminded, nothing uploaded yet: "Remind again" and "Upload for <name>". */
export const Notified: Story = { args: { status: 'Not uploaded', rem: '16 Nov 2026' } };
/** Nothing uploaded and no reminder. */
export const NotUploaded: Story = { args: { status: 'Not uploaded', at: undefined } };
/** Provided to the student: privacy switch (Visible / Internal). */
export const ProvidedVisible: Story = { args: { admin: true, status: 'Visible', at: '10 Nov 2026', by: 'Saeed Gamal' } };
/** Provided to the student, internal only. */
export const ProvidedInternal: Story = { args: { admin: true, status: 'Internal', at: '10 Nov 2026' } };
/** Provided to the student, nothing uploaded yet. */
export const ProvidedEmpty: Story = { args: { admin: true, status: 'Not uploaded' } };

import type { Meta, StoryObj } from '@storybook/react';
import { DocumentRow } from './DocumentRow';

const meta = {
  title: 'Molecules/DocumentRow',
  component: DocumentRow,
  decorators: [(S) => <div style={{ width: 760 }}><S /></div>],
  args: { kind: 'required', name: 'Passport', first: 'Aya', status: 'Approved', at: '12 Nov 2026' },
  argTypes: { kind: { control: 'select', options: ['required', 'provided', 'requested'] }, onOp: { action: 'op' }, onInfo: { action: 'info' } },
} satisfies Meta<typeof DocumentRow>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Required by the program: icon-only status cell on the right. */
export const RequiredApproved: Story = {};
export const RequiredPending: Story = { args: { name: 'Photo', status: 'Pending', at: '14 Nov 2026' } };
export const RequiredRejected: Story = { args: { name: 'CV', status: 'Rejected', at: '15 Nov 2026', why: 'Photo is blurry' } };
export const RequiredNotUploaded: Story = { args: { name: 'Bank Statement', status: 'Not uploaded', at: undefined } };
/** Not uploaded but the student was reminded: the cell shows Notified. */
export const RequiredNotified: Story = { args: { name: 'Medical Certificate', status: 'Not uploaded', at: undefined, remind: '16 Nov 2026' } };
/** Provided to the student, visible: lock button makes it internal. */
export const ProvidedVisible: Story = { args: { kind: 'provided', name: 'Flight ticket', status: 'Visible', by: 'Saeed Gamal', at: '10 Nov 2026' } };
export const ProvidedInternal: Story = { args: { kind: 'provided', name: 'Visa letter', status: 'Internal', by: 'Saeed Gamal', at: '10 Nov 2026' } };
/** Requested from the student, not uploaded: reminder, upload and delete buttons. */
export const RequestedNotUploaded: Story = { args: { kind: 'requested', name: 'Birth certificate', status: 'Not uploaded' } };
export const RequestedNotified: Story = { args: { kind: 'requested', name: 'Birth certificate', status: 'Not uploaded', rem: '16 Nov 2026' } };
export const RequestedUploaded: Story = { args: { kind: 'requested', name: 'Birth certificate', status: 'Uploaded', at: '17 Nov 2026', upBy: 'Saeed Gamal' } };

import type { Meta, StoryObj } from '@storybook/react';
import { DocumentStatusIcon } from './DocumentStatusIcon';

const meta = {
  title: 'Molecules/DocumentStatusIcon',
  component: DocumentStatusIcon,
  args: { doc: 'Passport', status: 'Approved' },
  argTypes: {
    status: { control: 'select', options: ['Approved', 'Pending', 'Rejected', 'Notified', 'Not uploaded', 'Sent', 'Opened', 'Downloaded', 'Visible', 'Internal'] },
    tip: { control: 'text' }, why: { control: 'text' }, at: { control: 'text' },
  },
} satisfies Meta<typeof DocumentStatusIcon>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Tick on green. Tooltip: "Approved · date". */
export const Approved: Story = { args: { at: '12 Nov 2026' } };
/** Clock on yellow. */
export const Pending: Story = { args: { status: 'Pending' } };
/** X on red. Tooltip: "Rejected · reason". */
export const Rejected: Story = { args: { status: 'Rejected', why: 'Photo is blurry' } };
/** Bell on blue: a reminder was sent and the student has not uploaded yet. */
export const Notified: Story = { args: { status: 'Notified' } };
/** Dashed circle with a dash. */
export const NotUploaded: Story = { args: { status: 'Not uploaded' } };

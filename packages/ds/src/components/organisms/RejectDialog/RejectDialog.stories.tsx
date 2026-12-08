import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { RejectDialog } from './RejectDialog';
import { RejectReasonPanel } from './RejectReasonPanel';

const meta = {
  title: 'Organisms/RejectDialog',
  component: RejectDialog,
  args: { name: 'Mariam Lotfy', applications: 3, inline: true, inlineHeight: 560 },
  argTypes: {
    name: { control: 'text' },
    applications: { control: 'number' },
    reason: { control: 'select', options: ['', 'Documents incomplete', 'Does not meet requirements', 'English below requirement', 'Duplicate application', 'Other'] },
    note: { control: 'text' },
    notify: { control: 'boolean' },
    error: { control: 'boolean' },
    reasons: { control: 'object' },
    inline: { control: 'boolean' },
    onReject: { control: false },
    onClose: { control: false },
  },
} satisfies Meta<typeof RejectDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

/** "Reject <name>'s application?" with no reason chosen yet. */
export const Default: Story = {};
/** One reason chosen (radio chip, purple). */
export const ReasonChosen: Story = { args: { reason: 'Documents incomplete', note: 'Please send a clear copy of the passport.' } };
/** "Other" needs a note: the label gets the red star. */
export const OtherNeedsNote: Story = { args: { reason: 'Other' } };
/** Reject pressed without a reason. */
export const NoReasonError: Story = { args: { error: true } };
/** A student with one application: singular wording. */
export const SingleApplication: Story = { args: { name: 'Omar Khaled', applications: 1, reason: 'Duplicate application' } };

/** The document reject block of the document viewer's side panel: a chip writes its reason into the box as its own line, a second press removes the line, typed text stays. */
export const DocumentReject: Story = {
  render: () => {
    const [v, setV] = useState('Expired\nThe photo is cropped');
    return (
      <div style={{ width: 340 }} className="border border-primary-100 rounded-xl overflow-hidden">
        <RejectReasonPanel firstName="Lina" value={v} onChange={setV} />
      </div>
    );
  },
};
/** Revoking the approval of an approved document: other heading, empty box. */
export const DocumentRevoke: Story = {
  render: () => (
    <div style={{ width: 340 }} className="border border-primary-100 rounded-xl overflow-hidden">
      <RejectReasonPanel heading="Why are you revoking the approval?" firstName="Lina" />
    </div>
  ),
};
/** Reject pressed with an empty box. */
export const DocumentRejectError: Story = {
  render: () => (
    <div style={{ width: 340 }} className="border border-primary-100 rounded-xl overflow-hidden">
      <RejectReasonPanel firstName="Lina" error />
    </div>
  ),
};

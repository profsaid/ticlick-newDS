import type { Meta, StoryObj } from '@storybook/react';
import { DatesLogPopover } from './DatesLogPopover';
import type { DatesLogEntry } from './DatesLogPopover';

const SET: DatesLogEntry = { who: 'Hana Adel', act: 'set the dates', det: '01 Jun 2027 – 30 Sep 2027', at: '2026-11-20' };
const APPROVED: DatesLogEntry = { who: 'Saeed Gamal', adm: true, act: 'approved the dates', at: '2026-11-27' };
const REJECTED: DatesLogEntry = { who: 'Saeed Gamal', adm: true, act: 'rejected the dates', det: 'Reason: Dates clash with the host company season', at: '2026-11-27' };

const meta = {
  title: 'Molecules/DatesLogPopover',
  component: DatesLogPopover,
  args: { name: 'Hana Adel', start: '01 Jun 2027', end: '30 Sep 2027', state: 'Waiting', log: [SET] },
  argTypes: {
    state: { control: 'inline-radio', options: ['Waiting', 'Approved', 'Rejected'] },
    defaultMode: { control: 'inline-radio', options: ['view', 'edit', 'reject'] },
    log: { control: 'object' },
    anchor: { control: false },
    onApprove: { control: false },
    onReject: { control: false },
    onSave: { control: false },
    onClose: { control: false },
  },
} satisfies Meta<typeof DatesLogPopover>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Waiting for the admin: history, Edit dates, Reject, Approve. */
export const Waiting: Story = {};
/** Approved by the admin. No Reject / Approve. */
export const Approved: Story = { args: { state: 'Approved', log: [SET, APPROVED] } };
/** Rejected with a reason in the history. */
export const Rejected: Story = { args: { state: 'Rejected', log: [SET, REJECTED] } };
/** The admin set the dates; approved at once. */
export const SetByAdmin: Story = { args: { state: 'Approved', log: [{ who: 'Saeed Gamal', adm: true, act: 'set the dates', det: '01 Jun 2027 – 30 Sep 2027', at: '2026-11-20' }] } };
/** After a change: "edited the dates" with the old and new dates. */
export const EditedByAdmin: Story = { args: { state: 'Approved', log: [SET, { who: 'Saeed Gamal', adm: true, act: 'edited the dates', det: '01 Jun 2027 – 30 Sep 2027  →  05 Jun 2027 – 25 Sep 2027', at: '2026-11-28' }] } };
/** Edit dates: the participant has not entered them yet. */
export const AddDates: Story = { args: { start: '—', end: '—', log: [] } };
/** Edit dates: changing the dates the participant entered (Back returns to the history). */
export const EditDates: Story = { args: { defaultMode: 'edit' } };
/** Edit dates with a validation error. */
export const EditDatesError: Story = { args: { start: '—', end: '—', log: [], editError: 'Pick both dates.' } };
/** Reject: a reason is required. */
export const RejectDates: Story = { args: { defaultMode: 'reject' } };
/** Reject without a reason. */
export const RejectDatesError: Story = { args: { defaultMode: 'reject', rejectError: true } };

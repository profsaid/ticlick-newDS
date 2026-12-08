import type { Meta, StoryObj } from '@storybook/react';
import { Banner } from './Banner';
import { Button } from '@/components/atoms/Button';

const meta = {
  title: 'Molecules/Banner',
  component: Banner,
  decorators: [(S) => <div style={{ width: 720 }}><S /></div>],
  argTypes: { tone: { control: 'inline-radio', options: ['hint', 'success', 'danger'] }, layout: { control: 'inline-radio', options: ['card', 'alert', 'strip'] }, action: { control: false } },
} satisfies Meta<typeof Banner>;
export default meta;
type Story = StoryObj<typeof meta>;

/** `hintBox`: secondary-100 hint above a panel. */
export const Hint: Story = { args: { tone: 'hint', children: 'Add a stage first. Rules and reminders belong to a stage.' } };
/** Study Abroad review: approved header with Revoke. */
export const SuccessApproved: Story = {
  args: { tone: 'success', layout: 'card', title: 'Approved by Saeed Gamal · 5 days ago', children: 'All 3 school applications are approved, and any the student adds later with the same application.', action: <Button variant="white" size="40" className="!px-3">Revoke approval</Button>, className: 'mb-4' },
};
/** Study Abroad review: rejected header with Reopen. */
export const DangerRejected: Story = {
  args: { tone: 'danger', layout: 'card', title: 'Rejected by Saeed Gamal · 3 days ago', children: 'Does not meet requirements', action: <Button variant="white" size="40" className="!px-3">Reopen review</Button>, className: 'mb-4' },
};
/** Failed reminders notice with a link at the end. */
export const DangerAlert: Story = {
  args: { tone: 'danger', layout: 'alert', children: '1,605 failed reminders need attention — resend to avoid missed follow-ups.', action: <button type="button" className="ml-auto font-medium underline">Failed Reminders</button>, className: 'mt-4' },
};
/** Review peek: one-line approved strip. */
export const SuccessStrip: Story = { args: { tone: 'success', layout: 'strip', children: 'Approved by Saeed Gamal · 5 days ago' } };
/** Review peek: one-line rejected strip. */
export const DangerStrip: Story = { args: { tone: 'danger', layout: 'strip', children: 'Rejected · Does not meet requirements' } };

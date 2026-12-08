import type { Meta, StoryObj } from '@storybook/react';
import { LeadBar } from './LeadBar';

const meta = {
  title: 'Study Abroad/LeadBar',
  component: LeadBar,
  args: { name: 'Omar Hassan', info: 'BSc Mechanical Engineering, Cairo University · GPA 3.1 · IELTS 6.0 · Budget ≤ EGP 600k / year · Egyptian' },
  decorators: [(S) => <div style={{ width: 904 }}><S /></div>],
} satisfies Meta<typeof LeadBar>;
export default meta;
type Story = StoryObj<typeof meta>;

/** A student is picked: "Finding programs for Omar Hassan". */
export const Default: Story = {};
/** Only details typed into Student Details, no student picked. */
export const FromStudentDetails: Story = { args: { name: 'This student', title: 'Checking fit for the details in Student Details', info: 'GPA 3.2 · IELTS 6.5' } };

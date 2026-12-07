import type { Meta, StoryObj } from '@storybook/react';
import { ReportDialog } from './ReportDialog';

const meta = {
  title: 'Study Abroad/ReportDialog',
  component: ReportDialog,
  args: { subject: 'Technical University of Munich', inline: true, open: true },
} satisfies Meta<typeof ReportDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const Filled: Story = { args: { field: 'Tuition fees', text: 'The 2027 tuition on the school website is € 6,500 per semester, not € 6,000.' } };
export const WithErrors: Story = { name: 'With errors', args: { text: 'Too short', errors: { f: 'Choose what is incorrect.', t: 'Tell us a bit more (at least 10 characters).' } } };

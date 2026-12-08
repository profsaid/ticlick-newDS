import type { Meta, StoryObj } from '@storybook/react';
import { CrmProposalCard } from './CrmProposalCard';
import { PROGRAM, SCHOOL, studentFor } from '../_shared/saData';

const tum = PROGRAM['tum-msc-mechanical-engineering'];
const meta = {
  title: 'Study Abroad/CrmProposalCard',
  component: CrmProposalCard,
  args: { program: tum, school: SCHOOL.tum, student: studentFor('saeed'), by: 'Ahmed Mashaikh', showRecognition: true },
  decorators: [(S) => <div style={{ width: 904 }}><S /></div>],
} satisfies Meta<typeof CrmProposalCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const NoReplyYet: Story = { name: 'No reply yet' };
export const InterestedAndApplied: Story = { name: 'Interested and applied', args: { answer: 'yes', applied: true, views: 5, questions: 2, note: "Tuition-free and starts in April, so you won't lose a semester. Your IELTS 6.0 is enough." } };
export const NotForMe: Story = { name: 'Not for me', args: { answer: 'no', views: 1, program: PROGRAM['kit-msc-electrical-engineering'], school: SCHOOL.kit } };
export const Recommended: Story = { args: { recommended: true, answer: 'yes', views: 2, program: PROGRAM['rwth-msc-mechanical-engineering'], school: SCHOOL.rwth } };

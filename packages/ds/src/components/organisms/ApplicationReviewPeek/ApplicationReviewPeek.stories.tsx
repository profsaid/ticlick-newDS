import type { Meta, StoryObj } from '@storybook/react';
import { ApplicationReviewPeek, type ApplicationReviewPeekProps, type PeekSchool, type PeekSection } from './ApplicationReviewPeek';

/** Sample = application SA16 of the prototype (`S.T.saApps`). */
const SCHOOLS: PeekSchool[] = [
  { id: 'SS160', major: 'MSc Mechanical Engineering', school: 'University of Bonn', country: 'Germany', level: 'Master', status: 'Preparing', awaiting: true, intake: 'Feb 2027', channel: 'Direct' },
  { id: 'SS161', major: 'BSc Computer Science', school: 'Humboldt University of Berlin', country: 'Germany', level: 'Bachelor', status: 'Preparing', awaiting: true, intake: 'Oct 2027', channel: 'ApplyBoard', fee: '€110' },
  { id: 'SS162', major: 'MBA', school: 'Freie Universität Berlin', country: 'Germany', level: 'Master', status: 'Preparing', awaiting: true, intake: 'Sep 2027', channel: 'Edvoy', fee: '€50' },
];
const SECTIONS: PeekSection[] = [
  { title: 'Main Information', tag: 'Core', rows: [['Full Name', 'Malak Sabry'], ['Email', 'malak.sabry@mail.com'], ['Phone Number', '+20 1044458360'], ['Date of Birth', '12 Mar 2004'], ['Gender', 'Male'], ['Nationality', 'Jordan']] },
  { title: 'Education', tag: 'Core', rows: [['Highest qualification', 'Secondary school (Thanaweya Amma)'], ['School / University', 'Cairo University'], ['GPA / Grade', '87%'], ['Graduation year', '2025']] },
  { title: 'English test', tag: 'Core', rows: [['English test', 'IELTS Academic'], ['Score', '6.5'], ['Test date', '14 Sep 2026']] },
  { title: 'Program questions', tag: 'Program', rows: [['Why do you want to study abroad?', 'I want a degree that is recognised internationally and practical experience in my field before returning to work in Egypt.'], ['Preferred intake', 'Feb 2027'], ['Yearly budget (tuition + living)', 'EGP 1.4M'], ['Who pays for your studies?', 'Scholarship'], ['Previous visa refusal?', 'No']] },
];
const BASE: ApplicationReviewPeekProps = {
  name: 'Malak Sabry', code: '#APP-2610077', submitted: '17 Nov 2026', status: 'Pending', schools: SCHOOLS, sections: SECTIONS,
  documents: [{ name: 'Passport', status: 'Pending' }, { name: 'Photo', status: 'Not uploaded' }, { name: 'CV', status: 'Pending' }, { name: 'Bank Statement', status: 'Approved' }, { name: 'Medical Certificate', status: 'Pending' }],
  position: { index: 2, total: 600 }, inlineHeight: 1100,
};

const meta: Meta<typeof ApplicationReviewPeek> = {
  title: 'Organisms/ApplicationReviewPeek',
  component: ApplicationReviewPeek,
  parameters: { layout: 'fullscreen' },
  decorators: [(S) => <div style={{ width: 480 }}><S /></div>],
};
export default meta;
type Story = StoryObj<typeof ApplicationReviewPeek>;

/** Pending review: "n of m pending", Reject / Approve bar. */
export const Pending: Story = { args: BASE };
/** Second school chosen. */
export const SecondSchool: Story = { args: { ...BASE, schoolIndex: 1 } };
/** First of the pending list: Previous disabled. */
export const FirstPending: Story = { args: { ...BASE, position: { index: 0, total: 600 } } };
/** Last of the pending list: Next disabled. */
export const LastPending: Story = { args: { ...BASE, position: { index: 599, total: 600 } } };
/** Every document approved: no "not approved yet" line. */
export const AllDocumentsApproved: Story = { args: { ...BASE, documents: BASE.documents.map((d) => ({ ...d, status: 'Approved' })) } };
/** Approved. */
export const Approved: Story = { args: { ...BASE, status: 'Approved', decision: 'Approved by Saeed Gamal · 2 Dec 2026', position: undefined } };
/** Rejected. */
export const Rejected: Story = { args: { ...BASE, status: 'Rejected', decision: 'Rejected · Does not meet requirements', position: undefined } };
/** One school program: singular copy. */
export const SingleSchool: Story = { args: { ...BASE, schools: SCHOOLS.slice(0, 1) } };

import type { Meta, StoryObj } from '@storybook/react';
import { TooltipProvider } from '@/components/atoms/TooltipProvider';
import { ApplicationTab } from './ApplicationTab';
import { Icon } from '@/components/atoms/Icon';

const meta: Meta<typeof ApplicationTab> = {
  title: 'Organisms/ApplicationTab',
  component: ApplicationTab,
  parameters: { layout: 'fullscreen' },
  decorators: [(S) => <TooltipProvider><div className="px-6 py-4 prof-body bg-white" style={{ width: 1248 }}><S /></div></TooltipProvider>],
};
export default meta;
type Story = StoryObj<typeof ApplicationTab>;

const MAIN = { key: 'pmain', title: 'Main Information', fields: [
  { label: 'Full Name', value: 'Omar Khaled' }, { label: 'Email', value: 'omar.khaled@mail.com' }, { label: 'Phone Number', value: '+20 1044331656' }, { label: 'Whatsapp Number', value: '+20 1044331656' },
  { label: 'Date of Birth', value: '12 Dec 1991' }, { label: 'Gender', value: 'Male' }, { label: 'English Level', value: 'Beginner' }] };
const PERS = { key: 'ppers', title: 'Personal Information', fields: [{ label: 'Nationality', value: 'Egypt' }, { label: 'Country of Residence', value: 'Egypt' }, { label: 'City', value: 'Cairo' }] };

/** Participant Application tab (`exProfBody`): Main and Personal Information. */
export const Fields: Story = { args: { layout: 'fields', sections: [MAIN, PERS] } };
/** A section collapsed. */
export const FieldsCollapsed: Story = { args: { layout: 'fields', sections: [MAIN, { ...PERS, open: false }] } };
/** v1.1.0: the title is followed by (answered %), the application code and the status pill. */
export const FieldsWithHead: Story = { args: { layout: 'fields', sections: [MAIN, PERS], head: { percent: 9, code: 'APP-2611000', status: 'In progress' } } };
/** The Main Info tab: the Main Information card alone, no title row. */
export const MainInfoOnly: Story = { args: { layout: 'fields', hideHeader: true, sections: [MAIN] } };
/** Work & Travel: the program's own questions (`wtAppTab`), first section open. */
export const Questions: Story = {
  args: {
    layout: 'questions', head: { percent: 27, code: 'APP-2611005', status: 'Approved by partner' }, summary: '11 sections · 141 questions',
    sections: [
      { key: 'wt0', title: 'Personal Information', count: '24 questions', fields: [
        { label: 'Surnames" اسم العائلة" كما هو بجواز السفر', value: 'GAMAL', required: true }, { label: 'Given Name "الاسم واسم الاب واسم الجد باللغة الانجليزية" كما هو بجواز السفر', value: 'SAEED AHMED', required: true, wide: true },
        { label: 'Martial Status', value: 'SINGLE', required: true }, { label: 'Date of Birth', value: '12 Mar 2004', required: true }] },
      { key: 'wt1', title: 'Education', count: '12 questions', open: false, fields: [] },
    ],
  },
};
/** Study Abroad (`saAppTab`) with the side column slot and the decision bar. */
export const Review: Story = {
  args: {
    layout: 'review', submitted: '17 Nov 2026', statusPill: <span className="pill !h-7 bg-yellow-100 text-yellow-800">Pending review</span>,
    sections: [
      { key: 'samain', title: 'Main Information', tag: 'Core Application', fields: [{ label: 'Full Name', value: 'Malak Sabry' }, { label: 'Nationality', value: 'Jordan' }] },
      { key: 'saprog', title: 'Program questions', tag: 'Program questions', fields: [{ label: 'Why do you want to study abroad?', value: 'I want a degree that is recognised internationally and practical experience in my field before returning to work in Egypt.' }] },
    ],
    aside: <div className="card !rounded-xl p-4 text-sm text-grey-600">Documents and School applications cards go here.</div>,
    banner: <div className="rounded-xl bg-green-50 border border-green-100 px-4 py-3 mb-4 flex items-center gap-3"><Icon name="v:tickCircle" size={20} color="var(--c-green-500)" /><div className="flex-1 text-sm font-medium text-green-800">Approved by Saeed Gamal · 5 days ago</div></div>,
  },
};

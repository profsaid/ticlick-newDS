import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ProfilePage } from '@/components/templates/ProfilePage';
import { Icon } from '@/components/atoms/Icon';
import { Banner } from '@/components/molecules/Banner';
import { ApplicationTab } from '@/components/organisms/ApplicationTab';
import { ChannelActions, Assignee, InfoGrid, Initials } from './_shared/profile';

export default { title: 'Pages/Study Abroad/Student Profile', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;

const f = (label: string, value: string) => ({ label, value });
const SECTIONS = [
  { key: 'samain', title: 'Main Information', tag: 'Core Application', fields: [f('Full Name', 'Omar Khaled'), f('Email', 'omar.khaled@mail.com'), f('Phone Number', '+20 1044331656'), f('Date of Birth', '12 Mar 2004'), f('Gender', 'Male'), f('Nationality', 'Egypt')] },
  { key: 'saedu', title: 'Education', tag: 'Core Application', fields: [f('Highest qualification', "Bachelor's degree"), f('School / University', 'Cairo University'), f('GPA / Grade', '2.8 / 4.0'), f('Graduation year', '2024')] },
  { key: 'saeng', title: 'English test', tag: 'Core Application', fields: [f('English test', 'IELTS Academic'), f('Score', '6.5'), f('Test date', '14 Sep 2026')] },
  { key: 'saprog', title: 'Program questions', tag: 'Program questions', fields: [f('Why do you want to study abroad?', 'I want a degree that is recognised internationally and practical experience in my field before returning to work in Egypt.'), f('Preferred intake', 'Sep 2027'), f('Yearly budget (tuition + living)', 'EGP 900k'), f('Who pays for your studies?', 'Parents'), f('Previous visa refusal?', 'No')] },
];
const DOCS: [string, string][] = [['Passport', '18'], ['Photo', '17'], ['CV', '16'], ['Bank Statement', '15'], ['Medical Certificate', '14']];

const Aside = () => (
  <>
    <div className="card !rounded-xl overflow-hidden">
      <div className="h-14 px-4 flex items-center justify-between"><h2 className="text-base font-medium text-grey-1000">Documents</h2><span className="text-xs text-grey-600">5 of 5 approved</span></div>
      {DOCS.map(([n, d]) => (
        <div key={n} className="px-4 py-3 border-t border-primary-100 flex items-center gap-3">
          <span className="w-9 h-9 rounded-xl bg-primary-50 text-primary-1000 flex items-center justify-center shrink-0"><Icon name="v:file" size={18} /></span>
          <div className="flex-1 min-w-0 leading-tight"><div className="text-sm font-medium text-grey-1000">{n}</div><div className="text-xs text-grey-600">Uploaded {d} Nov 2026</div></div>
          <span className="pill !h-6 !text-[11px] bg-green-100 text-green-700">Approved</span>
          <Icon name="v:chevR" size={16} color="var(--c-grey-600)" />
        </div>
      ))}
    </div>
    <div className="card !rounded-xl overflow-hidden">
      <div className="h-14 px-4 flex items-center justify-between"><div className="flex items-center gap-2"><h2 className="text-base font-medium text-grey-1000">School applications</h2><span className="pcount text-xs text-primary-1000 bg-primary-100 rounded-full px-1.5">1</span></div><button type="button" className="text-sm font-medium text-primary-1000">Open in Applications</button></div>
      <div className="px-4 py-3 border-t border-primary-100 flex items-center gap-3">
        <div className="flex-1 min-w-0 leading-tight"><div className="text-sm font-medium text-grey-1000">MSc Mechanical Engineering</div><div className="text-xs text-grey-600">Technical University of Munich · Germany · Master</div></div>
        <span className="pill !h-6 !text-[11px] bg-green-100 text-green-700">Offer accepted</span>
      </div>
    </div>
  </>
);

const Page = () => {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  return (
    <ProfilePage
      route="sa/profile"
      profile={{
        backLabel: 'Back to Applications', avatar: <Initials text="OK" badge />,
        name: <><span>Omar Khaled</span><span className="text-sm font-normal text-grey-600">#APP-2610125</span></>,
        sub: <span className="pill !h-7 bg-primary-100 text-primary-1000 !text-xs">MSc Mechanical Engineering · Technical University of Munich</span>,
        right: <ChannelActions skype lead={<span className="h-10 flex items-center gap-1 p-1 rounded-xl border border-primary-200 bg-white"><span className="pill !h-8 bg-yellow-100 text-yellow-800">Docs missing</span><button type="button" className="w-8 h-8 rounded-lg hover:bg-primary-50 inline-flex items-center justify-center text-grey-800" aria-label="Add label"><Icon name="v:plus" size={16} /></button></span>} />,
        statusLabel: 'Current Status', status: 'Profile', stages: ['Profile', 'Shortlist', 'Applied', 'Offer', 'Visa', 'Travel'], current: 0,
        info: <InfoGrid items={[['v:user', 'Assigned to', <Assignee key="a" name="Mohamed Saeed" />], ['v:building', 'Partner', 'Elif Campus German'], ['v:airplane', 'Visa Result', '—'], ['v:calendar', 'Start & End Date', '01 Jun 2027 : 30 Sep 2027']]} last={<span className="pill !h-9 bg-green-100 text-green-700 !text-sm shrink-0">Approved</span>} />,
        tabs: ['Application', 'Proposals', 'Universities Applications', 'Programs Interested', 'Appointments', 'Documents', 'Tasks', 'Activity Logs'], tab: 'Application',
        children: (
          <ApplicationTab
            layout="review" submitted="1 Nov 2026" statusPill={<span className="pill !h-7 bg-green-100 text-green-700">Approved</span>}
            banner={<Banner tone="success" layout="card" title="Approved by Saeed Gamal · 19 Nov 2026" action={<span className="text-xs text-grey-600">Can&apos;t revoke</span>} className="mb-4">All 1 school application are approved, and any the student adds later with the same application.</Banner>}
            sections={SECTIONS.map((s) => ({ ...s, open: open[s.key] !== false }))} onToggle={(k, o) => setOpen({ ...open, [k]: o })} aside={<Aside />}
          />
        ),
      }}
    />
  );
};

/** `#sa/profile` — `pgProfile` (Study Abroad): Omar Khaled #APP-2610125, approved application with Documents and School applications side cards. */
export const Default: Story = { render: () => <Page /> };

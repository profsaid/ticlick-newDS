// Page `LeadProfile` — one component per state; ../routes.ts says which one each route renders.
import { useState } from 'react';
import { ProfilePage } from '@/components/templates/ProfilePage';
import { Button } from '@/components/atoms/Button';
import { Icon } from '@/components/atoms/Icon';
import { ApplicationTab } from '@/components/organisms/ApplicationTab';
import { ProfileHeaderDot, ProfileHeaderDropdown } from '@/components/molecules/ProfileHeaderDropdown';
import { ChannelActions, Initials } from '@/components/templates/ProfilePage/parts';
import { Avatar } from '@/components/atoms/Avatar';
import { CopyText } from '@/components/molecules/CopyText';
import { EditableField } from '@/components/molecules/EditableField';

const MAIN = { key: 'pmain', title: 'Main Information', fields: [
  { label: 'Full Name', value: 'Omar Khaled' }, { label: 'Email', value: <CopyText value="omar.khaled@mail.com" label="Email" /> }, { label: 'Phone Number', value: <CopyText value="+20 1001234560" label="Phone number" /> }, { label: 'Whatsapp Number', value: <CopyText value="" label="WhatsApp number" /> },
  { label: 'Date of Birth', value: '1 Jan 2002' }, { label: 'Gender', value: 'Male' }, { label: 'English Level', value: 'Beginner' }] };
const PERS = { key: 'ppers', title: 'Personal Information', fields: [{ label: 'Nationality', value: 'Egypt' }, { label: 'Country of Residence', value: '' }, { label: 'City', value: '' }] };

const Item = ({ icon, label, children }: { icon: string; label: string; children: React.ReactNode }) => (
  <div className="flex items-center gap-2 text-sm text-grey-600"><Icon name={icon} size={16} color="var(--c-grey-600)" /><span>{label}</span><span className="font-medium text-grey-900">{children}</span></div>
);
const Info = () => (
  <div className="flex items-center gap-x-8 gap-y-2 flex-wrap mt-4 px-1">
    <Item icon="v:building" label="Partner"><span className="lp-edit"><EditableField type="single" label="Partner" value="" /></span></Item>
    <Item icon="v:calendar" label="Next Follow Up">—</Item>
    <Item icon="v:activity" label="Last Update">27 Nov 2026, 2:11 PM</Item>
  </div>
);

const Page = () => {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  return (
    <ProfilePage
      route="lead"
      profile={{
        backLabel: 'Back to Leads', gap: true, avatar: <Initials text="OK" />,
        name: <><span>Omar Khaled</span><span className="text-sm font-normal text-grey-600">#9847253</span><CopyText variant="button" value={"Omar Khaled\n+20 1001234560\nomar.khaled@mail.com"} label="Name, phone and email" /></>,
        sub: <><ProfileHeaderDropdown variant="pdd" value="Facebook Ads" /><ProfileHeaderDot /><ProfileHeaderDropdown variant="pdd" value="Beginner" /></>,
        right: <ChannelActions end={<Button variant="primary" size="40" iconLeft="v:enroll" iconSize={18} className="!px-3">Enroll</Button>} lead={<><Button variant="white" size="40" className="!px-3"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20.5 7.27V17c0 2.5-1 3.5-3.5 3.5H7c-2.5 0-3.5-1-3.5-3.5V7.27M3 3h18v4.27H3zM9.5 12h5" /></svg>Archive</Button><div className="lp-lbl min-h-10 flex items-center rounded-xl border border-primary-200 bg-white px-1 max-w-[320px]"><EditableField type="multi" label="Labels" value={['Returning']} pill={() => 'bg-primary-100 text-primary-1000'} /></div></>} />,
        statusLabel: 'Current Status', status: 'No Answer', stages: ['Qualified', 'High Q', 'No Answer', 'Contacted', 'Canceled', 'Interested', 'Price', 'Enrolled', 'Screened', 'Not Qualified'], current: 2,
        assigned: <span className="ml-auto text-xs text-grey-600 inline-flex items-center gap-1.5">Assigned to <span className="lp-edit"><EditableField type="single" label="Assigned to" value="Saad Mohamed" render={(v: string) => <><Avatar name={v} size={20} /><span className="cell">{v}</span></>} /></span></span>, info: <Info />,
        tabs: ['Application', 'Programs Interested', 'Majors Interested', 'Appointments', 'Documents', 'Tasks', 'Activity Logs'], tab: 'Application',
        children: <ApplicationTab layout="fields" lead sections={[MAIN, PERS].map((s) => ({ ...s, open: open[s.key] !== false }))} onToggle={(k, o) => setOpen({ ...open, [k]: o })} />,
      }}
    />
  );
};

/** `#lead` — `pgLead`: Omar Khaled #9847253, Current Status No Answer (10-stage pipeline), Application tab. */
export const Default = () => <Page />;

import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { DashboardPage } from '@/components/templates/DashboardPage';
import { StatCard } from '@/components/molecules/StatCard';
import { Card } from '@/components/molecules/Card';
import { BarList, type BarListRow } from '@/components/molecules/BarList';
import { Tag } from '@/components/atoms/Tag';
import { Icon } from '@/components/atoms/Icon';
import { DataTable } from '@/components/organisms/DataTable';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { fixtureColumns, fixtureRows, renderCell, type TableFixture } from './_shared/cells';
import employee from './fixtures/dashboard__employee.json';

export default { title: 'Pages/Dashboard/Dashboard', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;

const TABS = [{ label: 'Lead Management' }, { label: 'Programs' }, { label: 'Accounting' }, { label: 'Employee' }];
const P = 'var(--c-primary-1000)', P7 = 'var(--c-primary-700)', P5 = 'var(--c-primary-500)', S = 'var(--c-secondary-1000)', S5 = 'var(--c-secondary-500)';
const bars = (rows: Array<[string, number, string?]>): BarListRow[] => rows.map(([label, value, color]) => ({ label, value, color }));
const who = (name: string, sub?: string) => renderCell({ k: 'who', name, sub });

/** Filter chips above every tab (`chips`). The prototype draws them as plain buttons. */
const Chips = () => (
  <div className="flex items-center gap-2 mb-4">
    {['Program Name', 'Last 30 Days', 'All staff'].map((c) => (
      <button key={c} type="button" className="h-10 px-3 rounded-xl border border-primary-200 bg-white text-sm text-grey-800 inline-flex items-center gap-2 hover:bg-primary-50">{c}<Icon name="v:chevD" size={14} /></button>
    ))}
  </div>
);
const Kpis = ({ cols, items }: { cols: number; items: Array<[string, string, string | undefined, string]> }) => (
  <div className={`grid grid-cols-${cols} gap-4`}>{items.map(([l, v, sub, ic]) => <StatCard key={l} label={l} value={v} sub={sub} icon={ic} />)}</div>
);
const ViewAll = () => <button type="button" className="text-sm text-primary-1000 hover:underline">View all</button>;
const NPS = ['Mohamed Ali', 'Aya Alaa', 'Saad Mohamed', 'Ahmed Mashaikh'];

const LeadManagement = () => (
  <>
    <Chips />
    <Kpis cols={6} items={[['Total Leads', '1,500', '+12% vs last month', 'vx:profile-2user'], ['New Leads', '312', 'Last 30 days', 'vx:profile-2user'], ['Conversion', '46', '3.1% rate', 'v:tickCircle'], ['Avg Response Time', '1.4d', undefined, 'vx:clock'], ['Follow-ups Created', '120', undefined, 'vx:calendar'], ['Avg Converted Time', '21d', undefined, 'vx:chart']]} />
    <div className="grid grid-cols-3 gap-4 mt-4">
      <Card variant="titled" title="Top Performance" right={<ViewAll />}>
        {NPS.map((n, i) => (
          <div key={n} className={`flex items-center gap-3 py-2 ${i ? 'border-t border-primary-100' : ''}`}>
            {who(n, `${[412, 355, 120, 48][i]} Leads · ${[14, 11, 4, 1][i]} Converted`)}
            <span className="ml-auto text-sm font-medium text-green-500 tnum">{[3.4, 3.1, 3.3, 2.1][i]}%</span>
          </div>
        ))}
      </Card>
      <Card variant="titled" title="Need Attention">
        {([['No activity in 7+ days', 220, 'red', 'Alert'], ['Missed follow-ups', 18, 'red', 'Alert'], ['Unassigned staff', 64, 'secondary', 'Alert'], ['No outreach to hot leads in 48h', 3, 'secondary', 'Hot']] as const).map(([l, n, tone, t], i) => (
          <div key={l} className={`flex items-center gap-3 py-2.5 ${i ? 'border-t border-primary-100' : ''}`}>
            <div className="leading-tight"><div className="text-sm font-medium text-grey-1000">{n} Leads</div><div className="text-xs text-grey-600">{l}</div></div>
            <Tag tone={tone} className="ml-auto !h-7 !text-xs">{t}</Tag>
          </div>
        ))}
      </Card>
      <Card variant="titled" title="English Level"><BarList max={140} rows={bars([['Upper Intermediate', 140, P], ['Intermediate', 101, P7], ['Advanced', 36, P5], ['Lower Intermediate', 25, S], ['Beginner', 4, S5]])} /></Card>
    </div>
    <div className="grid grid-cols-2 gap-4 mt-4">
      <Card variant="titled" title="Leads by Status"><BarList max={742} rows={bars([['No Answer', 742], ['Qualified', 246], ['Contacted', 231], ['Interested', 90], ['High Q', 72], ['Screened', 64], ['Price', 59], ['Not Qualified', 39], ['Canceled', 31], ['Enrolled', 26, 'var(--c-green-500)']])} /></Card>
      <Card variant="titled" title="Lead Source"><BarList max={190} rows={bars([['Instagram Ads', 190, P], ['Facebook Ads', 160, P7], ['TikTok', 96, S], ['Website', 64, P5], ['Referral', 22, S5]])} /></Card>
    </div>
  </>
);
const Programs = () => (
  <>
    <Chips />
    <Kpis cols={4} items={[['Active Programs', '6', undefined, 'v:category'], ['Applications', '540', undefined, 'vx:document-text'], ['Participants', '350', undefined, 'vx:profile-2user'], ['Avg Stage Time', '9d', undefined, 'vx:clock']]} />
    <div className="grid grid-cols-2 gap-4 mt-4">
      <Card variant="titled" title="Applications by Program"><BarList max={268} rows={bars([['Summer Work & Travel 2027', 268], ['Camp Counselor 2027', 82], ['Canada Visa Application', 11], ['Internship Asia', 2]])} /></Card>
      <Card variant="titled" title="Participants by Stage"><BarList max={60} rows={bars([['Profile', 60], ['Ticket', 60], ['Interview', 60], ['Visa', 60], ['Travel', 60]])} /></Card>
    </div>
  </>
);
const AccountingTab = () => (
  <>
    <Chips />
    <Kpis cols={4} items={[['Invoiced', '$412,500', undefined, 'vx:receipt-item'], ['Collected', '$286,100', '69%', 'vx:money'], ['Balance Due', '$126,400', undefined, 'vx:money'], ['Overdue Invoices', '34', undefined, 'vx:clock']]} />
    <div className="grid grid-cols-2 gap-4 mt-4">
      <Card variant="titled" title="Revenue by Program"><BarList max={212} rows={bars([['Summer Work & Travel 2027', 212, P], ['Camp Counselor 2027', 61, S], ['Canada Visa Application', 9, P7]])} /></Card>
      <Card variant="titled" title="Payment Methods"><BarList max={640} rows={bars([['Bank Transfer', 640], ['Cash', 120], ['Card', 64]])} /></Card>
    </div>
  </>
);
const EmployeeTab = () => {
  const T = DataTable as unknown as (p: Record<string, unknown>) => JSX.Element;
  const f = employee as unknown as TableFixture;
  return (
    <>
      <Chips />
      <Kpis cols={4} items={[['Staff', '19', undefined, 'vx:profile-2user'], ['Tasks Open', '38', undefined, 'vx:task-square'], ['Tasks Overdue', '7', undefined, 'vx:clock'], ['Avg Response', '1.4d', undefined, 'vx:chart']]} />
      <div className="mt-4"><T variant="full" columns={fixtureColumns(f)} rows={fixtureRows(f)} toolbar={<TableToolbar variant="leads" addLabel="" />} /></div>
    </>
  );
};
const BODY: Record<string, () => JSX.Element> = { 'Lead Management': LeadManagement, Programs, Accounting: AccountingTab, Employee: EmployeeTab };
const Page = ({ tab: first }: { tab: string }) => {
  const [tab, setTab] = useState(first);
  const B = BODY[tab];
  return <DashboardPage tabs={TABS} value={tab} onChange={setTab}><B /></DashboardPage>;
};

/** `#dashboard` — `pgDashboard`, Lead Management tab. */
export const LeadManagementTab: Story = { render: () => <Page tab="Lead Management" /> };
/** Programs tab. */
export const ProgramsTab: Story = { render: () => <Page tab="Programs" /> };
/** Accounting tab. */
export const AccountingTabStory: Story = { name: 'Accounting tab', render: () => <Page tab="Accounting" /> };
/** Employee tab. */
export const EmployeeTabStory: Story = { name: 'Employee tab', render: () => <Page tab="Employee" /> };

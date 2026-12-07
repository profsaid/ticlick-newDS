import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ListPage } from '@/components/templates/ListPage';
import { Tabs } from '@/components/molecules/Tabs';
import { StatCard } from '@/components/molecules/StatCard';
import { Card } from '@/components/molecules/Card';
import { Banner } from '@/components/molecules/Banner';
import { BarList, type BarListRow } from '@/components/molecules/BarList';
import { PillTabs } from '@/components/molecules/PillTabs';
import { Tag } from '@/components/atoms/Tag';
import { Button } from '@/components/atoms/Button';
import { Icon } from '@/components/atoms/Icon';
import { FixtureTable } from './_shared/TablePage';
import type { TableFixture } from './_shared/cells';
import all from './fixtures/reminders__all-reminders.json';
import templates from './fixtures/reminder-templates.json';

export default { title: 'Pages/Admin/Reminders', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;

const TABS = [{ label: 'Overview' }, { label: 'All reminders' }, { label: 'Templates' }];
const P = 'var(--c-primary-1000)', P7 = 'var(--c-primary-700)', P5 = 'var(--c-primary-500)', S = 'var(--c-secondary-1000)', R = 'var(--c-red-600)';
const rows = (r: Array<[string, number, string?]>): BarListRow[] => r.map(([label, value, color]) => ({ label, value, color }));
const Chart = ({ title, total, r }: { title: string; total: string; r: Array<[string, number, string?]> }) => (
  <Card variant="titled" title={title}>
    <div className="text-2xl font-semibold text-grey-1000 tnum">{total}</div>
    <div className="text-xs text-grey-600 mb-3">Total messages</div>
    <BarList rows={rows(r)} max={Math.max(...r.map((x) => x[1]), 1)} />
  </Card>
);
const Overview = () => (
  <>
    <div className="grid grid-cols-4 gap-4">
      <StatCard label="Total Sent" value="13,098" icon="v:mail" /><StatCard label="Scheduled" value="42" icon="vx:calendar" /><StatCard label="Delivery Rate" value="75%" icon="v:tickCircle" /><StatCard label="Failed" value="1,605" icon="v:closeC" />
    </div>
    <Banner tone="danger" layout="alert" className="mt-4" action={<button type="button" className="ml-auto font-medium underline">Failed Reminders</button>}>1,605 failed reminders need attention — resend to avoid missed follow-ups.</Banner>
    <div className="grid grid-cols-3 gap-4 mt-4">
      <Chart title="WhatsApp" total="8,296" r={[['Sent', 123, P5], ['Delivered', 3037, P7], ['Read', 3546, P], ['Failed', 1590, R]]} />
      <Chart title="Email" total="4,802" r={[['Sent', 1276, P5], ['Delivered', 1793, P7], ['Opened', 1443, P], ['Bounced', 275, S], ['Failed', 15, R]]} />
      <Chart title="SMS" total="0" r={[['Sent', 0], ['Delivered', 0], ['Failed', 0]]} />
    </div>
  </>
);
const AllPills = () => {
  const [k, setK] = useState('Automated Reminders');
  return <PillTabs tabs={[{ label: 'Automated Reminders' }, { label: 'Bulk Reminders' }]} value={k} onChange={setK} className="mb-4" />;
};
interface Tpl { id: string; name: string; body: string; cat: string; status: string }
const Templates = () => (
  <>
    <div className="flex justify-end gap-2 mb-4">
      <Button variant="white" className="!rounded-xl"><Icon name="v:filterQ" size={20} color="var(--c-secondary-1000)" />Filter</Button>
      <Button iconLeft="v:plus" iconSize={18}>Create Template</Button>
    </div>
    <div className="grid grid-cols-3 gap-4">
      {(templates as Tpl[]).map((t) => (
        <Card key={t.id} className="!rounded-xl p-4">
          <div className="flex gap-2 mb-2"><Tag tone="blue" className="!h-6 !text-xs">{t.cat}</Tag><Tag tone="green" className="!h-6 !text-xs">{t.status}</Tag></div>
          <div className="text-sm font-medium text-grey-1000 truncate">{t.name}</div>
          <p className="text-sm text-grey-700 mt-2 leading-relaxed line-clamp-3">{t.body}</p>
        </Card>
      ))}
    </div>
  </>
);
const BODY: Record<string, () => JSX.Element> = { Overview, Templates, 'All reminders': AllPills };
const Page = ({ tab: first }: { tab: string }) => {
  const [tab, setTab] = useState(first);
  const B = BODY[tab];
  return (
    <ListPage route="reminders" tabs={<Tabs tabs={TABS} value={tab} onChange={setTab} />} top={<div className="np-top"><B /></div>}>
      {tab === 'All reminders' && <FixtureTable fixture={all as unknown as TableFixture} add="New Reminder" toolbar={{ groupable: false }} />}
    </ListPage>
  );
};

/** `#reminders` — `pgReminders`, Overview tab: four cards, failed-reminders alert and three channel charts. */
export const Overview_: Story = { name: 'Overview', render: () => <Page tab="Overview" /> };
/** All reminders tab: Automated / Bulk pills and the reminders table. */
export const AllRemindersTab: Story = { name: 'All reminders', render: () => <Page tab="All reminders" /> };
/** Templates tab: filter, Create Template and the template cards. */
export const TemplatesTab: Story = { name: 'Templates', render: () => <Page tab="Templates" /> };

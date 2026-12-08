import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { SettingsPage } from './SettingsPage';
import { Tabs } from '@/components/molecules/Tabs';
import { Card } from '@/components/molecules/Card';
import { EmptyState } from '@/components/molecules/EmptyState';

const meta: Meta<typeof SettingsPage> = { title: 'Templates/SettingsPage', component: SettingsPage, parameters: { layout: 'fullscreen' } };
export default meta;
type Story = StoryObj<typeof SettingsPage>;

const TABS = ['Organization Info', 'Billing & Subscription', 'Integration', 'Preferences'].map((label) => ({ label }));
const Pre = <div className="flex items-center gap-3"><span className="w-14 h-14 rounded-xl bg-primary-50 text-primary-1000 text-lg font-semibold flex items-center justify-center">F</span><div className="leading-tight"><div className="text-lg font-medium text-grey-1000">Fawry</div><div className="text-sm text-grey-600">Egypt</div></div></div>;

const Page = ({ empty, collapsed }: { empty?: boolean; collapsed?: boolean }) => {
  const [tab, setTab] = useState(empty ? 'Preferences' : 'Organization Info');
  return (
    <SettingsPage menuCollapsed={collapsed} pre={Pre} tabs={<Tabs tabs={TABS} value={tab} onChange={setTab} autoIcons={false} />}>
      {tab === 'Organization Info'
        ? <Card className="!rounded-xl p-4"><h3 className="text-base font-medium text-grey-1000 mb-3">Organization Information</h3><div className="grid grid-cols-3 gap-6 text-sm"><div><div className="text-grey-600">Organization Name</div><div className="font-medium text-grey-900">Fawry</div></div><div><div className="text-grey-600">Industry</div><div className="font-medium text-grey-900">J1 Agency</div></div></div></Card>
        : <Card className="!rounded-xl"><EmptyState title={tab} description="This settings section is not designed in this prototype yet." /></Card>}
    </SettingsPage>
  );
};

/** Organisation header, section tabs and the section body. */
export const Default: Story = { render: () => <Page /> };
/** A section without a design: empty state. */
export const EmptySection: Story = { render: () => <Page empty /> };
/** Side menu collapsed. */
export const SidebarCollapsed: Story = { render: () => <Page collapsed /> };

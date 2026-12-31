// Page `Settings` — one component per state; ../routes.ts says which one each route renders.
import { SettingsPage } from '@/components/templates/SettingsPage';
import { Tabs } from '@/components/molecules/Tabs';
import { Card } from '@/components/molecules/Card';
import { EmptyState } from '@/components/molecules/EmptyState';
import { toast } from '@crm/shared/toast/toast';
import { useRememberedTab } from '@crm/shared/tabs/rememberedTab';
import { BankInfoPanel } from '@crm/shared/bank-info/BankInfoPanel';

const TABS = ['Organization Info', 'Billing & Subscription', 'Integration', 'Organizations', 'Preferences', 'Brand Theme', 'Bank Info'].map((label) => ({ label }));
const InfoCard = ({ title, fields }: { title: string; fields: Array<[string, string]> }) => (
  <Card className="!rounded-xl p-4">
    <h3 className="text-base font-medium text-grey-1000 mb-3">{title}</h3>
    <div className="grid grid-cols-3 gap-x-6 gap-y-3">{fields.map(([l, v]) => <div key={l}><div className="text-sm text-grey-600">{l}</div><div className="text-sm text-grey-900 font-medium mt-0.5">{v}</div></div>)}</div>
  </Card>
);
const Org = () => (
  <div className="flex flex-col gap-4">
    <InfoCard title="Organization Information" fields={[['Organization Name', 'Fawry'], ['Industry', 'J1 Agency'], ['Website', 'https://www.agency.example']]} />
    <InfoCard title="Address Information" fields={[['Address 1', '3 Skies Plaza'], ['Address 2', 'Office 4'], ['City', 'New Cairo'], ['State/Province', 'Cairo'], ['ZIP/Postal Code', '11835'], ['Country', 'Egypt']]} />
    <InfoCard title="Contact Information" fields={[['Primary Email', 'info@agency.example'], ['Secondary Email', '—'], ['Primary Phone Number', '+20 12 0000 0000'], ['Secondary Phone Number', '—']]} />
  </div>
);
const Integration = () => (
  <div className="grid grid-cols-3 gap-4">
    {[['WhatsApp Business', 'Connected'], ['Gmail', 'Connected'], ['Google Calendar', 'Not connected'], ['Meta Lead Ads', 'Connected'], ['Stripe', 'Not connected'], ['Zoom', 'Not connected']].map(([n, s]) => (
      <Card key={n} className="!rounded-xl p-4 flex items-center justify-between">
        <div><div className="text-sm font-medium text-grey-1000">{n}</div><div className="text-xs text-grey-600 mt-0.5">{s}</div></div>
        <button type="button" className={`h-9 px-3 rounded-lg text-sm ${s === 'Connected' ? 'border border-primary-200 text-grey-800' : 'bg-primary-1000 text-white'}`}>{s === 'Connected' ? 'Manage' : 'Connect'}</button>
      </Card>
    ))}
  </div>
);
const BrandLink = () => (
  <Card className="!rounded-xl p-6 flex items-center justify-between">
    <div><div className="text-base font-medium text-grey-1000">Brand Theme</div><div className="text-sm text-grey-600">Colors, logo and Tia's colors for your portal.</div></div>
    <a href="#brand-theme" className="h-10 px-4 rounded-xl bg-primary-1000 text-white text-sm font-medium inline-flex items-center">Open Brand Theme</a>
  </Card>
);
const Empty = ({ tab }: { tab: string }) => <Card className="!rounded-xl"><EmptyState title={tab} description="This settings section is not designed in this prototype yet." /></Card>;
const Pre = () => (
  <div className="flex items-center gap-3 ">
    <span className="w-14 h-14 rounded-xl bg-primary-50 text-primary-1000 text-lg font-semibold flex items-center justify-center">F</span>
    <div className="leading-tight"><div className="text-lg font-medium text-grey-1000">Fawry <span className="text-sm text-grey-600 font-normal">LEV-002</span></div><div className="text-sm text-grey-600">Egypt</div></div>
    <button type="button" className="ml-auto h-10 px-4 rounded-xl border border-primary-200 text-sm text-grey-800 hover:bg-primary-50" onClick={() => toast('Edit Organization Profile — not part of this flow')}>Edit Organization Profile</button>
  </div>
);
const Page = ({ tab: first, remember }: { tab: string; remember?: boolean }) => {
  const [tab, setTab] = useRememberedTab('settings', TABS.map((t) => t.label), first, remember);
  const body = tab === 'Organization Info' ? <Org /> : tab === 'Integration' ? <Integration /> : tab === 'Brand Theme' ? <BrandLink /> : tab === 'Bank Info' ? <BankInfoPanel owner="org" /> : <Empty tab={tab} />;
  return <SettingsPage pre={<Pre />} tabs={<Tabs tabs={TABS} value={tab} onChange={setTab} autoIcons={false} />}>{body}</SettingsPage>;
};

/** `#settings` — `pgSettings`, Organization Info tab. */
export const OrganizationInfo = () => <Page tab="Organization Info" remember />;
/** Integration tab. */
export const Integration_ = () => <Page tab="Integration" />;
/** Brand Theme tab (link to `#brand-theme`). */
export const BrandThemeTab = () => <Page tab="Brand Theme" />;
/** A section that is not designed yet (Preferences). */
export const NotDesigned = () => <Page tab="Preferences" />;
/** Bank Info tab: bank accounts and E-Wallets of the organization (review states: `?bank=empty|error|view|noaccess|full` before the `#`). */
export const BankInfo = () => <Page tab="Bank Info" />;

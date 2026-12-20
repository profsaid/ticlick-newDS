import { SettingsPage } from '@/components/templates/SettingsPage';
import { myProfileOrigin } from '@/components/templates/PageFrame';
import { Tabs } from '@/components/molecules/Tabs';
import { Avatar } from '@/components/atoms/Avatar';
import { Icon } from '@/components/atoms/Icon';
import { EmptyState } from '@/components/molecules/EmptyState';
import { BankActivityLog } from '@/components/organisms/BankInfo';
import { useRememberedTab } from '@crm/shared/tabs/rememberedTab';
import { BankInfoPanel } from './BankInfoPanel';
import { useBank, type Owner } from './store';

export interface BankProfilePageProps {
  /** Prototype route (`my-profile`, `partner/<id>`). */
  route: string;
  /** Status-bar title and icon (the route's own when left out). */
  title: string;
  icon?: string;
  /** Whose bank accounts. */
  owner: Owner;
  tabs: string[];
  /** The tab that holds the bank accounts (Bank Info · Financial Details). */
  bankTab: string;
  name: string;
  sub: string;
  /** Pill after the name (Partner · Sub-agent). */
  badge?: string;
  /** Where Back goes (hash route), unless My Profile was opened from another page. */
  back: string;
  /** Page stories start on the bank tab and do not remember tabs. */
  remember?: boolean;
}

/** A person's profile with the bank accounts: My Profile (staff) and the Partner / Sub-agent profile. Tabs other than the bank one and Activity Logs are not designed yet. */
export function BankProfilePage({ route, title, icon, owner, tabs, bankTab, name, sub, badge, back, remember = true }: BankProfilePageProps) {
  const [cur, setCur] = useRememberedTab(route, tabs, bankTab, remember);
  const st = useBank();
  const goBack = () => { window.location.hash = route === 'my-profile' && myProfileOrigin.from ? myProfileOrigin.from : `#${back}`; };
  const body = cur === bankTab ? <BankInfoPanel owner={owner} />
    : cur === 'Activity Logs' ? <div data-bkroot><BankActivityLog entries={st?.log[owner] ?? []} /></div>
    : <div data-bkroot className="card !rounded-xl"><EmptyState title={cur} description="This tab is not designed in this prototype yet." /></div>;
  return (
    <SettingsPage
      route={route} title={title} icon={icon}
      pre={(
        <div className="flex items-center gap-3">
          <button type="button" className="iconbtn shrink-0 !rounded-full" aria-label="Back" onClick={goBack}><Icon name="v:arrowL" size={18} /></button>
          <Avatar name={name} size={48} />
          <div className="leading-tight min-w-0">
            <div className="text-lg font-medium text-grey-1000 flex items-center gap-2"><span className="truncate">{name}</span>{badge ? <span className="pill !h-6 !text-xs bg-primary-100 text-primary-1000">{badge}</span> : null}</div>
            <div className="text-sm text-grey-600 truncate">{sub}</div>
          </div>
        </div>
      )}
      tabs={<Tabs tabs={tabs.map((label) => ({ label }))} value={cur} onChange={setCur} autoIcons={false} />}
    >
      {body}
    </SettingsPage>
  );
}

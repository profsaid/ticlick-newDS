import type { ReactNode } from 'react';
import { PageFrame } from '../PageFrame';
import { Tabs, type TabItem } from '@/components/molecules/Tabs';
import { Tag } from '@/components/atoms/Tag';

export interface DashboardPageProps {
  /** Route, default `dashboard`. */
  route?: string;
  menuCollapsed?: boolean;
  /** Dashboard tabs. */
  tabs: TabItem[];
  /** Active tab value. */
  value: string;
  onChange?: (value: string) => void;
  /** Heading: `<tab> Dashboard`. Default built from `value`. */
  heading?: ReactNode;
  /** Show the Beta tag after the heading. Default true. */
  beta?: boolean;
  /** The tab body: filter chips, KPI row, cards. */
  children?: ReactNode;
}

/** Dashboard page (`pgDashboard`): tab row, "<tab> Dashboard" heading with the Beta tag, then KPI cards, charts and tables of the tab. */
export function DashboardPage({ route = 'dashboard', menuCollapsed, tabs, value, onChange, heading, beta = true, children }: DashboardPageProps) {
  return (
    <PageFrame route={route} menuCollapsed={menuCollapsed}>
      <div className="p-6 pb-8">
        <Tabs tabs={tabs} value={value} onChange={onChange} autoIcons={false} />
        <h2 className="text-xl font-medium text-grey-1000 mb-4">{heading ?? `${value} Dashboard`}{beta && <> <Tag tone="secondary" size="sm" className="align-middle">Beta</Tag></>}</h2>
        {children}
      </div>
    </PageFrame>
  );
}

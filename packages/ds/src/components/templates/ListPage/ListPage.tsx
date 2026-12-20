import type { ReactNode } from 'react';
import { DashboardToggle } from '@/components/molecules/PageTitle';
import { PageFrame } from '../PageFrame';

export interface ListPageProps {
  /** Prototype route (`leads`, `tasks`, `sa/tracker` …): sets menu and title. */
  route: string;
  /** Side menu collapsed. */
  menuCollapsed?: boolean;
  /** Replaces the route's page title (the Partner / Sub-agent profile and My Profile have their own). */
  title?: string;
  /** Replaces the route's page title icon. */
  icon?: string;
  /** Status-bar chips after the title (program chip, workspace chip …) — `PAGE_TB` without the dashboard toggle. */
  chips?: ReactNode;
  /** Block above the tabs (`o.pre`, e.g. the organisation header of Settings). */
  pre?: ReactNode;
  /** Tab row (`Tabs`). */
  tabs?: ReactNode;
  /** Stat cards / charts above the table (`np-kpi` rows). Collapsible: the status bar then shows the dashboard toggle. */
  stats?: ReactNode;
  /** Stat cards are shown. Default true; the prototype keeps them hidden until the toggle is pressed on pages with a key. */
  statsOpen?: boolean;
  /** Dashboard toggle pressed. */
  onToggleStats?: () => void;
  /** Always-visible block above the table (`top` of `npShell` when there is no dashboard toggle). */
  top?: ReactNode;
  /** The table card (toolbar + DataTable + pager). */
  children?: ReactNode;
  /** Use the status-bar dashboard toggle even without `stats` (Schools, Leads). */
  dashboardToggle?: boolean;
}

/** List page (`npShell`, `paxPage`, `trackPage`): status-bar title with page chips and dashboard toggle, tabs, optional collapsible stat cards, then the toolbar + table card; `.tbl-page` makes the table fill the page. */
export function ListPage({ route, menuCollapsed, title, icon, chips, pre, tabs, stats, statsOpen = true, onToggleStats, top, children, dashboardToggle }: ListPageProps) {
  const toggle = stats != null || dashboardToggle;
  const toolbar = chips || toggle ? <>{chips}{toggle && <DashboardToggle on={statsOpen} onClick={onToggleStats} />}</> : undefined;
  return (
    <PageFrame route={route} menuCollapsed={menuCollapsed} title={title} icon={icon} toolbar={toolbar}>
      <div className="p-6 pb-8 tbl-page">
        {pre && <div className="np-top">{pre}</div>}
        {tabs}
        {stats != null && statsOpen && <div className="np-top">{stats}</div>}
        {top}
        {children}
      </div>
    </PageFrame>
  );
}

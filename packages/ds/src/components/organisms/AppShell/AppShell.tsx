import type { ReactNode } from 'react';
import { SideMenu, type SideMenuProps } from '@/components/organisms/SideMenu';
import { StatusBar, type StatusBarProps } from '@/components/organisms/StatusBar';

export interface AppShellProps {
  /** Side menu props. */
  menu?: SideMenuProps;
  /** Status bar props. */
  statusBar?: StatusBarProps;
  /** Page content, placed in `<main id="page">`. */
  children?: ReactNode;
  /** Full-height column after the page column, beside the status bar rather than under it (Ask Tia). */
  aside?: ReactNode;
  /** Height of the shell. The prototype uses the full window (`h-screen`). Default `100vh`. */
  height?: number | string;
}

/** The CRM shell (`initShell`): side menu + status bar + `<main id="page">`. Every screen goes inside `children`. */
export function AppShell({ menu, statusBar, children, aside, height = '100vh' }: AppShellProps) {
  return (
    <div className="flex overflow-hidden" style={{ height }}>
      <SideMenu {...menu} />
      <div className="flex-1 min-w-0 flex flex-col">
        <StatusBar {...statusBar} />
        <main id="page" className="flex-1 min-h-0 overflow-auto bg-app-bg">{children}</main>
      </div>
      {aside}
    </div>
  );
}

import type { ReactNode } from 'react';
import { ListPage } from '../ListPage';

export interface SettingsPageProps {
  route?: string;
  menuCollapsed?: boolean;
  /** Organisation header above the tabs (`o.pre`). */
  pre?: ReactNode;
  /** Settings tabs (`Tabs`). */
  tabs: ReactNode;
  /** Section body: info cards, integrations, empty state. */
  children?: ReactNode;
}

/** Settings page (`pgSettings`): organisation header, section tabs and the section body, on the list-page frame. */
export function SettingsPage({ route = 'settings', menuCollapsed, pre, tabs, children }: SettingsPageProps) {
  return <ListPage route={route} menuCollapsed={menuCollapsed} pre={pre} tabs={tabs} top={<div className="np-top">{children}</div>} />;
}

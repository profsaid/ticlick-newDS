import { useEffect } from 'react';
import { clsx } from 'clsx';
import { Icon, iconNames } from '@/components/atoms/Icon';
import { Logo } from '@/components/atoms/Logo';
import { Kbd } from '@/components/atoms/Kbd';
import { NavItem } from '@/components/molecules/NavItem';
import { NavSubItem } from '@/components/molecules/NavSubItem';
import { AccountButton, type AccountButtonProps } from '@/components/molecules/AccountButton';

/** One entry of the side menu: a plain link `L`, or a group `G` with sub pages. */
export type MenuEntry = readonly ['L', string, string, string] | readonly ['G', string];

/** Side menu entries in order (prototype `MENU`): `['L', route, label, icon]` or `['G', groupKey]`. */
export const MENU: readonly MenuEntry[] = [
  ['L', 'dashboard', 'Dashboard', 'tc-dashboard'], ['L', 'leads', 'Leads', 'tc-leads'], ['G', 'programs'], ['G', 'ce'], ['G', 'sa'], ['G', 'schools'], ['G', 'plc'],
  ['L', 'reminders', 'Reminders', 'tc-reminder'], ['L', 'tasks', 'Tasks', 'taskSquare'], ['L', 'accounting', 'Accounting', 'math'], /* Commissions is hidden from the menu (21 Dec) */
  ['G', 'setup'], ['L', 'knowledge-center', 'Knowledge Center', 'tc-knowledge-center'], ['G', 'other'],
];

export interface MenuGroup {
  label: string;
  icon: string;
  /** `[key, label, href]`; a 4th item `'switcher'` marks a page that only the page-title switcher lists (not the side menu). */
  subs: ReadonlyArray<readonly [string, string, string] | readonly [string, string, string, 'switcher']>;
}

/** Menu groups (prototype `GROUPS`). */
export const GROUPS: Record<string, MenuGroup> = {
  programs: { label: 'Programs Management', icon: 'tc-course', subs: [['ex', 'Exchange Programs', 'programs'], ['sa', 'Study Abroad Programs', 'sa/programs']] },
  ce: { label: 'Cultural Exchange', icon: 'tc-exchange-program', subs: [['track', 'Tracker', 'tracker'], ['docs', 'Documents', 'documents'], ['place', 'Placements', 'placements'], ['apps', 'Applications', 'applications'], ['all', 'All Participants', 'all-participants', 'switcher']] },
  sa: { label: 'Study Abroad', icon: 'tc-study-abroad-program', subs: [['track', 'Tracker', 'sa/tracker'], ['docs', 'Documents', 'sa/documents'], ['sch', 'Schools applications', 'sa/school-applications'], ['apps', 'Applications', 'sa/applications']] },
  schools: { label: 'Schools & Majors', icon: 'tc-university', subs: [['finder', 'Program Finder', 'sa/finder'], ['schools', 'Schools', 'sa/schools']] },
  plc: { label: 'Placements', icon: 'tc-placement', subs: [['view', 'View Placements', 'all-placements'], ['hosts', 'Host Companies', 'host-companies']] },
  other: { label: 'Other', icon: 'more-circle' /* no such icon in the prototype: it draws none */, subs: [['settings', 'Settings', 'settings'], ['users', 'System Users', 'system-users'], ['ann', 'Announcements', 'announcements'], ['unis', 'Local Universities', 'universities']] },
  setup: { label: 'System Setup', icon: 'tc-system-setup', subs: [['core', 'Core Application', 'core/creation'], ['catalog', 'Catalog Setup', 'sa/catalog']] },
};

/** Prototype icon name (`tc-x`, `x`) to a registry key; the bold (active) variant (`tcb:` / `mb:`, prototype `miB`) falls back to the outline one when no bold icon exists. */
function menuIcon(name: string, bold: boolean): string {
  if (name.startsWith('tc-')) {
    const k = name.slice(3);
    return bold && iconNames.includes(`tcb:${k}`) ? `tcb:${k}` : `tc:${k}`;
  }
  const alias: Record<string, string> = { taskSquare: 'tsq', personalcard: 'pcard', setting: 'set2' };
  const k = alias[name] ?? name;
  return bold && iconNames.includes(`mb:${k}`) ? `mb:${k}` : `v:${k}`;
}

export interface SideMenuProps {
  /** Collapsed menu (80 px, icons only). Also sets `menu-collapsed` on `<body>` like the shell does. */
  collapsed?: boolean;
  /** Key of the current module (`ce`, `leads`, `dashboard` …) from `menuActive`. */
  activeGroup?: string | null;
  /** Key of the current sub page (`track`, `apps` …). */
  activeSub?: string | null;
  /** Groups that are open (accordion: the prototype keeps one open). */
  expanded?: Record<string, boolean>;
  /** Group chevron pressed. */
  onToggleGroup?: (group: string) => void;
  /** Collapse / expand button pressed. */
  onToggleCollapsed?: () => void;
  /** Study Abroad is not in the plan: lock icon after every `sa/` sub page. */
  saLocked?: boolean;
  /** Search button (⌘K) pressed. */
  onSearch?: () => void;
  /** Account block: initials, name, organisation. */
  account?: Pick<AccountButtonProps, 'initials' | 'name' | 'org'>;
  /** Account menu is open. */
  accountOpen?: boolean;
  onAccountClick?: React.MouseEventHandler<HTMLButtonElement>;
  className?: string;
}

/** The shell's side menu (`#sidemenu`, `renderMenu`): logo bar, search, accordion of modules, account block. 264 px expanded, 80 px collapsed. */
export function SideMenu({
  collapsed = false, activeGroup = null, activeSub = null, expanded = {}, onToggleGroup, onToggleCollapsed, saLocked = false, onSearch,
  account = { initials: 'SG', name: 'Saeed gamal', org: 'Fawry - Egypt' }, accountOpen = false, onAccountClick, className,
}: SideMenuProps) {
  useEffect(() => {
    document.body.classList.toggle('menu-collapsed', collapsed);
    return () => document.body.classList.remove('menu-collapsed');
  }, [collapsed]);
  const toggleLabel = collapsed ? 'Expand side menu' : 'Collapse side menu';
  return (
    <aside id="sidemenu" className={clsx('w-[264px] shrink-0 bg-sidemenu-bg flex flex-col overflow-hidden', className)} style={collapsed ? { width: 80 } : undefined}>
      <div id="logo-bar" className="h-20 shrink-0 flex items-center px-6 py-4 border-b border-primary-1000 relative z-10 transition-shadow">
        <Logo variant="mark" />
        <Logo />
        <button
          id="menu-toggle"
          type="button"
          className="ml-auto w-9 h-9 rounded-lg inline-flex items-center justify-center text-sidemenu-body hover:text-sidemenu-active hover:bg-white/10 transition"
          aria-label={toggleLabel}
          title={toggleLabel}
          style={collapsed ? { transform: 'scaleX(-1)' } : undefined}
          onClick={onToggleCollapsed}
        >
          <Icon name="vx:sidebar-left" size={20} />
        </button>
      </div>
      <div id="side-search" className="shrink-0 px-4 pt-4">
        <button type="button" className="w-full h-10 px-3 rounded-xl border border-white/15 bg-white/10 hover:bg-white/15 text-sidemenu-body inline-flex items-center gap-2 text-sm transition" aria-label="Search (⌘K)" title="Search (⌘K)" onClick={onSearch}>
          <span className="w-[18px] h-[18px] shrink-0 inline-flex"><Icon name="vx:search-normal" size={18} /></span>
          <span className="tab-label flex-1 text-left">Search ..</span>
          <Kbd variant="side">⌘K</Kbd>
        </button>
      </div>
      <nav id="menu-tabs" className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden flex flex-col p-4">
        {MENU.map((m) => {
          if (m[0] === 'G') {
            const g = m[1];
            const G = GROUPS[g];
            const on = activeGroup === g;
            return (
              <NavItem key={g} group label={G.label} icon={menuIcon(G.icon, false)} activeIcon={menuIcon(G.icon, true)} active={on} expanded={!!expanded[g]} href={`#${G.subs[0][2]}`} onToggle={() => onToggleGroup?.(g)}>
                {G.subs.filter((x) => x[3] !== 'switcher').map(([k, l, href]) => {
                  // All Participants is reached from the page-title switcher only; the menu keeps Applications lit
                  const lit = on && (activeSub === k || (activeSub === 'all' && k === 'apps'));
                  return <NavSubItem key={k} label={l} href={`#${href}`} active={lit} locked={saLocked && href.startsWith('sa/')} />;
                })}
              </NavItem>
            );
          }
          const [, route, label, icon] = m;
          return <NavItem key={route} label={label} href={`#${route}`} icon={menuIcon(icon, false)} activeIcon={menuIcon(icon, true)} active={activeGroup === route} />;
        })}
      </nav>
      <AccountButton {...account} open={accountOpen} onClick={onAccountClick} />
    </aside>
  );
}

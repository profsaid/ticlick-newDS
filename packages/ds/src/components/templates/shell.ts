import { GROUPS, type SideMenuProps } from '@/components/organisms/SideMenu';
import type { PageTitleProps } from '@/components/molecules/PageTitle';

/** Prototype `menuActive(route)`: `[module key, sub page key]`. `profile` is reached from the Applications list unless `from` says Tracker. */
export function menuActive(route: string, from: 'tracker' | 'other' = 'other'): [string | null, string | null] {
  const sa = route.startsWith('sa/');
  const b = route.replace(/^sa\//, '');
  if (route.startsWith('partner/')) return ['system-users', null]; /* Partner / Sub-agent profile (17 Dec) */
  if (route === 'all-placements') return ['plc', 'view'];
  if (route === 'host-companies') return ['plc', 'hosts'];
  const other = ({ settings: 'settings', 'system-users': 'users', announcements: 'ann', universities: 'unis' } as Record<string, string>)[route];
  if (other) return ['other', other];
  if (['dashboard', 'reminders', 'tasks', 'accounting', 'commissions', 'knowledge-center'].includes(route)) return [route, null];
  if (b === 'leads' || b === 'lead' || b === 'leads/follow-ups') return ['leads', null];
  if (b === 'programs' || b.startsWith('create')) return ['programs', sa ? 'sa' : 'ex'];
  if (b === 'profile' && from === 'tracker') return [sa ? 'sa' : 'ce', 'track'];
  if (!sa && (b === 'applications' || b === 'profile')) return ['ce', 'apps'];
  if (route === 'all-participants') return ['ce', 'all'];
  if (!sa && b === 'placements') return ['ce', 'place'];
  if (!sa && b === 'tracker') return ['ce', 'track'];
  if (!sa && b === 'documents') return ['ce', 'docs'];
  if (sa && (b === 'applications' || b === 'profile')) return ['sa', 'apps'];
  if (sa && b === 'school-applications') return ['sa', 'sch'];
  if (sa && b === 'documents') return ['sa', 'docs'];
  if (sa && b === 'tracker') return ['sa', 'track'];
  if (b === 'finder') return ['schools', 'finder'];
  if (sa && b === 'schools') return ['schools', 'schools'];
  if (sa && b === 'majors') return ['schools', 'schools'];
  if (b.startsWith('core')) return ['setup', 'core'];
  if (b === 'catalog') return ['setup', 'catalog'];
  if (b === 'brand-theme') return ['settings', null];
  return [null, null];
}

/** Single pages of `NAV_PAGES`: title and menu icon. */
const NAV_PAGES: Record<string, [string, string]> = {
  dashboard: ['Dashboard', 'tc:dashboard'], reminders: ['Reminders', 'tc:reminder'], 'all-placements': ['View Placements', 'tc:placement'], 'host-companies': ['Host Companies', 'tc:placement'],
  tasks: ['Tasks', 'v:tsq'], universities: ['Local Universities', 'tc:graduate'], announcements: ['Announcements', 'tc:broadcast'], 'system-users': ['System Users', 'v:pcard'],
  accounting: ['Accounting', 'v:math'], commissions: ['Commissions', 'tc:commission'], settings: ['Settings', 'v:set2'], 'knowledge-center': ['Knowledge Center', 'tc:knowledge-center'],
};
const MOD_ICO: Record<string, string> = { leads: 'tc:leads', programs: 'tc:course', ce: 'tc:exchange-program', sa: 'tc:study-abroad-program', schools: 'tc:university', plc: 'tc:placement', setup: 'tc:system-setup' };
const PAGE_ICO: Record<string, string> = { apps: 'tc:application', place: 'tc:placement', docs: 'tc:required-documents', track: 'tc:stages', sch: 'tc:university', finder: 'tc:program-finder', schools: 'tc:schools-catalog', ex: 'tc:exchange-program', sa: 'tc:study-abroad-program', core: 'tc:application', catalog: 'tc:schools-catalog' };

export interface RouteShell {
  /** Side menu props: active module / sub page, that module's group open. */
  menu: SideMenuProps;
  /** Status bar title block (without toolbar). */
  page: PageTitleProps;
}

/** The shell around a prototype route: what `renderMenu` and `pageTitle` draw for it. */
export function routeShell(route: string, opts: { collapsed?: boolean; from?: 'tracker' | 'other'; title?: string } = {}): RouteShell {
  const [g, sub] = menuActive(route, opts.from);
  const b = route.replace(/^sa\//, '');
  let name = 'Ticlick';
  let ico: string | null = null;
  if (g === 'leads') name = b === 'lead' ? 'Lead profile' : 'Leads';
  else if (g && NAV_PAGES[g]) { name = NAV_PAGES[g][0]; ico = NAV_PAGES[g][1]; }
  else if (g && GROUPS[g]) {
    const G = GROUPS[g];
    const s2 = G.subs.find((x) => x[0] === sub);
    name = s2 ? s2[1] : G.label;
    if (b === 'profile') name = route.startsWith('sa/') ? 'Student profile' : 'Participant profile';
    if (b.startsWith('create')) name = 'New program';
    if (s2 && sub && PAGE_ICO[sub] && b !== 'profile') ico = PAGE_ICO[sub];
  }
  if (opts.title) name = opts.title;
  const dd = !!(g && GROUPS[g] && GROUPS[g].subs.length > 1 && sub && b !== 'profile' && !b.startsWith('create'));
  const icon = ico ?? (g ? MOD_ICO[g] : undefined) ?? 'v:category';
  return {
    menu: { collapsed: opts.collapsed ?? false, activeGroup: g, activeSub: sub, expanded: g && GROUPS[g] ? { [g]: true } : {} },
    page: { title: name, icon, group: dd && g ? GROUPS[g].label : undefined },
  };
}

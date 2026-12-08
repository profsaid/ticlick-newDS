import type { Role } from './session';

/**
 * Permissions are checked in one place. One "view" permission per module today; finer ones (e.g. the commission column of
 * Schools applications, rules doc) are added here when the feature that needs them is built.
 */
export const MODULES = ['leads', 'cultural-exchange', 'study-abroad', 'schools', 'programs', 'system-setup', 'placements', 'dashboard', 'tasks', 'reminders', 'universities', 'announcements', 'system-users', 'accounting', 'settings', 'knowledge-center'] as const;
export type Module = (typeof MODULES)[number];
export type Permission = `view:${Module}`;

const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  admin: MODULES.map((m) => `view:${m}` as const),
};

export function can(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

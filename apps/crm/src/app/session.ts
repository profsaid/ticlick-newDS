/**
 * Who is signed in and what the agency's plan includes. Today a fixed sample (the CRM's users are agency Admins);
 * the real backend fills the same shape after login.
 */
export interface Session {
  user: { name: string; role: Role };
  /** Modules in the agency's subscription. A module that is not in the plan shows the "not in your plan" page (prototype `S.saSub`). */
  plan: { studyAbroad: boolean };
}

/** Roles. Only Admin exists in the prototype's sign-in; System Users › Roles & Permissions is sample data, not wired yet. */
export type Role = 'admin';

export const SAMPLE_SESSION: Session = { user: { name: 'Saeed Gamal', role: 'admin' }, plan: { studyAbroad: true } };

/** `?plan=no-sa` (before the hash) previews an agency without Study Abroad. */
export function sessionFromUrl(search = typeof location === 'undefined' ? '' : location.search): Session {
  const noSa = new URLSearchParams(search).get('plan') === 'no-sa';
  return { ...SAMPLE_SESSION, plan: { studyAbroad: !noSa } };
}

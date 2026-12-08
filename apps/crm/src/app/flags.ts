/**
 * Feature flags. A feature that is built but not approved yet ships behind a flag that is `false` here;
 * "اعتمد" = set it to `true` (and later delete the flag and the old path).
 * Preview a flag without changing code: `?flags=exitStatus,otherFlag` in the URL, before the hash.
 */
export const FLAGS = {
  /** Participant status per program: Active / Completed / Exited (+ Archived). Approved in the HTML prototype as v1.1.0 (8 Dec); not ported to React yet. */
  exitStatus: false,
} as const;

export type FlagKey = keyof typeof FLAGS;

export function flagsFromUrl(search = typeof location === 'undefined' ? '' : location.search): Partial<Record<FlagKey, boolean>> {
  const on = (new URLSearchParams(search).get('flags') ?? '').split(',').filter((k): k is FlagKey => k in FLAGS);
  return Object.fromEntries(on.map((k) => [k, true]));
}

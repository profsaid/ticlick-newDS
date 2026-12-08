/**
 * Feature flags. A feature that is built but not approved yet ships behind a flag that is `false` here;
 * "اعتمد" = set it to `true` (and later delete the flag and the old path).
 * Preview a flag without changing code: `?flags=someFlag,otherFlag` in the URL, before the hash.
 */
export const FLAGS: Record<string, boolean> = {
  // No feature waits for approval right now. Example: `programFinderV2: false,` — then `flag: 'programFinderV2'` on its routes.
  // (The Exit feature, approved 8 Dec as v1.1.0, shipped without a flag once it was ported.)
};

export type FlagKey = string;

export function flagsFromUrl(search = typeof location === 'undefined' ? '' : location.search): Record<FlagKey, boolean> {
  const on = (new URLSearchParams(search).get('flags') ?? '').split(',').filter((k): k is FlagKey => k in FLAGS);
  return Object.fromEntries(on.map((k) => [k, true]));
}

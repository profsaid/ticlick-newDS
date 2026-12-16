import { useSyncExternalStore } from 'react';

/** Lead names changed in this session (13 Dec rename in the lead side profile): the lead's participant records show the new name too (prototype `setName` renames `l.pax`). */
const names = new Map<string, string>();
const byEmail = new Map<string, string>();
const subs = new Set<() => void>();
let v = 0;
export function setLeadName(id: string, name: string | null, email?: string) {
  if (name == null) { names.delete(id); if (email) byEmail.delete(email); } else { names.set(id, name); if (email) byEmail.set(email, name); }
  v += 1; subs.forEach((f) => f());
}
/** The new name of the lead with this e-mail, for its participant rows in the tables. */
export function useLeadNameByEmail(email: string | undefined): string | undefined {
  useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => v, () => v);
  return email ? byEmail.get(email) : undefined;
}
export function useLeadName(id: string | undefined): string | undefined {
  useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => v, () => v);
  return id ? names.get(id) : undefined;
}

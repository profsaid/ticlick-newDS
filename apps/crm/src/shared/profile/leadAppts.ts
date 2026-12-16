import { useSyncExternalStore } from 'react';
import type { AppointmentItem } from '@/components/organisms/AppointmentsTab/AppointmentsTab';

/** Appointments added to a lead in this session (Ask Tia's "Add Appointment", prototype `lpApList(lead).push(f)`); the lead profile's Appointments tab lists them. */
const lists = new Map<string, AppointmentItem[]>();
const subs = new Set<() => void>();
let v = 0;
const emit = () => { v += 1; subs.forEach((f) => f()); };
export function addLeadAppt(leadId: string, a: AppointmentItem): () => void {
  lists.set(leadId, [...(lists.get(leadId) ?? []), a]); emit();
  return () => { lists.set(leadId, (lists.get(leadId) ?? []).filter((x) => x !== a)); emit(); };
}
export function useLeadAppts(leadId: string): AppointmentItem[] {
  useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => v, () => v);
  return lists.get(leadId) ?? [];
}

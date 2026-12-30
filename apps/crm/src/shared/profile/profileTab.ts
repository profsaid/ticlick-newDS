/**
 * The full-profile tab a side-profile card opens (prototype `pvGo` → `PV_TAB`, with the participant page's own names: `Tasks` → `Notes & Tasks`, `Flight Info` → `Flights info`).
 * Opening a card's button without a tab of its own lands on Application.
 */
const PV_TAB: Record<string, string> = {
  Stages: 'Stages', Documents: 'Documents', Resume: 'Resume', Appointments: 'Appointments', Payments: 'Payments', Notes: 'Notes & Tasks', Visa: 'Visa Info', Placement: 'Placements', Flight: 'Flights info', Logs: 'Activity Logs',
  'Main Info': 'Main Info', Application: 'Application', Placements: 'Placements', 'Visa Info': 'Visa Info', 'Flights info': 'Flights info', 'Notes & Tasks': 'Notes & Tasks', 'Activity Logs': 'Activity Logs',
  'Programs Interested': 'Programs', 'Screening interview': 'Appointments', University: 'University',
};
export const profileTab = (card?: string): string => PV_TAB[card ?? ''] ?? 'Application';
/** `#profile/<id>?tab=<tab>` */
export const profileHash = (id: string, card?: string) => `#profile/${id}?tab=${encodeURIComponent(profileTab(card))}`;

/* The lead profile keeps the address `#lead/<id>`, so the tab a card asks for is handed over here (prototype `pvGo` for a lead: only these three cards have a tab of their own). */
const LEAD_TAB: Record<string, string> = { 'Screening interview': 'Appointments', 'Notes & Tasks': 'Tasks', 'Activity Logs': 'Activity Logs' };
let leadTab: string | null = null;
export const askLeadTab = (card?: string) => { leadTab = LEAD_TAB[card ?? ''] ?? null; };
export const askedLeadTab = () => leadTab ?? 'Application';
export const clearLeadTab = () => { leadTab = null; };

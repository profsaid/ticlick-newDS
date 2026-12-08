import type { LeadRow } from '@/components/organisms/DataTable/samples';

/** The lead record Tia reads and changes (the app's own row of the Leads table). */
export type TiaLead = LeadRow;
/** A row of the Follow-ups resource (`sample__followups`). */
export interface TiaFollowUpRow { id: string; name: string; assigned: string; fst: string; fdate: string; channel?: string }
/** A note on a lead; `fu` makes it a follow-up (date, channel, done). Notes live in the Tia store until the data layer has them (gap). */
export interface TiaNote { t: string; by: string; on: string; at: string; fu?: { date: string; ch: string; done: boolean } }

const pad = (n: number) => String(n).padStart(2, '0');
/** Local calendar date as `YYYY-MM-DD`. */
export const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** Today plus `n` days (the prototype's `uaAdd`). */
export const dayAdd = (n: number): string => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
export const today = () => dayAdd(0);
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** `2026-12-08` → `8 Dec 2026` (the prototype's `fcFmtDate`). */
export const fmtD = (v: string): string => { if (!v) return ''; const d = new Date(v + 'T00:00'); return `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`; };
/** `25 Nov 2026` → `2026-11-25`. */
export const parseD = (v: string): string => { const m = /^(\d{1,2}) (\w{3}) (\d{4})$/.exec(v.trim()); if (!m) return ''; const mi = MON.indexOf(m[2]); return mi < 0 ? '' : `${m[3]}-${pad(mi + 1)}-${pad(+m[1])}`; };
export const daysLate = (d: string): number => Math.round((new Date(today() + 'T00:00').getTime() - new Date(d + 'T00:00').getTime()) / 864e5);
export const esc = (s: unknown): string => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);

export const stOf = (r: TiaLead) => r.status || '';
export const ownerOf = (r: TiaLead) => r.assigned || '';
export const progOf = (r: TiaLead) => (Array.isArray(r.prog) ? r.prog.join(', ') : '');
export const phoneOf = (r: TiaLead) => (Array.isArray(r.f?.phone) ? r.f.phone.join(' ') : '');
export const createdOf = (r: TiaLead) => r.created || '';

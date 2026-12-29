// The visa flow shared by Cultural Exchange and Study Abroad (prototype `saVisaInt` / `ceVL` / `vAct`).

export type VisaResult = '' | 'Approved' | 'Refused' | 'Administrative hold' | 'Not required';

/** One interview attempt (`r.vints`). */
export interface VisaAttempt { id: string; date: string; time: string; res?: VisaResult; recvOn?: string; resOn?: string; recvFile?: string; refusedAfter?: number }
export interface VisaNote { t: string; by: string; at: string }
export interface VisaRecord {
  /** The Visa stage is unlocked. */
  open: boolean;
  /** Day it was unlocked (ISO). */
  on?: string;
  vints: VisaAttempt[];
  notes: VisaNote[];
}

export const VISA_STATUSES = ['Not started', 'No interview yet', 'Interview scheduled', 'Waiting for result', 'Approved · Waiting to receive visa', 'Visa received', 'Refused', 'Administrative hold', 'Not required'] as const;
export type VisaStatus = (typeof VISA_STATUSES)[number];
/** Results that carry a result date (`RES_SET`). */
export const VISA_RESULT_SET: readonly string[] = ['Approved', 'Refused', 'Administrative hold', 'Not required'];

export const VISA_PILL: Record<string, string> = {
  'No interview yet': 'bg-grey-100 text-grey-700', 'Interview scheduled': 'bg-blue-100 text-blue-700', 'Waiting for result': 'bg-yellow-100 text-yellow-800',
  'Approved · Waiting to receive visa': 'bg-yellow-100 text-yellow-800', 'Visa received': 'bg-green-100 text-green-800', Refused: 'bg-red-100 text-red-700',
  'Administrative hold': 'bg-secondary-100 text-secondary-1100', 'Not required': 'bg-grey-100 text-grey-700',
};
/** Text colour of an attempt's result (`RES_HEX`). */
export const VISA_HEX: Record<string, string> = { Approved: '#057A55', Refused: '#E02424', 'Administrative hold': '#C27803', 'Not yet': '#6B7280', 'Not required': '#6B7280', 'Interview scheduled': '#1C64F2', 'Waiting for result': '#C27803' };

const pad = (n: number) => String(n).padStart(2, '0');
/** Today (+ `days`) as `YYYY-MM-DD`, local time. */
export const visaToday = (days = 0) => { const d = new Date(); d.setDate(d.getDate() + days); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const nowLocal = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };
export const isFutureInterview = (date: string, time: string) => !!date && `${date}T${time || '00:00'}` > nowLocal();
/** An interview with no result yet: still ahead, or passed. */
export const pendingVisa = (v: VisaAttempt) => (isFutureInterview(v.date, v.time) ? 'Interview scheduled' : 'Waiting for result');
/** The latest attempt by date and time (`lastV`). */
export const lastVisa = (l: readonly VisaAttempt[]): VisaAttempt | undefined => [...l].sort((a, b) => `${b.date || ''}${b.time || ''}`.localeCompare(`${a.date || ''}${a.time || ''}`))[0];

export function visaStatus(r: VisaRecord): VisaStatus {
  if (!r.open) return 'Not started';
  const v = lastVisa(r.vints);
  if (!v) return 'No interview yet';
  if (v.res === 'Approved') return v.recvOn ? 'Visa received' : 'Approved · Waiting to receive visa';
  return (v.res || pendingVisa(v)) as VisaStatus;
}

export const visaDate = (iso: string) => { if (!iso) return '—'; const d = new Date(`${iso}T00:00`); return `${d.getDate()} ${d.toLocaleString('en', { month: 'short' })} ${d.getFullYear()}`; };
export const visaTime = (t: string) => { if (!t) return ''; const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`; };

/** The date of what happened, under the status (`vAct`). */
export function visaAction(r: VisaRecord): { date: string; time?: string; label: 'Unlocked' | 'Interview' | 'Received' | 'Result' } | null {
  const st = visaStatus(r), v = lastVisa(r.vints);
  if (st === 'Not started') return null;
  if (st === 'No interview yet') return r.on ? { date: r.on, label: 'Unlocked' } : null;
  if (!v) return null;
  if (st === 'Interview scheduled') return { date: v.date, time: v.time, label: 'Interview' };
  if (st === 'Waiting for result') return { date: v.date, label: 'Interview' };
  if (st === 'Visa received') return { date: v.recvOn ?? '', label: 'Received' };
  return { date: v.resOn || v.date, label: 'Result' };
}
/** The second line of the cell: "Unlocked · 30 Nov 2026", "Attempt 2 · 3 Dec 2026", "18 Dec 2026 · 2:30 PM". */
export function visaSubLine(r: VisaRecord): string {
  const a = visaAction(r);
  if (!a?.date) return '';
  const pre = a.label === 'Unlocked' ? 'Unlocked · ' : r.vints.length > 1 ? `Attempt ${r.vints.length} · ` : '';
  return `${pre}${visaDate(a.date)}${a.time ? ` · ${visaTime(a.time)}` : ''}`;
}

/** The next step of a participant (`ceNx`). */
export function visaNextAction(status: VisaStatus): { label: string; act: 'unlock' | 'record' | 'attempt' | 'received' } | null {
  if (status === 'Not started') return { label: 'Unlock Visa stage', act: 'unlock' };
  if (status === 'Visa received' || status === 'Not required') return null;
  if (status === 'Approved · Waiting to receive visa') return { label: 'Record visa received', act: 'received' };
  if (status === 'Refused') return { label: 'Record new attempt', act: 'attempt' };
  if (status === 'Waiting for result') return { label: 'Record visa result', act: 'record' };
  return { label: 'Record visa info', act: 'record' };
}

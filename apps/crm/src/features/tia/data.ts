import type { FollowRow as DsFollowRow, LeadRow as DsLeadRow } from '@/components/organisms/DataTable/samples';

/**
 * Adapters over the rows Ask Tia reads (`sample__leads`, `sample__followups`) — the prototype's `active / stOf / ownerOf / overdueList …`.
 * Pure functions: the provider passes the current rows in.
 */
/** The table rows, with ids that are always strings (the sample rows use `L0`, `FU11`). */
export type LeadRow = Omit<DsLeadRow, 'id'> & { id: string };
export type FollowRow = Omit<DsFollowRow, 'id'> & { id: string };

/** The team a lead can be assigned to — the same list as the "Assigned to" dropdown of the tables. */
export const OWNERS = ['Mohamed Saeed', 'Ahmad Al-Mashaikh', 'Saad Mohamed', 'Aya Alaa', 'Ehab Mutaweaa'];

export const isoOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** Today ± n days, `YYYY-MM-DD`. */
export const dayAdd = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return isoOf(d); };
export const today = () => dayAdd(0);
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** `2026-11-25` → `25 Nov 2026`. */
export const fmtDate = (iso: string) => { if (!iso) return ''; const [y, m, d] = iso.split('-').map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };
/** `25 Nov 2026` → `2026-11-25` ('' when it is not a date). */
export const isoFromText = (t: string) => { const m = /^(\d{1,2}) (\w{3}) (\d{4})$/.exec(t.trim()); const k = m ? MONTHS.indexOf(m[2]) : -1; return m && k >= 0 ? `${m[3]}-${String(k + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}` : ''; };
export const daysLate = (iso: string) => Math.round((new Date(`${today()}T00:00`).getTime() - new Date(`${iso}T00:00`).getTime()) / 864e5);

export const activeLeads = (leads: LeadRow[]) => leads.filter((r) => !r.archived);
export const byStatus = (leads: LeadRow[], s: string) => activeLeads(leads).filter((r) => r.status === s).sort((a, b) => (a.created < b.created ? 1 : -1));
export const newSince = (leads: LeadRow[]) => activeLeads(leads).filter((r) => r.created >= dayAdd(-1));
export const ownerOf = (r: { assigned: string }) => r.assigned || '';
export const progOf = (r: LeadRow) => (r.prog ?? []).join(', ');
export const phoneOf = (r: LeadRow) => (Array.isArray(r.f?.phone) ? r.f.phone.join(' ') : '');

/** A follow-up that is past its date and not done: the rows whose status is Overdue, oldest first. */
export interface Overdue { row: FollowRow; iso: string }
export const overdueList = (followups: FollowRow[]): Overdue[] =>
  followups.map((row) => ({ row, iso: isoFromText(row.fdate) })).filter((x) => x.row.fst === 'Overdue' && x.iso && x.iso < today()).sort((a, b) => (a.iso < b.iso ? -1 : 1));
/** The next unresolved follow-up date of a lead (matched by name — follow-up rows carry the person's name). */
export const nextFollowUp = (r: { name: string }, followups: FollowRow[]) =>
  followups.filter((f) => f.name.toLowerCase() === r.name.toLowerCase() && f.fst !== 'Resolved').map((f) => isoFromText(f.fdate)).filter(Boolean).sort()[0] ?? '';

/** Phone text → `[+20, 1001234560]` like the table's phone cell. */
export function parsePhone(t: string): [string, string] | null {
  const s = t.trim();
  if (!s) return null;
  const m = /^(\+\d{1,3})\s*(.*)$/.exec(s);
  return m ? [m[1], m[2].replace(/\s+/g, '')] : ['+20', s.replace(/\s+/g, '')];
}
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const emailError = (v: string) => (EMAIL_RE.test(v) ? '' : 'Enter a valid email, like name@mail.com');

/** A split reply: strings are plain, `{ b }` is bold. Streamed word by word. */
export type Rich = (string | { b: string })[];
export const plainOf = (r: Rich) => r.map((x) => (typeof x === 'string' ? x : x.b)).join('');
/** The first `n` whitespace-separated tokens of a rich text. */
export function sliceRich(r: Rich, n: number): Rich {
  const out: Rich = [];
  let left = n;
  for (const seg of r) {
    if (left <= 0) break;
    const text = typeof seg === 'string' ? seg : seg.b;
    const toks = text.split(/(\s+)/);
    const take = toks.slice(0, left).join('');
    left -= toks.length;
    out.push(typeof seg === 'string' ? take : { b: take });
  }
  return out;
}
export const richTokens = (r: Rich) => r.reduce((n, seg) => n + (typeof seg === 'string' ? seg : seg.b).split(/(\s+)/).length, 0);

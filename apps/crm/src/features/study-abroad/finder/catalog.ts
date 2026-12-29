// Catalog Setup helpers, ported 1:1 from the embedded Study Abroad app (`participantsFor`, `agreementDeadline`, `matchSchool`, the table rows).
import { COUNTRIES, PROGRAM, SCHOOL, SCHOOLS, convert, d, daysFrom, fmtDate, money, nf, programsOf, type School } from '@/components/study-abroad/_shared/saData';
import { commissionText } from '@/components/study-abroad/_shared/commission';
import type { Agreement, SaState } from './store';

/** "CRM", "CRM, App", "CRM, App, Web": the short names of the three visibility levels. */
export const VIS_LABEL: Record<string, string> = { 'CRM Only': 'CRM', '+ Student App': 'CRM, App', '+ Website': 'CRM, App, Web' };

/** Participants who are applying to a program of the school. */
export const participantsFor = (schoolId: string, s: SaState): number => s.participants.filter((p) => p.applying && PROGRAM[p.applying]?.schoolId === schoolId).length;

/** "Ends 31 Jan 2028" / "Ended …" / "—", with the sort value and the red / amber flags. */
export function agreementDeadline(a?: Agreement & { rem?: string }): { text: string; sort: number; expired?: boolean; soon?: boolean } {
  if (!a || !a.end) return { text: '—', sort: 9e15 };
  const left = daysFrom(a.end);
  return { text: (left < 0 ? 'Ended ' : 'Ends ') + fmtDate(a.end), sort: d(a.end).getTime(), expired: left < 0, soon: left >= 0 && left <= (parseInt(a.rem ?? '') || 60) };
}

/** The school a name or website belongs to, or nothing (`matchSchool`). */
export function matchSchool(name: string): School | undefined {
  const n = String(name || '').toLowerCase().trim();
  if (!n) return undefined;
  return SCHOOLS.find((s) => s.name.toLowerCase() === n || s.short.toLowerCase() === n || s.web === n.replace(/^https?:\/\/(www\.)?/, '').split('/')[0])
    || SCHOOLS.find((s) => s.name.toLowerCase().includes(n) || n.includes(s.short.toLowerCase()));
}

/** One line of the catalog table. */
export interface CatalogRow {
  id: string; school: School; name: string; country: string; city: string; programs: number; vis: string; src: string; comm: string;
  ag: ReturnType<typeof agreementDeadline>; part: number; fee: string; feeSort: number; upd: string;
}

/** The table rows: one per school in the catalog. */
export function catalogRows(s: SaState): CatalogRow[] {
  return Object.keys(s.catalog).map((id) => {
    const sc = SCHOOL[id], a = s.agreements[id], cur = COUNTRIES[sc.country].currency, pg = sc.tuition.pg;
    return {
      id, school: sc, name: sc.name, country: COUNTRIES[sc.country].name, city: sc.city, programs: programsOf(id).length, vis: s.catalog[id].visibility, src: s.catalog[id].source,
      comm: commissionText(a, cur), ag: agreementDeadline(a), part: participantsFor(id, s),
      fee: pg[1] ? money(pg[0], cur) + (pg[1] > pg[0] ? '–' + nf.format(pg[1]) : '') : 'No tuition', feeSort: convert(pg[0], cur, 'EGP'), upd: sc.verified,
    };
  });
}

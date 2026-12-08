// Pure logic of Program Finder, ported 1:1 from the embedded Study Abroad app (`programMatches`, `sortPrograms`, `effectiveStudent`, `activeFilters` …).
import { EMPTY_FINDER_FILTERS, type FinderFilterValues } from '@/components/study-abroad/FinderFilterPanel';
import type { ActiveFilter } from '@/components/study-abroad/ActiveFilters';
import {
  COUNTRIES, ENG_BUCKETS, MORE_FILTERS, SCHOOL, STUDENT, convert, d, daysFrom, egpShort, eligibility, intakeDate, intakeStatus, toIelts, upcoming,
  type EligStudent, type Eligibility, type Program, type Student,
} from '@/components/study-abroad/_shared/saData';

/** Everything the search bar and the filter panel hold (the app's `finder` state, with the student details flattened in). */
export interface FinderState extends FinderFilterValues {
  /** Free text of the search bar. */
  q: string;
  /** Country code chosen in the search bar. */
  country: string;
  /** Study level chosen in the search bar. */
  level: string;
  /** "Full-time", "Part-time" or "Online". */
  type: string;
  /** One of `SORTS`. */
  sort: string;
}

export const SORTS = ['Best fit', 'Eligibility first', 'Lowest tuition', 'Next deadline', 'Recently updated'];
export const LEVELS = ['Foundation', "Bachelor's", "Master's"];
export const TYPES = ['Full-time', 'Part-time', 'Online'];

export const emptyFinder = (): FinderState => ({ ...EMPTY_FINDER_FILTERS, q: '', country: '', level: '', type: '', sort: 'Best fit', missing: [], intakes: [], eng: [], more: [], cities: [], years: [], fields: [], durations: [], modes: [], institutions: [], ratings: [], features: [] });

/** The student detail fields of the filter panel. */
const PROFILE_KEYS = ['nationality', 'residence', 'gpa', 'test', 'score', 'waiver', 'std', 'stdScore', 'gap', 'backlogs', 'missing', 'field'] as const;
export type ProfilePatch = Pick<FinderFilterValues, (typeof PROFILE_KEYS)[number]>;
const emptyProfile = (): ProfilePatch => ({ nationality: '', residence: '', gpa: '', test: 'IELTS', score: '', waiver: false, std: '', stdScore: '', gap: 0, backlogs: 0, missing: [], field: '' });

export function studentField(st: Pick<Student, 'field' | 'degree'>): string {
  if (st.field) return st.field;
  const dg = (st.degree || '').toLowerCase();
  if (/engineer/.test(dg)) return 'Engineering';
  if (/computer/.test(dg)) return 'Computer Science';
  if (/business|bcom|bba|accounting|commerce/.test(dg)) return 'Business';
  if (/architect/.test(dg)) return 'Arts';
  if (/political|relations/.test(dg)) return 'Social Sciences';
  return '';
}

/** Student details pre-filled from a student's profile (`profileFromStudent`); empty details when there is no such student. */
export function profileFromStudent(id: string): ProfilePatch {
  const st = STUDENT[id];
  if (!st) return emptyProfile();
  return { ...emptyProfile(), nationality: st.nationality === 'Egyptian' ? 'Egypt' : st.nationality, residence: 'Egypt', gpa: String(st.gpa), test: 'IELTS', score: String(st.ielts), gap: st.gap || 0, backlogs: st.backlogs || 0, field: studentField(st) };
}
export { emptyProfile };

/** The student whose fit is checked: the selected lead plus any details typed in the filter panel (`effectiveStudent`). */
export function effectiveStudent(f: FinderState): (EligStudent & { name: string; degree?: string; nationality?: string }) | null {
  const base = STUDENT[f.lead] || null;
  const manual = (f.gpa !== '' && f.gpa != null) || (f.score !== '' && f.score != null) || f.waiver;
  if (!base && !manual) return null;
  const st: EligStudent & { name: string; degree?: string; nationality?: string } = { name: 'This student' };
  if (base) Object.assign(st, { name: base.name, gpa: base.gpa, ielts: base.ielts, test: 'IELTS', score: base.ielts, budget: base.budget, nationality: base.nationality, degree: base.degree });
  if (f.gpa !== '' && f.gpa != null && !isNaN(+f.gpa)) st.gpa = +f.gpa;
  if (f.score !== '' && f.score != null) { st.test = f.test || 'IELTS'; st.score = +f.score; st.ielts = isNaN(+f.score) ? undefined : toIelts(st.test, +f.score); }
  st.waiver = !!f.waiver;
  if (f.std && f.stdScore !== '' && f.stdScore != null) { st.std = f.std; st.stdScore = +f.stdScore; }
  return st;
}

const DURATION_RANGES: [string, number, number][] = [['Less Than 1 Year', 0, 11], ['1 To 2 Years', 12, 24], ['2 To 3 Years', 25, 36], ['3 To 4 Years', 37, 48], ['4 To 5 Years', 49, 60], ['More Than 5 Years', 61, 999]];
const MODE_TESTS: [string, (p: Program) => boolean][] = [['Blended', (p) => p.mode === 'Blended'], ['Distance Learning', (p) => p.mode === 'Online'], ['Full Time', (p) => p.schedule === 'Full-time'], ['Online', (p) => p.mode === 'Online'], ['Part Time', (p) => p.schedule === 'Part-time']];
const MORE_TESTS: Record<string, (p: Program) => boolean> = {
  'Recognised in Egypt': (p) => SCHOOL[p.schoolId].recognised, 'Scholarship available': (p) => p.scholarship, 'Post-study work rights': (p) => !/^Limited/.test(p.psw), 'Online / blended': (p) => p.mode !== 'On campus',
};
/** Does the program pass the "Program feature" checkbox of that label? */
export const moreTest = (label: string, p: Program): boolean => (MORE_TESTS[label] ? MORE_TESTS[label](p) : true);
const weeksOf = (lbl: string) => (lbl === 'More Than 5 Weeks' ? 99 : parseInt(lbl));

/** Does the program pass the filters? `skip` leaves one filter out (used to count the options of that filter). */
export function programMatches(p: Program, f: FinderState, opts: { skip?: string } = {}): boolean {
  const s = SCHOOL[p.schoolId];
  const sk = (k: string) => opts.skip === k;
  if (f.q) { const q = f.q.toLowerCase().trim(); const hay = [p.name, p.field, s.name, s.short, s.city, COUNTRIES[s.country].name, p.level].join(' ').toLowerCase(); if (!q.split(/\s+/).every((w) => hay.includes(w))) return false; }
  if (f.country && s.country !== f.country) return false;
  if (f.level && p.level !== f.level) return false;
  if (f.type && !(f.type === 'Online' ? p.mode === 'Online' : p.schedule === f.type && p.mode !== 'Online')) return false;
  if (!sk('range') && f.maxEGP < 2500000 && convert(p.tuition, p.currency, 'EGP') > f.maxEGP) return false;
  if (!sk('intakes') && f.intakes.length && !p.intakes.some((i) => f.intakes.includes(i.label) && daysFrom(i.deadline) >= 0)) return false;
  if (!sk('eng') && f.eng.length && !ENG_BUCKETS.some((b) => f.eng.includes(b[0]) && b[1](p.req))) return false;
  if (!sk('more') && f.more.length && !MORE_FILTERS.every((m) => !f.more.includes(m) || MORE_TESTS[m](p))) return false;
  if (!sk('gap') && +f.gap > 0 && p.maxGap < +f.gap) return false;
  if (!sk('backlogs') && +f.backlogs > 0 && p.maxBacklogs < +f.backlogs) return false;
  if (!sk('missing') && f.missing.length && p.prereqs.some((x) => f.missing.includes(x))) return false;
  if (!sk('bg') && f.field && p.prevFields.length && !p.prevFields.includes(f.field)) return false;
  if (!sk('cities') && f.cities.length && !f.cities.includes(s.city)) return false;
  if (!sk('years') && f.years.length && !upcoming(p).some((i) => f.years.includes(i.label.split(' ')[1]))) return false;
  if (!sk('fields') && f.fields.length && !f.fields.includes(p.field)) return false;
  if (!sk('language') && f.language && p.language !== f.language) return false;
  if (f.express && !p.features.includes('Instant Offer')) return false;
  if (!sk('fee') && f.fee && (f.fee === 'Available' ? !p.appFee : p.appFee)) return false;
  if (!sk('durations') && f.durations.length && !DURATION_RANGES.some((x) => f.durations.includes(x[0]) && p.duration >= x[1] && p.duration <= x[2])) return false;
  if (!sk('modes') && f.modes.length && !MODE_TESTS.some((x) => f.modes.includes(x[0]) && x[1](p))) return false;
  if (!sk('istatus') && f.intakeStatus) { const st = upcoming(p).map(intakeStatus); if (f.intakeStatus === 'Open now' ? !st.some((x) => x.k === 'open') : !st.some((x) => x.k === 'soon')) return false; }
  if (!sk('subdl') && f.subDeadline) { const n = upcoming(p)[0]; if (!n) return false; const days = daysFrom(n.deadline), w = weeksOf(f.subDeadline); if (w === 99 ? days <= 35 : days > w * 7) return false; }
  if (!sk('depdl') && f.depDeadline) { if (p.depositDays == null) return false; const w = weeksOf(f.depDeadline); if (w === 99 ? p.depositDays <= 35 : p.depositDays > w * 7) return false; }
  if (!sk('inst') && f.institutions.length && !f.institutions.includes(s.id)) return false;
  if (!sk('itype') && f.instType && s.type !== f.instType) return false;
  if (!sk('ratings') && f.ratings.length && !f.ratings.includes(s.rating ?? '')) return false;
  if (!sk('tat') && f.tat && weeksOf(f.tat) !== 99 && p.offerTAT > weeksOf(f.tat)) return false;
  if (f.noPathway && p.level === 'Foundation') return false;
  if (!sk('features') && f.features.length && !f.features.every((x) => p.features.includes(x))) return false;
  return true;
}

const ELIG_RANK: Record<Eligibility['k'], number> = { meets: 0, close: 1, check: 2, no: 3 };
export function sortPrograms(list: Program[], sort: string, st: EligStudent | null): Program[] {
  const rank = (p: Program) => ELIG_RANK[eligibility(p, st).k];
  const by: Record<string, (a: Program, b: Program) => number> = {
    'Best fit': (a, b) => (rank(a) - rank(b)) || (d(b.verified).getTime() - d(a.verified).getTime()),
    'Eligibility first': (a, b) => rank(a) - rank(b),
    'Lowest tuition': (a, b) => convert(a.tuition, a.currency, 'EGP') - convert(b.tuition, b.currency, 'EGP'),
    'Next deadline': (a, b) => { const x = upcoming(a)[0], y = upcoming(b)[0]; return (x ? d(x.deadline).getTime() : 9e15) - (y ? d(y.deadline).getTime() : 9e15); },
    'Recently updated': (a, b) => d(b.verified).getTime() - d(a.verified).getTime(),
  };
  return list.slice().sort(by[sort] || by['Best fit']);
}

/** Intake labels still open for at least one program of the list, soonest first. */
export function intakeOptions(list: Program[]): string[] {
  const set = new Set<string>();
  list.forEach((p) => upcoming(p).forEach((i) => set.add(i.label)));
  return Array.from(set).sort((a, b) => intakeDate(a).getTime() - intakeDate(b).getTime());
}

/** Why nothing matched, in the app's words (`noMatchHint`). */
export function noMatchHint(f: FinderState): string {
  const q = (f.q || '').trim();
  if (q) return 'Nothing matches “' + q + '”' + (f.country || f.level || f.type ? ' with the filters you picked' : '') + '. Check the spelling, try a broader word or clear the search.';
  if (f.country || f.level || f.type) return 'Nothing matches the country, study level or type you picked. Try another one or clear it.';
  if (f.maxEGP < 2500000) return 'Nothing fits this budget. Try a higher budget.';
  if (f.intakes.length) return 'Nothing is open for the intakes you picked. Try another intake.';
  return 'Try fewer filters.';
}

/** Chips of the active filters; `set` applies a patch (`activeFilters`). */
export function activeFilters(f: FinderState, set: (patch: Partial<FinderState>) => void): ActiveFilter[] {
  const out: ActiveFilter[] = [];
  const A = (label: string, patch: Partial<FinderState>) => out.push({ label, clear: () => set(patch) });
  if (f.maxEGP < 2500000) A('Tuition ≤ ' + egpShort(f.maxEGP), { maxEGP: 2500000 });
  f.intakes.forEach((x) => A('Intake: ' + x, { intakes: f.intakes.filter((y) => y !== x) }));
  f.eng.forEach((x) => A(x, { eng: f.eng.filter((y) => y !== x) }));
  f.more.forEach((x) => A(x, { more: f.more.filter((y) => y !== x) }));
  if (+f.gap > 0) A('Study gap: ' + f.gap + 'y', { gap: 0 });
  if (+f.backlogs > 0) A('Backlogs: ' + f.backlogs, { backlogs: 0 });
  f.missing.forEach((x) => A('Missing: ' + x, { missing: f.missing.filter((y) => y !== x) }));
  if (f.field) A('Background: ' + f.field, { field: '' });
  f.cities.forEach((x) => A(x, { cities: f.cities.filter((y) => y !== x) }));
  f.years.forEach((x) => A('Start ' + x, { years: f.years.filter((y) => y !== x) }));
  f.fields.forEach((x) => A(x, { fields: f.fields.filter((y) => y !== x) }));
  if (f.language) A('Taught in ' + f.language, { language: '' });
  if (f.express) A('Express offer', { express: false });
  if (f.fee) A('Application fee: ' + f.fee, { fee: '' });
  f.durations.forEach((x) => A(x, { durations: f.durations.filter((y) => y !== x) }));
  f.modes.forEach((x) => A(x, { modes: f.modes.filter((y) => y !== x) }));
  if (f.intakeStatus) A(f.intakeStatus, { intakeStatus: '' });
  if (f.subDeadline) A('Apply within ' + f.subDeadline.toLowerCase(), { subDeadline: '' });
  if (f.depDeadline) A('Deposit within ' + f.depDeadline.toLowerCase(), { depDeadline: '' });
  f.institutions.forEach((x) => A(SCHOOL[x].short, { institutions: f.institutions.filter((y) => y !== x) }));
  if (f.instType) A(f.instType + ' institutions', { instType: '' });
  f.ratings.forEach((x) => A(x + ' rating', { ratings: f.ratings.filter((y) => y !== x) }));
  if (f.tat) A('Offer within ' + f.tat.toLowerCase(), { tat: '' });
  if (f.nonPartner) A('Incl. non-partner schools', { nonPartner: false });
  if (f.noPathway) A('No pathway programs', { noPathway: false });
  f.features.forEach((x) => A(x, { features: f.features.filter((y) => y !== x) }));
  return out;
}


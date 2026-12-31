import { useSyncExternalStore } from 'react';
import { COUNTRIES, PROGRAM, SCHOOL, STUDENT, TODAY } from '@/components/study-abroad/_shared/saData';
import type { Agreement } from '@/components/study-abroad/SchoolAgreement';
import { emptyFinder, emptyProfile, profileFromStudent, type FinderState } from './logic';

/** One school in the agency catalog. */
export interface CatalogEntry { source: 'Linked' | 'Uploaded' | 'Imported'; visibility: string; addedAt: string }
export interface ToastMsg { id: number; msg: string; kind: ToastKind }
export type ToastKind = 'ok' | 'info' | 'error';

/** State the Finder and Catalog pages share, as in the embedded app (it lives in the tab and resets on reload). */
export interface SaState {
  catalog: Record<string, CatalogEntry>;
  agreements: Record<string, Agreement>;
  /** Participants of the app: what each is applying to (the Participants column of the catalog). */
  participants: SaParticipant[];
  finder: FinderState;
  saved: string[];
  compare: string[];
  added: string[];
  tiaOpen: boolean;
  tiaBusy: boolean;
  tiaPhase: string;
  toasts: ToastMsg[];
  /** The embedded app's inner address (`schools`, `setup`, `school-tum`, `program-…`, `compare`, `builder`, `preview`, `proposal-…`); the CRM address follows it: `#sa/finder/compare`, `#sa/catalog/school-tum` … */
  route: SaRoute;
  schoolTab: string;
  campus: string;
  aggregators: string[];
  setup: SetupState | null;
  draft: Draft;
  proposals: Proposal[];
  entryTab: string;
  device: 'desktop' | 'mobile';
  pTab: 'programs' | 'compare';
  pDiff: boolean;
}

export interface SaRoute { name: string; id: string | null }
export interface SaParticipant { id: string; applying: string | null; program?: string; intake?: string; status?: string; last?: string }
/** The catalog setup wizard's working copy. */
export interface SetupState {
  step: number; maxStep: number; countries: string[]; schools: string[]; activeCountry: string | null; agreementFor: string | null;
  visibility: Record<string, string>; drafts: Record<string, Agreement>;
  cq?: string; cRegions?: string[]; cSelOnly?: boolean; sq?: string; sRec?: boolean; sType?: string; sSelOnly?: boolean;
  aq?: string; aCountry?: string; aStatus?: string; vq?: string; vVis?: string[]; visSel?: string[]; visCountry?: string;
}
export interface Draft {
  studentId: string; title: string; intro: string; items: string[]; rec: string | null; notes: Record<string, string>;
  sections: string[]; currency: string; expires: number;
}
export interface Proposal extends Draft {
  id: string; by: string; sentAt: string; link: string; views: number;
  programViews: Record<string, number>; answers: Record<string, 'yes' | 'no' | null>; applied: Record<string, boolean>; questions: Record<string, number>;
}
export const emptyDraft = (): Draft => ({ studentId: '', title: '', intro: '', items: [], rec: null, notes: {}, sections: ['Fees and total cost', 'Entry & English requirements', 'Show Recognition'], currency: 'Institution currency', expires: 30 });

export function parseRoute(h: string): SaRoute {
  const m = h.match(/^(school|program|participant|proposal)-(.+)$/);
  return m ? { name: m[1], id: m[2] } : { name: h || 'schools', id: null };
}
/** The CRM page that hosts an inner address (`saGroup`). */
export const saGroup = (name: string) => (/^(finder|compare|builder|proposal|preview|program$)/.test(name) ? 'sa/finder' : /^participants?/.test(name) ? 'sa/participants' : /^programs$/.test(name) ? 'sa/programs' : 'sa/catalog');

/** Address of an inner screen (`sa/finder/compare`); the first screen of a page has the page's own address. */
export const saAddress = (path: string) => { const g = saGroup(parseRoute(path).name); return g + (path === FIRST_SCREEN[g] ? '' : '/' + path); };
/** The screen a page opens on. */
export const FIRST_SCREEN: Record<string, string> = { 'sa/finder': 'finder', 'sa/catalog': 'schools' };

export function defaultTitle(items: string[]): string {
  const ps = items.map((i) => PROGRAM[i]).filter(Boolean);
  if (!ps.length) return 'Program proposal';
  const fields = new Set(ps.map((p) => p.field)); const cs = new Set(ps.map((p) => SCHOOL[p.schoolId].country)); const lv = new Set(ps.map((p) => p.level));
  return (fields.size === 1 ? ps[0].field + ' ' : '') + (lv.size === 1 ? ps[0].level.toLowerCase() + ' programs' : 'programs') + (cs.size === 1 ? ' in ' + COUNTRIES[[...cs][0]].name : '');
}
export function defaultIntro(dr: Draft): string {
  const st = STUDENT[dr.studentId]; const n = dr.items.length; const rec = PROGRAM[dr.rec ?? ''];
  return 'Hi' + (st ? ' ' + st.name.split(' ')[0] + ' and family, as we discussed,' : '') + ' here ' + (n === 1 ? 'is a program' : 'are ' + n + ' programs') + ' that fit your grades and budget.' + (rec ? ' I marked ' + SCHOOL[rec.schoolId].short + ' as my recommendation.' : '') + ' Tap “I\'m interested” on any program, or ask me a question below.';
}

export type { Agreement };

export interface SaSeed { catalog: SaState['catalog']; agreements: SaState['agreements']; participants: SaState['participants']; proposals: Proposal[] }

let STATE: SaState | null = null;
let SEED: SaSeed | null = null;
const listeners = new Set<() => void>();

const initial = (seed: SaSeed): SaState => ({
  catalog: structuredClone(seed.catalog), agreements: structuredClone(seed.agreements), participants: structuredClone(seed.participants),
  finder: emptyFinder(), saved: [], compare: [], added: [], tiaOpen: false, tiaBusy: false, tiaPhase: '', toasts: [],
  route: { name: 'schools', id: null }, schoolTab: 'overview', campus: 'All', aggregators: ['Levntura', 'EduLink Partners', 'Global Campus Network'],
  setup: null, draft: emptyDraft(), proposals: structuredClone(seed.proposals), entryTab: 'general', device: 'desktop', pTab: 'programs', pDiff: false,
});

/** Gives the store its sample data the first time a page opens (later calls keep the state the user has built up). */
export function seedSaApp(seed: SaSeed): void {
  if (STATE) return;
  SEED = seed;
  STATE = initial(seed);
}
/** Back to the sample data (stories). */
export function resetSaApp(): void { if (SEED) { STATE = initial(SEED); listeners.forEach((l) => l()); } }

function update(fn: (s: SaState) => void): void {
  if (!STATE) return;
  fn(STATE);
  STATE = { ...STATE };
  listeners.forEach((l) => l());
}
/** The app state. Seed it first (`seedSaApp`). */
export function useSaApp(): SaState {
  const s = useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, () => STATE);
  if (!s) throw new Error('useSaApp() needs seedSaApp() first.');
  return s;
}
export const getSaApp = (): SaState => STATE as SaState;

const toggleIn = (arr: string[], v: string) => { const i = arr.indexOf(v); if (i > -1) arr.splice(i, 1); else arr.push(v); return arr; };
let toastId = 1;

export const act = {
  /** Go to an inner address (`navigate`): the CRM address follows the page that hosts it. Participant pages are the CRM's Applications, `programs` its Programs. */
  go(path: string, keepTab = false) {
    const r = parseRoute(path);
    const g = saGroup(r.name);
    if (g === 'sa/participants' || g === 'sa/programs') {
      act.enter({ name: 'schools', id: null });
      location.hash = g === 'sa/programs' ? 'sa/programs' : 'sa/applications';
      return;
    }
    act.enter(r, keepTab);
    const to = saAddress(path);
    if (location.hash !== '#' + to) location.hash = to;
    const sc = document.getElementById('scroller');
    if (sc) sc.scrollTop = 0;
  },
  /** Set the inner address: a different school starts on Overview, all campuses. */
  enter(r: SaRoute, keepTab = false) {
    update((s) => {
      if (!keepTab && r.name === 'school' && (s.route.name !== 'school' || s.route.id !== r.id)) { s.schoolTab = 'overview'; s.campus = 'All'; }
      s.route = r;
    });
  },
  /** Open a school's page, on a tab when given. */
  openSchool(id: string, tab?: string) { if (tab) update((s) => { s.schoolTab = tab; }); act.go('school-' + id, !!tab); },
  ui(patch: Partial<Pick<SaState, 'schoolTab' | 'campus' | 'entryTab' | 'device' | 'pTab' | 'pDiff'>>) { update((s) => { Object.assign(s, patch); }); },
  /* ---- catalog setup wizard ---- */
  setupStart() {
    const cur = getSaApp();
    const cat = Object.keys(cur.catalog);
    update((s) => { s.setup = { step: 0, maxStep: cat.length ? 3 : 0, countries: Array.from(new Set(cat.map((id) => SCHOOL[id].country))), schools: cat.slice(), activeCountry: null, agreementFor: null, visibility: Object.fromEntries(cat.map((id) => [id, cur.catalog[id].visibility])), drafts: {} }; });
    act.go('setup');
  },
  setupPatch(fn: (x: SetupState) => void) { update((s) => { if (!s.setup) return; const next = structuredClone(s.setup); fn(next); s.setup = next; }); },
  setupGo(step: number) {
    act.setupPatch((x) => { x.step = step; x.maxStep = Math.max(x.maxStep, step); });
    const sc = document.getElementById('scroller'); if (sc) sc.scrollTop = 0;
  },
  setupExit() { update((s) => { s.setup = null; }); act.go('schools'); },
  publishSetup() {
    const st = getSaApp().setup; if (!st) return;
    const n = st.schools.length;
    update((s) => {
      const next: SaState['catalog'] = {};
      st.schools.forEach((id) => { next[id] = s.catalog[id] ? { ...s.catalog[id], visibility: st.visibility[id] || 'CRM Only' } : { source: 'Linked', visibility: st.visibility[id] || 'CRM Only', addedAt: TODAY.toISOString().slice(0, 10) }; });
      Object.keys(s.catalog).forEach((id) => { if (s.catalog[id].source !== 'Linked' && !next[id]) next[id] = s.catalog[id]; });
      s.catalog = next; s.setup = null;
    });
    act.go('schools'); act.toast('Catalog published · ' + n + ' school' + (n === 1 ? ' is' : 's are') + ' now live for your counsellors.');
  },
  /* ---- proposals ---- */
  startDraft(items?: string[]) {
    update((s) => {
      const its = (items || s.added).slice(); const keep = s.draft;
      s.draft = { ...keep, items: its, rec: keep.rec && its.includes(keep.rec) ? keep.rec : its[0] || null, studentId: keep.studentId || s.finder.lead || '' };
      if (items) s.added = its.slice();
    });
    act.go('builder');
  },
  draft(fn: (x: Draft) => void) { update((s) => { const next = structuredClone(s.draft); fn(next); s.draft = next; }); },
  /** The programs of the draft are the ones in the Finder's proposal tray. */
  syncAdded() { update((s) => { s.added = s.draft.items.slice(); }); },
  sendDraft(): Proposal {
    const dr = getSaApp().draft; const id = 'pr' + Math.random().toString(36).slice(2, 8);
    const p: Proposal = { ...structuredClone(dr), id, title: dr.title || defaultTitle(dr.items), intro: dr.intro || defaultIntro(dr), sentAt: TODAY.toISOString().slice(0, 16), by: 'Ahmed Mashaikh', link: 'https://proposal.levntura.com/p/' + id.slice(2).toUpperCase(), views: 0, programViews: {}, answers: {}, applied: {}, questions: {} };
    update((s) => { s.proposals = [...s.proposals, p]; s.added = []; s.draft = emptyDraft(); });
    return p;
  },
  proposal(id: string, fn: (p: Proposal) => void) { update((s) => { s.proposals = s.proposals.map((p) => { if (p.id !== id) return p; const next = structuredClone(p); fn(next); return next; }); }); },
  participant(id: string, patch: Partial<SaParticipant>) { update((s) => { s.participants = s.participants.map((p) => (p.id === id ? { ...p, ...patch } : p)); }); },
  saveAgreement(id: string, data: Agreement) { update((s) => { s.agreements = { ...s.agreements, [id]: { ...data, updated: TODAY.toISOString().slice(0, 10) } }; }); },
  addAggregator(n: string) { if (!getSaApp().aggregators.includes(n)) { update((s) => { s.aggregators = [...s.aggregators, n]; }); act.toast(n + ' added to your aggregators.'); } },
  toast(msg: string, kind: ToastKind = 'ok') {
    const id = toastId++;
    update((s) => { s.toasts = [...s.toasts, { id, msg, kind }]; });
    setTimeout(() => act.dismiss(id), 3600);
  },
  dismiss(id: number) { update((s) => { s.toasts = s.toasts.filter((t) => t.id !== id); }); },
  tia(v: boolean) { update((s) => { s.tiaOpen = v; s.tiaBusy = v; s.tiaPhase = v ? 'asking' : ''; }); },
  tiaBusy(v: boolean, ph?: string) { update((s) => { s.tiaBusy = v; s.tiaPhase = ph || (v ? 'asking' : ''); }); },
  /** Change finder fields. Picking another student pre-fills Student Details from their profile. */
  finder(patch: Partial<FinderState>) {
    update((s) => {
      const next = { ...s.finder, ...patch };
      if ('lead' in patch && patch.lead !== s.finder.lead) Object.assign(next, patch.lead ? profileFromStudent(patch.lead) : emptyProfile());
      s.finder = next;
    });
  },
  /** Back to no filters; keeps the search bar, the sort and the student. */
  finderReset() {
    update((s) => {
      const f = s.finder;
      s.finder = { ...emptyFinder(), q: f.q, country: f.country, level: f.level, lead: f.lead, type: f.type, sort: f.sort, ...(f.lead ? profileFromStudent(f.lead) : emptyProfile()) };
    });
  },
  save(id: string) { const on = !getSaApp().saved.includes(id); update((s) => { toggleIn(s.saved, id); }); act.toast(on ? 'Saved to your shortlist.' : 'Removed from your shortlist.', on ? 'ok' : 'info'); },
  compare(id: string) {
    if (!getSaApp().compare.includes(id) && getSaApp().compare.length >= 3) { act.toast('You can compare up to 3 programs. Remove one first.', 'info'); return; }
    update((s) => { toggleIn(s.compare, id); });
  },
  add(id: string) { const on = !getSaApp().added.includes(id); update((s) => { toggleIn(s.added, id); }); if (on) act.toast('Added to proposal.'); },
  /** "Compare" of the proposal tray takes its first three programs. */
  compareAdded() { update((s) => { s.compare = s.added.slice(0, 3); }); },
  clearTray(key: 'added' | 'compare') { update((s) => { s[key] = []; }); },
  removeSchools(ids: string[]) {
    update((s) => {
      ids.forEach((id) => { delete s.catalog[id]; });
      s.added = s.added.filter((p) => s.catalog[PROGRAM[p].schoolId]);
      s.compare = s.compare.filter((p) => s.catalog[PROGRAM[p].schoolId]);
    });
  },
  setVisibility(ids: string[], v: string) { update((s) => { ids.forEach((id) => { if (s.catalog[id]) s.catalog[id] = { ...s.catalog[id], visibility: v }; }); }); },
  /** Put the sample catalog back (empty-state shortcut). */
  loadSample() { if (SEED) update((s) => { s.catalog = structuredClone(SEED!.catalog); s.agreements = structuredClone(SEED!.agreements); }); },
};

/** Programs of the schools in the agency catalog. */
export const catalogPrograms = (s: SaState) => Object.values(PROGRAM).filter((p) => s.catalog[p.schoolId]);
export const schoolOf = (id: string) => SCHOOL[id];
export { TODAY };

/** Add schools to the catalog (source "Linked", "Uploaded" or "Imported", visibility "CRM Only"); returns how many were new. */
export function addSchools(ids: string[], source: CatalogEntry['source']): number {
  const fresh = ids.filter((id) => !getSaApp().catalog[id]);
  update((s) => { fresh.forEach((id) => { s.catalog[id] = { source, visibility: 'CRM Only', addedAt: TODAY.toISOString().slice(0, 10) }; }); });
  return fresh.length;
}

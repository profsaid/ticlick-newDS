import { useSyncExternalStore } from 'react';
import { PROGRAM, SCHOOL, TODAY } from '@/components/study-abroad/_shared/saData';
import type { Agreement } from '@/components/study-abroad/SchoolAgreement';
import { emptyFinder, emptyProfile, profileFromStudent, type FinderState } from './logic';

/** One school in the agency catalog. */
export interface CatalogEntry { source: 'Linked' | 'Uploaded' | 'Imported'; visibility: string; addedAt: string }
export interface ToastMsg { id: number; msg: string; kind: 'ok' | 'info' }

/** State the Finder and Catalog pages share, as in the embedded app (it lives in the tab and resets on reload). */
export interface SaState {
  catalog: Record<string, CatalogEntry>;
  agreements: Record<string, Agreement>;
  /** Program each participant is applying to (for the Participants column of the catalog). */
  participants: { id: string; applying: string | null }[];
  finder: FinderState;
  saved: string[];
  compare: string[];
  added: string[];
  tiaOpen: boolean;
  tiaBusy: boolean;
  tiaPhase: string;
  toasts: ToastMsg[];
  /** The school page open inside Catalog Setup (the embedded app's inner view; the CRM address stays `#sa/catalog`). */
  view: string | null;
  schoolTab: string;
  campus: string;
  aggregators: string[];
}

export type { Agreement };

export interface SaSeed { catalog: SaState['catalog']; agreements: SaState['agreements']; participants: SaState['participants'] }

let STATE: SaState | null = null;
let SEED: SaSeed | null = null;
const listeners = new Set<() => void>();

const initial = (seed: SaSeed): SaState => ({
  catalog: structuredClone(seed.catalog), agreements: structuredClone(seed.agreements), participants: structuredClone(seed.participants),
  finder: emptyFinder(), saved: [], compare: [], added: [], tiaOpen: false, tiaBusy: false, tiaPhase: '', toasts: [],
  view: null, schoolTab: 'overview', campus: 'All', aggregators: ['Levntura', 'EduLink Partners', 'Global Campus Network'],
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
  /** Open a school's page: a different school starts on Overview, all campuses; `tab` picks a tab. */
  openSchool(id: string, tab?: string) {
    update((s) => {
      if (tab) s.schoolTab = tab;
      else if (s.view !== id) s.schoolTab = 'overview';
      if (s.view !== id) s.campus = 'All';
      s.view = id;
    });
  },
  closeSchool() { if (getSaApp()?.view) update((s) => { s.view = null; }); },
  ui(patch: Partial<Pick<SaState, 'schoolTab' | 'campus'>>) { update((s) => { Object.assign(s, patch); }); },
  saveAgreement(id: string, data: Agreement) { update((s) => { s.agreements = { ...s.agreements, [id]: { ...data, updated: TODAY.toISOString().slice(0, 10) } }; }); },
  addAggregator(n: string) { if (!getSaApp().aggregators.includes(n)) { update((s) => { s.aggregators = [...s.aggregators, n]; }); act.toast(n + ' added to your aggregators.'); } },
  toast(msg: string, kind: 'ok' | 'info' = 'ok') {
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

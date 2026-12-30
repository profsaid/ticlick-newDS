import { useSyncExternalStore } from 'react';
import type { BuilderQuestion, BuilderSection } from '@/components/organisms/ApplicationBuilder';
import { LINKED_QUESTIONS, RECOMMENDED_SECTIONS } from '@/components/organisms/ApplicationBuilder/builderData';
import type { BuilderDocument } from '@/components/organisms/DocumentsBuilder';
import { checkMedia } from '@/components/molecules/FileDropzone';
import type { RuleType } from '@/components/molecules/RuleCard';
import type { Reminder } from '@/utils/reminders';
import type { ActionMessage } from '@/components/organisms/StageActions';
import { needsActFill, saActFill, saStages } from './saStages';
import { COUNTRY_LIST } from '@/utils/geo';
import type { ProgramInfoErrors, ProgramInfoValue } from '@/components/organisms/ProgramInfoForm';
import type { PlanItem, PlanUnit } from '@/components/molecules/PaymentPlan';
import { DOCS, EMPTY_INFO, RULES, SECTIONS, STAGES } from '@crm/shared/wizard-samples';
import { WT_APP } from './wt-app';

export { COUNTRY_LIST };

/**
 * The prototype's wizard session state: `S.wiz` (new program, 4 steps) and `S.core` (core application, 3 steps).
 * One module-level store shared by the pages of a wizard; `resetWizard()` is the prototype's `resetWiz()`.
 */

export const START_LABEL = 'From application start';
export const WIZ_STEPS = ['create/info', 'create/stages', 'create/application', 'create/documents'] as const;
export const CORE_STEPS = ['core/creation', 'core/application', 'core/documents'] as const;
export const PROGRAM_TYPES = ['Work and Travel', 'Camp Counselor', 'Internship'];
/** Types whose answers are a list the admin writes (`CHOICE`, 20 Dec: Yes / No and Countries Multi-select are gone). */
export const CHOICE = ['Checklist', 'Radio', 'Dropdown'];
export const defAns = (t: string) => (CHOICE.includes(t) ? ['', ''] : []);

let seq = 0;
export const uid = () => `w${++seq}${Math.random().toString(36).slice(2, 5)}`;

export interface RuleItem {
  id: string;
  kind: 'rule' | 'reminder';
  name: string;
  msg?: string;
  type?: RuleType;
  cond?: string;
  amount?: string;
  opts?: string[];
  pick?: number;
  /** Required. */
  req?: boolean;
  /** `Public`: all admins see the rule; `Private`: only you. */
  vis?: 'Public' | 'Private';
  /** Short description under the rule name. */
  desc?: string;
  /** Flight info: `Destination` (default) or `Return`. */
  flt?: string;
  note?: string;
  noteOpen?: boolean;
  rems?: Reminder[];
  /** A stage reminder (`kind: 'reminder'`). */
  rem?: Reminder;
  /** Program question: id of the linked question and the required answer. */
  qid?: string;
  ans?: string;
  /** Document type: id of the linked document. */
  did?: string;
  /** Study Abroad stage action: its stage key, rule name, outcome and messages (`kind: 'rule'`, no `type`). */
  act?: boolean;
  stk?: string;
  rn?: string;
  outcome?: string;
  msgs?: ActionMessage[];
}
export interface WizStage {
  id: string; name: string; desc: string; docName: string; videoName: string; items: RuleItem[];
  /** Study Abroad: one of the fixed stages, and whether it is hidden in this program. */
  fixedSt?: boolean;
  hidden?: boolean;
}
/** A section of the store: `stage` is a stage id (DS sections carry the stage name). */
export interface StoreSection extends Omit<BuilderSection, 'stage'> { stage?: string | null }

/** What `wiz` and `core` have in common: the application and document builders. */
export interface BuilderSlice {
  sections: StoreSection[];
  secIdx: number;
  qSel?: string;
  docs: BuilderDocument[];
  docSel: number;
  tplAdded: string[];
}
export interface WizState extends BuilderSlice {
  info: ProgramInfoValue;
  err: ProgramInfoErrors;
  stages: WizStage[];
  stageIdx: number;
  doneR: string[];
  /** Step whose tick plays the draw animation once (`S._draw`). */
  draw: string | null;
  coreHint: boolean;
  editName?: string;
  /** Id of the rule open for editing (`S.wiz.ruleSel`). */
  ruleSel?: string | null;
  /** Name of the template the program was started from ("Template: …" pill). */
  tplName?: string;
  /** Editing a row of the programs table. */
  editId?: string;
  /** Already published (the review page lists the changes). */
  live?: boolean;
  /** Snapshot taken at the last publish. */
  base?: WizSnapshot;
  /** Study Abroad: the fixed stages are in place (`saFixed`). */
  saFixed?: boolean;
  /** Study Abroad: the Schools step (`S.wiz.sch`). */
  sch?: SchoolsPick;
}
export interface SchoolsPick { cc: string; pick: string[]; q: string }
export type WizSnapshot = Pick<WizState, 'info' | 'stages' | 'sections' | 'docs' | 'sch' | 'saFixed'>;
export interface CoreState extends BuilderSlice {
  created: boolean;
  bannerOpen: boolean;
  doneC: number[];
  draw: number;
  /** Snapshot taken at the last publish. */
  base?: Pick<WizState, 'sections' | 'docs'>;
}

const initWiz = (coreHint = true): WizState => {
  const stages: WizStage[] = STAGES.map((s) => ({ id: s.id, name: s.name, desc: s.desc ?? '', docName: '', videoName: '', items: [] }));
  stages[0].items = RULES.map((r) => ({ id: uid(), kind: 'rule' as const, name: r.name, type: r.type, cond: '=', amount: '', opts: [...r.opts], pick: r.pick, req: r.req, vis: r.vis }));
  const sections: StoreSection[] = SECTIONS.map(({ stage, ...s }) => ({ ...structuredClone(s), stage: stage ? stages.find((x) => x.name === stage)?.id ?? null : null }));
  return {
    info: structuredClone(EMPTY_INFO), err: {}, stages, stageIdx: 0, sections, secIdx: 0, docs: structuredClone(DOCS) as BuilderDocument[], docSel: 1,
    doneR: [], draw: null, coreHint, tplAdded: [], ruleSel: null, tplName: '',
  };
};
const initCore = (): CoreState => ({ created: false, bannerOpen: true, sections: [], secIdx: 0, docs: [], docSel: 0, tplAdded: [], doneC: [], draw: -1 });

function createStore<T extends object>(init: () => T) {
  let state = init();
  const subs = new Set<() => void>();
  const emit = () => subs.forEach((f) => f());
  return {
    get: () => state,
    subscribe: (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; },
    /** Copy, change the copy, publish it. */
    update(fn: (s: T) => void) { const next = structuredClone(state); fn(next); state = next; emit(); },
    set(next: T) { state = next; emit(); },
    reset(next = init()) { state = next; emit(); },
  };
}

export const wizStore = createStore<WizState>(() => initWiz());
export const coreStore = createStore<CoreState>(initCore);
export const useWiz = () => useSyncExternalStore(wizStore.subscribe, wizStore.get);
export const useCore = () => useSyncExternalStore(coreStore.subscribe, coreStore.get);

/* ------------------------------------------------------------------ module (prototype `MODST` / `swapMod`) */

export type Mod = 'ex' | 'sa';
let mod: Mod = 'ex';
let parked: { wiz: WizState; core: CoreState } = { wiz: initWiz(), core: initCore() };
/** Exchange and Study Abroad each keep their own wizard and Core Application: the router swaps them when the module of the route changes. */
export function swapMod(m: Mod) {
  if (m === mod) return;
  const cur = { wiz: wizStore.get(), core: coreStore.get() };
  mod = m;
  wizStore.set(parked.wiz);
  coreStore.set(parked.core);
  parked = cur;
}
export const isSA = () => mod === 'sa';
/** A path of the current module: `/create/info` → `/sa/create/info` inside Study Abroad (prototype `modR`). */
export const modR = (path: string) => (isSA() && !path.startsWith('/sa/') ? `/sa${path}` : path);

/** The prototype's `resetWiz()`: back to the sample defaults (the Core hint keeps its dismissed state). */
export function resetWizard(opts: { editName?: string } = {}) {
  const w = initWiz(wizStore.get().coreHint);
  if (opts.editName) { w.editName = opts.editName; w.info.name = opts.editName; }
  wizStore.reset(w);
}

const isWT = (n?: string) => /work\s*&\s*travel/i.test(String(n ?? ''));
/** The live CRM's "Summer work and travel" application: 11 sections, labels as written (prototype `wtSections`). */
export const wtSections = (): StoreSection[] => WT_APP.map((sec) => ({
  id: uid(), name: sec.name, badge: '', questions: sec.qs.map((q) => mkQ({ title: q.t, type: q.type, required: !!q.req, answers: q.opts.length ? q.opts.slice() : [], kind: 'question' })),
}));
/** What was published from the wizard, by row id (prototype `S.progWiz`). */
export const savedPrograms = new Map<string, WizSnapshot>();
/** The prototype's `coreSample` shortcut: every recommended section with its fixed questions, three fixed documents, published. */
export function fillCoreSample() {
  const off = (t: (typeof RECOMMENDED_SECTIONS)[number]) => [...(t[2] ?? []), ...(isSA() ? t[3] ?? [] : [])];
  coreStore.update((c) => {
    c.sections = RECOMMENDED_SECTIONS.map((t) => ({ id: uid(), name: t[0], badge: '', questions: t[1].filter((n) => !off(t).includes(n)).map((n) => mkFx(n)) }));
    c.docs = ['Passport', 'University Transcripts', 'National ID'].map((n) => ({ id: uid(), fixed: true, sysName: n, name: n, required: false }));
    c.secIdx = 0; c.docSel = 0; c.created = true;
    c.base = structuredClone({ sections: c.sections, docs: c.docs });
  });
}
export const wizSnapshot = (w: WizState): WizSnapshot => structuredClone({ info: w.info, stages: w.stages, sections: w.sections, docs: w.docs, sch: w.sch, saFixed: w.saFixed });

export interface ProgramTableRow { id?: string | number; name: string; status?: string; start?: string; deadline?: string }
const COUNTRY_BY_NAME: Array<[string, RegExp]> = [['Turkey', /turkey/i], ['United Kingdom', /\bUK\b|london|oxford/i], ['Spain', /spain/i], ['United Arab Emirates', /dubai/i], ['Canada', /canada/i], ['Australia', /australia/i], ['Germany', /german|berlin/i], ['Japan', /japan/i], ['France', /france/i]];
const isoDay = (t?: string) => { const x = new Date(`${String(t ?? '').replace('Sept', 'Sep')} 12:00`); return Number.isNaN(x.getTime()) ? '' : x.toISOString().slice(0, 10); };
/** The prototype's `wizFromRow(row)` (Edit on a programs row): what was published, else sample values named like the row; "Work & Travel" programs open with the live application. */
export function wizFromRow(row?: ProgramTableRow | null) {
  const w = initWiz(wizStore.get().coreHint);
  if (!row) return w;
  const saved = savedPrograms.get(String(row.id));
  if (saved) Object.assign(w, structuredClone(saved), { err: {}, doneR: [] });
  else {
    const i = w.info;
    if (isWT(row.name)) { w.sections = wtSections(); w.secIdx = 0; }
    if (!isSA()) {
    i.ptype = /intern/i.test(row.name) ? 'Internship' : /camp/i.test(row.name) ? 'Camp Counselor' : 'Work and Travel';
    i.countries = [(COUNTRY_BY_NAME.find(([, x]) => x.test(row.name)) ?? ['United States'])[0]];
    i.country = i.countries[0];
    i.start = isoDay(row.start);
    i.end = isoDay(row.deadline);
    if (!i.start || !i.end || i.end <= i.start) { i.allYear = true; i.start = ''; i.end = ''; }
    }
    i.desc = i.desc || 'Sample description.';
    i.amount = '2000'; /* sample values: the table rows hold no program details */
  }
  w.editName = row.name;
  w.info.name = row.name;
  w.editId = String(row.id ?? '');
  w.live = row.status !== 'Draft';
  w.base = wizSnapshot(w);
  return w;
}

export type Ctx = 'wiz' | 'core';
export const storeOf = (c: Ctx) => (c === 'wiz' ? wizStore : coreStore) as unknown as ReturnType<typeof createStore<BuilderSlice>>;

/** confirmDel: the change runs at once and the caller shows a big toast whose Undo puts the old state back. */
export type AnySlice = BuilderSlice & WizState & CoreState;
export function withUndo(c: Ctx, fn: (s: AnySlice) => void): () => void {
  const st = storeOf(c);
  const snap = structuredClone(st.get());
  st.update(fn as (s: BuilderSlice) => void);
  return () => st.set(snap);
}

/* ------------------------------------------------------------------ step 1: info + payment plan */

const r2 = (n: number) => Math.round(n * 100) / 100;
export const planTotal = (i: ProgramInfoValue) => parseFloat(String(i.amount ?? '').replace(/[^0-9.]/g, '')) || 0;
const planOf = (i: ProgramInfoValue) => { i.plan ??= { unit: 'amt', items: [] }; return i.plan as { unit: PlanUnit; items: PlanItem[] }; };
export function planSplit(i: ProgramInfoValue, n?: number) {
  const p = planOf(i);
  const T = p.unit === 'pct' ? 100 : planTotal(i);
  n = n || p.items.length || 2;
  while (p.items.length < n) p.items.push({ id: uid(), name: '', val: '', due: 'days', days: '30', date: '', stage: '' });
  p.items.length = n;
  const each = r2(T / n);
  p.items.forEach((it, k) => {
    it.val = T ? String(k === n! - 1 ? r2(T - each * (n! - 1)) : each) : '';
    if (!it.name || /^(Deposit|Installment \d+|Final payment)$/.test(it.name)) it.name = k === 0 ? 'Deposit' : k === n! - 1 ? 'Final payment' : `Installment ${k + 1}`;
  });
  const f = p.items[0];
  if (f.due === 'days' && f.days === '30') f.due = 'enroll';
  p.items.forEach((it, k) => { if (k > 0 && it.due === 'days' && it.days === '30') it.days = String(30 * k); });
}
export function planSum(i: ProgramInfoValue) {
  const p = planOf(i);
  const T = p.unit === 'pct' ? 100 : planTotal(i);
  const sum = r2(p.items.reduce((a, it) => a + (parseFloat(it.val) || 0), 0));
  return { T, sum, diff: r2(T - sum) };
}
function planValidate(i: ProgramInfoValue, e: ProgramInfoErrors) {
  const p = planOf(i);
  if (i.noPay || (i.mode ?? 'full') !== 'inst') return;
  const pe: NonNullable<ProgramInfoErrors['plan']> = {};
  p.items.forEach((it) => {
    const x: Record<string, boolean> = {};
    if (!it.name.trim()) x.name = true;
    if (!(parseFloat(it.val) > 0)) x.val = true;
    if (it.due === 'days' && (it.days ?? '') === '') x.days = true;
    if (it.due === 'date' && (!it.date || (!i.allYear && i.end && it.date > i.end))) x.date = true;
    if (it.due === 'stage' && !it.stage) x.stage = true;
    if (Object.keys(x).length) pe[it.id] = x;
  });
  if (Object.keys(pe).length) e.plan = pe;
  const { T, diff } = planSum(i);
  if ((p.unit === 'pct' || T) && Math.abs(diff) >= 0.005) e.planSum = true;
}

/** Typing / switches of step 1 (`data-bind`, `togInfo`, `planMode`). */
export function patchInfo(patch: Partial<ProgramInfoValue>) {
  wizStore.update((w) => {
    Object.assign(w.info, patch);
    for (const k of Object.keys(patch)) delete (w.err as Record<string, unknown>)[k];
    if ('countries' in patch && !patch.countries?.length) w.err.country = (wizStore.get().err as ProgramInfoErrors).country;
    if ('allYear' in patch) { delete w.err.start; delete w.err.end; }
    if ('noPay' in patch) delete w.err.amount;
    if ('mode' in patch || ('noPay' in patch && !patch.noPay)) {
      const i = w.info;
      if (!i.noPay && i.mode === 'inst' && !planOf(i).items.length) {
        planSplit(i, 2);
        const st = w.stages[0];
        if (st) { const it = planOf(i).items[1]; it.due = 'stage'; it.stage = st.id; }
      }
      delete w.err.plan; delete w.err.planSum;
    }
  });
}
export function setProgramType(v: string) {
  wizStore.update((w) => { w.info.ptype = v; delete w.err.ptype; });
}
/** Program Media (`addMedia`): images (.jpg .png .svg .zip) and videos (.mp4 .mov, max 50 MB); the files that fail are listed in `mediaErr`. */
export function addImages(files: File[]) {
  const { ok, errors } = checkMedia(files);
  wizStore.update((w) => {
    ok.forEach((f) => (w.info.images ??= []).push({ name: f.name, url: URL.createObjectURL(f), zip: /\.zip$/i.test(f.name), video: /\.(mp4|mov)$/i.test(f.name) }));
    w.info.mediaErr = errors.join(' · ');
  });
}
export function removeImage(k: number) { wizStore.update((w) => { w.info.images = (w.info.images ?? []).filter((_, n) => n !== k); w.info.mediaErr = ''; }); }

export const plan = {
  count: (n: number) => wizStore.update((w) => planSplit(w.info, n)),
  even: () => wizStore.update((w) => { planSplit(w.info); delete w.err.planSum; }),
  unit: (v: PlanUnit) => wizStore.update((w) => {
    const i = w.info, p = planOf(i), T = planTotal(i);
    if (p.unit === v) return;
    if (T) p.items.forEach((it) => { const x = parseFloat(it.val); if (!isNaN(x)) it.val = String(v === 'pct' ? r2((x / T) * 100) : r2((T * x) / 100)); });
    else if (v === 'pct') planSplit(i, p.items.length);
    p.unit = v;
    if (!T && v === 'amt') p.items.forEach((it) => { it.val = ''; });
  }),
  add: () => wizStore.update((w) => { const p = planOf(w.info), n = p.items.length; p.items.push({ id: uid(), name: `Installment ${n + 1}`, val: '', due: 'days', days: String(30 * n), date: '', stage: '' }); }),
  /** Returns the removed row for the Undo toast; `null` when only 2 rows are left. */
  del: (k: number) => {
    const before = structuredClone(wizStore.get());
    const it = planOf(structuredClone(before.info)).items[k];
    if (planOf(before.info).items.length <= 2) return null;
    wizStore.update((w) => { planOf(w.info).items.splice(k, 1); });
    return { name: it?.name || 'Installment', undo: () => wizStore.set(before) };
  },
  field: (k: number, f: 'name' | 'val' | 'days' | 'date', v: string) => wizStore.update((w) => {
    const it = planOf(w.info).items[k];
    if (!it) return;
    it[f] = v;
    const pe = w.err.plan?.[it.id];
    if (pe && pe[f]) delete pe[f];
    delete w.err.planSum;
  }),
  due: (k: number, due: PlanItem['due']) => wizStore.update((w) => { const it = planOf(w.info).items[k]; it.due = due; if (w.err.plan?.[it.id]) w.err.plan[it.id] = {}; }),
  stage: (k: number, stageId: string) => wizStore.update((w) => { const it = planOf(w.info).items[k]; it.stage = stageId; if (w.err.plan?.[it.id]) delete w.err.plan[it.id].stage; }),
  /** Returns a toast text when the last installment cannot cover the difference. */
  fix: (): string | null => {
    let msg: string | null = null;
    wizStore.update((w) => {
      const p = planOf(w.info), { diff } = planSum(w.info), l = p.items[p.items.length - 1];
      const nv = r2((parseFloat(l.val) || 0) + diff);
      if (nv <= 0) { msg = 'The last installment can’t cover that. Split equally instead.'; return; }
      l.val = String(nv);
      delete w.err.planSum;
    });
    return msg;
  },
};

/** What is missing in step 1 (`infoErrs`). */
export function infoErrors(f: ProgramInfoValue): ProgramInfoErrors {
  const e: ProgramInfoErrors = {};
  if (!f.name.trim()) e.name = 'Enter the program name';
  if (isSA()) {
    if (!f.noPay && !String(f.amount ?? '').trim()) e.amount = 'Enter the amount';
    planValidate(f, e);
    return e;
  }
  if (!f.ptype) e.ptype = 'Select a program type';
  if (!f.country) e.country = 'Select at least one country';
  if (!f.allYear) { if (!f.start) e.start = 'Select a start date'; if (!f.end) e.end = 'Select an end date'; }
  if (!f.noPay && !String(f.amount ?? '').trim()) e.amount = 'Enter the amount';
  planValidate(f, e);
  return e;
}

/** Step 1 → 2 check (`wnext`, step 0). Returns the toast text, or `null` when the step is valid. */
export function validateInfo(): string | null {
  let msg: string | null = null;
  wizStore.update((w) => {
    const e: ProgramInfoErrors = {};
    const f = w.info;
    Object.assign(e, infoErrors(f));
    w.err = e;
    if (Object.keys(e).length) msg = e.planSum && Object.keys(e).length === 1 ? 'Installments must add up to the program amount' : 'Please complete the required fields';
  });
  return msg;
}

/* ------------------------------------------------------------------ step 2: stages + rules */

const cyc = (i: number, d: number, n: number) => (i + d + n) % n;
/** Delete stage `i` of a (copy of the) wizard state. */
export function removeStageFrom(w: WizState, i: number) {
  const sg = w.stages[i];
  w.stages.splice(i, 1);
  w.sections.forEach((s) => { if (s.stage === sg.id) s.stage = null; });
  w.stageIdx = Math.max(0, Math.min(w.stageIdx, w.stages.length - 1));
}
export const stagesApi = {
  nav: (d: number) => wizStore.update((w) => { const n = w.stages.length; if (n) w.stageIdx = cyc(w.stageIdx, d, n); }),
  select: (i: number) => wizStore.update((w) => { w.stageIdx = i; }),
  add: () => wizStore.update((w) => { w.stages.push({ id: uid(), name: 'New Stage', desc: '', docName: '', videoName: '', items: [] }); w.stageIdx = w.stages.length - 1; }),
  /** Removes the stage; sections linked to it move to "From application start". */
  remove: (i: number) => wizStore.update((w) => removeStageFrom(w, i)),
  name: (v: string) => wizStore.update((w) => { const s = w.stages[w.stageIdx]; if (s) s.name = v.trim() || 'Untitled stage'; }),
  desc: (html: string) => wizStore.update((w) => { const s = w.stages[w.stageIdx]; if (s) s.desc = html; }),
  file: (kind: 'docName' | 'videoName', name: string) => wizStore.update((w) => { const s = w.stages[w.stageIdx]; if (s) s[kind] = name; }),
  /** Adds a rule at the top of the current stage and opens it; returns its id, or `null` when there is no stage. */
  addRule: (): string | null => {
    if (!wizStore.get().stages.length) return null;
    const id = uid();
    wizStore.update((w) => { w.stages[w.stageIdx].items.unshift(newRule(id)); w.ruleSel = id; });
    return id;
  },
  /** Saves a stage reminder: a new one goes to the top of the stage. */
  saveStageReminder: (i: number, rem: Reminder) => wizStore.update((w) => {
    const L = w.stages[w.stageIdx].items;
    if (i < 0) L.unshift({ id: uid(), kind: 'reminder', name: '', rem });
    else L[i].rem = rem;
  }),
  item: (i: number, fn: (it: RuleItem) => void) => wizStore.update((w) => { const it = w.stages[w.stageIdx]?.items[i]; if (it) fn(it); }),
  /** Opens a rule for editing (`selRule`). */
  selectRule: (id: string | null) => wizStore.update((w) => { w.ruleSel = id; }),
  /** Removes an item and returns what Undo needs. */
  delItem: (i: number) => {
    const si = wizStore.get().stageIdx;
    const x = structuredClone(wizStore.get().stages[si]?.items[i]);
    wizStore.update((w) => { w.stages[w.stageIdx].items.splice(i, 1); });
    return { item: x, undo: () => wizStore.update((w) => { w.stages[si]?.items.splice(i, 0, x); }) };
  },
  /** `dupRule`: a copy right after the rule, open for editing; returns the copy's id. */
  duplicate: (i: number): string => {
    const id = uid();
    wizStore.update((w) => { const L = w.stages[w.stageIdx].items; L.splice(i + 1, 0, { ...structuredClone(L[i]), id }); w.ruleSel = id; });
    return id;
  },
  /** `ruleType` (20 Dec): a new type clears what the old one held; returns Undo when something was filled in. */
  setType: (i: number, v: RuleType): (() => void) | null => {
    const si = wizStore.get().stageIdx;
    const old = structuredClone(wizStore.get().stages[si].items[i]);
    if (old.type === v) return null;
    const had = old.qid || old.did || old.amount || (old.type === 'True/False' && (old.opts ?? []).join() !== 'Yes,No');
    wizStore.update((w) => { Object.assign(w.stages[si].items[i], { type: v, opts: v === 'True/False' ? ['Yes', 'No'] : [], pick: 0, cond: '=', amount: '', qid: '', did: '', ans: '' }); });
    return had ? () => wizStore.update((w) => { Object.assign(w.stages[si].items[i], old); }) : null;
  },
};

/** A new rule (`newRule`): True/False Yes / No, required, public; in Study Abroad it starts as Payment. */
export const newRule = (id = uid()): RuleItem => ({ id, kind: 'rule', name: '', type: isSA() ? 'Payment' : 'True/False', cond: '=', amount: '', opts: isSA() ? [] : ['Yes', 'No'], pick: 0, req: true, vis: 'Public', note: '', rems: [] });

/** `wizSeed`: a Study Abroad program gets the fixed stages the first time its Stages step opens. */
export function seedSaStages() {
  const cur = wizStore.get();
  if (cur.saFixed) { if (needsActFill(cur.stages)) wizStore.update((w) => saActFill(w.stages)); return; }
  wizStore.update((w) => { w.saFixed = true; w.stages = saStages(uid); w.stageIdx = 0; w.ruleSel = 'act-Shortlist-0'; });
}
/** Show / hide a fixed stage. */
export const toggleStageHidden = (i: number) => wizStore.update((w) => { const s = w.stages[i]; if (s) s.hidden = !s.hidden; });
/** Schools step. */
export const schoolsOfWiz = (w: WizState): SchoolsPick => w.sch ?? { cc: 'DE', pick: ['tum', 'rwth'], q: '' };
export const patchSchools = (fn: (s: SchoolsPick) => void) => wizStore.update((w) => { const s = { ...schoolsOfWiz(w), pick: [...schoolsOfWiz(w).pick] }; fn(s); w.sch = s; });

/* rules and what they link to (`ruleQs`, `ruleQ`, `ruleDs`, `ruleD`, `ruleUnlinked`, `ruleIssues`) */
export interface RuleQuestion { g: string; q: BuilderQuestion }
/** Every question a Program question rule can link to: Core Application first, then the program's own; hidden and untitled ones are left out, a title shows once. */
export function ruleQs(): RuleQuestion[] {
  const o: RuleQuestion[] = [];
  const seen = new Set<string>();
  const add = (g: string, secs: StoreSection[]) => secs.forEach((s) => s.questions.forEach((q) => {
    const n = (q.title || '').trim();
    if (!n || q.hidden || seen.has(n)) return;
    seen.add(n);
    o.push({ g: `${g} · ${s.name}`, q });
  }));
  add('Core', coreStore.get().sections ?? []);
  (wizStore.get().sections ?? []).forEach((s) => add(s.badge === 'Core' ? 'Core' : 'This program', [s]));
  return o;
}
export const ruleQ = (it: RuleItem): BuilderQuestion | null => (it.qid ? ruleQs().find((x) => x.q.id === it.qid)?.q ?? null : null);
export const ruleDs = (): BuilderDocument[] => wizStore.get().docs.filter((d) => (d.name || d.sysName || '').trim());
export const ruleD = (it: RuleItem): BuilderDocument | null => (it.did ? ruleDs().find((d) => d.id === it.did) ?? null : null);
export const ruleUnlinked = (it: RuleItem) => it.kind === 'rule' && (it.type === 'Program question' ? !ruleQ(it) || !String(it.ans || '').trim() || (hasOpts(ruleQ(it)) && !liveAns(ruleQ(it)!).includes(it.ans!)) : it.type === 'Document type' ? !ruleD(it) : false);
/** Rules that stop publishing: no name, or required and not linked. */
export function ruleIssues() {
  return wizStore.get().stages.flatMap((s, si) => s.items.filter((x) => x.kind === 'rule').flatMap((it) => (!it.name.trim()
    ? [{ s, si, it, t: 'has no name' }]
    : it.req && ruleUnlinked(it) ? [{ s, si, it, t: it.type === 'Document type' ? 'has no document linked' : ruleQ(it) ? 'has no required answer' : 'has no question linked' }] : [])));
}

/* ------------------------------------------------------------------ steps 3: application (wiz + core) */

/* ---- fixed questions (29 Dec): 33 of them; where Ticlick sets the options they can be renamed (English / Arabic) and switched on or off */
const fxDef = (n: string) => LINKED_QUESTIONS.find((x) => x[0] === n);
/** A fixed question with options. */
export const hasOpts = (q?: BuilderQuestion | null) => !!(q && q.fixed && q.sys);
/** The options students see. */
export const liveAns = (q: BuilderQuestion) => (q.answers ?? []).filter((a, j) => a.trim() && !q.off?.[j]);
const fxOpts = (q: BuilderQuestion, L: NonNullable<ReturnType<typeof fxDef>>) => {
  q.answers = L[3]!.slice();
  q.sys = L[3]!.slice();
  q.ar = L[3]!.map(() => '');
  q.off = L[3]!.map((v) => (L[4] ?? []).includes(v));
  return q;
};
export const mkFx = (n: string, o: Partial<BuilderQuestion> = {}): BuilderQuestion => {
  const L = fxDef(n)!;
  const q = mkQ({ fixed: true, sysName: n, title: n, type: L[2], answers: [], ...o });
  return L[3] ? fxOpts(q, L) : q;
};
/** Questions saved before 29 Dec (own templates): renamed fixed questions follow, options are filled in, questions that left the panel become custom ones. */
export const normFx = (q: BuilderQuestion) => {
  if (!q.fixed) return;
  if (q.sysName === 'University') { if (q.title === q.sysName) q.title = 'University / Institution'; q.sysName = 'University / Institution'; }
  const L = fxDef(q.sysName ?? '');
  if (!L) { q.fixed = false; delete q.sysName; return; }
  q.type = L[2];
  if (L[3] && !q.sys) fxOpts(q, L);
};

export const mkQ = (o: Partial<BuilderQuestion> = {}): BuilderQuestion => ({ id: uid(), kind: 'question', title: '', type: 'Short Answer', answers: [], required: false, note: '', noteOpen: false, hidden: false, ...o });
const kidsOf = (s: StoreSection, id: string) => s.questions.filter((x) => x.parent === id);
const curSec = (b: BuilderSlice) => b.sections[b.secIdx];

export const appApi = {
  nav: (c: Ctx, d: number) => storeOf(c).update((w) => { const n = w.sections.length; if (n) w.secIdx = cyc(w.secIdx, d, n); }),
  select: (c: Ctx, i: number) => storeOf(c).update((w) => { w.secIdx = i; }),
  rename: (c: Ctx, i: number, name: string) => storeOf(c).update((w) => { const s = w.sections[i]; if (s) s.name = name; }),
  /** Core: "New Section" added at once. */
  addPlain: (c: Ctx) => storeOf(c).update((w) => { w.sections.push({ id: uid(), name: 'New Section', badge: '', questions: [] }); w.secIdx = w.sections.length - 1; }),
  add: (c: Ctx, name: string, stage: string | null, questions: BuilderQuestion[] = [], tpl?: string) => storeOf(c).update((w) => {
    const sec: StoreSection = { id: uid(), name, badge: '', questions };
    if (c === 'wiz') sec.stage = stage;
    w.sections.push(sec);
    w.secIdx = w.sections.length - 1;
    if (tpl) w.tplAdded = [...new Set([...(w.tplAdded ?? []), tpl])];
  }),
  setStage: (stageId: string | null) => wizStore.update((w) => { const s = curSec(w); if (s) s.stage = stageId; }),
  selectQuestion: (c: Ctx, id: string) => storeOf(c).update((w) => { if (w.qSel !== id) w.qSel = id; }),
  /** Add a question to the open section; `false` when there is no section. */
  addQuestion: (c: Ctx, q: BuilderQuestion) => {
    if (!curSec(storeOf(c).get())) return false;
    storeOf(c).update((w) => { curSec(w).questions.push(q); w.qSel = q.id; });
    return true;
  },
  q: (c: Ctx, id: string, fn: (q: BuilderQuestion, s: StoreSection) => void) => storeOf(c).update((w) => {
    const s = curSec(w);
    const q = s?.questions.find((x) => x.id === id);
    if (q) fn(q, s);
  }),
  duplicate: (c: Ctx, id: string) => storeOf(c).update((w) => {
    const s = curSec(w), i = s.questions.findIndex((x) => x.id === id), src = s.questions[i];
    if (!src) return;
    const nq = { ...structuredClone(src), id: uid() };
    const kids = kidsOf(s, src.id).map((k) => ({ ...structuredClone(k), id: uid(), parent: nq.id }));
    const last = [...s.questions].reverse().find((x) => x.parent === src.id);
    const at = (last ? s.questions.indexOf(last) : i) + 1;
    s.questions.splice(at, 0, nq, ...kids);
    w.qSel = nq.id;
  }),
  addFollowUp: (c: Ctx, id: string, j: number, nq: BuilderQuestion) => storeOf(c).update((w) => {
    const s = curSec(w), q = s.questions.find((x) => x.id === id);
    if (!q) return;
    nq.parent = q.id; nq.when = j;
    const last = [...s.questions].reverse().find((x) => x.parent === q.id);
    s.questions.splice(last ? s.questions.indexOf(last) + 1 : s.questions.indexOf(q) + 1, 0, nq);
    w.qSel = nq.id;
  }),
};
export { kidsOf, curSec };

/* ------------------------------------------------------------------ step 4: documents (wiz + core) */

export const docsApi = {
  select: (c: Ctx, i: number) => storeOf(c).update((w) => { w.docSel = i; }),
  /** A custom document of one of the 4 formats (`addDoc`); returns the new document's id. */
  add: (c: Ctx, format = 'Image'): string => {
    const id = uid();
    storeOf(c).update((w) => { w.docs.push({ id, name: '', type: format, note: '', file: '', required: false }); w.docSel = w.docs.length - 1; });
    return id;
  },
  /** A fixed document, each used once (`addLinkedDoc`); `false` when it is already in the list. */
  addFixed: (c: Ctx, name: string): string | false => {
    if (docUsed(storeOf(c).get().docs, name)) return false;
    const id = uid();
    storeOf(c).update((w) => { w.docs.push({ id, fixed: true, sysName: name, name, required: false }); w.docSel = w.docs.length - 1; });
    return id;
  },
  patch: (c: Ctx, i: number, p: Partial<BuilderDocument>) => storeOf(c).update((w) => { if (w.docs[i]) Object.assign(w.docs[i], p); }),
  /** The note button: opens / closes the field and selects the document (`docNote`). */
  toggleNote: (c: Ctx, i: number) => storeOf(c).update((w) => { const d = w.docs[i]; if (d) { d.noteOpen = !d.noteOpen; w.docSel = i; } }),
  /** A fixed document switches to another fixed document (`docType`): the name follows unless it was renamed. */
  switchFixed: (c: Ctx, i: number, to: string) => storeOf(c).update((w) => { const d = w.docs[i]; if (!d) return; if (d.name === d.sysName || !d.name.trim()) d.name = to; d.sysName = to; }),
  duplicate: (c: Ctx, i: number): string => {
    const id = uid();
    storeOf(c).update((w) => { w.docs.splice(i + 1, 0, { ...structuredClone(w.docs[i]), id }); w.docSel = i + 1; });
    return id;
  },
};
/** Is the fixed document `name` already in the list (`docUsed`)? `but` = a document to leave out (the one being switched). */
export const docUsed = (docs: BuilderDocument[], name: string, but?: string) => docs.some((d) => d.id !== but && d.fixed && d.sysName === name);

/* ------------------------------------------------------------------ side panels (accordion) */

/** `S.pone`: which panel is open in each group of side panels. `undefined` = the group's first; `null` = all closed. Shared by the program wizard and the Core Application. Reset when a program is started. */
export type PaneGroup = 'app' | 'docs' | 'stages';
type PaneState = Partial<Record<PaneGroup, string | null>>;
export const paneStore = createStore<PaneState>(() => ({}));
export const usePane = (g: PaneGroup) => useSyncExternalStore(paneStore.subscribe, () => paneStore.get()[g]);
export const setPane = (g: PaneGroup, v: string | null) => paneStore.update((p) => { p[g] = v; });

/* ------------------------------------------------------------------ wizard flow */

/** `wnext`: marks the step done and returns the draw flag. */
export function markStepDone(route: string) {
  wizStore.update((w) => {
    if (!w.doneR.includes(route)) { w.draw = route; w.doneR.push(route); }
  });
}
export function clearDraw() { if (wizStore.get().draw) wizStore.update((w) => { w.draw = null; }); }
export function markCoreDone(i: number) {
  coreStore.update((c) => { if (!c.doneC.includes(i)) { c.draw = i; c.doneC.push(i); } });
}
export function clearCoreDraw() { if (coreStore.get().draw >= 0) coreStore.update((c) => { c.draw = -1; }); }

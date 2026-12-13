import { useSyncExternalStore } from 'react';
import type { BuilderQuestion, BuilderSection } from '@/components/organisms/ApplicationBuilder';
import type { BuilderDocument } from '@/components/organisms/DocumentsBuilder';
import type { ProgramInfoErrors, ProgramInfoValue } from '@/components/organisms/ProgramInfoForm';
import type { PlanItem, PlanUnit } from '@/components/molecules/PaymentPlan';
import { DOCS, EMPTY_INFO, RULES, SECTIONS, STAGES } from '@crm/shared/wizard-samples';

/**
 * The prototype's wizard session state: `S.wiz` (new program, 4 steps) and `S.core` (core application, 3 steps).
 * One module-level store shared by the pages of a wizard; `resetWizard()` is the prototype's `resetWiz()`.
 */

export const START_LABEL = 'From application start';
export const WIZ_STEPS = ['create/info', 'create/stages', 'create/application', 'create/documents'] as const;
export const CORE_STEPS = ['core/creation', 'core/application', 'core/documents'] as const;
export const PROGRAM_TYPES = ['Work and Travel', 'Camp Counselor', 'Internship'];
export const COUNTRIES: Record<string, string[]> = {
  Egypt: ['Cairo', 'Alexandria', 'Giza'], Germany: ['Berlin', 'Munich', 'Hamburg'], Spain: ['Madrid', 'Barcelona', 'Valencia'],
  Turkey: ['Istanbul', 'Ankara', 'Izmir'], 'United States': ['New York', 'Chicago', 'Los Angeles'],
};
export const DOC_TYPES = ['Embassy Picture', 'Passport', 'Video', 'National ID', 'Cover Letter', 'University Transcript', 'Personal Photo', 'Birth Certificate', 'Enrollment Certificate', 'English Test Certificate', 'CV', 'Police Clearance', 'Medical Certificate', 'Vaccination Record', 'Bank Statement', 'Sponsor Letter', 'Recommendation Letter', 'Employer Offer Letter', 'Insurance Policy', 'Visa Copy', 'Flight Ticket', 'DS-2019', "Driver's License", 'Other'];
export const CHOICE = ['Checklist', 'Radio', 'Dropdown', 'Countries Multi-select', 'Yes / No'];
export const defAns = (t: string) => (t === 'Yes / No' ? ['Yes', 'No'] : CHOICE.includes(t) ? ['', ''] : []);

let seq = 0;
export const uid = () => `w${++seq}${Math.random().toString(36).slice(2, 5)}`;

export interface RuleItem {
  id: string;
  kind: 'rule' | 'reminder';
  name: string;
  msg?: string;
  type?: 'Payment' | 'True/False';
  cond?: string;
  amount?: string;
  opts?: string[];
  pick?: number;
}
export interface WizStage { id: string; name: string; desc: string; docName: string; videoName: string; items: RuleItem[] }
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
}
export interface CoreState extends BuilderSlice {
  created: boolean;
  bannerOpen: boolean;
  doneC: number[];
  draw: number;
}

const initWiz = (coreHint = true): WizState => {
  const stages: WizStage[] = STAGES.map((s) => ({ id: s.id, name: s.name, desc: s.desc ?? '', docName: '', videoName: '', items: [] }));
  stages[0].items = RULES.map((r) => ({ id: uid(), kind: 'rule' as const, name: r.name, type: r.type, cond: r.cond ?? '=', amount: 'amount' in r ? r.amount : '', opts: 'opts' in r ? [...(r.opts ?? [])] : [], pick: 'pick' in r ? r.pick : 0 }));
  const sections: StoreSection[] = SECTIONS.map(({ stage, ...s }) => ({ ...structuredClone(s), stage: stage ? stages.find((x) => x.name === stage)?.id ?? null : null }));
  return {
    info: structuredClone(EMPTY_INFO), err: {}, stages, stageIdx: 0, sections, secIdx: 0, docs: structuredClone(DOCS) as BuilderDocument[], docSel: 1,
    doneR: [], draw: null, coreHint, tplAdded: [],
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

/** The prototype's `resetWiz()` / `newProgram` / `progEdit`: back to the sample defaults (the Core hint keeps its dismissed state). */
export function resetWizard(opts: { editName?: string } = {}) {
  const w = initWiz(wizStore.get().coreHint);
  if (opts.editName) { w.editName = opts.editName; w.info.name = opts.editName; }
  wizStore.reset(w);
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
export function setInfoSelect(field: 'ptype' | 'country' | 'city', v: string) {
  wizStore.update((w) => {
    w.info[field] = v;
    if (field === 'country') w.info.city = '';
    delete w.err[field as 'ptype' | 'country'];
  });
}
export function addImages(files: File[]) {
  wizStore.update((w) => { files.forEach((f) => (w.info.images ??= []).push({ name: f.name, url: URL.createObjectURL(f), zip: /\.zip$/i.test(f.name) })); });
}
export function removeImage(k: number) { wizStore.update((w) => { w.info.images = (w.info.images ?? []).filter((_, n) => n !== k); }); }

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

/** Step 1 → 2 check (`wnext`, step 0). Returns the toast text, or `null` when the step is valid. */
export function validateInfo(): string | null {
  let msg: string | null = null;
  wizStore.update((w) => {
    const e: ProgramInfoErrors = {};
    const f = w.info;
    if (!f.name.trim()) e.name = 'Enter the program name';
    if (!f.ptype) e.ptype = 'Select a program type';
    if (!f.country) e.country = 'Select a country';
    if (!f.allYear) { if (!f.start) e.start = 'Select a start date'; if (!f.end) e.end = 'Select an end date'; }
    if (!f.noPay && !String(f.amount ?? '').trim()) e.amount = 'Enter the amount';
    planValidate(f, e);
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
  /** Adds a rule / reminder at the top of the current stage; `false` when there is no stage. */
  addItem: (kind: 'rule' | 'reminder') => {
    if (!wizStore.get().stages.length) return false;
    wizStore.update((w) => {
      const st = w.stages[w.stageIdx];
      st.items.unshift(kind === 'rule' ? { id: uid(), kind, name: '', type: 'Payment', cond: '=', amount: '', opts: [], pick: 0 } : { id: uid(), kind, name: '', msg: '' });
    });
    return true;
  },
  item: (i: number, fn: (it: RuleItem) => void) => wizStore.update((w) => { const it = w.stages[w.stageIdx]?.items[i]; if (it) fn(it); }),
  delItem: (i: number) => wizStore.update((w) => { w.stages[w.stageIdx].items.splice(i, 1); }),
};

/* ------------------------------------------------------------------ steps 3: application (wiz + core) */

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
  add: (c: Ctx) => storeOf(c).update((w) => { w.docs.push({ id: uid(), name: '', type: 'Passport', required: false }); w.docSel = w.docs.length - 1; }),
  addFixed: (c: Ctx, name: string) => storeOf(c).update((w) => { w.docs.push({ id: uid(), fixed: true, sysName: name, name, type: DOC_TYPES.includes(name) ? name : 'Other', required: false }); w.docSel = w.docs.length - 1; }),
  patch: (c: Ctx, i: number, p: Partial<BuilderDocument>) => storeOf(c).update((w) => { if (w.docs[i]) Object.assign(w.docs[i], p); }),
  duplicate: (c: Ctx, i: number) => storeOf(c).update((w) => { const nd = { ...structuredClone(w.docs[i]), id: uid() }; w.docs.splice(i + 1, 0, nd); w.docSel = i + 1; }),
};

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

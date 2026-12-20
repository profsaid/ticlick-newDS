import { useSyncExternalStore } from 'react';
import type { TemplateCardData, TemplatePreviewData } from '@/components/organisms/ProgramTemplates';
import { LINKED_QUESTIONS } from '@/components/organisms/ApplicationBuilder/builderData';
import type { BuilderQuestion } from '@/components/organisms/ApplicationBuilder';
import type { BuilderDocument } from '@/components/organisms/DocumentsBuilder';
import type { ProgramInfoValue } from '@/components/organisms/ProgramInfoForm';
import type { RuleType } from '@/components/molecules/RuleCard';
import {
  defAns, mkQ, paneStore, resetWizard, uid, wizStore, wtSections,
  type RuleItem, type StoreSection, type WizState, type WizStage,
} from './wizardStore';

/**
 * Program templates (prototype `d1e9b53` + `8711a62`, 20 Dec): start a new program from a template or blank, save a program as a template.
 * Copied: description, type, country / city, parts included, payment plan and amounts, stages and rules, program questions, documents.
 * Not copied: program name, media, start / end dates, fixed due dates, Core questions (always from the current Core Application), participants.
 * Own templates are kept in the browser (`localStorage` key `ticlick.ptpl`); review states with `?tpl=empty|error|loading` before the `#`.
 */

/** What a template holds of a program. */
export interface TemplateWiz {
  info: Partial<ProgramInfoValue>;
  stages: WizStage[];
  sections: StoreSection[];
  docs: BuilderDocument[];
}
export interface ProgramTemplate {
  id: string;
  name: string;
  about: string;
  wiz: TemplateWiz;
  /** Your own template (saved in the browser). */
  mine?: 1;
  /** The program it was saved from. */
  from?: string;
  /** Day it was saved, `yyyy-mm-dd`. */
  at?: string;
}

const KEY = 'ticlick.ptpl';
const cl = <T,>(x: T): T => structuredClone(x);

/* ---- content builders for the ready-made templates */
const q = (n: string): BuilderQuestion => {
  const L = LINKED_QUESTIONS.find((x) => x[0] === n)!;
  return mkQ({ fixed: true, sysName: n, title: n, type: L[2], answers: defAns(L[2]) });
};
const c = (title: string, type: string, answers: string[] = [], required = false) => mkQ({ title, type, answers, required });
const sec = (name: string, qs: BuilderQuestion[], stage: string | null = null): StoreSection => ({ id: uid(), name, badge: '', stage, questions: qs });
const fx = (sys: string, name?: string | null, required = true): BuilderDocument => ({ id: uid(), fixed: true, sysName: sys, name: name || sys, required });
const cd = (name: string, type: string, required = true): BuilderDocument => ({ id: uid(), name, type, note: '', file: '', required });
const st = (name: string, items: RuleItem[] = [], id?: string): WizStage => ({ id: id || uid(), name, desc: '', docName: '', videoName: '', items });
const ru = (name: string, type: RuleType, o: Partial<RuleItem> = {}): RuleItem => ({ id: uid(), kind: 'rule', name, type, cond: '=', amount: '', opts: [], pick: 0, req: true, vis: 'Public', note: '', rems: [], ...o });
const tf = (n: string, a: string[], o: Partial<RuleItem> = {}) => ru(n, 'True/False', { opts: a, ...o });
/** `[name, amount, due, extra]` per installment. */
type Part = [string, number, 'enroll' | 'days' | 'stage' | 'date', Record<string, string>?];
const plan = (amount: number, parts?: Part[]): Pick<ProgramInfoValue, 'amount' | 'mode' | 'plan'> => ({
  amount: String(amount),
  mode: parts ? 'inst' : 'full',
  plan: { unit: 'amt', items: (parts ?? []).map(([name, val, due, x = {}]) => ({ id: uid(), name, val: String(val), due, days: '30', date: '', stage: '', ...x })) },
});
const info = (o: Partial<ProgramInfoValue> = {}): Partial<ProgramInfoValue> => ({ desc: '', ptype: '', country: '', city: '', allYear: false, noPay: false, amount: '', inc: { pl: true, visa: true, flight: true }, ...o });
const mk = (name: string, about: string, wiz: TemplateWiz, o: Partial<ProgramTemplate> = {}): ProgramTemplate => ({ id: `pt${uid()}`, name, about, wiz, ...o });

/** The agency's own: the live CRM's "Summer work and travel" — stages, Registration rules, documents and questions from the live program. */
const wt = (): TemplateWiz => {
  const D = [fx('Passport'), fx('Enrollment Certificate', 'Proof of Student'), cd('US Embassy Picture', 'Image'), fx('CV'), fx('Police Clearance', 'Police record'), fx('Bank Statement', 'Bank statement')];
  const S2 = wtSections();
  const sw = S2.flatMap((s) => s.questions).find((x) => /can you swim/i.test(x.title));
  const reg = [
    tf('Agreement', ['Signed', 'Sent']), ru('Passport', 'Document type', { did: D[0].id }), ru('Proof of Student', 'Document type', { did: D[1].id }), ru('CV', 'Document type', { did: D[3].id }),
    ru('Application', 'Application submission'), tf('WhatsApp Channel', ['Joined', 'Not joined']),
    ...(sw ? [ru('Lifeguard', 'Program question', { qid: sw.id, ans: sw.answers?.[0] || 'Yes', req: false })] : []),
    tf('Returner', ['Yes', 'No'], { req: false }),
  ];
  return {
    info: info({ ptype: 'Work and Travel', country: 'United States' }),
    stages: [st('Registration', reg), ...['OPL', 'Pending JO', 'Pending Job INT', 'Hired', 'DS-2019', 'Visa App', 'Visa Fees'].map((n) => st(n)), st('Visa Interview', [], 'st-visa'), st('Visa Approved'), st('Visa Received')],
    sections: S2,
    docs: D,
  };
};

/** [OUT OF SCOPE – suggestion] ready-made Ticlick templates: sample content until the real list is provided. */
const exT = (): ProgramTemplate[] => [
  mk('Work and Travel', 'Seasonal jobs in the United States for university students.', (() => {
    const D = [fx('Passport'), fx('Enrollment Certificate', 'Proof of student status'), fx('CV'), fx('DS-2019', null, false)];
    const eng = c('What is your English level?', 'Radio', ['Beginner', 'Intermediate', 'Advanced'], true);
    const v = st('Visa', [ru('Visa interview', 'Meeting'), tf('Visa result', ['Approved', 'Refused'])], 'st-visa');
    return {
      info: info({ ptype: 'Work and Travel', country: 'United States', ...plan(2000, [['Deposit', 500, 'enroll'], ['Second payment', 750, 'days'], ['Final payment', 750, 'stage', { stage: 'st-visa' }]]) }),
      stages: [
        st('Registration', [ru('Application', 'Application submission'), ru('Passport', 'Document type', { did: D[0].id }), ru('CV', 'Document type', { did: D[2].id })]),
        st('Job offer', [ru('Employer interview', 'Meeting'), tf('Job offer', ['Accepted', 'Declined'])]), v, st('Travel', [ru('Flight details', 'Flight info')]),
      ],
      sections: [
        sec('Job preferences', [eng, c('Which jobs do you prefer?', 'Checklist', ['Hospitality', 'Retail', 'Amusement park', 'Lifeguard']), c('When can you start?', 'Date', [], true)]),
        sec('Emergency Contact', [q('Emergency Contact Name'), q('Emergency Contact Phone')]),
      ],
      docs: D,
    };
  })()),
  mk('Internship', 'Placement with a host company in the student’s field of study.', (() => {
    const D = [fx('Passport'), fx('CV'), fx('Cover Letter'), fx('University Transcripts'), fx('Recommendation Letter', null, false)];
    return {
      info: info({ ptype: 'Internship', ...plan(1500, [['Deposit', 500, 'enroll'], ['Final payment', 1000, 'days']]) }),
      stages: [
        st('Application review', [ru('Application', 'Application submission'), ru('CV', 'Document type', { did: D[1].id })]),
        st('Company matching', [ru('Company interview', 'Meeting'), tf('Placement', ['Confirmed', 'Not confirmed'])]),
        st('Visa', [tf('Visa result', ['Approved', 'Refused'])], 'st-visa'), st('Travel', [ru('Flight details', 'Flight info')]),
      ],
      sections: [sec('Internship details', [c('Which field do you want to work in?', 'Short Answer', [], true), c('How long do you want to stay?', 'Radio', ['3 months', '6 months', '12 months'], true), c('Portfolio or LinkedIn profile', 'URL Link')])],
      docs: D,
    };
  })()),
  mk('Camp Counselor', 'Summer camp jobs working with children.', (() => {
    const D = [fx('Passport'), fx('Police Clearance'), fx('Medical Certificate'), cd('Introduction video', 'Video')];
    const sw = c('Can you swim?', 'Radio', ['Yes', 'No'], true);
    return {
      info: info({ ptype: 'Camp Counselor', country: 'United States', ...plan(1200) }),
      stages: [
        st('Registration', [ru('Application', 'Application submission'), ru('Police clearance', 'Document type', { did: D[1].id }), ru('Can swim', 'Program question', { qid: sw.id, ans: 'Yes', req: false })]),
        st('Camp interview', [ru('Interview', 'Meeting')]), st('Visa', [tf('Visa result', ['Approved', 'Refused'])], 'st-visa'), st('Travel', [ru('Flight details', 'Flight info')]),
      ],
      sections: [sec('Camp experience', [sw, c('Have you worked with children before?', 'Radio', ['Yes', 'No'], true), c('Tell us about your experience', 'Paragraph')])],
      docs: D,
    };
  })()),
];

/** What the browser keeps: own templates of both modules (the Study Abroad ones are kept as they are). */
let savedSa: ProgramTemplate[] = [];
function load(): ProgramTemplate[] {
  let saved: { ex?: ProgramTemplate[]; sa?: ProgramTemplate[] } | null = null;
  try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { /* storage blocked or broken */ }
  savedSa = saved?.sa ?? [];
  return [...(saved?.ex ?? [mk('Summer Work & Travel', '', wt(), { mine: 1, from: 'Summer Work & Travel', at: '2026-11-29' })]), ...exT()];
}
let T: ProgramTemplate[] | null = null;
const all = () => (T ??= load());
const store = () => { try { localStorage.setItem(KEY, JSON.stringify({ ex: all().filter((x) => x.mine), sa: savedSa })); } catch { /* storage blocked */ } };

/* ---- what the start page shows: loading, then the list (`?tpl=` reviews the other states) */
const ui = { v: 0, loaded: false, retry: false, query: '' };
const subs = new Set<() => void>();
const bump = () => { ui.v += 1; subs.forEach((f) => f()); };
const tplQs = () => new URLSearchParams(location.search).get('tpl');

export type TemplatesStatus = 'loading' | 'error' | 'ready';
/** The start page's data: `list` is empty in the "no templates" review state (`?tpl=empty`). */
export function useTemplates() {
  useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => ui.v);
  const qs = tplQs();
  const status: TemplatesStatus = !ui.loaded || qs === 'loading' ? 'loading' : qs === 'error' && !ui.retry ? 'error' : 'ready';
  return { status, list: qs === 'empty' && !ui.retry ? [] : all(), query: ui.query };
}
/** First visit: the skeleton shows for 450 ms. */
export function settleTemplates(): () => void {
  if (ui.loaded || tplQs() === 'loading') return () => undefined;
  const t = setTimeout(() => { ui.loaded = true; bump(); }, 450);
  return () => clearTimeout(t);
}
export const setTemplateQuery = (v: string) => { ui.query = v; bump(); };
export const retryTemplates = () => { ui.retry = true; ui.loaded = false; bump(); };
export const refreshTemplates = () => bump();

export const findTemplate = (id: string) => all().find((x) => x.id === id);
export const templateCounts = (t: ProgramTemplate) => ({ s: t.wiz.stages.length, q: t.wiz.sections.reduce((a, s) => a + s.questions.length, 0), d: t.wiz.docs.length });

/* ---- snapshot of a wizard → template content */
export function snapshotWizard(w: WizState): TemplateWiz {
  const i = cl({ ...w.info, images: [] });
  const o = info({ desc: i.desc, ptype: i.ptype, country: i.country, city: i.city, allYear: !!i.allYear, noPay: !!i.noPay, amount: i.amount, inc: i.inc || { pl: true, visa: true, flight: true } });
  if (i.plan) {
    o.mode = i.mode;
    o.plan = i.plan;
    o.plan.items.forEach((x) => { x.date = ''; });
  }
  return { info: o, stages: cl(w.stages), sections: cl(w.sections.filter((s) => s.badge !== 'Core')), docs: cl(w.docs) };
}
/** Nothing to save: a template needs a stage, a question or a document. */
export const isEmptySnapshot = (z: TemplateWiz) => !z.sections.length && !z.docs.length && !z.stages.length;

/** The name check of the save / rename dialog: `''` when fine. */
export function templateNameError(name: string, ownId?: string) {
  const v = name.trim();
  if (!v) return 'Enter a template name';
  return all().some((x) => x.mine && x.id !== ownId && x.name.toLowerCase() === v.toLowerCase()) ? 'You already have a template with this name' : '';
}
/** Saves a program as your own template; returns it and an Undo. */
export function addTemplate(name: string, z: TemplateWiz, from: string) {
  const t = mk(name.trim(), '', z, { mine: 1, from, at: isoToday() });
  all().unshift(t);
  store();
  bump();
  return { t, undo: () => { T = all().filter((x) => x !== t); store(); bump(); } };
}
export function renameTemplate(id: string, name: string) { const x = findTemplate(id); if (x) { x.name = name.trim(); store(); bump(); } }
/** Deletes one of your templates; returns Undo. */
export function deleteTemplate(id: string) {
  const L = all();
  const i = L.findIndex((x) => x.id === id);
  if (i < 0) return () => undefined;
  const [x] = L.splice(i, 1);
  store();
  bump();
  return () => { all().splice(i, 0, x); store(); bump(); };
}
const isoToday = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
/** "29 Nov 2026" (prototype `fcFmtDate`). */
export const fmtSaved = (iso?: string) => { if (!iso) return ''; const d = new Date(`${iso}T00:00`); return `${d.getDate()} ${d.toLocaleString('en', { month: 'short' })} ${d.getFullYear()}`; };

/** New wizard: blank, or filled from a template. The Core sections always come from the current Core Application; a blank program has no stages, questions or documents of its own. */
export function startProgram(t: ProgramTemplate | null) {
  resetWizard();
  const cur = wizStore.get();
  const core = cur.sections.filter((s) => s.badge === 'Core');
  const b: TemplateWiz = t ? cl(t.wiz) : { info: {}, stages: [], sections: [], docs: [] };
  wizStore.update((w) => {
    Object.assign(w.info, b.info);
    w.sections = [...core, ...b.sections];
    w.docs = b.docs;
    w.docSel = -1;
    w.secIdx = 0;
    w.stageIdx = 0;
    w.ruleSel = null;
    w.tplName = t ? t.name : '';
    w.stages = b.stages;
  });
  paneStore.reset({});
}

/* ---- what the start page, preview and cards show */
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
const money = (n: number) => { const v = Math.round(n * 100) / 100; return `$${v.toLocaleString('en-US', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 })}`; };
const planTotalOf = (i: Partial<ProgramInfoValue>) => parseFloat(String(i.amount ?? '').replace(/[^0-9.]/g, '')) || 0;

/** A template as the start page's card (`card`). */
export function templateCard(t: ProgramTemplate): TemplateCardData {
  const n = templateCounts(t);
  const ty = t.wiz.info.ptype;
  const co = t.wiz.info.country;
  return {
    id: t.id,
    name: t.name,
    mine: !!t.mine,
    sub: t.mine ? `Saved ${fmtSaved(t.at)}` : [ty, co].filter((x) => x && x !== t.name).join(' · ') || 'Ready-made by Ticlick',
    desc: t.mine ? (t.from && t.from !== t.name ? `From the program "${t.from}".` : [ty, co].filter(Boolean).join(' · ') || 'Your own template.') : t.about,
    stages: n.s,
    questions: n.q,
    documents: n.d,
    keywords: `${t.name} ${t.about || ''} ${ty} ${co}`,
  };
}

/** The preview drawer's content (`view`). */
export function templatePreview(t: ProgramTemplate): TemplatePreviewData {
  const w = t.wiz;
  const i = w.info;
  const n = templateCounts(t);
  const total = planTotalOf(i);
  const pay = i.noPay ? 'No payment' : i.mode === 'inst' ? `${money(total)} in ${i.plan?.items.length ?? 0} installments` : total ? `${money(total)}, paid in full` : 'Not set';
  return {
    about: t.about,
    rows: [['Program type', i.ptype || 'Not set'], ['Country', [i.country, i.city].filter(Boolean).join(', ') || 'Not set'], ['Payment', pay]],
    stages: w.stages.map((s, k) => { const r = s.items.filter((x) => x.kind === 'rule').length; return { name: `${k + 1}. ${s.name}`, sub: r ? plural(r, 'rule') : '' }; }),
    sections: w.sections.map((s) => ({ name: s.name, sub: plural(s.questions.length, 'question') })),
    questions: n.q,
    documents: w.docs.map((d) => ({ name: d.name || 'Untitled document', sub: d.fixed ? 'Fixed document' : d.type || '', required: !!d.required })),
  };
}

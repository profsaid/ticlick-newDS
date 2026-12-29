// The "Review before you publish" step of the program wizard and of the Core Application (prototype `pgReview`, `pubDone`).
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ReviewCard, ReviewList, ReviewNone, ReviewRow, type ReviewIssue } from '@/components/organisms/WizardReview';
import { CountryFlag } from '@/utils/geo';
import { resourceKey, useResource } from '@crm/data';
import type { ProgramInfoValue } from '@/components/organisms/ProgramInfoForm';
import {
  CHOICE, coreStore, infoErrors, planTotal, ruleIssues, savedPrograms, wizSnapshot, wizStore,
  type Ctx, type CoreState, type StoreSection, type WizState,
} from './wizardStore';

const plain = (s?: string) => String(s ?? '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').trim();
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
const lim = (s: string) => (s.length > 60 ? `${s.slice(0, 58)}…` : s);
const fmtDate = (v?: string) => { if (!v) return ''; const d = new Date(`${v}T00:00`); return `${d.getDate()} ${d.toLocaleString('en', { month: 'short' })} ${d.getFullYear()}`; };
const money = (n: number) => { const v = Math.round(n * 100) / 100; return `$${v.toLocaleString('en-US', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 })}`; };
const items = (i: ProgramInfoValue) => i.plan?.items ?? [];
const inst = (i: ProgramInfoValue) => (i.mode === 'inst' ? items(i).map((x) => [x.name, x.val, x.due, x.days, x.date, x.stage]) : []);
const pay = (i: ProgramInfoValue) => (i.noPay ? 'No payment' : !planTotal(i) ? 'Not set' : i.mode === 'inst' ? `${money(planTotal(i))} in ${plural(items(i).length, 'installment')}` : `${money(planTotal(i))}, paid in full`);

const reveal = (sel: string, input?: string) => setTimeout(() => {
  const el = document.querySelector<HTMLElement>(sel);
  el?.scrollIntoView({ block: 'center' });
  if (input) el?.querySelector<HTMLElement>(input)?.focus({ preventScroll: true });
}, 350);

/** What needs fixing (errors) or is worth a look (warnings). */
export function reviewIssues(ctx: Ctx, w: WizState | CoreState, go: (path: string) => void): ReviewIssue[] {
  const L: ReviewIssue[] = [];
  const core = ctx === 'core';
  const add = (level: 'err' | 'warn', step: string, text: string, onGo: () => void, sub = '') => L.push({ level, step, text, sub, onGo });
  const to = (r: string) => () => go(`/${core ? 'core' : 'create'}/${r}`);
  if (!core) {
    const x = w as WizState;
    const e = infoErrors(x.info);
    const names: Record<string, string> = { name: 'Program name is missing', ptype: 'Program type is missing', country: 'Country is missing', start: 'Start date is missing', end: 'End date is missing', amount: 'Payment amount is missing', plan: 'Some installments have missing or wrong details', planSum: "Installments don't add up to the program amount" };
    const info = () => { wizStore.update((s) => { s.err = infoErrors(s.info); }); go('/create/info'); reveal('[data-err], .\\!border-red-600'); };
    Object.keys(e).forEach((k) => add('err', 'Program Info', names[k] || 'A required field is missing', info));
    if (!x.info.allYear && x.info.start && x.info.end && x.info.end < x.info.start) add('err', 'Program Info', 'End date is before the start date', info);
    if (!plain(x.info.desc)) add('warn', 'Program Info', 'No program description', info);
    if (!(x.info.images ?? []).length) add('warn', 'Program Info', 'No images or videos', info);
    if (!x.stages.length) add('err', 'Stages', 'Add at least one stage', to('stages'));
    ruleIssues().forEach((r) => add('err', 'Stages', `Rule "${lim(r.it.name || 'Untitled rule')}" ${r.t}`, () => {
      wizStore.update((s) => { s.stageIdx = r.si; s.ruleSel = r.it.id; });
      go('/create/stages');
      reveal(`[data-key="${r.it.id}"]`);
    }, r.s.name));
  }
  if (core && !w.sections.length) add('err', 'Application', 'Add at least one section', to('application'));
  w.sections.forEach((s, si) => {
    const at = (qid?: string) => () => {
      (core ? coreStore : wizStore).update((d: { secIdx: number; qSel?: string }) => { d.secIdx = si; if (qid) d.qSel = qid; });
      go(`/${core ? 'core' : 'create'}/application`);
      if (qid) reveal(`[data-qk="${qid}"]`);
    };
    if (!core && s.badge === 'Core') return;
    if (!s.questions.length) add('err', 'Application', `Section "${lim(s.name)}" has no questions`, at());
    s.questions.forEach((q) => {
      if (q.kind === 'core') return;
      if (!(q.title || '').trim()) add('err', 'Application', 'A question has no name', at(q.id), s.name);
      if (CHOICE.includes(q.type ?? '') && !(q.fixed && q.sysName === 'University')) {
        const n = (q.answers ?? []).filter((a) => a.trim()).length;
        const t = lim(q.title || 'Untitled question');
        if (!n) add('err', 'Application', `"${t}" has no answers to choose from`, at(q.id), s.name);
        else if (n === 1) add('warn', 'Application', `"${t}" has only one answer`, at(q.id), s.name);
      }
    });
  });
  w.docs.forEach((d, i) => {
    if (!(d.name || '').trim()) {
      add('err', 'Documents', d.fixed ? `${d.sysName} has no name` : 'A custom document has no name', () => {
        (core ? coreStore : wizStore).update((s: { docSel: number }) => { s.docSel = i; });
        go(`/${core ? 'core' : 'create'}/documents`);
        reveal(`[data-key="${d.id}"]`, 'input');
      });
    }
  });
  if (!w.docs.length) add('warn', 'Documents', 'No documents requested', to('documents'));
  return L;
}

/** What changed since the last publish, `[step, text]`. */
export function reviewChanges(ctx: Ctx, w: WizState | CoreState): Array<[string, string]> {
  const b = w.base as Partial<WizState> | undefined;
  const L: Array<[string, string]> = [];
  if (!b) return L;
  const add = (step: string, t: string) => L.push([step, t]);
  function cmp<T extends { id: string }>(step: string, word: string, A: T[], B: T[], name: (x: T) => string, same: (x: T) => string) {
    const a = new Map(A.map((x) => [x.id, x])), n = new Map(B.map((x) => [x.id, x]));
    B.forEach((x) => {
      const o = a.get(x.id);
      if (!o) { add(step, `${word} "${lim(name(x))}" added`); return; }
      if (name(o) !== name(x)) add(step, `${word} "${lim(name(o))}" renamed to "${lim(name(x))}"`);
      if (same(o) !== same(x)) add(step, `${word} "${lim(name(x))}" edited`);
    });
    A.forEach((x) => { if (!n.has(x.id)) add(step, `${word} "${lim(name(x))}" removed`); });
    if (A.filter((x) => n.has(x.id)).map((x) => x.id).join() !== B.filter((x) => a.has(x.id)).map((x) => x.id).join()) add(step, `${word} order changed`);
  }
  if (ctx === 'wiz') {
    const x = w as WizState, f = x.info, o = b.info!;
    const fields: Array<[keyof ProgramInfoValue, string]> = [['name', 'Program name'], ['ptype', 'Program type'], ['country', 'Country'], ['city', 'City'], ['start', 'Start date'], ['end', 'End date']];
    fields.forEach(([k, l]) => {
      const show = (v: unknown) => (/start|end/.test(k) && v ? fmtDate(String(v)) : String(v || 'empty'));
      if (String(f[k] || '') !== String(o[k] || '')) add('Program Info', `${l}: ${show(o[k])} → ${show(f[k])}`);
    });
    if (plain(f.desc) !== plain(o.desc)) add('Program Info', 'Description edited');
    if (!!f.allYear !== !!o.allYear) add('Program Info', f.allYear ? 'Runs all year round' : 'No longer runs all year round');
    if (pay(f) !== pay(o) || JSON.stringify(inst(f)) !== JSON.stringify(inst(o))) add('Program Info', `Payment: ${pay(o)} → ${pay(f)}`);
    if ((f.images ?? []).length !== (o.images ?? []).length) add('Program Info', 'Media changed');
    const inc = (v: ProgramInfoValue) => JSON.stringify(v.inc || { pl: true, visa: true, flight: true });
    if (inc(f) !== inc(o)) add('Program Info', 'Included parts changed');
    cmp('Stages', 'Stage', b.stages!, x.stages, (s) => s.name, (s) => JSON.stringify([plain(s.desc), s.docName, s.videoName, false, s.items.map(({ noteOpen: _open, ...r }) => r)]));
  }
  const A = b.sections!, B = w.sections;
  const qs = (l: StoreSection[]) => l.flatMap((s) => s.questions);
  cmp('Application', 'Section', A, B, (s) => s.name, (s) => s.stage || '');
  cmp('Application', 'Question', qs(A), qs(B), (q) => q.title || 'Untitled question', (q) => JSON.stringify([q.type, q.answers, q.required, q.note, q.file || '', !!q.hidden]));
  cmp('Documents', 'Document', b.docs!, w.docs, (d) => d.name || 'Untitled document', (d) => JSON.stringify([d.type, d.sysName, d.required, d.note || '', d.file || '']));
  return L;
}

/** The summary cards of a program that is not published yet. */
export function ReviewSummary({ ctx, w, onEdit }: { ctx: Ctx; w: WizState | CoreState; onEdit: (step: string) => void }) {
  const core = ctx === 'core';
  const x = w as WizState;
  const i = x.info;
  const secs = w.sections.filter((s) => core || s.badge !== 'Core');
  const nq = secs.reduce((a, s) => a + s.questions.length, 0);
  return (
    <>
      {core ? null : (
        <>
          <ReviewCard title="Program Info" onEdit={() => onEdit('info')}>
            <ReviewRow label="Name">{i.name || 'Not set'}</ReviewRow>
            <ReviewRow label="Type">{i.ptype || 'Not set'}</ReviewRow>
            <ReviewRow label="Location">{i.country ? <span className="inline-flex items-center gap-2"><CountryFlag name={i.country} />{[i.city, i.country].filter(Boolean).join(', ')}</span> : 'Not set'}</ReviewRow>
            <ReviewRow label="Dates">{i.allYear ? 'All year round' : i.start && i.end ? `${fmtDate(i.start)} to ${fmtDate(i.end)}` : 'Not set'}</ReviewRow>
            <ReviewRow label="Payment">{pay(i)}</ReviewRow>
            <ReviewRow label="Media">{(i.images ?? []).length ? plural(i.images!.length, 'file') : 'None'}</ReviewRow>
          </ReviewCard>
          <ReviewCard title="Stages" count={String(x.stages.length)} onEdit={() => onEdit('stages')}>
            {x.stages.length ? <ReviewList items={x.stages.map((s, k) => { const n = s.items.filter((r) => r.kind === 'rule').length; return [`${k + 1}. ${s.name}`, n ? plural(n, 'rule') : 'No rules']; })} /> : <ReviewNone>No stages yet</ReviewNone>}
          </ReviewCard>
        </>
      )}
      <ReviewCard title="Application" count={plural(nq, 'question')} onEdit={() => onEdit('application')}>
        {secs.length ? <ReviewList items={secs.map((s) => [s.name, plural(s.questions.length, 'question')])} /> : <ReviewNone>{core ? 'No sections yet' : 'No questions for this program only'}</ReviewNone>}
        {core ? null : <div className="text-xs text-grey-600 mt-2">Your Core Application questions are added on top.</div>}
      </ReviewCard>
      <ReviewCard title="Documents" count={String(w.docs.length)} onEdit={() => onEdit('documents')}>
        {w.docs.length ? <ReviewList items={w.docs.map((d) => [d.name || 'Untitled document', d.required ? 'Required' : 'Optional'])} /> : <ReviewNone>No documents requested</ReviewNone>}
      </ReviewCard>
    </>
  );
}

/** Publishing takes 900 ms; `?publish=error` (before the `#`) fails the first time. */
let failedOnce = false;
export function usePublishing(done: () => void) {
  const [state, setState] = useState<'' | 'busy' | 'fail'>('');
  const t = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(t.current), []);
  const publish = () => {
    if (state === 'busy') return;
    setState('busy');
    t.current = setTimeout(() => {
      if (new URLSearchParams(location.search).get('publish') === 'error' && !failedOnce) {
        failedOnce = true;
        setState('fail');
        document.getElementById('wiz-scroll')?.scrollTo(0, 0);
        return;
      }
      setState('');
      done();
    }, 900);
  };
  return { busy: state === 'busy', failed: state === 'fail', publish };
}

interface Row { id: string; code: string; name: string; status: string; start?: string; deadline?: string; stages: number; responses: number; partners?: number }

/** Publishing a program adds or updates its row of the programs table (prototype `pubDone`). Returns the row. */
export function usePublishProgram() {
  const qc = useQueryClient();
  const ex = useResource('sample__programs').data as unknown as Row[] | undefined;
  const sa = useResource('sa_programs');
  return () => {
    const w = wizStore.get(), f = w.info;
    const key = resourceKey('sample__programs');
    const L = qc.getQueryData<Row[]>(key) ?? ex ?? [];
    const day = (x?: string) => (x ? new Date(`${x}T12:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).replace('Sept', 'Sep') : '—');
    const old = w.editId ? L.find((x) => x.id === w.editId) : undefined;
    const codes = [...L.map((x) => x.code), ...((sa.data?.rows ?? []) as Array<{ cells: Array<{ b?: string }> }>).map((x) => x.cells[0]?.b ?? '')];
    const n = Math.max(...codes.map((x) => +x.replace(/\D/g, '') || 0)) + 1;
    const row: Row = { ...(old ?? { id: `PEn${n}`, code: `#PRG-${n}`, responses: 0, deadline: '—', partners: 0 }), name: f.name.trim(), status: 'Active', stages: w.stages.length, start: day(f.allYear ? '' : f.start) } as Row;
    qc.setQueryData<Row[]>(key, old ? L.map((x) => (x.id === row.id ? row : x)) : [row, ...L]);
    savedPrograms.set(row.id, wizSnapshot(w));
    wizStore.update((s) => { if (!s.doneR.includes('create/documents')) s.doneR.push('create/documents'); });
    return row;
  };
}

/** The review step's "Edit" targets and footer navigation. */
export function useReviewNav(ctx: Ctx) {
  const go = useNavigate();
  return (step: string) => go(`/${ctx === 'core' ? 'core' : 'create'}/${step === 'Program Info' ? 'info' : step.toLowerCase()}`);
}
